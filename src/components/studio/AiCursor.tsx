"use client";

import type { CSSProperties } from "react";

export type AiCursorState = {
  visible: boolean;
  /** Page coordinates (document space) of the arrow tip. */
  x: number;
  y: number;
  /** Short caption in a chat bubble next to the cursor (Figma "cursor chat"). */
  bubble: string | null;
  /** Element frame being worked on, in page coordinates. */
  frame: { top: number; left: number; width: number; height: number; label: string } | null;
  /** Brief press animation when a rule lands. */
  clickKey: number;
};

export const AI_CURSOR_NAME = "popped AI";
/** "Pink Panther" from the Figma Cursors community pack — distinct from the blue user selection. */
export const AI_CURSOR_COLOR = "#DD2590";

/** Arrow from the Figma Cursors community pack (stroke0 path), drawn with a white keyline. */
function Arrow({ color }: { color: string }) {
  return (
    <svg
      className="ai-cursor-arrow"
      width="26"
      height="26"
      viewBox="5 5 21 21"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11.8924 23.7113L7.33378 7.71982C7.0984 6.89409 7.95602 6.18106 8.73584 6.55413L23.8385 13.7792C24.6416 14.1634 24.5812 15.3159 23.7425 15.6131L17.5312 17.8139C17.3056 17.8938 17.1164 18.0511 16.9978 18.2574L13.7318 23.9361C13.2908 24.7029 12.1347 24.5616 11.8924 23.7113Z"
        fill={color}
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AiCursor({ state, color = AI_CURSOR_COLOR }: { state: AiCursorState; color?: string }) {
  const style = {
    "--ai-cursor-color": color,
    transform: `translate3d(${state.x}px, ${state.y}px, 0)`,
  } as CSSProperties;

  return (
    <>
      {state.frame ? (
        <div
          className="ai-cursor-frame"
          aria-hidden="true"
          style={
            {
              "--ai-cursor-color": color,
              top: state.frame.top,
              left: state.frame.left,
              width: state.frame.width,
              height: state.frame.height,
            } as CSSProperties
          }
        >
          <span className="ai-cursor-frame-label">{state.frame.label}</span>
          <i className="ai-cursor-handle ai-cursor-handle--tl" />
          <i className="ai-cursor-handle ai-cursor-handle--tr" />
          <i className="ai-cursor-handle ai-cursor-handle--bl" />
          <i className="ai-cursor-handle ai-cursor-handle--br" />
          <span className="ai-cursor-frame-size">
            {Math.round(state.frame.width - 8)} × {Math.round(state.frame.height - 8)}
          </span>
        </div>
      ) : null}
      <div
        className={`ai-cursor${state.visible ? " ai-cursor--visible" : ""}`}
        style={style}
        aria-hidden="true"
        data-design-select-ui
      >
        <div key={state.clickKey} className="ai-cursor-body">
          <Arrow color={color} />
          <span className="ai-cursor-pill">{AI_CURSOR_NAME}</span>
          {state.bubble ? <span className="ai-cursor-bubble">{state.bubble}</span> : null}
        </div>
      </div>
    </>
  );
}
