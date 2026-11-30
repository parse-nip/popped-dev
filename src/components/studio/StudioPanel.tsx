"use client";

import { useEffect, useRef, useState } from "react";
import { useStudio } from "@/components/studio/StudioProvider";
import { useDesignMode } from "@/components/design/DesignModeContext";
import { readContributorName, writeContributorName } from "@/lib/contributor-name";
import { contributorNameErrorMessage } from "@shared/contributor-name-validation";
import { AI_CURSOR_COLOR, AI_CURSOR_NAME } from "@/components/studio/AiCursor";

const STARTERS = [
  "Make this feel like a research lab",
  "Turn the experience into a timeline",
  "Editorial magazine typography",
  "Dark mode with a soft glow",
  "Make the projects a grid of cards",
  "Feel like a Linear changelog",
];

const FOLLOW_UPS = ["More contrast", "Tighter spacing", "Add subtle motion", "Try a different font", "Make it bolder"];

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  redo: "m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3",
  reset: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  close: "M18 6 6 18M6 6l12 12",
  minimize: "M5 12h14",
  send: "M12 19V5M5 12l7-7 7 7",
  stop: "M7 7h10v10H7z",
  target: "M12 2v4M12 18v4M2 12h4M18 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  build: "m14.7 6.3 3 3M4 20l4.5-1 10.2-10.2a2.1 2.1 0 0 0-3-3L5.5 16 4 20Z",
};

function PublishBox() {
  const { publish, publishState, hasDraft, running } = useStudio();
  const [name, setName] = useState(() => readContributorName());
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (publishState.status === "done") {
    const url = publishState.result.prUrl ?? publishState.result.commitUrl;
    return (
      <div className="studio-publish studio-publish--done">
        <span>Published — it will be live in a minute or two.</span>
        <a href={url} target="_blank" rel="noopener noreferrer">
          View on GitHub ↗
        </a>
      </div>
    );
  }

  function submit() {
    const result = writeContributorName(name);
    if (!result.ok) {
      setError(contributorNameErrorMessage(result.error));
      return;
    }
    setError(null);
    setAsking(false);
    void publish(result.name);
  }

  if (asking) {
    return (
      <form
        className="studio-publish studio-publish--ask"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor="studio-credit">Credit this design to</label>
        <div className="studio-publish-row">
          <input
            id="studio-credit"
            className="studio-input"
            value={name}
            autoFocus
            maxLength={80}
            placeholder="Your name or handle"
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
          />
          <button type="submit" className="studio-btn studio-btn--primary">
            Publish
          </button>
        </div>
        {error ? <p className="studio-publish-error">{error}</p> : null}
        <button type="button" className="studio-link" onClick={() => setAsking(false)}>
          Cancel
        </button>
      </form>
    );
  }

  return (
    <div className="studio-publish">
      {publishState.status === "error" ? <p className="studio-publish-error">{publishState.message}</p> : null}
      <button
        type="button"
        className="studio-btn studio-btn--primary studio-btn--block"
        disabled={!hasDraft || running || publishState.status === "publishing"}
        onClick={() => setAsking(true)}
        title={hasDraft ? "Ship this look to popped.dev" : "Make a change first"}
      >
        {publishState.status === "publishing" ? "Publishing…" : "Publish this design"}
      </button>
    </div>
  );
}

