import hljs from "highlight.js/lib/common";
import { DETECTABLE_HLJS_LANGUAGES, FALLBACK_LANGUAGE_ID, HLJS_ALIASES } from "./languages";

/** Grammars highlight.js can actually see in the "common" bundle. */
const AVAILABLE = DETECTABLE_HLJS_LANGUAGES.filter((name) => Boolean(hljs.getLanguage(name)));

/** Detection is unreliable on tiny snippets — below this we stay on plain text. */
const MIN_CHARS_FOR_DETECTION = 12;

/** Cheap, high-signal patterns checked before statistical detection. */
const SIGNATURES: Array<{ id: string; test: RegExp }> = [
  { id: "html", test: /^\s*<!doctype html|<html[\s>]/i },
  { id: "dockerfile", test: /^\s*FROM\s+\S+/m },
  { id: "diff", test: /^(diff --git|@@ -\d)/m },
  { id: "markdown", test: /^\s{0,3}#{1,6}\s+\S|^\s*```/m },
  { id: "python", test: /^\s*(def|class)\s+\w+.*:\s*$|^\s*from\s+\S+\s+import\s|^\s*import\s+\w+\s*$/m },
  { id: "rust", test: /\bfn\s+\w+\s*[<(]|\blet\s+mut\b|\bimpl\s+\w|^\s*use\s+[\w:]+;/m },
  { id: "go", test: /^\s*package\s+\w+\s*$|\bfunc\s*\(\s*\w+\s+\*?\w+\s*\)\s*\w+\(|\bfunc\s+\w+\(.*\)\s*[\w(*[]/m },
  { id: "swift", test: /\bimport\s+(SwiftUI|Foundation|UIKit)\b|\bfunc\s+\w+\s*\(.*\)\s*->/ },
  { id: "java", test: /\bSystem\.out\.print|\bpublic\s+static\s+void\s+main\s*\(|^\s*package\s+[\w.]+;/m },
  { id: "typescript", test: /\b(interface|type)\s+\w+\s*[={]|:\s*(string|number|boolean)\b/ },
  { id: "sql", test: /\bselect\b[\s\S]+\bfrom\b/i },
  { id: "yaml", test: /^[a-zA-Z0-9_-]+:\s*(\S.*)?$/m },
];

function isJson(code: string): boolean {
  const trimmed = code.trim();
  if (!/^[[{]/.test(trimmed)) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

/**
 * Detects the language of a snippet.
 *
 * Strategy: exact JSON parse → cheap signature patterns → highlight.js statistical
 * detection restricted to the languages we support. Returns `text` when nothing is
 * confident enough, so the preview never guesses wildly on short input.
 */
export function detectLanguage(code: string): string {
  const trimmed = code.trim();
  if (trimmed.length < MIN_CHARS_FOR_DETECTION) {
    return FALLBACK_LANGUAGE_ID;
  }

  if (isJson(trimmed)) {
    return "json";
  }

  for (const signature of SIGNATURES) {
    if (signature.test.test(code)) {
      return signature.id;
    }
  }

  const result = hljs.highlightAuto(code, AVAILABLE);
  if (result.language && result.relevance >= 5) {
    return HLJS_ALIASES[result.language] ?? FALLBACK_LANGUAGE_ID;
  }

  return FALLBACK_LANGUAGE_ID;
}
