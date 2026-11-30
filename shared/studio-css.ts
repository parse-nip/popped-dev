/**
 * Studio (live CSS design mode) — shared CSS safety + streaming helpers.
 * Used by the browser (live preview while streaming) and the agent-api Worker (final check + publish).
 *
 * Rules: presentation only. Facts in experience.json can't be changed, and CSS must not be used to
 * hide them or inject fake text (long `content:` strings), load scripts, or pull from arbitrary hosts.
 */

export const STUDIO_CSS_MAX_BYTES = 48_000;
export const STUDIO_OVERRIDES_PATH = "src/app/design-overrides.css";

const ALLOWED_IMPORT_HOSTS = ["https://fonts.googleapis.com/", "https://fonts.bunny.net/"];

export type StudioCssResult = {
  /** Sanitized CSS without @import lines. */
  css: string;
  /** Allowed @import statements (font CSS only), each a full `@import url(...);` line. */
  imports: string[];
  /** Human-readable notes about anything dropped. */
  removed: string[];
};

export type CssBlock = {
  /** Text before `{` (selector list or at-rule prelude), trimmed. */
  prelude: string;
  /** Text between the outer braces. */
  body: string;
};

/** Strip CSS comments (keeps strings intact well enough for our generated CSS). */
export function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/**
 * Split CSS into complete top-level blocks. Returns the blocks plus any trailing incomplete text,
 * so a streaming parser can apply rules as soon as each closing brace arrives.
 */
export function splitTopLevelBlocks(css: string): { blocks: CssBlock[]; statements: string[]; rest: string } {
  const blocks: CssBlock[] = [];
  const statements: string[] = [];
  let depth = 0;
  let start = 0;
  let preludeEnd = -1;
  let paren = 0;
  let quote: string | null = null;

  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "(") {
      paren += 1;
    } else if (ch === ")") {
      paren = Math.max(0, paren - 1);
    } else if (ch === "{") {
      if (depth === 0) preludeEnd = i;
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth < 0) {
        // Stray brace — drop it and resync.
        depth = 0;
        start = i + 1;
        continue;
      }
      if (depth === 0) {
        blocks.push({
          prelude: css.slice(start, preludeEnd).trim(),
          body: css.slice(preludeEnd + 1, i),
        });
        start = i + 1;
      }
    } else if (ch === ";" && depth === 0 && paren === 0) {
      const statement = css.slice(start, i + 1).trim();
      if (statement) statements.push(statement);
      start = i + 1;
    }
  }

  return { blocks, statements, rest: depth === 0 && !quote ? css.slice(start).trim() : css.slice(start) };
}

const DANGEROUS_VALUE = /(expression\s*\(|javascript:|vbscript:|-moz-binding|behavior\s*:|@charset|<\/?\s*style|<\s*script)/i;
/** Other ways to make real content invisible (shrink, clip, push offscreen, filter away). */
const HIDE_PATTERNS: RegExp[] = [
  /^transform\s*:.*\bscale[xy3d]*\(\s*0*(\.0+)?\s*[,)]/i,
  /^(scale)\s*:\s*0*(\.0+)?\s*(!important)?$/i,
  /^(clip-path|clip)\s*:/i,
  /^(max-)?(height|width)\s*:\s*0(px|em|rem|%)?\s*(!important)?$/i,
  /^filter\s*:.*\bopacity\(\s*0*(\.0+)?%?\s*\)/i,
  /^font-size\s*:\s*[0-3](\.\d+)?px\s*(!important)?$/i,
  /^(left|right|top|bottom|text-indent|margin(-\w+)?|inset(-\w+)?|translate)\s*:.*-\d{4,}(\.\d+)?px/i,
  /^(left|right|top|bottom|text-indent|margin(-\w+)?|inset(-\w+)?|translate)\s*:.*-\d{3,}(\.\d+)?(vw|vh|%)/i,
  /^transform\s*:.*translate[xy3d]*\([^)]*-\d{4,}(\.\d+)?px/i,
];

const HIDE_DECLARATION = /^(display\s*:\s*none|visibility\s*:\s*(hidden|collapse)|opacity\s*:\s*0*(\.0+)?\s*(!important)?$|font-size\s*:\s*0(px|em|rem)?\s*(!important)?$)/i;

function splitDeclarations(body: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ";" && depth === 0) {
      out.push(body.slice(start, i));
      start = i + 1;
    }
  }
  out.push(body.slice(start));
  return out.map((d) => d.trim()).filter(Boolean);
}

