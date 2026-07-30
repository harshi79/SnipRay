import { cx } from "@/lib/utils";

export type WordmarkProps = {
  className?: string;
};

/** Snapline's text logo: a bracketed slash mark followed by the product name. */
export function Wordmark({ className }: WordmarkProps) {
  return (
    <span className={cx("inline-flex items-center gap-2 select-none", className)}>
      <span
        aria-hidden="true"
        className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#8b6dff] to-[#c43bb4] font-mono text-[13px] font-bold text-white shadow-[0_4px_14px_-6px_rgba(124,92,255,0.9)]"
      >
        /
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-white">Snapline</span>
    </span>
  );
}
