"use client";

import { cx } from "@/lib/utils";

export type SegmentedControlProps<T extends string | number> = {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
};

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-0.5 rounded-lg bg-[#1a1a1e] p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cx(
              "h-7 min-w-[30px] rounded-[6px] px-2 text-xs font-medium transition-colors duration-150",
              active
                ? "bg-[#33333b] text-white shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]"
                : "text-neutral-400 hover:text-neutral-200",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
