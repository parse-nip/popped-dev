"use client";

import { nextWeeklyReset } from "@shared/weekly-reset";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  sanitizeStudioCss,
  selectorsFromCss,
  splitTopLevelBlocks,
  studioDeployMarker,
  stripCssComments,
  studioCssToStyleText,
} from "@shared/studio-css";
import { parseStudioResponse } from "@shared/studio-prompt";
import {
  applyStudioStyle,
  isStudioPublishLive,
  collectBaseCss,
  collectOutline,
  publishStudio,
  streamStudioEdit,
  StudioError,
  type StudioPublishResult,
} from "@/lib/studio-client";
import { createPortal } from "react-dom";
import { AiCursor, type AiCursorState } from "@/components/studio/AiCursor";

export type StudioView = "closed" | "open" | "minimized";
export type StudioTool = "select" | "hand";

export type StudioVersion = { css: string; prompt?: string; reply?: string; at: number };

export type StudioMessage = {
  id: string;
  role: "user" | "assistant" | "error";
  text: string;
  note?: string;
};

export type StudioSelection = {
  id: string;
  label: string;
  tag: string;
  text?: string;
  styles: Record<string, string>;
  selector: string;
};

type PublishState =
  | { status: "idle" }
  | { status: "publishing" }
  | { status: "done"; result: StudioPublishResult }
  | { status: "error"; message: string };

type StudioContextValue = {
  view: StudioView;
  setView: (view: StudioView) => void;
  toggle: () => void;
  versions: StudioVersion[];
  index: number;
  current: StudioVersion;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  messages: StudioMessage[];
  running: boolean;
  plan: string | null;
  send: (prompt: string, options?: { selection?: StudioSelection | null }) => Promise<void>;
  goTo: (index: number) => void;
  tool: StudioTool;
  setTool: (tool: StudioTool) => void;
  /** Increments whenever something asks the composer to take focus. */
  focusKey: number;
  focusComposer: () => void;
  stop: () => void;
  selection: StudioSelection | null;
  setSelection: (selection: StudioSelection | null) => void;
  publish: (contributorName: string) => Promise<void>;
  publishState: PublishState;
  hasDraft: boolean;
  /** The current design differs from what this visitor last published. */
  hasUnpublished: boolean;
  /** Last publish from this browser (null if none). `live` flips once the deploy is detected. */
  published: PublishedRecord | null;
  /** View mode: whether this visitor's own edits are layered on the page. */
  showEditsInView: boolean;
  setShowEditsInView: (show: boolean) => void;
};

export type PublishedRecord = {
  id: string;
  css: string;
  at: number;
  commitUrl: string;
  live: boolean;
  /** Stopped waiting: the deploy didn't show up within DEPLOY_WAIT_MS (no CI on this host, PR mode, …). */
  gaveUp?: boolean;
};

const DEPLOY_WAIT_MS = 30 * 60 * 1000;
const CLIENT_ID_KEY = "popped.dev:studio-client";

/** Stable per-browser id so republishing replaces this browser's previous block. */
function studioClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[a-z0-9]{6,32}$/.test(existing)) return existing;
    const id = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 16);
    localStorage.setItem(CLIENT_ID_KEY, id);
    return id;
  } catch {
    return "";
  }
}

const StudioContext = createContext<StudioContextValue | null>(null);
// v2: drafts saved before the Dec 2026 reset are dropped.
const STORAGE_KEY = "popped.dev:studio:v2";
const EMPTY: StudioVersion = { css: "", at: 0 };

type Stored = {
  versions: StudioVersion[];
  index: number;
  messages: StudioMessage[];
  published?: PublishedRecord | null;
};

function loadStored(): Stored | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Stored;
    if (!Array.isArray(data.versions) || !data.versions.length) return null;
    // Drafts from before the last weekly reset are stale — start fresh.
    const lastReset = nextWeeklyReset().getTime() - 7 * 24 * 60 * 60 * 1000;
    const newest = Math.max(...data.versions.map((v) => (typeof v?.at === "number" ? v.at : 0)));
    if (newest < lastReset) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      versions: data.versions.slice(-40),
      index: Math.min(Math.max(0, data.index), Math.min(data.versions.length, 40) - 1),
      messages: Array.isArray(data.messages) ? data.messages.slice(-60) : [],
      published: data.published && typeof data.published.id === "string" ? data.published : null,
    };
  } catch {
    return null;
  }
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Turn a stored css string into safe <style> text (imports hoisted). */
function styleTextFor(css: string): string {
  return studioCssToStyleText(sanitizeStudioCss(css));
}

