"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStudio } from "@/components/studio/StudioProvider";

/**
 * View mode status for this visitor's own design (Figma-style toast, bottom center):
 * - unpublished edits → "Your edits · just for you" (+ show original / edit)
 * - published, deploy pending → "Publishing… only you can see this until it deploys"
 * - deploy detected → "Your design is live" (briefly)
 */
export function StudioViewBadge() {
  const { view, hasUnpublished, published, showEditsInView, setShowEditsInView, setView } = useStudio();
  const [justLive, setJustLive] = useState(false);
  // Draft state comes from localStorage; render only after hydration so server and client HTML match.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const wasPending = useRef(Boolean(published && !published.live));

  useEffect(() => {
    const pending = Boolean(published && !published.live && !published.gaveUp);
    if (wasPending.current && published?.live) {
      setJustLive(true);
      const timer = window.setTimeout(() => setJustLive(false), 6000);
      wasPending.current = pending;
      return () => window.clearTimeout(timer);
    }
    wasPending.current = pending;
  }, [published]);

  if (!mounted || view !== "closed") return null;

  const pending = Boolean(published && !published.live && !published.gaveUp);
  const stalled = Boolean(published && !published.live && published.gaveUp);
  if (!pending && !stalled && !hasUnpublished && !justLive) return null;

  return (
    <div className="fx-toast" role="status" data-studio-ui data-design-select-ui>
      {pending ? (
        <>
          <span className="fx-toast-dot fx-toast-dot--pending" aria-hidden="true" />
          <span>
            <strong>Publishing</strong> — only you can see this until it deploys
          </span>
          {published?.commitUrl ? (
            <a className="fx-toast-btn" href={published.commitUrl} target="_blank" rel="noopener noreferrer">
              Commit
            </a>
          ) : null}
        </>
      ) : stalled && !hasUnpublished ? (
        <>
          <span className="fx-toast-dot" aria-hidden="true" />
          <span>
            <strong>Published, not deployed yet</strong> · still just for you
          </span>
          {published?.commitUrl ? (
            <a className="fx-toast-btn" href={published.commitUrl} target="_blank" rel="noopener noreferrer">
              Commit
            </a>
          ) : null}
        </>
      ) : hasUnpublished ? (
        <>
          <span className="fx-toast-dot" aria-hidden="true" />
          <span>
            {showEditsInView ? (
              <>
                <strong>Your edits</strong> · just for you
              </>
            ) : (
              <>
                <strong>Original site</strong> · your edits are hidden
              </>
            )}
          </span>
          <button type="button" className="fx-toast-btn" onClick={() => setShowEditsInView(!showEditsInView)}>
            {showEditsInView ? "Show original" : "Show my edits"}
          </button>
        </>
      ) : (
        <>
          <span className="fx-toast-dot fx-toast-dot--live" aria-hidden="true" />
          <span>
            <strong>Your design is live</strong> — everyone sees it now
          </span>
        </>
      )}
      <button
        type="button"
        className="fx-toast-btn fx-toast-btn--primary"
        onClick={() => {
          setShowEditsInView(true);
          setView("open");
        }}
      >
        Edit
      </button>
    </div>
  );
}
