"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import { MenuItem, MenuSeparator } from "@/components/ui/menu-item";
import { Popover } from "@/components/ui/popover";
import { useEditorState } from "@/hooks/use-editor-state";
import { getLanguageName, LANGUAGES } from "@/lib/languages";

export type LanguageControlProps = {
  /** Language chosen by detection, shown when nothing is pinned. */
  detectedLanguage: string;
};

export function LanguageControl({ detectedLanguage }: LanguageControlProps) {
  const { state, update } = useEditorState();
  const [query, setQuery] = useState("");

  const label = state.language
    ? getLanguageName(state.language)
    : `${getLanguageName(detectedLanguage)} (auto)`;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return LANGUAGES;
    return LANGUAGES.filter(
      (language) =>
        language.name.toLowerCase().includes(needle) || language.id.includes(needle),
    );
  }, [query]);

  return (
    <Popover
      label="Choose the language"
      align="start"
      className="w-[240px]"
      onOpenChange={(open) => {
        if (!open) setQuery("");
      }}
      triggerClassName="flex h-8 w-[150px] items-center justify-between gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-raised)] px-2.5 text-[13px] text-neutral-200 transition-colors hover:border-[var(--color-line-strong)] hover:bg-[#232329]"
      trigger={
        <>
          <span className="truncate">{label}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
        </>
      }
    >
      {(close) => (
        <div className="flex max-h-[320px] flex-col">
          <div className="flex items-center gap-2 border-b border-[var(--color-line)] px-2 pb-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search languages"
              aria-label="Search languages"
              className="h-7 w-full border-0 bg-transparent text-[13px] text-neutral-200 outline-none placeholder:text-neutral-600"
            />
          </div>

          <div className="mt-1 min-h-0 flex-1 overflow-y-auto">
            <MenuItem
              selected={state.language === null}
              icon={<Sparkles className="h-3.5 w-3.5 text-neutral-400" />}
              onSelect={() => {
                update("language", null);
                close();
              }}
            >
              Auto-detect
            </MenuItem>
            <MenuSeparator />

            {filtered.length === 0 ? (
              <p className="px-2.5 py-3 text-[13px] text-neutral-500">No languages match.</p>
            ) : (
              filtered.map((language) => (
                <MenuItem
                  key={language.id}
                  selected={state.language === language.id}
                  onSelect={() => {
                    update("language", language.id);
                    close();
                  }}
                >
                  {language.name}
                </MenuItem>
              ))
            )}
          </div>
        </div>
      )}
    </Popover>
  );
}