function urlIsAllowed(raw: string): boolean {
  const value = raw.trim().replace(/^['"]|['"]$/g, "").trim();
  if (value.startsWith("https://")) return true;
  if (/^data:image\/(svg\+xml|png|gif|webp|jpeg)[;,]/i.test(value)) return true;
  if (value.startsWith("#")) return true; // SVG fragment refs
  return false;
}

function contentIsAllowed(value: string): boolean {
  const v = value.replace(/!important/i, "").trim();
  if (/^(none|normal|""|''|open-quote|close-quote|no-open-quote|no-close-quote)$/i.test(v)) return true;
  // Allow short decorative strings (bullets, emoji, separators) — never enough to forge a fact.
  const strings = v.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g) ?? [];
  const leftover = v.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, "").replace(/url\([^)]*\)|counter\([^)]*\)|counters\([^)]*\)|\s+/gi, "");
  if (leftover.length > 0) return false;
  const totalChars = strings.reduce((n, s) => n + Array.from(s.slice(1, -1).replace(/\\[0-9a-f]{1,6}\s?/gi, "x")).length, 0);
  return totalChars <= 3;
}

function sanitizeDeclarations(body: string, prelude: string, removed: string[], inKeyframes: boolean): string {
  const isPseudoElement = /::?(before|after|marker|placeholder|selection|first-letter|first-line|backdrop)/i.test(prelude);
  const kept: string[] = [];

  for (const decl of splitDeclarations(body)) {
    if (DANGEROUS_VALUE.test(decl)) {
      removed.push(`unsafe value in "${prelude}"`);
      continue;
    }
    const colon = decl.indexOf(":");
    if (colon === -1) continue;
    const property = decl.slice(0, colon).trim().toLowerCase();
    const value = decl.slice(colon + 1).trim();
    if (!/^(--)?[a-z-]+$/i.test(property)) continue;

    const urls = [...value.matchAll(/url\(([^)]*)\)/gi)].map((m) => m[1]);
    if (urls.some((u) => !urlIsAllowed(u))) {
      removed.push(`non-https url in "${prelude}"`);
      continue;
    }
    if (property === "content" && !contentIsAllowed(value)) {
      removed.push(`text content in "${prelude}" (facts can't be rewritten with CSS)`);
      continue;
    }
    const declText = `${property}: ${value}`;
    if (!inKeyframes && !isPseudoElement && (HIDE_DECLARATION.test(declText) || HIDE_PATTERNS.some((re) => re.test(declText)))) {
      removed.push(`hiding rule in "${prelude}" (facts must stay visible)`);
      continue;
    }
    kept.push(`${property}: ${value}`);
  }

  return kept.join(";\n  ");
}

