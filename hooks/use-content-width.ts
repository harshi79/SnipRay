"use client";

import { useEffect, useState } from "react";
import { clamp } from "@/lib/utils";
import { MAX_WINDOW_WIDTH, MIN_WINDOW_WIDTH } from "@/lib/url-state";

type Options = {
  fontFamily: string;
  fontSize: number;
  /** Non-code chrome to add: window padding, gutter, borders. */
  chrome: number;
};

let measureNode: HTMLDivElement | null = null;

function getMeasureNode(): HTMLDivElement {
  if (!measureNode) {
    measureNode = document.createElement("div");
    measureNode.setAttribute("aria-hidden", "true");
    measureNode.style.cssText =
      "position:absolute;top:-9999px;left:-9999px;visibility:hidden;white-space:pre;pointer-events:none;font-variant-ligatures:none;";
    document.body.appendChild(measureNode);
  }
  return measureNode;
}

/**
 * Measures the widest line of `code` so the window can auto-size to its content,
 * clamped between the minimum and maximum window widths.
 */
export function useContentWidth(code: string, { fontFamily, fontSize, chrome }: Options): number {
  const [width, setWidth] = useState(MIN_WINDOW_WIDTH);

  useEffect(() => {
    const node = getMeasureNode();
    node.style.fontFamily = fontFamily;
    node.style.fontSize = `${fontSize}px`;

    // Only the longest few lines can matter; measuring them all is wasteful.
    const lines = code.split("\n");
    let longest = "";
    for (const line of lines) {
      if (line.length > longest.length) longest = line;
    }
    node.textContent = longest || " ";

    const measured = Math.ceil(node.getBoundingClientRect().width);
    // Width is deliberately independent of the viewport: a narrow screen scales the
    // frame visually (see useFitScale) so exports are identical on every device.
    setWidth(clamp(measured + chrome, MIN_WINDOW_WIDTH, MAX_WINDOW_WIDTH));
  }, [code, fontFamily, fontSize, chrome]);

  return width;
}