export function StudioPanel() {
  const studio = useStudio();
  const { setMode } = useDesignMode();
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { view, messages, running, plan, selection } = studio;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, running, plan]);

  useEffect(() => {
    if (view === "open") window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [view]);

  useEffect(() => {
    if (selection) inputRef.current?.focus();
  }, [selection]);

  if (view === "closed") return null;

  if (view === "minimized") {
    return (
      <div className="studio-mini" data-studio-ui data-design-select-ui>
        <span className="studio-mini-dot" style={{ background: AI_CURSOR_COLOR }} />
        <span>Previewing your design</span>
        <button type="button" className="studio-btn studio-btn--ghost" onClick={() => studio.setView("open")}>
          Keep editing
        </button>
      </div>
    );
  }

  function submit(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || running) return;
    setInput("");
    void studio.send(prompt);
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const showStarters = messages.length === 0;

  return (
    <aside className="studio-panel" data-studio-ui data-design-select-ui aria-label="Design studio">
      <header className="studio-panel-head">
        <div className="studio-panel-title">
          <span className="studio-avatar" style={{ background: AI_CURSOR_COLOR }} aria-hidden="true">
            ✦
          </span>
          <div>
            <strong>Studio</strong>
            <span className="studio-panel-sub">Redesign this page with {AI_CURSOR_NAME}</span>
          </div>
        </div>
        <div className="studio-panel-tools">
          <button type="button" className="studio-icon-btn" onClick={studio.undo} disabled={!studio.canUndo} aria-label="Undo" title="Undo">
            <Icon d={ICONS.undo} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={studio.redo} disabled={!studio.canRedo} aria-label="Redo" title="Redo">
            <Icon d={ICONS.redo} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={studio.reset} disabled={!studio.hasDraft || running} aria-label="Start over" title="Start over">
            <Icon d={ICONS.reset} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => studio.setView("minimized")} aria-label="Hide panel and preview" title="Hide panel">
            <Icon d={ICONS.minimize} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => studio.setView("closed")} aria-label="Close studio" title="Close">
            <Icon d={ICONS.close} />
          </button>
        </div>
      </header>

      <div className="studio-badges">
        <span className="studio-badge studio-badge--editable">✦ Presentation editable</span>
        <span className="studio-badge studio-badge--protected">
          <Icon d={ICONS.lock} size={12} /> Facts protected
        </span>
      </div>

      <div className="studio-thread" ref={listRef}>
        {showStarters ? (
          <div className="studio-empty">
            <p className="studio-empty-title">What should this page feel like?</p>
            <p className="studio-empty-body">
              Describe a vibe or click anything on the page to focus on it. Changes appear live — undo anytime.
            </p>
            <div className="studio-chips">
              {STARTERS.map((s) => (
                <button key={s} type="button" className="studio-chip" onClick={() => submit(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((m) => (
          <div key={m.id} className={`studio-msg studio-msg--${m.role}`}>
            {m.role === "user" && m.note ? <span className="studio-msg-context">◎ {m.note}</span> : null}
            <p>{m.text}</p>
            {m.role !== "user" && m.note ? <span className="studio-msg-note">{m.note}</span> : null}
          </div>
        ))}

        {running ? (
          <div className="studio-msg studio-msg--status" aria-live="polite">
            <span className="studio-typing" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <p>{plan ?? "Looking at the page…"}</p>
          </div>
        ) : null}

        {!running && lastAssistant && messages[messages.length - 1]?.role === "assistant" ? (
          <div className="studio-chips studio-chips--follow">
            {FOLLOW_UPS.map((s) => (
              <button key={s} type="button" className="studio-chip" onClick={() => submit(s)}>
                {s}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="studio-composer">
        {selection ? (
          <div className="studio-selection">
            <span>
              <Icon d={ICONS.target} size={13} /> {selection.label}
            </span>
            <button type="button" aria-label="Clear selection" onClick={() => studio.setSelection(null)}>
              ×
            </button>
          </div>
        ) : (
          <p className="studio-hint">Tip: click anything on the page to focus the AI on it.</p>
        )}
        <div className="studio-input-wrap">
          <textarea
            ref={inputRef}
            className="studio-textarea"
            rows={2}
            value={input}
            placeholder={selection ? `What should change about ${selection.label}?` : "Ask the AI to redesign the portfolio…"}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          {running ? (
            <button type="button" className="studio-send" onClick={studio.stop} aria-label="Stop">
              <Icon d={ICONS.stop} size={14} />
            </button>
          ) : (
            <button type="button" className="studio-send" onClick={() => submit()} disabled={!input.trim()} aria-label="Send">
              <Icon d={ICONS.send} size={15} />
            </button>
          )}
        </div>
      </div>

      <footer className="studio-foot">
        <PublishBox />
        <button
          type="button"
          className="studio-link"
          title="Runs the full site in your browser so the AI can add real components (slower to start)"
          onClick={() => {
            studio.setView("closed");
            setMode("design");
          }}
        >
          <Icon d={ICONS.build} size={13} /> Need new components? Open Build mode
        </button>
      </footer>
    </aside>
  );
}
