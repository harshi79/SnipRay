"use client";

import { useEffect, useState, type RefObject } from "react";

export type FitResult = {
  /** Scale factor (≤ 1) that keeps the content inside its container. */
  scale: number;
  /** Height the scaled content occupies, so layout does not leave a gap. */
  scaledHeight: number | undefined;
};

/**
 * Computes the transform needed to fit `contentRef` inside `containerRef`.
 *
 * The frame keeps its real layout size — only a CSS transform shrinks it — so the
 * exported image is identical on phones and desktops.
 */
export function useFitScale(
  containerRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
): FitResult {
  const [result, setResult] = useState<FitResult>({ scale: 1, scaledHeight: undefined });

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const measure = () => {
      const available = container.clientWidth;
      const naturalWidth = content.offsetWidth;
      const naturalHeight = content.offsetHeight;
      if (!available || !naturalWidth) return;

      const scale = Math.min(1, Number((available / naturalWidth).toFixed(4)));
      setResult({
        scale,
        scaledHeight: scale < 1 ? Math.ceil(naturalHeight * scale) : undefined,
      });
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(content);
    return () => observer.disconnect();
  }, [containerRef, contentRef]);

  return result;
}
