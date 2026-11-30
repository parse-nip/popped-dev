"use client";

import { DesignModeProvider } from "@/components/design/DesignModeContext";
import { DesignChangesProvider } from "@/components/design/DesignChangesProvider";
import { DesignWorkspaceProvider } from "@/components/design/DesignWorkspaceProvider";
import { DesignWorkspacePreview } from "@/components/design/DesignWorkspaceShell";
import { DesignStatusMessage } from "@/components/design/DesignStatusMessage";
import { AgentThoughtStream } from "@/components/design/AgentThoughtStream";
import { DesignModePreviewGuard } from "@/components/design/DesignModePreviewGuard";
import { DesignSelectLayer } from "@/components/design/DesignSelectLayer";
import { YourChangesTab } from "@/components/design/YourChangesTab";
import { SiteHeader } from "@/components/SiteHeader";
import { CommunityChrome } from "@/components/community/CommunityChrome";
import { ContributionAttributionLayer } from "@/components/community/ContributionAttributionLayer";
import { WelcomeIntro } from "@/components/community/WelcomeIntro";
import { LockedResume } from "@/components/locked/LockedResume";
import { DesignEmbedListener } from "@/components/design/DesignEmbedListener";
import { useDesignWorkspace } from "@/components/design/DesignWorkspaceProvider";
import { StudioProvider } from "@/components/studio/StudioProvider";
import { StudioChrome } from "@/components/studio/StudioPanel";
import { StudioPicker } from "@/components/studio/StudioPicker";
import { StudioViewBadge } from "@/components/studio/StudioViewBadge";

function HomeContent() {
  const { showLivePreview } = useDesignWorkspace();

  return (
    <>
      <DesignEmbedListener />
      <DesignModePreviewGuard />
      <div className="design-chrome">
        <SiteHeader />
        <DesignStatusMessage />
        <AgentThoughtStream />
      </div>
      <div className="design-stage">
        <CommunityChrome />
        <main
          className={`design-static-layer${showLivePreview ? " design-static-layer--hidden" : ""}`}
          data-design-select-root
        >
          <WelcomeIntro />
          <LockedResume />
        </main>
        <DesignWorkspacePreview />
      </div>
      <YourChangesTab />
      <DesignSelectLayer />
      <ContributionAttributionLayer />
      <StudioPicker />
      <StudioChrome />
      <StudioViewBadge />
    </>
  );
}

export function HomeShell() {
  return (
    <DesignModeProvider>
      <DesignWorkspaceProvider>
        <DesignChangesProvider>
          <StudioProvider>
            <HomeContent />
          </StudioProvider>
        </DesignChangesProvider>
      </DesignWorkspaceProvider>
    </DesignModeProvider>
  );
}
