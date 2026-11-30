/**
 * Studio — live CSS design mode.
 *
 * POST /api/studio/edit     SSE: streams the model's tagged response (plan → css → reply) so the browser
 *                           can apply rules and move the AI cursor as they arrive; ends with a sanitized result.
 * POST /api/studio/publish  Merges the contributor's sanitized CSS into src/app/design-overrides.css and commits.
 */
import type { Context } from "hono";
import {
  buildStudioSystemPrompt,
  buildStudioUserMessage,
  parseStudioResponse,
  type StudioEditRequest,
  type StudioOutlineNode,
  type StudioTurn,
} from "../../../shared/studio-prompt";
import {
  STUDIO_OVERRIDES_PATH,
  mergeStudioCssIntoOverrides,
  sanitizeStudioCss,
  studioCssToStyleText,
} from "../../../shared/studio-css";
import { validateContributorName } from "../../../shared/contributor-name-validation";
import { openRouterChatStream } from "./openrouter";
import { getMainHeadSha } from "./repo-publish";
import { checkMergeCooldown, setMergeCooldown } from "./session-store";
import { publishWorkspaceChanges } from "./workspace-publish";
import type { Env } from "./types";

type Ctx = Context<{ Bindings: Env }>;

export const DEFAULT_STUDIO_MODEL = "anthropic/claude-sonnet-5.5";
const STUDIO_RATE_LIMIT_PER_HOUR = 60;
const STUDIO_MERGE_COOLDOWN_MS = 10 * 60 * 1000;

function clientIp(c: Ctx): string {
  return c.req.header("CF-Connecting-IP") ?? "unknown";
}

