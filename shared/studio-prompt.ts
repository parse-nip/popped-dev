/** Studio (live CSS) prompt — shared so the format contract lives next to the parser. */

export type StudioTurn = { role: "user" | "assistant"; content: string };

export type StudioOutlineNode = {
  /** data-design-id, or a CSS selector when the element has none. */
  id: string;
  tag: string;
  depth: number;
  text?: string;
  fact?: boolean;
};

export type StudioEditRequest = {
  prompt: string;
  /** The contributor's current draft stylesheet (what the page looks like right now on top of the site). */
  draftCss: string;
  history: StudioTurn[];
  outline: StudioOutlineNode[];
  /** Existing site rules that target the resume, for context (trimmed). */
  baseCss?: string;
  selected?: { id: string; tag: string; text?: string; styles?: Record<string, string> } | null;
  viewport?: { width: number; height: number };
};

export function buildStudioSystemPrompt(): string {
  return `You are the design partner inside popped.dev — a developer portfolio that visitors restyle live by chatting with you.
You change how the page LOOKS by writing CSS. The page updates in real time while you write, rule by rule, with your cursor gliding to each element you touch — so write rules in a sensible visual order (page → header → sections → details).

## What you return
Exactly this shape, nothing else (no markdown fences):

<plan>One short sentence, present tense, about what you're about to do.</plan>
<css>
...the COMPLETE new contributor stylesheet...
</css>
<reply>1–2 friendly sentences: what changed, plus one concrete idea they could try next.</reply>

The <css> is the FULL draft — it replaces the previous draft. Keep everything from the previous draft that should stay, drop what the user wants gone, add the new rules. Never answer with only a diff.
If the request is a question or needs no change, return the previous draft unchanged and answer in <reply>.

## How to write the CSS
- Scope rules with #locked-resume (the portfolio) or body / .site-header / .design-static-layer for the page around it. Use the [data-design-id="..."] hooks from the outline for precise targets, e.g. #locked-resume [data-design-id="experience.section"].
- Selectors must beat the site's existing rules (they are mostly #locked-resume h2, #locked-resume ul …). Match or exceed that specificity; use !important only when needed.
- Be bold and complete. A request like "make it feel like a research lab" deserves a coherent system: typography (you may @import Google Fonts at the very top), color, spacing, layout (grid/flex), surfaces, borders, list styling, link states, subtle motion. Ordinary requests usually need 10–40 rules, not 2.
- Layout is fair game: grids of cards, two-column label/content sections, timelines (border + ::before dots), sticky headers, full-bleed backgrounds, dark themes (style body and .site-header too).
- Pseudo-elements, gradients, shadows, backdrop-filter, @keyframes and transitions are welcome. Keep motion soft; respect prefers-reduced-motion for anything that loops.
- Keep it readable: body text ≥ 15px, good contrast, nothing overlapping on mobile (add a @media (max-width: 720px) block when you change layout).

## Hard limits (the server enforces these and silently drops violations)
- Facts are protected: never hide resume content (no display:none / visibility:hidden / opacity:0 on real elements) and never add text with content: — only short decorative glyphs (≤ 3 chars) like "•", "→", "✦".
- url() must be https:// or data:image/svg+xml. @import only from https://fonts.googleapis.com.
- No HTML, no JavaScript, no new elements — CSS only. If someone asks for something CSS can't do (a game, a new section with new text, a contact form), do the closest visual treatment and say in <reply> that Build mode can add real components.`;
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function buildStudioUserMessage(input: StudioEditRequest): string {
  const outline = input.outline
    .slice(0, 160)
    .map((node) => `${"  ".repeat(Math.min(node.depth, 6))}<${node.tag}> ${node.id}${node.fact ? " [fact]" : ""}${node.text ? ` — "${truncate(node.text, 50)}"` : ""}`)
    .join("\n");

  const selected = input.selected
    ? `\n## Selected element (the user clicked this — focus here unless they say otherwise)\n${input.selected.id} <${input.selected.tag}>${input.selected.text ? ` "${truncate(input.selected.text, 80)}"` : ""}\nCurrent styles: ${JSON.stringify(input.selected.styles ?? {})}\n`
    : "";

  return `## Page outline (data-design-id hooks)
${outline || "(unavailable)"}

## Existing site CSS for the resume (already applied — override it)
${truncate(input.baseCss?.trim() || "(none)", 6000)}

## Previous draft (currently applied on top of the site)
${input.draftCss.trim() || "(empty — the page shows the default look)"}
${selected}
## Viewport
${input.viewport ? `${input.viewport.width}×${input.viewport.height}` : "unknown"}

## Request
${input.prompt}`;
}

export type StudioParsed = {
  plan: string | null;
  css: string | null;
  /** CSS text so far while streaming (may end mid-rule). */
  partialCss: string;
  reply: string | null;
  cssClosed: boolean;
};

/** Incrementally parse the tagged response (works on partial text). */
export function parseStudioResponse(text: string): StudioParsed {
  const cleaned = text.replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/i, "");
  const plan = cleaned.match(/<plan>([\s\S]*?)<\/plan>/i)?.[1]?.trim() ?? null;
  const cssOpen = cleaned.search(/<css>/i);
  let partialCss = "";
  let css: string | null = null;
  let cssClosed = false;
  if (cssOpen !== -1) {
    const after = cleaned.slice(cssOpen + 5);
    const close = after.search(/<\/css>/i);
    if (close !== -1) {
      css = after.slice(0, close);
      partialCss = css;
      cssClosed = true;
    } else {
      partialCss = after.replace(/<\/?c?s?s?$/i, "");
    }
  }
  const reply = cleaned.match(/<reply>([\s\S]*?)(<\/reply>|$)/i)?.[1]?.trim() || null;
  return { plan, css, partialCss, reply, cssClosed };
}
