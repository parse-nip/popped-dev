"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  friendlyLabel,
  pickableElement,
  selectionFromElement,
  useStudio,
} from "@/components/studio/StudioProvider";

type Box = { top: number; left: number; width: number; height: number; label: string };
type Menu = { x: number; y: number; el: Element };

const QUICK_ACTIONS = [
  { label: "Make it stand out", prompt: "Make this element stand out more, while staying consistent with the rest of the page." },
  { label: "Simplify", prompt: "Simplify this element — less decoration, cleaner spacing and type." },
  { label: "Match the page style", prompt: "Restyle this element so it matches the visual style of the rest of the page." },
  { label: "Add subtle motion", prompt: "Add a subtle, tasteful hover/entrance motion to this element." },
];

function boxFor(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height, label: friendlyLabel(el) };
}

function Frame({ box, variant }: { box: Box; variant: "hover" | "selected" }) {
  return (
    <div
      className={`fx-frame fx-frame--${variant}`}
      style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
      aria-hidden="true"
    >
      <span className="fx-frame-label">{box.label}</span>
      {variant === "selected" ? (
        <>
          <i className="fx-handle fx-handle--tl" />
          <i className="fx-handle fx-handle--tr" />
          <i className="fx-handle fx-handle--bl" />
          <i className="fx-handle fx-handle--br" />
          <span className="fx-frame-size">
            {Math.round(box.width)} × {Math.round(box.height)}
          </span>
        </>
      ) : null}
    </div>
  );
}

export function StudioPicker() {
  const { view, running, selection, setSelection, tool, send, focusComposer } = useStudio();
  const [hover, setHover] = useState<Box | null>(null);
  const [selectedBox, setSelectedBox] = useState<Box | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const active = view === "open" && tool === "select" && !running;

  useEffect(() => {
    document.body.classList.toggle("studio-picking", active);
    if (!active) return;
    let hovered: Element | null = null;
    const onMove = (event: MouseEvent) => {
      const el = pickableElement(event.target);
      if (el === hovered) return;
      hovered = el;
      setHover(el ? boxFor(el) : null);
    };
    const onScroll = () => {
      if (hovered) setHover(boxFor(hovered));
    };
    const onLeave = () => {
      hovered = null;
      setHover(null);
    };
    const onClick = (event: MouseEvent) => {
      const el = pickableElement(event.target);
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      const next = selectionFromElement(el);
      setSelection(selection?.id === next.id ? null : next);
    };
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.body.classList.remove("studio-picking");
    };
  }, [active, selection, setSelection]);

  // Right-click menu on page elements (either tool).
  useEffect(() => {
    if (view !== "open") return;
    const onContext = (event: MouseEvent) => {
      const el = pickableElement(event.target);
      if (!el || running) return;
      event.preventDefault();
      setSelection(selectionFromElement(el));
      setMenu({ x: event.clientX, y: event.clientY, el });
    };
    document.addEventListener("contextmenu", onContext);
    return () => document.removeEventListener("contextmenu", onContext);
  }, [view, running, setSelection]);

  useEffect(() => {
    if (!menu) return;
    const close = (event: Event) => {
      if (event instanceof MouseEvent && menuRef.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(null);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // Keep the selected element's frame glued to it.
  useEffect(() => {
    if (!selection || view !== "open") return;
    const update = () => {
      const el = document.querySelector(selection.selector);
      setSelectedBox(el ? boxFor(el) : null);
    };
    update();
    const timer = window.setInterval(update, 300);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [selection, view]);

  if (view !== "open") return null;

  const menuStyle = menu
    ? {
        left: Math.min(menu.x, window.innerWidth - 248),
        top: Math.max(8, Math.min(menu.y, window.innerHeight - 352)),
      }
    : undefined;

  function runQuick(prompt: string) {
    if (!menu) return;
    const target = selectionFromElement(menu.el);
    setMenu(null);
    void send(prompt, { selection: target });
  }

  return createPortal(
    <>
      {hover && active && hover.label !== selection?.label ? <Frame box={hover} variant="hover" /> : null}
      {selectedBox && selection && !running ? <Frame box={selectedBox} variant="selected" /> : null}
      {menu ? (
        <div ref={menuRef} className="fx-menu" style={menuStyle} role="menu" data-studio-ui>
          <div className="fx-menu-title">{friendlyLabel(menu.el)}</div>
          <button
            type="button"
            role="menuitem"
            className="fx-menu-item"
            onClick={() => {
              setMenu(null);
              focusComposer();
            }}
          >
            <span>Ask AI about this…</span>
            <kbd>↵</kbd>
          </button>
          <div className="fx-menu-sep" />
          {QUICK_ACTIONS.map((action) => (
            <button key={action.label} type="button" role="menuitem" className="fx-menu-item" onClick={() => runQuick(action.prompt)}>
              <span>{action.label}</span>
            </button>
          ))}
          <div className="fx-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="fx-menu-item"
            onClick={() => {
              void navigator.clipboard?.writeText(selectionFromElement(menu.el).selector);
              setMenu(null);
            }}
          >
            <span>Copy selector</span>
            <kbd>⌘C</kbd>
          </button>
          <button
            type="button"
            role="menuitem"
            className="fx-menu-item"
            onClick={() => {
              setSelection(null);
              setMenu(null);
            }}
          >
            <span>Deselect</span>
            <kbd>Esc</kbd>
          </button>
        </div>
      ) : null}
    </>,
    document.body,
  );
}
