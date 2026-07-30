"use client";

import { useEffect, useRef, useState } from "react";
import { highlightCode, plainCodeToHtml } from "@/lib/shiki";

type HighlightResult = {
  /** Inner HTML of the `<code>` element: one `<span class="line">` per line. */
  html: string;
  /** True while a grammar is still being fetched for the first time. */
  loading: boolean;
};

/**
 * Highlights `code` with the given grammar.
 *
 * The previous markup stays on screen while a new grammar loads, so the preview
 * never flashes empty. Out-of-order async results are discarded.
 */
export function useHighlightedCode(code: string, languageId: string): HighlightResult {
  const [html, setHtml] = useState(() => plainCodeToHtml(code));
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    const id = ++requestId.current;
    let settled = false;

    // Only show the loading state if highlighting takes long enough to notice.
    const timer = window.setTimeout(() => {
      if (!settled && id === requestId.current) setLoading(true);
    }, 120);

    highlightCode(code, languageId)
      .then((result) => {
        if (id === requestId.current) setHtml(result);
      })
      .catch(() => {
        if (id === requestId.current) setHtml(plainCodeToHtml(code));
      })
      .finally(() => {
        settled = true;
        window.clearTimeout(timer);
        if (id === requestId.current) setLoading(false);
      });

    return () => {
      settled = true;
      window.clearTimeout(timer);
    };
  }, [code, languageId]);

  return { html, loading };
}
