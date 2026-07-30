/** Token colours used to drive the CSS-variable Shiki theme. */
export type SyntaxPalette = {
  /** Base text colour; also used for the editor caret. */
  foreground: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  constant: string;
  function: string;
  parameter: string;
  property: string;
  punctuation: string;
  operator: string;
  type: string;
  tag: string;
  /** Colour of the code-window surface. */
  surface: string;
};

export type ThemeAppearance = "light" | "dark";

export type Theme = {
  id: string;
  name: string;
  /** Two-stop gradient used for the canvas background. */
  background: { from: string; to: string };
  /** Optional gradient angle in degrees (default 140). */
  angle?: number;
  /** Small swatch colour shown in the theme picker. */
  swatch: string;
  palettes: Record<ThemeAppearance, SyntaxPalette>;
};

export type FontId =
  | "jetbrains-mono"
  | "fira-code"
  | "ibm-plex-mono"
  | "source-code-pro"
  | "space-mono";

export type FontOption = {
  id: FontId;
  name: string;
  stack: string;
};

export type LanguageId = string;

export type LanguageOption = {
  /** Internal id, also the Shiki grammar name. */
  id: LanguageId;
  /** Human readable label shown in the dropdown. */
  name: string;
  /** highlight.js grammar names that map onto this language, for auto-detection. */
  detectAs?: string[];
};

export type Padding = 16 | 32 | 64 | 128;

export type ExportScale = 2 | 4 | 6;

/** Everything that defines a composition. Fully serialisable into the URL hash. */
export type EditorState = {
  code: string;
  /** `null` means "detect automatically". */
  language: LanguageId | null;
  themeId: string;
  appearance: ThemeAppearance;
  background: boolean;
  padding: Padding;
  lineNumbers: boolean;
  title: string;
  fontId: FontId;
  fontSize: number;
  /** Explicit window width in px, or `null` for auto. */
  width: number | null;
};