function combineStyleText(base: string, next: string): string {
  const a = sanitizeStudioCss(base);
  const b = sanitizeStudioCss(next);
  const imports = [...a.imports, ...b.imports.filter((i) => !a.imports.includes(i))];
  return [...imports, a.css, b.css].filter(Boolean).join("\n\n");
}

/* ----------------------------- cursor choreography ---------------------------- */

const PAGE_ROOT = "[data-design-select-root]";

const STYLE_KEYS = ["color", "background-color", "font-family", "font-size", "font-weight", "line-height", "padding", "margin", "border", "border-radius", "display", "gap"];

/** Nearest element worth targeting: one with a design hook, inside the page (not Studio UI). */
export function pickableElement(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  if (target.closest("[data-studio-ui], [data-design-select-ui], .fw-welcome")) return null;
  const root = target.closest(PAGE_ROOT);
  if (!root) return null;
  const hooked = target.closest("[data-design-id]");
  return hooked && root.contains(hooked) ? hooked : null;
}

export function selectionFromElement(el: Element): StudioSelection {
  const styles: Record<string, string> = {};
  const computed = window.getComputedStyle(el);
  for (const key of STYLE_KEYS) styles[key] = computed.getPropertyValue(key);
  const id = el.getAttribute("data-design-id") ?? el.tagName.toLowerCase();
  return {
    id,
    label: friendlyLabel(el),
    tag: el.tagName.toLowerCase(),
    text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140) || undefined,
    styles,
    selector: el.hasAttribute("data-design-id") ? `[data-design-id="${id.replace(/"/g, '\\"')}"]` : id,
  };
}

export function friendlyLabel(el: Element): string {
  const id = el.getAttribute("data-design-id");
  if (id) {
    const parts = id.split(".");
    const head = parts[0].replace(/^./, (c) => c.toUpperCase());
    const rest = parts.slice(1).filter((p) => !/^[a-z0-9-]{8,}$/.test(p) && !/^\d+$/.test(p));
    return [head, ...rest].join(" · ");
  }
  if (el.id === "locked-resume") return "Portfolio";
  if (el.classList.contains("site-header")) return "Header";
  if (el === document.body) return "Page";
  return `<${el.tagName.toLowerCase()}>`;
}

function isVisibleTarget(el: Element): boolean {
  if (el.closest("[data-studio-ui]")) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 2 && rect.height > 2;
}

function findTarget(selector: string): Element | null {
  const s = selector.trim();
  if (!s) return null;
  if (/^(html|body|:root)\b/i.test(s) && !/\s/.test(s)) {
    return document.querySelector("#locked-resume") ?? document.body;
  }
  const candidates = [s];
  const parts = s.split(/\s+(?![^[]*\])/);
  for (let n = parts.length - 1; n >= 1; n -= 1) candidates.push(parts.slice(0, n).join(" "));
  for (const candidate of candidates) {
    try {
      const all = Array.from(document.querySelectorAll(candidate)).filter(isVisibleTarget);
      if (!all.length) continue;
      const inView = all.find((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 80 && r.top < window.innerHeight - 40;
      });
      return inView ?? all[0];
    } catch {
      // invalid selector for querySelector (e.g. :has in old browsers) — try a shorter one
    }
  }
  return null;
}

/* --------------------------------- provider --------------------------------- */

