"use client";

import Link from "next/link";
import { useDesignChanges } from "@/components/design/DesignChangesProvider";
import { useDesignMode } from "@/components/design/DesignModeContext";
import { useDesignWorkspace } from "@/components/design/DesignWorkspaceProvider";
import { useStudio } from "@/components/studio/StudioProvider";
import { Button } from "@/components/ui/button";
import { WeeklyResetTimer } from "@/components/community/WeeklyResetTimer";
import { formatCooldownRemaining } from "@/lib/merge-cooldown";
import { useMergeCooldown } from "@/lib/use-merge-cooldown";
import { isDraftPreviewEmbed } from "@/lib/draft-preview";

function DesignCursorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.2 2.1 12.4 8.2a.45.45 0 0 1 0 .76L3.2 14.9V2.1Z" fill="currentColor" />
      <rect
        x="8.5"
        y="8.5"
        width="5.5"
        height="5.5"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="none"
      />
    </svg>
  );
}

export function SiteHeader() {
  const { isDesignMode, toggleDesignMode } = useDesignMode();
  const studio = useStudio();
  const switchOn = isDesignMode || studio.view !== "closed";
  function handleSwitch() {
    // Build mode (in-browser WebContainer) is the old "design" mode; the switch exits it.
    if (isDesignMode) {
      toggleDesignMode();
      return;
    }
    studio.toggle();
  }
  const { isAgentBusy } = useDesignChanges();
  const {
    isBooting,
    status,
    changes,
    publish,
    publishStatus,
    showLivePreview,
    commitUrl,
  } = useDesignWorkspace();
  const { active: mergeCooldownActive, remainingMs } = useMergeCooldown();
  const designDisabled = isDraftPreviewEmbed() || mergeCooldownActive;
  const designLockedOn = isAgentBusy && isDesignMode;

  const showHeaderPublish =
    isDesignMode &&
    !designDisabled &&
    changes.length > 0 &&
    (status === "ready_to_publish" ||
      publishStatus === "publishing" ||
      publishStatus === "deploying" ||
      publishStatus === "deployed" ||
      publishStatus === "published");

  const publishWaitingForPreview = showHeaderPublish && !showLivePreview && publishStatus !== "published" && publishStatus !== "deployed";

  const publishLabel =
    publishStatus === "publishing"
      ? "Publishing…"
      : publishStatus === "deploying"
        ? "Deploying…"
        : publishStatus === "deployed"
          ? "Deployed ✓"
          : publishStatus === "published" && commitUrl
            ? "View on GitHub"
            : publishWaitingForPreview
              ? "Waiting for preview…"
              : "Publish to GitHub";

  const publishTitle =
    publishWaitingForPreview
      ? "Wait for the live preview to finish loading before publishing"
      : publishStatus === "publishing"
        ? "Committing your styling changes to GitHub"
        : publishStatus === "deploying"
          ? "Cloudflare is deploying your commit to popped.dev"
          : publishStatus === "deployed"
            ? "Your changes are live — reloading…"
            : publishStatus === "published" && commitUrl
              ? "Open your commit on GitHub"
              : "Commit your styling changes to GitHub and deploy to popped.dev";

  async function handleHeaderPublish() {
    if (publishStatus === "published" && commitUrl) {
      window.open(commitUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (changes.length === 0 || publishStatus === "publishing") return;
    try {
      await publish();
    } catch {
      // error stored on workspace
    }
  }

  return (
    <header
      className="site-header"
      data-design-id="site-header"
      data-source-file="src/components/SiteHeader.tsx"
      data-design-select-ui
    >
      <Link href="/" className="site-header-wordmark">
        <span className="fx-logo" aria-hidden="true" />
        popped.dev
      </Link>

      <div className="site-header-actions">
        <WeeklyResetTimer />
        {showHeaderPublish ? (
          <Button
            type="button"
            size="sm"
            className="site-header-publish-btn"
            data-design-select-ui
            title={publishTitle}
            disabled={
              publishStatus === "publishing" ||
              publishStatus === "deploying" ||
              publishStatus === "deployed" ||
              publishWaitingForPreview
            }
            onClick={() => void handleHeaderPublish()}
          >
            {publishLabel}
          </Button>
        ) : null}
        {designDisabled ? (
          <span
            className="site-header-design-locked"
            title={
              mergeCooldownActive
                ? "Wait before publishing again after your last merge"
                : "Design changes are disabled in preview embed"
            }
          >
            {mergeCooldownActive
              ? `New design in ${formatCooldownRemaining(remainingMs)}`
              : "Review only"}
          </span>
        ) : designLockedOn ? (
          <span
            className="site-header-design-locked"
            title="Design mode stays on while the agent is working"
          >
            Agent working…
          </span>
        ) : (
        <div className="fx-mode" role="group" aria-label="Mode">
          <button
            type="button"
            className="fx-mode-opt"
            aria-pressed={!switchOn}
            onClick={() => {
              if (switchOn) handleSwitch();
            }}
          >
            View
          </button>
          <button
            type="button"
            className={`fx-mode-opt${isBooting ? " fx-mode-opt--loading" : ""}`}
            aria-pressed={switchOn}
            aria-label="Design mode"
            onClick={() => {
              if (!switchOn) handleSwitch();
            }}
          >
            <DesignCursorIcon />
            {isDesignMode ? "Build" : "Design"}
          </button>
        </div>
        )}
      </div>
    </header>
  );
}
