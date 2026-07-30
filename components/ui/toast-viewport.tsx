"use client";

import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { useToast, type ToastVariant } from "@/hooks/use-toast";

const ICONS: Record<ToastVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  error: AlertCircle,
  pending: Loader2,
};

const COLORS: Record<ToastVariant, string> = {
  info: "text-neutral-300",
  success: "text-emerald-400",
  error: "text-red-400",
  pending: "text-neutral-300",
};

export function ToastViewport() {
  const { toast } = useToast();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4"
    >
      {toast ? <ToastPill key={toast.id} /> : null}
    </div>
  );
}

function ToastPill() {
  const { toast } = useToast();
  if (!toast) return null;

  const Icon = ICONS[toast.variant];

  return (
    <div className="flex max-w-full items-center gap-2 rounded-full border border-[var(--color-line)] bg-[#17171a]/95 py-2 pr-4 pl-3 text-[13px] text-neutral-200 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <Icon
        className={`h-4 w-4 shrink-0 ${COLORS[toast.variant]} ${
          toast.variant === "pending" ? "animate-spin" : ""
        }`}
      />
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
