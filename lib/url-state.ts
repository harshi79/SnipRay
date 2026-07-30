import type { EditorState, ExportScale, Padding, ThemeAppearance } from "@/types";
import { DEFAULT_FONT_ID, DEFAULT_FONT_SIZE, FONTS_BY_ID, FONT_SIZES } from "./fonts";
import { LANGUAGES_BY_ID } from "./languages";
import { DEFAULT_APPEARANCE, DEFAULT_THEME_ID, THEMES_BY_ID } from "./themes";

export const PADDING_OPTIONS: Padding[] = [16, 32, 64, 128];
export const DEFAULT_PADDING: Padding = 64;

export const EXPORT_SCALES: ExportScale[] = [2, 4, 6];
export const DEFAULT_EXPORT_SCALE: ExportScale = 4;

export const MIN_WINDOW_WIDTH = 420;
export const MAX_WINDOW_WIDTH = 1000;

export const DEFAULT_STATE: EditorState = {
  code: "",
  language: null,
  themeId: DEFAULT_THEME_ID,
  appearance: DEFAULT_APPEARANCE,
  background: true,
  padding: DEFAULT_PADDING,
  lineNumbers: false,
  title: "",
  fontId: DEFAULT_FONT_ID,
  fontSize: DEFAULT_FONT_SIZE,
  width: null,
};

/** UTF-8 safe base64 that is also URL-safe (no `+`, `/` or `=`). */
export function encodeCode(code: string): string {
  const bytes = new TextEncoder().encode(code);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCode(value: string): string | null {
  try {
    const normalised = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalised + "=".repeat((4 - (normalised.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Serialises a composition into a location-hash string (without the leading `#`). */
export function stateToHash(state: EditorState): string {
  const params = new URLSearchParams();

  if (state.themeId !== DEFAULT_STATE.themeId) params.set("theme", state.themeId);
  if (state.appearance !== DEFAULT_STATE.appearance) params.set("appearance", state.appearance);
  if (state.background !== DEFAULT_STATE.background) params.set("background", String(state.background));
  if (state.padding !== DEFAULT_STATE.padding) params.set("padding", String(state.padding));
  if (state.lineNumbers !== DEFAULT_STATE.lineNumbers) params.set("lineNumbers", String(state.lineNumbers));
  if (state.language) params.set("language", state.language);
  if (state.title) params.set("title", state.title);
  if (state.fontId !== DEFAULT_STATE.fontId) params.set("font", state.fontId);
  if (state.fontSize !== DEFAULT_STATE.fontSize) params.set("fontSize", String(state.fontSize));
  if (state.width !== null) params.set("width", String(state.width));
  if (state.code) params.set("code", encodeCode(state.code));

  return params.toString();
}

function toBoolean(value: string | null, fallback: boolean): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

/** Parses a location hash back into a partial composition. Unknown values are ignored. */
export function hashToState(hash: string): Partial<EditorState> {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const next: Partial<EditorState> = {};

  const code = params.get("code");
  if (code !== null) {
    const decoded = decodeCode(code);
    if (decoded !== null) next.code = decoded;
  }

  const theme = params.get("theme");
  if (theme && THEMES_BY_ID[theme]) next.themeId = theme;

  const appearance = params.get("appearance");
  if (appearance === "light" || appearance === "dark") {
    next.appearance = appearance as ThemeAppearance;
  }

  const background = params.get("background");
  if (background !== null) next.background = toBoolean(background, DEFAULT_STATE.background);

  const padding = Number(params.get("padding"));
  if (PADDING_OPTIONS.includes(padding as Padding)) next.padding = padding as Padding;

  const lineNumbers = params.get("lineNumbers");
  if (lineNumbers !== null) next.lineNumbers = toBoolean(lineNumbers, DEFAULT_STATE.lineNumbers);

  const language = params.get("language");
  if (language && LANGUAGES_BY_ID[language]) next.language = language;

  const title = params.get("title");
  if (title !== null) next.title = title;

  const font = params.get("font");
  if (font && FONTS_BY_ID[font as EditorState["fontId"]]) next.fontId = font as EditorState["fontId"];

  const fontSize = Number(params.get("fontSize"));
  if (FONT_SIZES.includes(fontSize as (typeof FONT_SIZES)[number])) next.fontSize = fontSize;

  const width = params.get("width");
  if (width !== null) {
    const parsed = Number(width);
    if (Number.isFinite(parsed)) {
      next.width = Math.min(MAX_WINDOW_WIDTH, Math.max(MIN_WINDOW_WIDTH, Math.round(parsed)));
    }
  }

  return next;
}
