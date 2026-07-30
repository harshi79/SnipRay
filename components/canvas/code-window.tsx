"use client";

import type { CSSProperties, RefObject } from "react";
import { CodeEditor } from "@/components/editor/code-editor";
import { WindowTitle } from "@/components/canvas/window-title";
import type { SyntaxPalette, ThemeAppearance } from "@/types";

const TRAFFIC_LIGHTS = ["#FF5F57", "#FEBC2E", "#28C840"] as const;

export type CodeWindowProps = {
  code: string;
  onCodeChange: (code: string) => void;
  html: string;
  title: string;
  onTitleChange: (title: string) => void;
  palette: SyntaxPalette;
  appearance: ThemeAppearance;
  lineNumbers: boolean;
  fontFamily: string;
  fontSize: number;
  width: number;
  selectAllOnFocus: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  /** Extra CSS variables driving the Shiki token colours. */
  cssVariables: CSSProperties;
};

const LINE_HEIGHT_RATIO = 1.65;
const WINDOW_PADDING = 16;

export function CodeWindow({
  code,
  onCodeChange,
  html,
  title,
  onTitleChange,
  palette,
  appearance,
  lineNumbers,
  fontFamily,
  fontSize,
  width,
  selectAllOnFocus,
  textareaRef,
  cssVariables,
}: CodeWindowProps) {
  const isDark = appearance === "dark";

  const style: CSSProperties = {
    ...cssVariables,
    width,
    background: palette.surface,
    borderRadius: 14,
    boxShadow: isDark
      ? "0 0 0 1px rgba(255,255,255,0.09), 0 2px 4px rgba(0,0,0,0.12), 0 12px 24px -8px rgba(0,0,0,0.42), 0 48px 80px -32px rgba(0,0,0,0.62)"
      : "0 0 0 1px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06), 0 12px 24px -8px rgba(0,0,0,0.16), 0 48px 80px -32px rgba(0,0,0,0.28)",
    color: palette.foreground,
  };

  const chromeColor = isDark ? "rgba(255,255,255,0.62)" : "rgba(0,0,0,0.55)";
  const placeholderColor = isDark ? "rgba(255,255,255,0.32)" : "rgba(0,0,0,0.3)";
  const gutterColor = isDark ? "rgba(255,255,255,0.26)" : "rgba(0,0,0,0.26)";

  return (
    <div className="flex min-h-[112px] flex-col overflow-hidden" style={style}>
      <div
        className="grid shrink-0 items-center gap-3 px-4 pt-3.5 pb-1"
        style={{ gridTemplateColumns: "54px minmax(0,1fr) 54px" }}
      >
        <div className="flex items-center gap-[7px]">
          {TRAFFIC_LIGHTS.map((color) => (
            <span
              key={color}
              className="block h-[11px] w-[11px] rounded-full"
              style={{ background: isDark ? color : color, opacity: isDark ? 0.92 : 1 }}
            />
          ))}
        </div>
        <WindowTitle
          value={title}
          onChange={onTitleChange}
          color={chromeColor}
          placeholderColor={placeholderColor}
        />
        <span aria-hidden="true" />
      </div>

      <div style={{ padding: WINDOW_PADDING, paddingTop: 10 }}>
        <CodeEditor
          code={code}
          onChange={onCodeChange}
          html={html}
          lineNumbers={lineNumbers}
          fontFamily={fontFamily}
          fontSize={fontSize}
          lineHeight={LINE_HEIGHT_RATIO}
          gutterColor={gutterColor}
          selectAllOnFocus={selectAllOnFocus}
          textareaRef={textareaRef}
        />
      </div>
    </div>
  );
}

export const CODE_WINDOW_CHROME_WIDTH = WINDOW_PADDING * 2 + 8;
export const CODE_WINDOW_LINE_HEIGHT_RATIO = LINE_HEIGHT_RATIO;
