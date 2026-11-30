"use client";

import { useEffect, useRef, useState } from "react";
import { useStudio, type StudioMessage } from "@/components/studio/StudioProvider";
import { useDesignMode } from "@/components/design/DesignModeContext";
import { readContributorName, writeContributorName } from "@/lib/contributor-name";
import { contributorNameErrorMessage } from "@shared/contributor-name-validation";
import { AI_CURSOR_COLOR } from "@/components/studio/AiCursor";
import { Glyph, STUDIO_ICONS, StudioToolbar } from "@/components/studio/StudioToolbar";

const STARTERS = [
  { label: "Research lab notebook", prompt: "Make this feel like a research lab notebook" },
  { label: "Experience as a timeline", prompt: "Turn the experience section into a timeline" },
  { label: "Editorial magazine type", prompt: "Give it editorial, magazine-style typography" },
  { label: "Dark mode, soft glow", prompt: "Dark mode with a soft glow" },
  { label: "Projects as cards", prompt: "Make the projects a grid of cards" },
  { label: "Linear changelog", prompt: "Make it feel like a Linear changelog" },
];

const FOLLOW_UPS = ["More contrast", "Tighter spacing", "Add subtle motion", "Different font", "Bolder"];

const ICON = {
  chevron: "m7 10 5 5 5-5",
  close: "M18 6 6 18M6 6l12 12",
  reset: "M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3.5 8.5M3.5 4v4.5H8",
  target: "M12 3v3m0 12v3M3 12h3m12 0h3M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  send: "M12 19V5m-6 6 6-6 6 6",
  stop: "M8 8h8v8H8z",
  copy: "M9 9h10v10H9zM5 15V5h10",
  build: "M14.5 6.5 17.5 9.5M4 20l4.4-1L19 8.4a2.1 2.1 0 0 0-3-3L5.4 16 4 20Z",
  frame: "M8 4v16M16 4v16M4 8h16M4 16h16",
  lock: "M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z",
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Y";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

function timeAgo(at: number): string {
  if (!at) return "Original";
  const s = Math.max(1, Math.round((Date.now() - at) / 1000));
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function PublishPopover({ onClose }: { onClose: () => void }) {
  const { publish } = useStudio();
  const [name, setName] = useState(() => readContributorName());
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const result = writeContributorName(name);
    if (!result.ok) {
      setError(contributorNameErrorMessage(result.error));
      return;
    }
    onClose();
    void publish(result.name);
  }

  return (
    <form
      className="fx-popover"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <p className="fx-popover-title">Publish to popped.dev</p>
      <p className="fx-popover-body">Your styles ship to the live site with your name on them. Facts stay as they are.</p>
      <label className="fx-field-label" htmlFor="fx-credit">
        Credit
      </label>
      <input
        id="fx-credit"
        className="fx-input"
        value={name}
        autoFocus
        maxLength={80}
        placeholder="Your name or handle"
        onChange={(event) => {
          setName(event.target.value);
          setError(null);
        }}
      />
      {error ? <p className="fx-error">{error}</p> : null}
      <div className="fx-popover-actions">
        <button type="button" className="fx-btn fx-btn--secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="fx-btn fx-btn--primary">
          Publish
        </button>
      </div>
    </form>
  );
}

function Message({ message, userInitials }: { message: StudioMessage; userInitials: string }) {
  const isUser = message.role === "user";
  return (
    <div className={`fx-msg fx-msg--${message.role}`}>
      <span
        className="fx-msg-avatar"
        style={isUser ? undefined : { background: message.role === "error" ? "#F24822" : AI_CURSOR_COLOR }}
        aria-hidden="true"
      >
        {isUser ? userInitials : "AI"}
      </span>
      <div className="fx-msg-body">
        <div className="fx-msg-meta">
          <strong>{isUser ? "You" : message.role === "error" ? "Something went wrong" : "popped AI"}</strong>
          {isUser && message.note ? <span className="fx-tag">{message.note}</span> : null}
        </div>
        <p>{message.text}</p>
        {!isUser && message.note ? <p className="fx-msg-note">{message.note}</p> : null}
      </div>
    </div>
  );
}

function CssView() {
  const { current } = useStudio();
  const [copied, setCopied] = useState(false);
  return (
    <div className="fx-code">
      <div className="fx-code-head">
        <span>CSS</span>
        <button
          type="button"
          className="fx-icon-btn"
          aria-label="Copy CSS"
          disabled={!current.css}
          onClick={() => {
            void navigator.clipboard?.writeText(current.css);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? <span className="fx-copied">Copied</span> : <Glyph d={ICON.copy} size={15} />}
        </button>
      </div>
      <pre>{current.css || "/* No changes yet — ask the AI for a look. */"}</pre>
    </div>
  );
}

export function StudioPanel({ codeOpen, onToggleCode }: { codeOpen: boolean; onToggleCode: () => void }) {
  const studio = useStudio();
  const { setMode } = useDesignMode();
  const [input, setInput] = useState("");
  const [tab, setTab] = useState<"design" | "history">("design");
  const [publishing, setPublishing] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { view, messages, running, plan, selection, versions, index, publishState } = studio;
  const userInitials = initials(readContributorName());

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, running, plan, tab]);

  useEffect(() => {
    if (view === "open") window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [view, studio.focusKey, selection]);

  if (view !== "open") return null;

  function submit(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || running) return;
    setInput("");
    setTab("design");
    void studio.send(prompt);
  }

  const last = messages[messages.length - 1];
  const publishLabel = publishState.status === "publishing" ? "Publishing…" : "Publish";
  const publishUrl =
    publishState.status === "done" ? (publishState.result.prUrl ?? publishState.result.commitUrl) : null;

  return (
    <aside className="fx-panel" data-studio-ui data-design-select-ui aria-label="Design panel">
      {/* Top bar — like Figma's avatar row + Share */}
      <div className="fx-topbar">
        <div className="fx-avatars" title="You and popped AI are editing">
          <span className="fx-avatar fx-avatar--user">{userInitials}</span>
          <span className="fx-avatar" style={{ background: AI_CURSOR_COLOR }}>
            AI
          </span>
        </div>
        <div className="fx-topbar-actions">
          <button
            type="button"
            className="fx-btn fx-btn--primary fx-btn--sm"
            disabled={!studio.hasUnpublished || running || publishState.status === "publishing"}
            title={studio.hasUnpublished ? "Publish your changes to popped.dev" : "No unpublished changes"}
            onClick={() => setPublishing((v) => !v)}
          >
            {publishLabel}
          </button>
          <button type="button" className="fx-icon-btn" aria-label="Close design mode" onClick={() => studio.setView("closed")}>
            <Glyph d={ICON.close} size={16} />
          </button>
        </div>
        {publishing && studio.hasUnpublished ? <PublishPopover onClose={() => setPublishing(false)} /> : null}
      </div>

      <div className="fx-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "design"} className="fx-tab" onClick={() => setTab("design")}>
          Design
        </button>
        <button type="button" role="tab" aria-selected={tab === "history"} className="fx-tab" onClick={() => setTab("history")}>
          History
        </button>
        <span className="fx-tabs-meta">{index === 0 ? "Original" : `v${index}`}</span>
      </div>

      {publishState.status === "done" && publishUrl ? (
        <div className="fx-banner fx-banner--ok">
          <span>{studio.published?.live ? "Published and live." : "Published — deploying, only you see it until then."}</span>
          <a href={publishUrl} target="_blank" rel="noopener noreferrer">
            View commit
          </a>
        </div>
      ) : publishState.status === "error" ? (
        <div className="fx-banner fx-banner--error">{publishState.message}</div>
      ) : null}

      {/* Selection header — like "Frame ⌄" */}
      <div className="fx-section fx-section--head">
        <div className="fx-selection">
          <Glyph d={selection ? ICON.frame : ICON.target} size={14} />
          <span className="fx-selection-name">{selection ? selection.label : "Whole page"}</span>
          {selection ? (
            <button type="button" className="fx-chip-x" aria-label="Clear selection" onClick={() => studio.setSelection(null)}>
              <Glyph d={ICON.close} size={12} />
            </button>
          ) : null}
        </div>
        <div className="fx-section-tools">
          <button
            type="button"
            className={`fx-icon-btn${codeOpen ? " fx-icon-btn--on" : ""}`}
            aria-label="View CSS"
            aria-pressed={codeOpen}
            onClick={onToggleCode}
          >
            <Glyph d={STUDIO_ICONS.code} size={16} />
          </button>
          <button type="button" className="fx-icon-btn" aria-label="Start over" disabled={!studio.hasDraft || running} onClick={studio.reset}>
            <Glyph d={ICON.reset} size={15} />
          </button>
        </div>
      </div>

      <div className="fx-scroll" ref={listRef}>
        {codeOpen ? <CssView /> : null}

        {tab === "history" ? (
          <div className="fx-section">
            <p className="fx-section-title">Versions</p>
            <ul className="fx-list">
              {[...versions.keys()].reverse().map((i) => {
                const v = versions[i];
                return (
                  <li key={`${i}-${v.at}`}>
                    <button
                      type="button"
                      className={`fx-row${i === index ? " fx-row--active" : ""}`}
                      onClick={() => studio.goTo(i)}
                      disabled={running}
                    >
                      <span className="fx-row-dot" aria-hidden="true" />
                      <span className="fx-row-text">{i === 0 ? "Original site" : v.prompt ?? `Version ${i}`}</span>
                      <span className="fx-row-meta">{timeAgo(v.at)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <>
            {messages.length === 0 ? (
              <div className="fx-section fx-intro">
                <p className="fx-intro-title">Describe a look</p>
                <p className="fx-intro-body">
                  popped AI restyles the page live. Select an element first to focus it — right-click for quick actions.
                </p>
                <div className="fx-facts">
                  <Glyph d={ICON.lock} size={13} />
                  <span>Facts are protected — only presentation changes.</span>
                </div>
              </div>
            ) : (
              <div className="fx-thread">
                {messages.map((m) => (
                  <Message key={m.id} message={m} userInitials={userInitials} />
                ))}
                {running ? (
                  <div className="fx-msg fx-msg--status" aria-live="polite">
                    <span className="fx-msg-avatar fx-msg-avatar--pulse" style={{ background: AI_CURSOR_COLOR }} aria-hidden="true">
                      AI
                    </span>
                    <div className="fx-msg-body">
                      <div className="fx-msg-meta">
                        <strong>popped AI</strong>
                        <span className="fx-working">working</span>
                      </div>
                      <p>{plan ?? "Reading the page…"}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {!running && (messages.length === 0 || last?.role !== "user") ? (
              <div className="fx-section">
                <p className="fx-section-title">{messages.length === 0 ? "Try" : "Refine"}</p>
                {messages.length === 0 ? (
                  <ul className="fx-list">
                    {STARTERS.map((s) => (
                      <li key={s.label}>
                        <button type="button" className="fx-row" onClick={() => submit(s.prompt)}>
                          <Glyph d={STUDIO_ICONS.sparkle} size={15} />
                          <span className="fx-row-text">{s.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="fx-pills">
                    {FOLLOW_UPS.map((s) => (
                      <button key={s} type="button" className="fx-pill" onClick={() => submit(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="fx-composer">
        <div className="fx-field">
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            placeholder={selection ? `Change ${selection.label}…` : "Ask popped AI to redesign the page…"}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          {running ? (
            <button type="button" className="fx-send" onClick={studio.stop} aria-label="Stop">
              <Glyph d={ICON.stop} size={14} stroke={2} />
            </button>
          ) : (
            <button type="button" className="fx-send" onClick={() => submit()} disabled={!input.trim()} aria-label="Send">
              <Glyph d={ICON.send} size={15} stroke={2} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="fx-row fx-row--build"
          onClick={() => {
            studio.setView("closed");
            setMode("design");
          }}
        >
          <Glyph d={ICON.build} size={15} />
          <span className="fx-row-text">Build new components</span>
          <span className="fx-badge">Beta</span>
        </button>
      </div>
    </aside>
  );
}

/** Panel + floating toolbar (they share the CSS view toggle). */
export function StudioChrome() {
  const [codeOpen, setCodeOpen] = useState(false);
  const toggle = () => setCodeOpen((v) => !v);
  return (
    <>
      <StudioPanel codeOpen={codeOpen} onToggleCode={toggle} />
      <StudioToolbar codeOpen={codeOpen} onToggleCode={toggle} />
    </>
  );
}
