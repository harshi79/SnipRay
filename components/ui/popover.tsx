"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/utils";

export type PopoverProps = {
  /** Rendered inside the trigger button. */
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
  triggerClassName?: string;
  label: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const GAP = 8;

/**
 * Lightweight popover. Rendered in a portal so it is never clipped by the
 * toolbar's overflow, and positioned so it always stays inside the viewport.
 */
export function Popover({
  trigger,
  children,
  align = "start",
  className,
  triggerClassName,
  label,
  open: controlledOpen,
  onOpenChange,
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, maxHeight: 320 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (!open) return;

    const place = () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect();
      const content = contentRef.current;
      if (!triggerRect || !content) return;

      const contentRect = content.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;

      let left = triggerRect.left;
      if (align === "center") left = triggerRect.left + triggerRect.width / 2 - contentRect.width / 2;
      if (align === "end") left = triggerRect.right - contentRect.width;
      left = Math.min(Math.max(8, left), Math.max(8, viewportWidth - contentRect.width - 8));

      const spaceAbove = triggerRect.top - GAP - 8;
      const spaceBelow = viewportHeight - triggerRect.bottom - GAP - 8;
      const placeAbove = spaceAbove > spaceBelow;
      const maxHeight = Math.max(160, placeAbove ? spaceAbove : spaceBelow);
      const height = Math.min(contentRect.height, maxHeight);
      const top = placeAbove ? triggerRect.top - GAP - height : triggerRect.bottom + GAP;

      setPosition({ top, left, maxHeight });
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, align]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (contentRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label}
        onClick={() => setOpen(!open)}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {mounted && open
        ? createPortal(
            <div
              id={id}
              ref={contentRef}
              role="dialog"
              aria-label={label}
              style={{
                top: position.top,
                left: position.left,
                maxHeight: position.maxHeight,
              }}
              className={cx(
                "fixed z-50 overflow-y-auto overscroll-contain rounded-xl border border-[var(--color-line)]",
                "bg-[#171719]/98 p-1.5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl",
                className,
              )}
            >
              {children(() => setOpen(false))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
