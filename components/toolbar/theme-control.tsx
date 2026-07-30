"use client";

import { ChevronDown } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { useEditorState } from "@/hooks/use-editor-state";
import { backgroundGradient, getTheme, THEMES } from "@/lib/themes";
import { cx } from "@/lib/utils";

export function ThemeControl() {
  const { state, update } = useEditorState();
  const active = getTheme(state.themeId);

  return (
    <Popover
      label="Choose a syntax theme"
      align="start"
      className="w-[280px]"
      triggerClassName="flex h-8 items-center gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-raised)] pl-1.5 pr-2 text-[13px] text-neutral-200 transition-colors hover:border-[var(--color-line-strong)] hover:bg-[#232329]"
      trigger={
        <>
          <span
            className="h-[18px] w-[18px] rounded-full ring-1 ring-white/10"
            style={{ background: backgroundGradient(active) }}
          />
          <span className="hidden sm:inline">{active.name}</span>
          <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
        </>
      }
    >
      {(close) => (
        <div className="grid grid-cols-2 gap-1">
          {THEMES.map((theme) => {
            const selected = theme.id === state.themeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  update("themeId", theme.id);
                  close();
                }}
                className={cx(
                  "flex items-center gap-2 rounded-lg px-2 py-2 text-left text-[13px] transition-colors",
                  selected ? "bg-white/10 text-white" : "text-neutral-300 hover:bg-white/6",
                )}
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/12"
                  style={{ background: backgroundGradient(theme) }}
                />
                <span className="truncate">{theme.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </Popover>
  );
}
