"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export type MenuItemProps = {
  children: ReactNode;
  onSelect: () => void;
  selected?: boolean;
  /** Right-aligned hint, typically a keyboard shortcut. */
  hint?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export function MenuItem({ children, onSelect, selected, hint, icon, disabled }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onSelect}
      className={cx(
        "flex w-full items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[13px] transition-colors",
        "disabled:pointer-events-none disabled:opacity-40",
        selected ? "text-white" : "text-neutral-300",
        "hover:bg-white/8 hover:text-white",
      )}
    >
      {icon ? <span className="flex h-4 w-4 items-center justify-center">{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint ? <span className="shrink-0 text-[11px] text-neutral-500">{hint}</span> : null}
      {selected ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" /> : null}
    </button>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">
      {children}
    </div>
  );
}

export function MenuSeparator() {
  return <div className="my-1 h-px bg-[var(--color-line)]" />;
}
