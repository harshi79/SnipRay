"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  capturePng,
  capturePngBlob,
  captureSvg,
  copyBlobToClipboard,
  downloadDataUrl,
  isClipboardImageSupported,
  toFileName,
} from "@/lib/export-image";
import { useEditorState } from "@/hooks/use-editor-state";
import { useToast } from "@/hooks/use-toast";
import type { ExportScale } from "@/types";
import { DEFAULT_EXPORT_SCALE, EXPORT_SCALES } from "@/lib/url-state";

const SCALE_STORAGE_KEY = "snapline:export-scale";

function readStoredScale(): ExportScale {
  if (typeof window === "undefined") return DEFAULT_EXPORT_SCALE;
  const stored = Number(window.localStorage.getItem(SCALE_STORAGE_KEY));
  return EXPORT_SCALES.includes(stored as ExportScale)
    ? (stored as ExportScale)
    : DEFAULT_EXPORT_SCALE;
}

export type ExportApi = {
  scale: ExportScale;
  setScale: (scale: ExportScale) => void;
  busy: boolean;
  clipboardSupported: boolean;
  savePng: () => Promise<void>;
  saveSvg: () => Promise<void>;
  copyImage: () => Promise<void>;
  copyLink: () => Promise<void>;
};

/** Everything needed to turn the live frame into a file, image or link. */
export function useExport(frameRef: RefObject<HTMLDivElement | null>): ExportApi {
  const { state, shareUrl } = useEditorState();
  const { show } = useToast();
  const [scale, setScaleState] = useState<ExportScale>(DEFAULT_EXPORT_SCALE);
  const [clipboardSupported, setClipboardSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    setScaleState(readStoredScale());
    setClipboardSupported(isClipboardImageSupported());
  }, []);

  const setScale = useCallback((next: ExportScale) => {
    setScaleState(next);
    try {
      window.localStorage.setItem(SCALE_STORAGE_KEY, String(next));
    } catch {
      // Storage can be unavailable (private mode); the choice simply won't persist.
    }
  }, []);

  const run = useCallback(
    async (pendingMessage: string, task: (node: HTMLElement) => Promise<string | void>) => {
      if (busyRef.current) return;
      const node = frameRef.current;
      if (!node) {
        show("Nothing to export yet", "error");
        return;
      }

      busyRef.current = true;
      setBusy(true);
      show(pendingMessage, "pending");

      // Let the toast paint and blur any caret before rasterising.
      await new Promise((resolve) => window.setTimeout(resolve, 30));

      try {
        const result = await task(node);
        show(typeof result === "string" ? result : "Done", "success");
      } catch {
        show("Export failed — try a smaller size", "error");
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [frameRef, show],
  );

  const savePng = useCallback(
    () =>
      run("Rendering PNG…", async (node) => {
        const dataUrl = await capturePng(node, { scale });
        downloadDataUrl(dataUrl, toFileName(state.title, "png"));
        return "PNG saved";
      }),
    [run, scale, state.title],
  );

  const saveSvg = useCallback(
    () =>
      run("Rendering SVG…", async (node) => {
        const dataUrl = await captureSvg(node, { scale });
        downloadDataUrl(dataUrl, toFileName(state.title, "svg"));
        return "SVG saved";
      }),
    [run, scale, state.title],
  );

  const copyImage = useCallback(
    () =>
      run("Copying image…", async (node) => {
        const blob = await capturePngBlob(node, { scale });
        await copyBlobToClipboard(blob);
        return "Image copied to clipboard";
      }),
    [run, scale],
  );

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      show("Link copied to clipboard", "success");
    } catch {
      show("Could not copy the link", "error");
    }
  }, [shareUrl, show]);

  return { scale, setScale, busy, clipboardSupported, savePng, saveSvg, copyImage, copyLink };
}
