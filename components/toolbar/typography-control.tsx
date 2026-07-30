"use client";

import { ChevronDown, Type } from "lucide-react";
import { MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu-item";
import { Popover } from "@/components/ui/popover";
import { useEditorState } from "@/hooks/use-editor-state";
import { FONTS, FONTS_BY_ID, FONT_SIZES } from "@/lib/fonts";

export function TypographyControl() {
  const { state, update } = useEditorState();
  const font = FONTS_BY_ID[state.fontId];

  return (
    <Popover
      label="Code typography"
      align="start"
      className="w-[220px]"
      triggerClassName="flex h-8 items-center gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-raised)] px-2.5 text-[13px] text-neutral-200 transition-colors hover:border-[var(--color-line-strong)] hover:bg-[#232329]"
      trigger={
        <>
          <Type className="h-3.5 w-3.5 text-neutral-400" />
          <span className="hidden max-w-[110px] truncate lg:inline">{font.name}</span>
          <span className="text-neutral-500">{state.fontSize}</span>
          <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
        </>
      }
    >
      {() => (
        <div>
          <MenuLabel>Font</MenuLabel>
          {FONTS.map((option) => (
            <MenuItem
              key={option.id}
              selected={option.id === state.fontId}
              onSelect={() => update("fontId", option.id)}
            >
              <span style={{ fontFamily: option.stack }}>{option.name}</span>
            </MenuItem>
          ))}

          <MenuSeparator />
          <MenuLabel>Size</MenuLabel>
          <div className="grid grid-cols-3 gap-1 p-1">
            {FONT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => update("fontSize", size)}
                className={
                  size === state.fontSize
                    ? "rounded-lg bg-white/12 py-1.5 text-[13px] text-white"
                    : "rounded-lg py-1.5 text-[13px] text-neutral-300 hover:bg-white/6"
                }
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </Popover>
  );
}
