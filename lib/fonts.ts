import type { FontId, FontOption } from "@/types";

/**
 * Monospace faces offered for the code window. All are self-hosted through
 * Fontsource so exports never depend on a third-party font CDN being reachable.
 */
export const FONTS: FontOption[] = [
  {
    id: "jetbrains-mono",
    name: "JetBrains Mono",
    stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  {
    id: "fira-code",
    name: "Fira Code",
    stack: "'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  {
    id: "ibm-plex-mono",
    name: "IBM Plex Mono",
    stack: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  {
    id: "source-code-pro",
    name: "Source Code Pro",
    stack: "'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  {
    id: "space-mono",
    name: "Space Mono",
    stack: "'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
];

export const FONTS_BY_ID: Record<FontId, FontOption> = Object.fromEntries(
  FONTS.map((font) => [font.id, font]),
) as Record<FontId, FontOption>;

export const DEFAULT_FONT_ID: FontId = "jetbrains-mono";

export const FONT_SIZES = [12, 13, 14, 16, 18, 20] as const;
export const DEFAULT_FONT_SIZE = 14;

export function getFontStack(id: FontId): string {
  return (FONTS_BY_ID[id] ?? FONTS_BY_ID[DEFAULT_FONT_ID]).stack;
}
