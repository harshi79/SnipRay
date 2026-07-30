"use client";

import { useEffect, useState } from "react";
import { detectLanguage } from "@/lib/detect-language";
import { FALLBACK_LANGUAGE_ID } from "@/lib/languages";

/**
 * Debounced automatic language detection.
 * Detection is skipped entirely while the user has pinned a language.
 */
export function useDetectedLanguage(code: string, enabled: boolean): string {
  const [detected, setDetected] = useState(FALLBACK_LANGUAGE_ID);

  useEffect(() => {
    if (!enabled) return;

    const timer = window.setTimeout(() => {
      setDetected(detectLanguage(code));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [code, enabled]);

  return detected;
}
