"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useStudio } from "@/components/studio/StudioProvider";
import { AI_CURSOR_COLOR, AI_CURSOR_NAME } from "@/components/studio/AiCursor";

export const WELCOME_DISMISSED_KEY = "popped.dev:welcome-dismissed";

function readWelcomeDismissed(): boolean {
  try {
    return localStorage.getItem(WELCOME_DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** Tiny canvas: a resume card, an AI selection frame, and the AI cursor. */
function WelcomeCanvas() {
  return (
    <div className="fw-canvas" aria-hidden="true">
      <div className="fw-card">
        <div className="fw-line fw-line--title" />
        <div className="fw-line fw-line--w70" />
        <div className="fw-target">
          <div className="fw-line fw-line--accent" />
          <div className="fw-line fw-line--w55" />
          <span className="fw-target-label">Experience</span>
          <i className="fw-h fw-h--tl" />
          <i className="fw-h fw-h--tr" />
          <i className="fw-h fw-h--bl" />
          <i className="fw-h fw-h--br" />
        </div>
        <div className="fw-line fw-line--w80" />
        <div className="fw-line fw-line--w40" />
      </div>
      <div className="fw-cursor" style={{ color: AI_CURSOR_COLOR }}>
        <svg width="22" height="22" viewBox="5 5 21 21" fill="none">
          <path
            d="M11.8924 23.7113L7.33378 7.71982C7.0984 6.89409 7.95602 6.18106 8.73584 6.55413L23.8385 13.7792C24.6416 14.1634 24.5812 15.3159 23.7425 15.6131L17.5312 17.8139C17.3056 17.8938 17.1164 18.0511 16.9978 18.2574L13.7318 23.9361C13.2908 24.7029 12.1347 24.5616 11.8924 23.7113Z"
            fill="currentColor"
            stroke="#fff"
            strokeWidth="1.6"
          />
        </svg>
        <span style={{ background: AI_CURSOR_COLOR }}>{AI_CURSOR_NAME}</span>
      </div>
      <div className="fw-lock">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z" />
        </svg>
        Facts protected
      </div>
    </div>
  );
}

function WelcomeIntroDialog() {
  const [open, setOpen] = useState(() => !readWelcomeDismissed());
  const studio = useStudio();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        try {
          localStorage.setItem(WELCOME_DISMISSED_KEY, "true");
        } catch {
          // ignore
        }
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function dismiss(startDesigning: boolean) {
    try {
      localStorage.setItem(WELCOME_DISMISSED_KEY, "true");
    } catch {
      // private mode — the intro just shows again next time
    }
    setOpen(false);
    if (startDesigning) studio.setView("open");
  }

  if (!open) return null;

  return createPortal(
    <div className="fw-welcome" onMouseDown={(event) => event.target === event.currentTarget && dismiss(false)}>
      <div className="fw-dialog" role="dialog" aria-modal="true" aria-labelledby="fw-title">
        <WelcomeCanvas />
        <div className="fw-copy">
          <h2 id="fw-title">Redesign this portfolio</h2>
          <p>
            Tell popped AI how it should look and watch it restyle the page live. The facts stay locked — only the
            presentation changes. Like it? Publish it with your name on it.
          </p>
        </div>
        <div className="fw-actions">
          <button type="button" className="fx-btn fx-btn--secondary" onClick={() => dismiss(false)}>
            Look around
          </button>
          <button type="button" className="fx-btn fx-btn--primary" onClick={() => dismiss(true)} autoFocus>
            Start designing
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function WelcomeIntro() {
  const mounted = useIsClient();
  if (!mounted) return null;
  return <WelcomeIntroDialog />;
}