function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return new Response(JSON.stringify({ error: message, ...extra }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function checkStudioRateLimit(env: Env, ip: string): Promise<boolean> {
  const hour = Math.floor(Date.now() / 3_600_000);
  const key = `studio-rate:${ip}:${hour}`;
  const count = Number.parseInt((await env.SESSIONS.get(key)) ?? "0", 10) || 0;
  if (count >= STUDIO_RATE_LIMIT_PER_HOUR) return false;
  await env.SESSIONS.put(key, String(count + 1), { expirationTtl: 3_700 });
  return true;
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function parseEditRequest(body: Record<string, unknown>): StudioEditRequest | null {
  const prompt = str(body.prompt, 2_000).trim();
  if (!prompt) return null;

  const history: StudioTurn[] = Array.isArray(body.history)
    ? (body.history as unknown[])
        .slice(-10)
        .flatMap((turn) => {
          if (!turn || typeof turn !== "object") return [];
          const t = turn as Record<string, unknown>;
          const role = t.role === "assistant" ? "assistant" : t.role === "user" ? "user" : null;
          const content = str(t.content, 1_200).trim();
          return role && content ? [{ role, content }] : [];
        })
    : [];

  const outline: StudioOutlineNode[] = Array.isArray(body.outline)
    ? (body.outline as unknown[]).slice(0, 200).flatMap((node) => {
        if (!node || typeof node !== "object") return [];
        const n = node as Record<string, unknown>;
        const id = str(n.id, 120);
        const tag = str(n.tag, 20);
        if (!id || !tag) return [];
        return [{ id, tag, depth: Number(n.depth) || 0, text: str(n.text, 80) || undefined, fact: n.fact === true }];
      })
    : [];

  let selected: StudioEditRequest["selected"] = null;
  if (body.selected && typeof body.selected === "object") {
    const s = body.selected as Record<string, unknown>;
    const id = str(s.id, 160);
    if (id) {
      const styles: Record<string, string> = {};
      if (s.styles && typeof s.styles === "object") {
        for (const [k, v] of Object.entries(s.styles as Record<string, unknown>).slice(0, 24)) {
          if (typeof v === "string") styles[k.slice(0, 40)] = v.slice(0, 120);
        }
      }
      selected = { id, tag: str(s.tag, 20) || "div", text: str(s.text, 160) || undefined, styles };
    }
  }

  const viewport =
    body.viewport && typeof body.viewport === "object"
      ? {
          width: Number((body.viewport as Record<string, unknown>).width) || 0,
          height: Number((body.viewport as Record<string, unknown>).height) || 0,
        }
      : undefined;

  return {
    prompt,
    draftCss: str(body.draftCss, 48_000),
    history,
    outline,
    baseCss: str(body.baseCss, 8_000),
    selected,
    viewport,
  };
}

export async function handleStudioEdit(c: Ctx): Promise<Response> {
  if (!c.env.OPENROUTER_API_KEY?.trim()) return jsonError("ai_not_configured", 503);

  let body: Record<string, unknown>;
  try {
    body = (await c.req.json()) as Record<string, unknown>;
  } catch {
    return jsonError("invalid_json");
  }
  const input = parseEditRequest(body);
  if (!input) return jsonError("invalid_prompt");

  if (!(await checkStudioRateLimit(c.env, clientIp(c)))) {
    return jsonError("rate_limited", 429, {
      message: "You've made a lot of changes this hour — take a breather and try again soon.",
    });
  }

  const model = c.env.STUDIO_MODEL?.trim() || DEFAULT_STUDIO_MODEL;
  const messages = [
    { role: "system" as const, content: buildStudioSystemPrompt() },
    ...input.history.map((turn) => ({ role: turn.role, content: turn.content })),
    { role: "user" as const, content: buildStudioUserMessage(input) },
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      const started = Date.now();
      emit("start", { model });

      try {
        const result = await openRouterChatStream(c.env, messages, {
          model,
          maxTokens: 12_000,
          temperature: 0.5,
          reasoningEffort: "low",
          onDelta: (delta) => emit("delta", { t: delta }),
        });

        if (!result.text) {
          emit("error", { message: result.error ?? "The AI didn't answer — try again." });
          return;
        }

        const parsed = parseStudioResponse(result.text);
        const rawCss = parsed.css ?? (parsed.partialCss || null);
        if (rawCss === null) {
          emit("result", {
            css: input.draftCss,
            styleText: null,
            imports: [],
            reply: parsed.reply ?? result.text.slice(0, 600),
            plan: parsed.plan,
            removed: [],
            unchanged: true,
            ms: Date.now() - started,
          });
          return;
        }

        const clean = sanitizeStudioCss(rawCss);
        const fullCss = [...clean.imports, clean.css].filter(Boolean).join("\n\n");
        emit("result", {
          css: fullCss,
          styleText: studioCssToStyleText(clean),
          imports: clean.imports,
          reply: parsed.reply ?? "Done — take a look.",
          plan: parsed.plan,
          removed: clean.removed,
          truncated: !parsed.cssClosed,
          ms: Date.now() - started,
        });
      } catch (error) {
        emit("error", { message: error instanceof Error ? error.message : "studio_failed" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

async function fetchRepoFile(env: Env, path: string, ref: string): Promise<string> {
  const match = env.GITHUB_REPO_URL.match(/github\.com\/([^/]+)\/([^/.]+)/i);
  if (!match) throw new Error("Invalid GITHUB_REPO_URL");
  const res = await fetch(
    `https://api.github.com/repos/${match[1]}/${match[2]}/contents/${path}?ref=${encodeURIComponent(ref)}`,
    {
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github.raw+json",
        "User-Agent": "popped-dev-agent-api/0.1.0",
      },
    },
  );
  if (res.status === 404) return "";
  if (!res.ok) throw new Error(`Could not read ${path}: ${res.status}`);
  return res.text();
}

export async function handleStudioPublish(c: Ctx): Promise<Response> {
  if (!c.env.GITHUB_TOKEN) return jsonError("github_token_required", 503);

  let body: Record<string, unknown>;
  try {
    body = (await c.req.json()) as Record<string, unknown>;
  } catch {
    return jsonError("invalid_json");
  }

  const name = validateContributorName(str(body.contributorName, 200));
  if (!name.ok) return jsonError("contributor_name_invalid");

  const clean = sanitizeStudioCss(str(body.css, 60_000));
  if (!clean.css.trim()) return jsonError("no_changes");

  const ip = clientIp(c);
  const cooldown = await checkMergeCooldown(c.env.SESSIONS, ip);
  if (!cooldown.allowed) {
    return jsonError("merge_cooldown", 429, {
      retryAfterSeconds: cooldown.retryAfterSeconds,
      message: "You published a moment ago — give it a few minutes before the next one.",
    });
  }

  const summary = str(body.summary, 160).trim() || "Studio design";
  try {
    const baseSha = await getMainHeadSha(c.env);
    const existing = await fetchRepoFile(c.env, STUDIO_OVERRIDES_PATH, baseSha);
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const clientId = str(body.clientId, 40).toLowerCase();
    const merged = mergeStudioCssIntoOverrides(existing, clean, {
      id,
      contributor: name.name,
      summary,
      clientId: /^[a-z0-9]{6,32}$/.test(clientId) ? clientId : undefined,
    });

    const result = await publishWorkspaceChanges(c.env, {
      baseSha,
      contributorName: name.name,
      changes: [{ path: STUDIO_OVERRIDES_PATH, content: merged, action: "modify" }],
      summary,
    });
    await setMergeCooldown(c.env.SESSIONS, ip, STUDIO_MERGE_COOLDOWN_MS);
    return c.json({ ok: true, ...result, id, removed: clean.removed });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "publish_failed", 502);
  }
}
