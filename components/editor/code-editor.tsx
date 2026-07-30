"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { cx } from "@/lib/utils";
import { EXPORT_IGNORE_ATTRIBUTE } from "@/lib/export-image";

const INDENT = "  ";

export type CodeEditorProps = {
  code: string;
  onChange: (code: string) => void;
  /** Highlighted markup: one `<span class="line">` per line. */
  html: string;
  lineNumbers: boolean;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  /** Colour used for the line-number gutter. */
  gutterColor: string;
  /** Select all on first focus, so the seeded sample is replaced by typing. */
  selectAllOnFocus: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
};

/** Replaces the selection while preserving native undo history where possible. */
function insertText(textarea: HTMLTextAreaElement, text: string) {
  textarea.focus();
  if (!document.execCommand("insertText", false, text)) {
    const { selectionStart, selectionEnd, value } = textarea;
    textarea.value = value.slice(0, selectionStart) + text + value.slice(selectionEnd);
    const caret = selectionStart + text.length;
    textarea.setSelectionRange(caret, caret);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function currentLine(textarea: HTMLTextAreaElement): string {
  const before = textarea.value.slice(0, textarea.selectionStart);
  const start = before.lastIndexOf("\n") + 1;
  return textarea.value.slice(start).split("\n")[0];
}

function indentBlock(text: string): string {
  return text
    .split("\n")
    .map((line) => INDENT + line)
    .join("\n");
}

function dedentBlock(text: string): string {
  return text
    .split("\n")
    .map((line) => line.replace(/^ {1,2}/, ""))
    .join("\n");
}

function handleTab(textarea: HTMLTextAreaElement, shiftKey: boolean) {
  const { selectionStart, selectionEnd, value } = textarea;
  const before = value.slice(0, selectionStart);
  const lineStart = before.lastIndexOf("\n") + 1;

  if (selectionStart === selectionEnd && !shiftKey) {
    insertText(textarea, INDENT);
    return;
  }

  const block = value.slice(lineStart, selectionEnd);
  const next = shiftKey ? dedentBlock(block) : indentBlock(block);
  const delta = next.length - block.length;
  const firstLineDelta = shiftKey ? -Math.min(2, block.length - block.replace(/^ {1,2}/, "").length) : INDENT.length;

  textarea.setSelectionRange(lineStart, selectionEnd);
  insertText(textarea, next);
  textarea.setSelectionRange(
    Math.max(lineStart, selectionStart + firstLineDelta),
    Math.max(lineStart, selectionEnd + delta),
  );
}

function handleEnter(textarea: HTMLTextAreaElement) {
  const { value, selectionStart } = textarea;
  const lineStart = value.lastIndexOf("\n", selectionStart - 1) + 1;
  const beforeCaret = value.slice(lineStart, selectionStart);

  const indentation = beforeCaret.match(/^[ \t]*/)?.[0] ?? "";
  const opensBlock = /[{[(:>]\s*$/.test(beforeCaret);

  insertText(textarea, `\n${indentation}${opensBlock ? INDENT : ""}`);
}

function handleClosingBrace(textarea: HTMLTextAreaElement) {
  const { selectionStart, selectionEnd } = textarea;
  const line = currentLine(textarea);

  // Outdent a line that only contains whitespace before the closing brace.
  if (selectionStart === selectionEnd && /^ {2,}$/.test(line)) {
    textarea.setSelectionRange(selectionStart - INDENT.length, selectionEnd);
  }
  insertText(textarea, "}");
}

export function CodeEditor({
  code,
  onChange,
  html,
  lineNumbers,
  fontFamily,
  fontSize,
  lineHeight,
  gutterColor,
  selectAllOnFocus,
  textareaRef,
}: CodeEditorProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const ref = textareaRef ?? internalRef;
  const hasSelectedRef = useRef(false);

  useEffect(() => {
    hasSelectedRef.current = false;
  }, [selectAllOnFocus]);

  const lineCount = useMemo(() => code.split("\n").length, [code]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      const textarea = event.currentTarget;
      switch (event.key) {
        case "Tab":
          event.preventDefault();
          handleTab(textarea, event.shiftKey);
          break;
        case "Enter":
          event.preventDefault();
          handleEnter(textarea);
          break;
        case "}":
          event.preventDefault();
          handleClosingBrace(textarea);
          break;
        case "Escape":
          event.preventDefault();
          textarea.blur();
          break;
        default:
          break;
      }
    },
    [],
  );

  const onFocus = useCallback(() => {
    if (!selectAllOnFocus || hasSelectedRef.current) return;
    hasSelectedRef.current = true;
    const textarea = ref.current;
    if (!textarea) return;
    // Safari needs a tick or the selection flickers away.
    window.setTimeout(() => textarea.select(), 0);
  }, [selectAllOnFocus, ref]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value),
    [onChange],
  );

  const typography: CSSProperties = {
    ["--code-font-family" as string]: fontFamily,
    ["--code-font-size" as string]: `${fontSize}px`,
    ["--code-line-height" as string]: `${Math.round(fontSize * lineHeight)}px`,
  };

  const gutterWidth = `${Math.max(2, String(lineCount).length)}ch`;

  return (
    <div className="relative flex w-full items-start" style={typography}>
      {lineNumbers ? (
        <div
          aria-hidden="true"
          className="snapline-code shrink-0 pr-3.5 text-right tabular-nums select-none"
          style={{ width: `calc(${gutterWidth} + 14px)`, color: gutterColor }}
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <span key={index} className="line">
              {index + 1}
            </span>
          ))}
        </div>
      ) : null}

      <div className="relative min-w-0 flex-1">
        <div
          aria-hidden="true"
          className="snapline-code break-words whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <textarea
          ref={ref}
          value={code}
          onChange={handleChange}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          aria-label="Code editor"
          data-gramm="false"
          {...{ [EXPORT_IGNORE_ATTRIBUTE]: "true" }}
          className={cx(
            "snapline-code snapline-input absolute inset-0 h-full w-full break-words whitespace-pre-wrap",
          )}
        />
      </div>
    </div>
  );
}