function sanitizeBlocks(blocks: CssBlock[], removed: string[], inKeyframes = false): string {
  const out: string[] = [];
  for (const block of blocks) {
    const prelude = block.prelude.replace(/\s+/g, " ").trim();
    if (!prelude) continue;
    if (DANGEROUS_VALUE.test(prelude)) {
      removed.push("unsafe selector");
      continue;
    }

    if (prelude.startsWith("@")) {
      const name = prelude.slice(1).split(/[\s(]/)[0].toLowerCase();
      if (["media", "supports", "container", "layer"].includes(name)) {
        const inner = splitTopLevelBlocks(block.body);
        const body = sanitizeBlocks(inner.blocks, removed);
        if (body) out.push(`${prelude} {\n${body}\n}`);
      } else if (name === "keyframes" || name === "-webkit-keyframes") {
        const inner = splitTopLevelBlocks(block.body);
        const body = sanitizeBlocks(inner.blocks, removed, true);
        if (body) out.push(`${prelude} {\n${body}\n}`);
      } else if (name === "font-face" || name === "property") {
        const body = sanitizeDeclarations(block.body, prelude, removed, true);
        if (body) out.push(`${prelude} {\n  ${body};\n}`);
      } else {
        removed.push(`@${name} block`);
      }
      continue;
    }

    const body = sanitizeDeclarations(block.body, prelude, removed, inKeyframes);
    if (body) out.push(`${prelude} {\n  ${body};\n}`);
  }
  return out.join("\n\n");
}

function sanitizeImport(statement: string, removed: string[]): string | null {
  const match = statement.match(/^@import\s+(?:url\()?\s*['"]?([^'")\s]+)['"]?\s*\)?[^;]*;?$/i);
  if (!match) {
    removed.push("malformed @import");
    return null;
  }
  const href = match[1];
  if (!ALLOWED_IMPORT_HOSTS.some((host) => href.startsWith(host))) {
    removed.push(`@import from ${href.slice(0, 60)} (only Google/Bunny Fonts allowed)`);
    return null;
  }
  return `@import url("${href.replace(/"/g, "%22")}");`;
}

/** Sanitize a full contributor stylesheet. Incomplete trailing text is dropped. */
export function sanitizeStudioCss(raw: string): StudioCssResult {
  const removed: string[] = [];
  let css = stripCssComments(raw ?? "");
  if (css.length > STUDIO_CSS_MAX_BYTES) {
    css = css.slice(0, STUDIO_CSS_MAX_BYTES);
    removed.push("stylesheet truncated (too large)");
  }

  const { blocks, statements } = splitTopLevelBlocks(css);
  const imports: string[] = [];
  for (const statement of statements) {
    if (/^@import/i.test(statement)) {
      const ok = sanitizeImport(statement, removed);
      if (ok && !imports.includes(ok)) imports.push(ok);
    }
  }

  return { css: sanitizeBlocks(blocks, removed), imports, removed };
}

/** CSS text ready to drop into a <style> element (imports first). */
export function studioCssToStyleText(result: Pick<StudioCssResult, "css" | "imports">): string {
  return [...result.imports, result.css].filter(Boolean).join("\n\n");
}

/** Selectors of complete style rules (for pointing the AI cursor at what changed). */
export function selectorsFromCss(css: string): string[] {
  const out: string[] = [];
  const walk = (text: string) => {
    for (const block of splitTopLevelBlocks(stripCssComments(text)).blocks) {
      if (block.prelude.startsWith("@")) {
        if (/^@(media|supports|container|layer)/i.test(block.prelude)) walk(block.body);
        continue;
      }
      for (const selector of block.prelude.split(",")) {
        const clean = selector
          .replace(/::?(before|after|marker|placeholder|selection|first-letter|first-line|backdrop)\b/gi, "")
          .replace(/:(hover|focus|focus-visible|focus-within|active|visited)\b/gi, "")
          .trim();
        if (clean && !out.includes(clean)) out.push(clean);
      }
    }
  };
  walk(css);
  return out;
}

/** CSS custom property that marks a published Studio block (used to detect when a deploy is live). */
export function studioDeployMarker(id: string): string {
  return `--popped-studio-${id.replace(/[^a-z0-9]/gi, "")}`;
}

/** Merge a contributor block into the repo's design-overrides.css, hoisting @imports to the top. */
export function mergeStudioCssIntoOverrides(
  existing: string,
  result: Pick<StudioCssResult, "css" | "imports">,
  meta: { id: string; contributor: string; summary: string; clientId?: string },
): string {
  const clientId = meta.clientId && /^[a-z0-9]{6,32}$/.test(meta.clientId) ? meta.clientId : null;
  if (clientId) {
    // Republishing from the same browser replaces that browser's previous block (its draft already contains it).
    const previous = new RegExp(
      `/\\* popped\\.studio:start id=([a-z0-9]+) client=${clientId}\\b[\\s\\S]*?/\\* popped\\.studio:end id=\\1 \\*/\\n?`,
      "g",
    );
    existing = existing.replace(previous, "");
  }
  const lines = existing.split("\n");
  const existingImports = lines.filter((line) => /^\s*@import\b/i.test(line)).map((l) => l.trim());
  const rest = lines.filter((line) => !/^\s*@import\b/i.test(line)).join("\n").trim();
  const imports = [...existingImports];
  for (const imp of result.imports) if (!imports.includes(imp)) imports.push(imp);

  const safeName = meta.contributor.replace(/\*\//g, "").slice(0, 80);
  const safeSummary = meta.summary.replace(/\*\//g, "").replace(/\s+/g, " ").slice(0, 160);
  // The custom property survives CSS minification, so clients can detect when this block is live.
  const marker = `:root {\n  ${studioDeployMarker(meta.id)}: 1;\n}`;
  const block = `/* popped.studio:start id=${meta.id}${clientId ? ` client=${clientId}` : ""} by=${safeName} — ${safeSummary} */\n${marker}\n\n${result.css.trim()}\n/* popped.studio:end id=${meta.id} */`;

  return `${[imports.join("\n"), rest, block].filter(Boolean).join("\n\n").trim()}\n`;
}
