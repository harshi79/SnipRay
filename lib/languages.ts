import type { LanguageOption } from "@/types";

/**
 * Languages offered in the picker.
 *
 * `id` matches the Shiki grammar id (grammars are loaded lazily, one at a time).
 * `detectAs` lists the highlight.js grammar names that should resolve to this entry
 * when automatic detection runs.
 */
export const LANGUAGES: LanguageOption[] = [
  { id: "bash", name: "Bash", detectAs: ["bash", "shell"] },
  { id: "c", name: "C", detectAs: ["c"] },
  { id: "clojure", name: "Clojure", detectAs: ["clojure"] },
  { id: "cpp", name: "C++", detectAs: ["cpp"] },
  { id: "csharp", name: "C#", detectAs: ["csharp"] },
  { id: "css", name: "CSS", detectAs: ["css"] },
  { id: "dart", name: "Dart", detectAs: ["dart"] },
  { id: "diff", name: "Diff", detectAs: ["diff"] },
  { id: "dockerfile", name: "Docker", detectAs: ["dockerfile"] },
  { id: "elixir", name: "Elixir", detectAs: ["elixir"] },
  { id: "erlang", name: "Erlang", detectAs: ["erlang"] },
  { id: "go", name: "Go", detectAs: ["go"] },
  { id: "graphql", name: "GraphQL", detectAs: ["graphql"] },
  { id: "haskell", name: "Haskell", detectAs: ["haskell"] },
  { id: "hcl", name: "HCL" },
  { id: "html", name: "HTML", detectAs: ["xml", "html"] },
  { id: "java", name: "Java", detectAs: ["java"] },
  { id: "javascript", name: "JavaScript", detectAs: ["javascript"] },
  { id: "json", name: "JSON", detectAs: ["json"] },
  { id: "jsx", name: "JSX" },
  { id: "julia", name: "Julia", detectAs: ["julia"] },
  { id: "kotlin", name: "Kotlin", detectAs: ["kotlin"] },
  { id: "latex", name: "LaTeX", detectAs: ["latex", "tex"] },
  { id: "lisp", name: "Lisp", detectAs: ["lisp"] },
  { id: "lua", name: "Lua", detectAs: ["lua"] },
  { id: "markdown", name: "Markdown", detectAs: ["markdown"] },
  { id: "matlab", name: "MATLAB", detectAs: ["matlab"] },
  { id: "nix", name: "Nix", detectAs: ["nix"] },
  { id: "objective-c", name: "Objective-C", detectAs: ["objectivec"] },
  { id: "ocaml", name: "OCaml", detectAs: ["ocaml"] },
  { id: "perl", name: "Perl", detectAs: ["perl"] },
  { id: "php", name: "PHP", detectAs: ["php"] },
  { id: "powershell", name: "PowerShell", detectAs: ["powershell"] },
  { id: "prisma", name: "Prisma" },
  { id: "python", name: "Python", detectAs: ["python"] },
  { id: "r", name: "R", detectAs: ["r"] },
  { id: "ruby", name: "Ruby", detectAs: ["ruby"] },
  { id: "rust", name: "Rust", detectAs: ["rust"] },
  { id: "scala", name: "Scala", detectAs: ["scala"] },
  { id: "scss", name: "SCSS", detectAs: ["scss"] },
  { id: "solidity", name: "Solidity" },
  { id: "sql", name: "SQL", detectAs: ["sql"] },
  { id: "svelte", name: "Svelte" },
  { id: "swift", name: "Swift", detectAs: ["swift"] },
  { id: "toml", name: "TOML", detectAs: ["ini", "toml"] },
  { id: "tsx", name: "TSX" },
  { id: "typescript", name: "TypeScript", detectAs: ["typescript"] },
  { id: "vue", name: "Vue" },
  { id: "xml", name: "XML" },
  { id: "yaml", name: "YAML", detectAs: ["yaml"] },
  { id: "zig", name: "Zig" },
  { id: "text", name: "Plain Text", detectAs: ["plaintext"] },
];

export const LANGUAGES_BY_ID: Record<string, LanguageOption> = Object.fromEntries(
  LANGUAGES.map((language) => [language.id, language]),
);

export const FALLBACK_LANGUAGE_ID = "text";

/** highlight.js grammar name -> Snapline language id. */
export const HLJS_ALIASES: Record<string, string> = LANGUAGES.reduce<Record<string, string>>(
  (map, language) => {
    for (const alias of language.detectAs ?? []) {
      map[alias] = language.id;
    }
    return map;
  },
  {},
);

/** The subset of highlight.js grammars we let auto-detection choose from. */
export const DETECTABLE_HLJS_LANGUAGES = Object.keys(HLJS_ALIASES).filter(
  (name) => name !== "plaintext",
);

export function getLanguageName(id: string | null): string {
  if (!id) return "Auto";
  return LANGUAGES_BY_ID[id]?.name ?? "Plain Text";
}
