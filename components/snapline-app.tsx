"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { ScreenshotCanvas } from "@/components/canvas/screenshot-canvas";
import { ShortcutsDialog, type Shortcut } from "@/components/shortcuts-dialog";
import { Toolbar } from "@/components/toolbar/toolbar";
import { ToastViewport } from "@/components/ui/toast-viewport";
import { useDetectedLanguage } from "@/hooks/use-detected-language";
import { useEditorState } from "@/hooks/use-editor-state";
import { useExport } from "@/hooks/use-export";
import { useHotkey } from "@/hooks/use-hotkeys";
import { isAppleDevice } from "@/lib/utils";

function buildShortcuts(modifier: string): Shortcut[] {
  return [
    { keys: [modifier, "S"], description: "Save PNG" },
    { keys: [modifier, "⇧", "S"], description: "Save SVG" },
    { keys: [modifier, "⇧", "C"], description: "Copy image" },
    { keys: [modifier, "⇧", "L"], description: "Copy shareable link" },
    { keys: ["E"], description: "Focus the editor" },
    { keys: ["Esc"], description: "Leave the editor" },
    { keys: ["Tab"], description: "Indent (⇧ to outdent)" },
  ];
}

export function SnaplineApp() {
  const { state, update, reset, hydrated } = useEditorState();
  const frameRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [modifier, setModifier] = useState("Ctrl");

  useEffect(() => {
    setModifier(isAppleDevice() ? "⌘" : "Ctrl");
  }, []);

  const detectedLanguage = useDetectedLanguage(state.code, state.language === null);
  const effectiveLanguage = state.language ?? detectedLanguage;
  const exportApi = useExport(frameRef);

  useHotkey("mod+s", (event) => {
    event.preventDefault();
    void exportApi.savePng();
  }, { allowInInput: true });

  useHotkey("mod+shift+s", (event) => {
    event.preventDefault();
    void exportApi.saveSvg();
  }, { allowInInput: true });

  useHotkey("mod+shift+c", (event) => {
    if (!exportApi.clipboardSupported) return;
    event.preventDefault();
    void exportApi.copyImage();
  }, { allowInInput: true });

  useHotkey("mod+shift+l", (event) => {
    event.preventDefault();
    void exportApi.copyLink();
  }, { allowInInput: true });

  useHotkey("e", (event) => {
    event.preventDefault();
    textareaRef.current?.focus();
  });

  useHotkey("?", () => setShortcutsOpen(true));

  const handleClear = () => {
    reset();
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  };

  return (
    <div className="relative flex min-h-dvh flex-col">
      <AppHeader onOpenShortcuts={() => setShortcutsOpen(true)} onClear={handleClear} />

      <main className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 flex-col items-center gap-4 px-3 pb-4 sm:px-6 sm:pb-6">
        <div className="flex w-full min-w-0 flex-1 items-center justify-center py-4">
          <div
            className="w-full min-w-0 origin-center transition-opacity duration-300"
            style={{ opacity: hydrated ? 1 : 0 }}
          >
            <ScreenshotCanvas
              frameRef={frameRef}
              textareaRef={textareaRef}
              effectiveLanguage={effectiveLanguage}
            />
          </div>
        </div>

        <div className="sticky bottom-3 z-30 w-full sm:bottom-4">
          <Toolbar
            exportApi={exportApi}
            detectedLanguage={detectedLanguage}
            modifier={modifier}
          />
        </div>

        <p className="text-center text-[11px] text-neutral-600">
          Everything runs in your browser — your code never leaves this page.
          {state.width !== null ? (
            <>
              {" · "}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-neutral-400"
                onClick={() => update("width", null)}
              >
                Reset width
              </button>
            </>
          ) : null}
        </p>
      </main>

      <ShortcutsDialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        shortcuts={buildShortcuts(modifier)}
      />
      <ToastViewport />
    </div>
  );
}
