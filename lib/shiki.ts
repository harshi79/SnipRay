import {
  createCssVariablesTheme,
  createHighlighter,
  type Highlighter,
  type ThemeRegistrationRaw,
} from "shiki";
import type { CSSProperties } from "react";
import type { SyntaxPalette } from "@/types";
import { FALLBACK_LANGUAGE_ID, LANGUAGES_BY_ID } from "./languages";

export const CSS_VARIABLE_PREFIX = "--sl-";
export const SHIKI_THEME_NAME = "snapline";

/**
 * A single Shiki theme whose colours are CSS custom properties. Swapping a Snapline
 * theme therefore only changes CSS variables — grammars never need to be re-parsed
 * and the preview updates in the same frame.
 */
const baseTheme = createCssVariablesTheme({
  name: SHIKI_THEME_NAME,
  variablePrefix: CSS_VARIABLE_PREFIX,
  variableDefaults: {},
  fontStyle: true,
});

/** Extra scopes the stock variables theme does not colour separately. */
const extraTokenColors: NonNullable<ThemeRegistrationRaw["tokenColors"]> = [
  {
    scope: ["constant.numeric", "constant.numeric.integer", "constant.numeric.float"],
    settings: { foreground: `var(${CSS_VARIABLE_PREFIX}token-number)` },
  },
  {
    scope: [
      "support.type.property-name",
      "meta.object-literal.key",
      "variable.other.property",
      "entity.name.tag.yaml",
    ],
    settings: { foreground: `var(${CSS_VARIABLE_PREFIX}token-property)` },
  },
  {
    scope: [
      "entity.name.type",
      "entity.name.class",
      "entity.other.inherited-class",
      "support.type",
      "support.class",
      "storage.type.primitive",
    ],
    settings: { foreground: `var(${CSS_VARIABLE_PREFIX}token-type)` },
  },
  {
    scope: ["entity.name.tag", "punctuation.definition.tag"],
    settings: { foreground: `var(${CSS_VARIABLE_PREFIX}token-tag)` },
  },
  {
    scope: ["keyword.operator", "punctuation.accessor"],
    settings: { foreground: `var(${CSS_VARIABLE_PREFIX}token-operator)` },
  },
];

export const SNAPLINE_SHIKI_THEME = {
  ...baseTheme,
  tokenColors: [...(baseTheme.tokenColors ?? []), ...extraTokenColors],
} satisfies typeof baseTheme;

/** Maps a Snapline palette onto the CSS variables consumed by the Shiki theme. */
export function paletteToCssVariables(palette: SyntaxPalette): CSSProperties {
  const p = CSS_VARIABLE_PREFIX;
  return {
    [`${p}foreground`]: palette.foreground,
    [`${p}background`]: "transparent",
    [`${p}token-comment`]: palette.comment,
    [`${p}token-keyword`]: palette.keyword,
    [`${p}token-string`]: palette.string,
    [`${p}token-string-expression`]: palette.string,
    [`${p}token-number`]: palette.number,
    [`${p}token-constant`]: palette.constant,
    [`${p}token-function`]: palette.function,
    [`${p}token-parameter`]: palette.parameter,
    [`${p}token-property`]: palette.property,
    [`${p}token-punctuation`]: palette.punctuation,
    [`${p}token-operator`]: palette.operator,
    [`${p}token-type`]: palette.type,
    [`${p}token-tag`]: palette.tag,
    [`${p}token-link`]: palette.constant,
    [`${p}token-inserted`]: palette.number,
    [`${p}token-deleted`]: palette.function,
    [`${p}token-changed`]: palette.keyword,
  } as CSSProperties;
}

let highlighterPromise: Promise<Highlighter> | null = null;
const loadedLanguages = new Set<string>();

/** Boots (once) a highlighter that starts with no grammars loaded. */
export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [SNAPLINE_SHIKI_THEME],
      langs: [],
    });
  }
  return highlighterPromise;
}

/**
 * Ensures a grammar is available, loading it on demand.
 * Returns the language id that can safely be passed to `codeToHtml`,
 * or `null` when the code should be rendered unhighlighted.
 */
export async function ensureLanguage(languageId: string): Promise<string | null> {
  if (languageId === FALLBACK_LANGUAGE_ID || !LANGUAGES_BY_ID[languageId]) {
    return null;
  }
  if (loadedLanguages.has(languageId)) {
    return languageId;
  }

  const highlighter = await getHighlighter();
  try {
    await highlighter.loadLanguage(
      languageId as Parameters<Highlighter["loadLanguage"]>[0],
    );
    loadedLanguages.add(languageId);
    return languageId;
  } catch {
    return null;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Renders unhighlighted code using the same per-line markup Shiki produces. */
export function plainCodeToHtml(code: string): string {
  return code
    .split("\n")
    .map((line) => `<span class="line">${escapeHtml(line)}</span>`)
    .join("");
}

/**
 * Highlights code and returns the inner markup of the `<code>` element:
 * one `<span class="line">` per line, which the renderer uses for line numbers.
 */
export async function highlightCode(code: string, languageId: string): Promise<string> {
  const lang = await ensureLanguage(languageId);
  if (!lang) {
    return plainCodeToHtml(code);
  }

  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(code, { lang, theme: SHIKI_THEME_NAME });
  const match = html.match(/<code[^>]*>([\s\S]*)<\/code>/);
  if (!match) {
    return plainCodeToHtml(code);
  }

  // Each line is already a block-level element; the newlines Shiki puts between
  // them would otherwise render as extra blank rows under `white-space: pre-wrap`.
  return match[1].replace(/<\/span>\n<span class="line">/g, '</span><span class="line">');
}