export function StudioProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => (typeof window === "undefined" ? null : loadStored()));
  const [view, setViewState] = useState<StudioView>("closed");
  const [versions, setVersions] = useState<StudioVersion[]>(initial?.versions ?? [EMPTY]);
  const [index, setIndex] = useState(initial?.index ?? 0);
  const [messages, setMessages] = useState<StudioMessage[]>(initial?.messages ?? []);
  const [running, setRunning] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selection, setSelection] = useState<StudioSelection | null>(null);
  const [publishState, setPublishState] = useState<PublishState>({ status: "idle" });
  const [tool, setTool] = useState<StudioTool>("select");
  const [focusKey, setFocusKey] = useState(0);
  const [published, setPublished] = useState<PublishedRecord | null>(initial?.published ?? null);
  const [showEditsInView, setShowEditsInView] = useState(true);
  const [cursor, setCursor] = useState<AiCursorState>({
    visible: false,
    x: 0,
    y: 0,
    bubble: null,
    frame: null,
    clickKey: 0,
  });

  const abortRef = useRef<AbortController | null>(null);
  const selectedRef = useRef<StudioSelection | null>(null);
  useEffect(() => {
    selectedRef.current = selection;
  }, [selection]);
  const queueRef = useRef<string[]>([]);
  const firstRuleRef = useRef(false);
  const wanderRef = useRef(0);
  const lastUserScrollRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);

  const current = versions[index] ?? EMPTY;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ versions, index, messages, published }));
    } catch {
      // storage full / disabled — draft just won't persist
    }
  }, [versions, index, messages, published]);

  const hasDraft = current.css.trim().length > 0;
  const hasUnpublished = hasDraft && current.css.trim() !== (published?.css.trim() ?? "");
  // Once a publish is live, the site already contains those styles — no need to layer them locally.
  const draftIsLive = Boolean(published?.live) && !hasUnpublished;

  // Apply the draft while editing; in View mode keep showing it ("just for you") unless hidden or already live.
  const currentStyle = useMemo(() => styleTextFor(current.css), [current.css]);
  useEffect(() => {
    if (view === "closed" && (!showEditsInView || draftIsLive)) {
      applyStudioStyle(null);
      return;
    }
    applyStudioStyle(preview ?? (currentStyle || null));
  }, [view, preview, currentStyle, showEditsInView, draftIsLive]);

  // After publishing, poll the live site until the new CSS shows up.
  useEffect(() => {
    if (!published || published.live || published.gaveUp) return;
    let cancelled = false;
    const marker = studioDeployMarker(published.id);
    const check = async () => {
      if (Date.now() - published.at > DEPLOY_WAIT_MS) {
        setPublished((prev) => (prev && prev.id === published.id ? { ...prev, gaveUp: true } : prev));
        return;
      }
      if (await isStudioPublishLive(marker)) {
        if (!cancelled) setPublished((prev) => (prev && prev.id === published.id ? { ...prev, live: true } : prev));
      }
    };
    void check();
    const timer = window.setInterval(check, 20_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [published]);

  useEffect(() => {
    document.body.classList.toggle("studio-open", view === "open");
    return () => document.body.classList.remove("studio-open");
  }, [view]);

  useEffect(() => {
    const mark = () => {
      lastUserScrollRef.current = Date.now();
    };
    window.addEventListener("wheel", mark, { passive: true });
    window.addEventListener("touchmove", mark, { passive: true });
    window.addEventListener("keydown", mark);
    return () => {
      window.removeEventListener("wheel", mark);
      window.removeEventListener("touchmove", mark);
      window.removeEventListener("keydown", mark);
    };
  }, []);

  const moveCursorTo = useCallback((el: Element, bubble: string | null, click: boolean) => {
    const rect = el.getBoundingClientRect();
    const userBusy = Date.now() - lastUserScrollRef.current < 3000;
    const offscreen = rect.bottom < 72 || rect.top > window.innerHeight - 40;
    if (offscreen && !userBusy && el.closest(PAGE_ROOT)) {
      const targetY = window.scrollY + rect.top - window.innerHeight * 0.35;
      window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
    }
    const pageTop = rect.top + window.scrollY;
    const pageLeft = rect.left + window.scrollX;
    const isHuge = rect.height > window.innerHeight * 0.9 || el === document.body;
    const x = pageLeft + Math.min(Math.max(rect.width * 0.18, 18), 140);
    const y = pageTop + Math.min(Math.max(rect.height * 0.45, 10), isHuge ? 60 : 48);
    setCursor((prev) => ({
      visible: true,
      x,
      y,
      bubble,
      frame: isHuge
        ? null
        : { top: pageTop - 4, left: pageLeft - 4, width: rect.width + 8, height: rect.height + 8, label: friendlyLabel(el) },
      clickKey: click ? prev.clickKey + 1 : prev.clickKey,
    }));
  }, []);

  // Cursor loop while the AI works: visit each rule's element as it streams in; wander until the first one.
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const next = queueRef.current.shift();
      if (next) {
        const el = findTarget(next);
        if (el) {
          moveCursorTo(el, `Styling ${friendlyLabel(el)}`, true);
          return;
        }
      }
      if (!firstRuleRef.current) {
        const sections = Array.from(
          document.querySelectorAll("#locked-resume > header, #locked-resume > section, .site-header"),
        ).filter(isVisibleTarget);
        const visible = sections.filter((s) => {
          const r = s.getBoundingClientRect();
          return r.bottom > 80 && r.top < window.innerHeight;
        });
        const pool = visible.length ? visible : sections;
        if (pool.length) {
          const el = pool[wanderRef.current % pool.length];
          wanderRef.current += 1;
          moveCursorTo(el, null, false);
        }
      }
    };
    tick();
    const timer = window.setInterval(tick, 700);
    return () => window.clearInterval(timer);
  }, [running, moveCursorTo]);

  const hideCursorSoon = useCallback((bubble: string | null) => {
    setCursor((prev) => ({ ...prev, bubble, frame: null }));
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setCursor((prev) => ({ ...prev, visible: false, bubble: null, frame: null }));
    }, 2200);
  }, []);

  const setView = useCallback((next: StudioView) => setViewState(next), []);
  const toggle = useCallback(() => setViewState((v) => (v === "closed" ? "open" : "closed")), []);

  const send = useCallback(
    async (raw: string, options?: { selection?: StudioSelection | null }) => {
      const prompt = raw.trim();
      if (!prompt || running) return;
      const selection = options && options.selection !== undefined ? options.selection : selectedRef.current;
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);

      const base = current;
      const history = messages
        .filter((m) => m.role !== "error")
        .slice(-8)
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.text }));
      const userMessage: StudioMessage = {
        id: uid(),
        role: "user",
        text: prompt,
        note: selection ? selection.label : undefined,
      };
      setMessages((prev) => [...prev, userMessage]);
      setRunning(true);
      setPlan(null);
      setPublishState({ status: "idle" });
      queueRef.current = selection ? [selection.selector] : [];
      firstRuleRef.current = Boolean(selection);
      wanderRef.current = 0;

      const controller = new AbortController();
      abortRef.current = controller;
      let appliedBlocks = 0;

      try {
        const result = await streamStudioEdit(
          {
            prompt,
            draftCss: base.css,
            history,
            outline: collectOutline(),
            baseCss: collectBaseCss(),
            selected: selection
              ? { id: selection.id, tag: selection.tag, text: selection.text, styles: selection.styles }
              : null,
            viewport: { width: window.innerWidth, height: window.innerHeight },
          },
          {
            onText: (text) => {
              const parsed = parseStudioResponse(text);
              if (parsed.plan) {
                const planText = parsed.plan;
                setPlan(planText);
                setCursor((prev) => (prev.bubble ? prev : { ...prev, bubble: planText }));
              }
              if (!parsed.partialCss) return;
              const { blocks, statements } = splitTopLevelBlocks(stripCssComments(parsed.partialCss));
              if (blocks.length <= appliedBlocks) return;
              const fresh = blocks.slice(appliedBlocks);
              appliedBlocks = blocks.length;
              const completeCss = blocks.map((b) => `${b.prelude} {${b.body}}`).join("\n");
              // Quote-aware split keeps Google Fonts URLs (which contain ";") intact.
              const importLines = statements.filter((statement) => /^@import\b/i.test(statement));
              setPreview(combineStyleText(base.css, [...importLines, completeCss].join("\n")));
              firstRuleRef.current = true;
              const freshCss = fresh.map((b) => `${b.prelude} {${b.body}}`).join("\n");
              for (const selector of selectorsFromCss(freshCss).slice(0, 3)) {
                if (!queueRef.current.includes(selector)) queueRef.current.push(selector);
              }
              if (queueRef.current.length > 6) queueRef.current = queueRef.current.slice(-6);
            },
          },
          controller.signal,
        );

        setPreview(null);
        if (!result.unchanged && result.css.trim() !== base.css.trim()) {
          const version: StudioVersion = { css: result.css, prompt, reply: result.reply, at: Date.now() };
          setVersions((prev) => [...prev.slice(0, index + 1), version].slice(-40));
          setIndex((i) => Math.min(i + 1, 39));
        }
        const note = result.removed?.length
          ? `Skipped ${result.removed.length} rule${result.removed.length === 1 ? "" : "s"} that would hide or rewrite facts.`
          : result.truncated
            ? "That one was long — some of the last rules may be missing."
            : undefined;
        setMessages((prev) => [...prev, { id: uid(), role: "assistant", text: result.reply, note }]);
        hideCursorSoon("Done ✓");
      } catch (error) {
        setPreview(null);
        const message = error instanceof StudioError ? error.message : "Something went wrong — try again.";
        if (!(error instanceof StudioError && error.code === "aborted")) {
          setMessages((prev) => [...prev, { id: uid(), role: "error", text: message }]);
        }
        hideCursorSoon(null);
      } finally {
        abortRef.current = null;
        queueRef.current = [];
        setRunning(false);
        setPlan(null);
      }
    },
    [current, index, messages, running, hideCursorSoon],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const goTo = useCallback(
    (i: number) => {
      if (running) return;
      setIndex(Math.max(0, Math.min(versions.length - 1, i)));
    },
    [running, versions.length],
  );
  const focusComposer = useCallback(() => {
    setViewState("open");
    setFocusKey((k) => k + 1);
  }, []);

  const undo = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const redo = useCallback(() => setIndex((i) => Math.min(versions.length - 1, i + 1)), [versions.length]);
  const reset = useCallback(() => {
    if (current.css === "") return;
    setVersions((prev) => [...prev.slice(0, index + 1), { css: "", prompt: "Reset", at: Date.now() }]);
    setIndex(index + 1);
  }, [current.css, index]);

  const publish = useCallback(
    async (contributorName: string) => {
      if (!current.css.trim()) return;
      setPublishState({ status: "publishing" });
      const prompts = versions
        .slice(1, index + 1)
        .map((v) => v.prompt)
        .filter((p): p is string => Boolean(p) && p !== "Reset");
      const summary = prompts.length ? prompts.slice(-3).join(" · ").slice(0, 150) : "Studio design";
      try {
        const result = await publishStudio({ css: current.css, contributorName, summary, clientId: studioClientId() });
        setPublished({ id: result.id, css: current.css, at: Date.now(), commitUrl: result.prUrl ?? result.commitUrl, live: false });
        setShowEditsInView(true);
        setPublishState({ status: "done", result });
      } catch (error) {
        setPublishState({
          status: "error",
          message: error instanceof Error ? error.message : "Publish failed.",
        });
      }
    },
    [current.css, index, versions],
  );

  const value = useMemo<StudioContextValue>(
    () => ({
      view,
      setView,
      toggle,
      versions,
      index,
      current,
      canUndo: index > 0 && !running,
      canRedo: index < versions.length - 1 && !running,
      undo,
      redo,
      reset,
      messages,
      running,
      plan,
      send,
      stop,
      goTo,
      tool,
      setTool,
      focusKey,
      focusComposer,
      selection,
      setSelection,
      publish,
      publishState,
      hasDraft,
      hasUnpublished,
      published,
      showEditsInView,
      setShowEditsInView,
    }),
    [view, setView, toggle, versions, index, current, running, undo, redo, reset, messages, plan, send, stop, goTo, tool, focusKey, focusComposer, selection, publish, publishState, hasDraft, hasUnpublished, published, showEditsInView],
  );

  return (
    <StudioContext.Provider value={value}>
      {children}
      {view !== "closed" ? createPortal(<AiCursor state={cursor} />, document.body) : null}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used within StudioProvider");
  return ctx;
}
