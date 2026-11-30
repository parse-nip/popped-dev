"use client";

import { useEffect, type ReactNode } from "react";
import { useStudio } from "@/components/studio/StudioProvider";

export const STUDIO_ICONS = {
  select: "M5 3.5 18.5 9.6l-6 1.9-1.9 6L5 3.5Z",
  hand: "M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-.5v-5a1.5 1.5 0 0 1 3 0V10m0-3.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.7-2.3L3.6 15a1.5 1.5 0 0 1 2.3-1.9L8 15",
  sparkle: "M12 3v3m0 12v3M3 12h3m12 0h3M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2L12 8.5Z",
  code: "m8.5 8-4 4 4 4m7-8 4 4-4 4m-2.5-11-2 14",
  eye: "M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 2.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z",
  undo: "M9 14 4.5 9.5 9 5M4.5 9.5H15a5 5 0 0 1 0 10h-2.5",
  redo: "m15 14 4.5-4.5L15 5m4.5 4.5H9a5 5 0 0 0 0 10h2.5",
} as const;

export function Glyph({ d, size = 18, stroke = 1.6 }: { d: string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function ToolButton({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`fx-tool${active ? " fx-tool--active" : ""}`}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      data-tip={shortcut ? `${label}  ${shortcut}` : label}
    >
      {children}
    </button>
  );
}

export function StudioToolbar({ codeOpen, onToggleCode }: { codeOpen: boolean; onToggleCode: () => void }) {
  const studio = useStudio();
  const { view, tool, setTool } = studio;

  useEffect(() => {
    if (view === "closed") return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (event.metaKey || event.ctrlKey || event.altKey) {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
          event.preventDefault();
          if (event.shiftKey) studio.redo();
          else studio.undo();
        }
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "v") setTool("select");
      else if (key === "h") setTool("hand");
      else if (key === "escape") studio.setSelection(null);
      else if (key === "/" || key === "enter") {
        event.preventDefault();
        studio.focusComposer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, setTool, studio]);

  if (view === "closed") return null;
  const previewing = view === "minimized";

  return (
    <div className="fx-toolbar" role="toolbar" aria-label="Design tools" data-studio-ui data-design-select-ui>
      <ToolButton label="Select" shortcut="V" active={!previewing && tool === "select"} onClick={() => { studio.setView("open"); setTool("select"); }}>
        <Glyph d={STUDIO_ICONS.select} />
      </ToolButton>
      <ToolButton label="Hand — use the page normally" shortcut="H" active={!previewing && tool === "hand"} onClick={() => { studio.setView("open"); setTool("hand"); }}>
        <Glyph d={STUDIO_ICONS.hand} />
      </ToolButton>
      <span className="fx-toolbar-sep" aria-hidden="true" />
      <ToolButton label="Ask AI" shortcut="/" onClick={studio.focusComposer}>
        <Glyph d={STUDIO_ICONS.sparkle} />
      </ToolButton>
      <ToolButton label="Undo" shortcut="⌘Z" disabled={!studio.canUndo} onClick={studio.undo}>
        <Glyph d={STUDIO_ICONS.undo} />
      </ToolButton>
      <ToolButton label="Redo" shortcut="⇧⌘Z" disabled={!studio.canRedo} onClick={studio.redo}>
        <Glyph d={STUDIO_ICONS.redo} />
      </ToolButton>
      <span className="fx-toolbar-sep" aria-hidden="true" />
      <ToolButton label="View CSS" active={codeOpen && !previewing} onClick={() => { studio.setView("open"); onToggleCode(); }}>
        <Glyph d={STUDIO_ICONS.code} />
      </ToolButton>
      <ToolButton label={previewing ? "Back to editing" : "Preview without panels"} active={previewing} onClick={() => studio.setView(previewing ? "open" : "minimized")}>
        <Glyph d={STUDIO_ICONS.eye} />
      </ToolButton>
    </div>
  );
}
