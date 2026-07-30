import { toBlob, toPng, toSvg } from "html-to-image";
import type { ExportScale } from "@/types";

/** Elements carrying this attribute are stripped from every export. */
export const EXPORT_IGNORE_ATTRIBUTE = "data-export-ignore";

type CaptureOptions = {
  scale: ExportScale;
};

function baseOptions(node: HTMLElement, { scale }: CaptureOptions) {
  return {
    pixelRatio: scale,
    cacheBust: true,
    // The frame paints its own background; keep the canvas itself transparent so
    // "background off" exports really are transparent PNGs.
    backgroundColor: undefined,
    width: node.offsetWidth,
    height: node.offsetHeight,
    filter: (domNode: HTMLElement) =>
      !(domNode instanceof Element) || !domNode.hasAttribute(EXPORT_IGNORE_ATTRIBUTE),
  };
}

/**
 * Renders twice: the first pass warms html-to-image's font/image cache, which
 * prevents the well-known "first export misses webfonts" problem in Chromium.
 */
export async function capturePng(node: HTMLElement, options: CaptureOptions): Promise<string> {
  const settings = baseOptions(node, options);
  await toPng(node, { ...settings, pixelRatio: 1 });
  return toPng(node, settings);
}

export async function capturePngBlob(
  node: HTMLElement,
  options: CaptureOptions,
): Promise<Blob> {
  const settings = baseOptions(node, options);
  await toPng(node, { ...settings, pixelRatio: 1 });
  const blob = await toBlob(node, settings);
  if (!blob) {
    throw new Error("Image encoding failed");
  }
  return blob;
}

export async function captureSvg(node: HTMLElement, options: CaptureOptions): Promise<string> {
  const settings = baseOptions(node, options);
  await toSvg(node, settings);
  return toSvg(node, settings);
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.rel = "noopener";
  link.click();
}

/** Turns a window title into a safe file name. */
export function toFileName(title: string, extension: string): string {
  const base =
    title
      .trim()
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[^\w\-. ]+/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 64) || "snapline";
  return `${base}.${extension}`;
}

/** Clipboard image writes are unavailable in some browsers (notably Firefox). */
export function isClipboardImageSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof ClipboardItem !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.clipboard?.write)
  );
}

export async function copyBlobToClipboard(blob: Blob): Promise<void> {
  await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
}
