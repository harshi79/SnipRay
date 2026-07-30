"use client";

import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { clamp, cx } from "@/lib/utils";
import { EXPORT_IGNORE_ATTRIBUTE } from "@/lib/export-image";
import { MAX_WINDOW_WIDTH, MIN_WINDOW_WIDTH } from "@/lib/url-state";

export type ResizeHandleProps = {
  side: "left" | "right";
  /** Current rendered window width, used as the drag origin. */
  width: number;
  onResize: (width: number) => void;
  onReset: () => void;
};

/**
 * Drag handle that pins an explicit window width. Both sides move symmetrically
 * because the window is centred. Double-click returns the window to auto width.
 */
export function ResizeHandle({ side, width, onResize, onReset }: ResizeHandleProps) {
  const origin = useRef({ x: 0, width: 0 });

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      origin.current = { x: event.clientX, width };
    },
    [width],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const delta = (event.clientX - origin.current.x) * (side === "right" ? 2 : -2);
      onResize(clamp(Math.round(origin.current.width + delta), MIN_WINDOW_WIDTH, MAX_WINDOW_WIDTH));
    },
    [onResize, side],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      const step = event.shiftKey ? 50 : 10;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onResize(clamp(width - step, MIN_WINDOW_WIDTH, MAX_WINDOW_WIDTH));
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onResize(clamp(width + step, MIN_WINDOW_WIDTH, MAX_WINDOW_WIDTH));
      }
      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        onReset();
      }
    },
    [onResize, onReset, width],
  );

  return (
    <button
      type="button"
      aria-label={`Resize window from the ${side}`}
      title="Drag to resize · double-click to reset"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
      {...{ [EXPORT_IGNORE_ATTRIBUTE]: "true" }}
      className={cx(
        "group absolute top-1/2 z-20 hidden h-16 w-4 -translate-y-1/2 cursor-ew-resize items-center justify-center md:flex",
        side === "left" ? "-left-5" : "-right-5",
      )}
    >
      <span className="h-8 w-[3px] rounded-full bg-white/25 transition-colors duration-150 group-hover:bg-white/70 group-focus-visible:bg-white/70" />
    </button>
  );
}
