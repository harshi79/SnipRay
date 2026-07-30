"use client";

import { useEffect, useRef } from "react";

export type HotkeyHandler = (event: KeyboardEvent) => void;

type Options = {
  /** Fire even when focus is inside an input/textarea. Defaults to false. */
  allowInInput?: boolean;
  enabled?: boolean;
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.isContentEditable
  );
}

function matches(event: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split("+");
  const key = parts[parts.length - 1];
  const wantsMod = parts.includes("mod");
  const wantsShift = parts.includes("shift");
  const wantsAlt = parts.includes("alt");

  const mod = event.metaKey || event.ctrlKey;
  if (wantsMod !== mod) return false;
  if (wantsShift !== event.shiftKey) return false;
  if (wantsAlt !== event.altKey) return false;

  return event.key.toLowerCase() === key;
}

/**
 * Binds a keyboard shortcut. `mod` means ⌘ on Apple platforms and Ctrl elsewhere.
 * Example: `useHotkey("mod+shift+s", handler)`.
 */
export function useHotkey(combo: string, handler: HotkeyHandler, options: Options = {}): void {
  const { allowInInput = false, enabled = true } = options;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;

    const listener = (event: KeyboardEvent) => {
      if (!allowInInput && isEditableTarget(event.target)) return;
      if (!matches(event, combo)) return;
      handlerRef.current(event);
    };

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [combo, allowInInput, enabled]);
}
