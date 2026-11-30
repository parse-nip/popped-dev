"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { friendlyLabel, useStudio } from "@/components/studio/StudioProvider";

type Box = { top: number; left: number; width: number; height: number; label: string };

const STYLE_KEYS = ["color", "background-color", "font-family", "font-size", "font-weight", "line-height", "padding", "margin", "border", "border-radius", "display", "gap"];

/** Nearest element worth targeting: one with a design hook, inside the page (not Studio UI). */
function pickable(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  if (target.closest("[data-studio-ui], [data-design-select-ui], .welcome-start")) return null;
  const root = target.closest("[data-design-select-root]");
  if (!root) return null;
  const hooked = target.closest("[data-design-id]");
  return hooked && root.contains(hooked) ? hooked : null;
}

function selectorFor(el: Element): string {
  const id = el.getAttribute("data-design-id");
  return id ? `[data-design-id="${id.replace(/"/g, '\\"')}"]` : el.tagName.toLowerCase();
}

function boxFor(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { top: r.top - 3, left: r.left - 3, width: r.width + 6, height: r.height + 6, label: friendlyLabel(el) };
}

export function StudioPicker() {
  const { view, running, selection, setSelection } = useStudio();
  const [hover, setHover] = useState<Box | null>(null);
  const [selectedBox, setSelectedBox] = useState<Box | null>(null);
  const active = view === "open" && !running;

  useEffect(() => {
    if (!active) return;
    let hovered: Element | null = null;
    const onMove = (event: MouseEvent) => {
      const el = pickable(event.target);
      if (el === hovered) return;
      hovered = el;
      setHover(el ? boxFor(el) : null);
    };
    const onScroll = () => {
      if (hovered) setHover(boxFor(hovered));
    };
    const onClick = (event: MouseEvent) => {
      const el = pickable(event.target);
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      const styles: Record<string, string> = {};
      const computed = window.getComputedStyle(el);
      for (const key of STYLE_KEYS) styles[key] = computed.getPropertyValue(key);
      const id = el.getAttribute("data-design-id") ?? el.tagName.toLowerCase();
      if (selection?.id === id) {
        setSelection(null);
        return;
      }
      setSelection({
        id,
        label: friendlyLabel(el),
        tag: el.tagName.toLowerCase(),
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140) || undefined,
        styles,
        selector: selectorFor(el),
      });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelection(null);
    };
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.body.classList.add("studio-picking");
    return () => {
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      document.body.classList.remove("studio-picking");
    };
  }, [active, selection, setSelection]);

  // Keep the selected element's frame glued to it.
  useEffect(() => {
    if (!selection || view !== "open") return;
    const update = () => {
      const el = document.querySelector(selection.selector);
      setSelectedBox(el ? boxFor(el) : null);
    };
    update();
    const timer = window.setInterval(update, 400);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [selection, view]);

  if (view !== "open") return null;

  return createPortal(
    <>
      {hover && active ? (
        <div className="studio-hover-box" style={{ top: hover.top, left: hover.left, width: hover.width, height: hover.height }}>
          <span>{hover.label}</span>
        </div>
      ) : null}
      {selectedBox && selection ? (
        <div
          className="studio-selected-box"
          style={{ top: selectedBox.top, left: selectedBox.left, width: selectedBox.width, height: selectedBox.height }}
        >
          <span>{selectedBox.label}</span>
        </div>
      ) : null}
    </>,
    document.body,
  );
}
