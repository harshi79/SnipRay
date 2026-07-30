"use client";

import { useMemo, useRef, type CSSProperties, type RefObject } from "react";
import { CodeWindow, CODE_WINDOW_CHROME_WIDTH } from "@/components/canvas/code-window";
import { ResizeHandle } from "@/components/canvas/resize-handle";
import { useContentWidth } from "@/hooks/use-content-width";
import { useFitScale } from "@/hooks/use-fit-scale";
import { useEditorState } from "@/hooks/use-editor-state";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { getFontStack } from "@/lib/fonts";
import { backgroundGradient, getTheme } from "@/lib/themes";
import { paletteToCssVariables } from "@/lib/shiki";
import { FALLBACK_LANGUAGE_ID } from "@/lib/languages";
import { EXPORT_IGNORE_ATTRIBUTE } from "@/lib/export-image";

export type ScreenshotCanvasProps = {
  /** Ref to the exported node — everything inside it is rasterised. */
  frameRef: RefObject<HTMLDivElement | null>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  /** Language actually used for highlighting (pinned or detected). */
  effectiveLanguage: string;
};

const LINE_NUMBER_GUTTER = 44;

export function ScreenshotCanvas({
  frameRef,
  textareaRef,
  effectiveLanguage,
}: ScreenshotCanvasProps) {
  const { state, update, setCode, isSample } = useEditorState();
  const theme = getTheme(state.themeId);
  const palette = theme.palettes[state.appearance];
  const fontFamily = getFontStack(state.fontId);

  const { html } = useHighlightedCode(state.code, effectiveLanguage || FALLBACK_LANGUAGE_ID);

  const viewportRef = useRef<HTMLDivElement>(null);

  const autoWidth = useContentWidth(state.code, {
    fontFamily,
    fontSize: state.fontSize,
    chrome: CODE_WINDOW_CHROME_WIDTH + (state.lineNumbers ? LINE_NUMBER_GUTTER : 0),
  });
  const windowWidth = state.width ?? autoWidth;

  const cssVariables = useMemo(() => paletteToCssVariables(palette), [palette]);

  // On narrow viewports the frame is visually scaled down; its layout size — and so
  // the exported image — is unaffected.
  const scalerRef = useRef<HTMLDivElement>(null);
  const { scale: fitScale, scaledHeight } = useFitScale(viewportRef, scalerRef);

  const frameStyle: CSSProperties = {
    padding: state.padding,
    background: state.background ? backgroundGradient(theme) : "transparent",
    transition: "padding 200ms ease, background 200ms ease",
  };

  return (
    <div
      ref={viewportRef}
      className="relative flex w-full min-w-0 items-start justify-center"
      style={{ height: scaledHeight }}
    >
      <div
        ref={scalerRef}
        className="relative"
        style={{
          transform: fitScale < 1 ? `scale(${fitScale})` : undefined,
          transformOrigin: "top center",
        }}
      >
        {!state.background ? (
          <div
            aria-hidden="true"
            {...{ [EXPORT_IGNORE_ATTRIBUTE]: "true" }}
            className="transparency-grid pointer-events-none absolute inset-0 rounded-lg"
          />
        ) : null}

        <div ref={frameRef} className="relative" style={frameStyle}>
          <CodeWindow
            code={state.code}
            onCodeChange={setCode}
            html={html}
            title={state.title}
            onTitleChange={(title) => update("title", title)}
            palette={palette}
            appearance={state.appearance}
            lineNumbers={state.lineNumbers}
            fontFamily={fontFamily}
            fontSize={state.fontSize}
            width={windowWidth}
            selectAllOnFocus={isSample}
            textareaRef={textareaRef}
            cssVariables={cssVariables}
          />
        </div>

        <ResizeHandle
          side="left"
          width={windowWidth}
          onResize={(width) => update("width", width)}
          onReset={() => update("width", null)}
        />
        <ResizeHandle
          side="right"
          width={windowWidth}
          onResize={(width) => update("width", width)}
          onReset={() => update("width", null)}
        />
      </div>
    </div>
  );
}
