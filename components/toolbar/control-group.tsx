"use client";

import type { ReactNode } from "react";

export type ControlGroupProps = {
  label: string;
  children: ReactNode;
};

export function ControlGroup({ label, children }: ControlGroupProps) {
  return (
    <div className="flex shrink-0 flex-col gap-1.5">
      <span className="text-[10px] font-medium tracking-[0.06em] text-neutral-500 uppercase">
        {label}
      </span>
      <div className="flex h-8 items-center">{children}</div>
    </div>
  );
}
