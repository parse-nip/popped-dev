import type { StudioEditRequest, StudioOutlineNode } from "@shared/studio-prompt";

const PAGES_AGENT_API = "https://popped-dev-agent-api.parse-nip.workers.dev";

/** Hosts without the popped.dev/api/* route call the Worker directly. */
function apiBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_AGENT_API_URL?.trim();
  if (fromEnv) return fromEnv;
  if (typeof window === "undefined") return "";
  const host = window.location.hostname;
  return host === "popped.dev" || host === "www.popped.dev" ? "" : PAGES_AGENT_API;
}

const OUTLINE_ROOTS = ".site-header, #locked-resume";

function shortText(el: Element): string | undefined {
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
}

/** A compact map of the page's design hooks, so the AI can target real elements. */
export function collectOutline(): StudioOutlineNode[] {
  if (typeof document === "undefined") return [];
  const nodes: StudioOutlineNode[] = [];
  for (const root of Array.from(document.querySelectorAll(OUTLINE_ROOTS))) {
    const walk = (el: Element, depth: number) => {
      const id = el.getAttribute("data-design-id") ?? (el.id ? `#${el.id}` : null);
      const isRoot = el === root;
      if (isRoot || id) {
        const leafish = el.children.length <= 2;
        nodes.push({
          id: id ?? (el.classList[0] ? `.${el.classList[0]}` : el.tagName.toLowerCase()),
          tag: el.tagName.toLowerCase(),
          depth,
          text: leafish || /^h[1-6]$/i.test(el.tagName) ? shortText(el) : undefined,
          fact: el.hasAttribute("data-fact-id") || undefined,
        });
      }
      for (const child of Array.from(el.children)) walk(child, isRoot || id ? depth + 1 : depth);
    };
    walk(root, 0);
  }
  return nodes.slice(0, 180);
}

/** The site's existing rules for the resume/header, so the AI knows what it's overriding. */
export function collectBaseCss(): string {
  if (typeof document === "undefined") return "";
  const out: string[] = [];
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        if (/#locked-resume|\.site-header\b|^body\b/.test(rule.selectorText)) out.push(rule.cssText);
      } else if ("cssRules" in rule && (rule as CSSGroupingRule).cssRules) {
        visit((rule as CSSGroupingRule).cssRules);
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    if (sheet.ownerNode instanceof HTMLStyleElement && sheet.ownerNode.id === STUDIO_STYLE_ID) continue;
    try {
      visit(sheet.cssRules);
    } catch {
      // cross-origin sheet (e.g. Google Fonts) — skip
    }
  }
  return out.join("\n").slice(0, 7000);
}

export const STUDIO_STYLE_ID = "popped-studio-draft";

export function applyStudioStyle(text: string | null): void {
  if (typeof document === "undefined") return;
  let el = document.getElementById(STUDIO_STYLE_ID) as HTMLStyleElement | null;
  if (!text) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("style");
    el.id = STUDIO_STYLE_ID;
    document.head.appendChild(el);
  } else if (el !== document.head.lastElementChild) {
    document.head.appendChild(el); // stay last so the draft wins ties
  }
  if (el.textContent !== text) el.textContent = text;
}

export type StudioResult = {
  css: string;
  styleText: string | null;
  reply: string;
  plan: string | null;
  removed: string[];
  unchanged?: boolean;
  truncated?: boolean;
  ms?: number;
};

export type StudioStreamHandlers = {
  onStart?: (model: string) => void;
  /** Full response text so far. */
  onText?: (text: string) => void;
};

export class StudioError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

function friendlyError(code: string | undefined, fallback: string): string {
  switch (code) {
    case "rate_limited":
      return "You've made a lot of changes this hour — try again in a bit.";
    case "ai_not_configured":
      return "The AI isn't configured on the server yet.";
    case "github_token_required":
      return "Publishing isn't configured on the server yet (missing GitHub token).";
    case "contributor_name_invalid":
      return "That name won't work for credit — try another.";
    case "merge_cooldown":
      return "You published a moment ago — give it a few minutes.";
    default:
      return fallback;
  }
}

export async function streamStudioEdit(
  request: StudioEditRequest,
  handlers: StudioStreamHandlers,
  signal?: AbortSignal,
): Promise<StudioResult> {
  let response: Response;
  try {
    response = await fetch(`${apiBase()}/api/studio/edit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify(request),
      signal,
    });
  } catch {
    if (signal?.aborted) throw new StudioError("Stopped.", "aborted");
    throw new StudioError("Couldn't reach the design AI — check your connection.");
  }

  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new StudioError(friendlyError(data.error, data.message ?? `Request failed (${response.status})`), data.error);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let result: StudioResult | null = null;
  let streamError: string | null = null;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        let event = "message";
        const data: string[] = [];
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) event = line.slice(6).trim();
          else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
        }
        if (!data.length) continue;
        let payload: Record<string, unknown>;
        try {
          payload = JSON.parse(data.join("\n")) as Record<string, unknown>;
        } catch {
          continue;
        }
        if (event === "start") handlers.onStart?.(String(payload.model ?? ""));
        else if (event === "delta" && typeof payload.t === "string") {
          text += payload.t;
          handlers.onText?.(text);
        } else if (event === "result") result = payload as unknown as StudioResult;
        else if (event === "error") streamError = String(payload.message ?? "Something went wrong.");
      }
    }
  } catch {
    if (signal?.aborted) throw new StudioError("Stopped.", "aborted");
    throw new StudioError("The connection dropped mid-edit — try again.");
  }

  if (streamError) throw new StudioError(streamError);
  if (!result) throw new StudioError("The AI stopped before finishing — try again.");
  return result;
}

export type StudioPublishResult = { id: string; commitUrl: string; prUrl?: string; sha?: string; removed?: string[] };

/**
 * True once the live site's CSS contains this publish's marker (i.e. the deploy finished).
 * Fetches the current HTML (bypassing caches) and scans its stylesheets.
 */
export async function isStudioPublishLive(marker: string): Promise<boolean> {
  try {
    const html = await (await fetch(`/?studio-check=${Date.now()}`, { cache: "no-store" })).text();
    const hrefs = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      const css = await (await fetch(href, { cache: "no-store" })).text();
      if (css.includes(marker)) return true;
    }
  } catch {
    // offline / transient — try again on the next poll
  }
  return false;
}

export async function publishStudio(input: {
  css: string;
  contributorName: string;
  summary: string;
  clientId: string;
}): Promise<StudioPublishResult> {
  const response = await fetch(`${apiBase()}/api/studio/publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || !data.ok) {
    const code = typeof data.error === "string" ? data.error : undefined;
    throw new StudioError(friendlyError(code, (data.message as string) ?? code ?? "Publish failed."), code);
  }
  return data as unknown as StudioPublishResult;
}
