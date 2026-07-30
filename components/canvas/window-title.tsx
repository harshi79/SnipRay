"use client";

import { EXPORT_IGNORE_ATTRIBUTE } from "@/lib/export-image";

export type WindowTitleProps = {
  value: string;
  onChange: (value: string) => void;
  color: string;
  placeholderColor: string;
};

const PLACEHOLDER = "untitled";

/**
 * Editable window title.
 *
 * The visible text is a plain `<span>` so it always rasterises correctly; the input
 * on top is transparent and excluded from exports (inputs render inconsistently in
 * SVG foreignObject captures).
 */
export function WindowTitle({ value, onChange, color, placeholderColor }: WindowTitleProps) {
  const isEmpty = value.length === 0;

  return (
    <div className="relative flex h-4 min-w-0 items-center justify-center">
      <span
        className="max-w-full truncate text-[12px] leading-[12px] font-medium tracking-[0.02em]"
        style={{ color: isEmpty ? placeholderColor : color }}
      >
        {isEmpty ? PLACEHOLDER : value}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={PLACEHOLDER}
        aria-label="Window title"
        spellCheck={false}
        maxLength={80}
        {...{ [EXPORT_IGNORE_ATTRIBUTE]: "true" }}
        className="absolute inset-0 w-full border-0 bg-transparent text-center text-[12px] leading-[12px] font-medium tracking-[0.02em] text-transparent caret-current outline-none placeholder:text-transparent"
        style={{ caretColor: color }}
      />
    </div>
  );
}
