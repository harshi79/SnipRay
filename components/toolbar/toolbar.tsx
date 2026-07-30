"use client";

import { ControlGroup } from "@/components/toolbar/control-group";
import { ExportButton } from "@/components/toolbar/export-button";
import { LanguageControl } from "@/components/toolbar/language-control";
import { ThemeControl } from "@/components/toolbar/theme-control";
import { TypographyControl } from "@/components/toolbar/typography-control";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { useEditorState } from "@/hooks/use-editor-state";
import { PADDING_OPTIONS } from "@/lib/url-state";
import type { ExportApi } from "@/hooks/use-export";
import type { Padding } from "@/types";

export type ToolbarProps = {
  exportApi: ExportApi;
  detectedLanguage: string;
  modifier: string;
};

const PADDING_CHOICES = PADDING_OPTIONS.map((value) => ({ value, label: String(value) }));

export function Toolbar({ exportApi, detectedLanguage, modifier }: ToolbarProps) {
  const { state, update } = useEditorState();

  return (
    <div className="w-full rounded-2xl border border-[var(--color-line)] bg-[#131316]/92 p-3 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-end gap-4 overflow-x-auto px-1 pb-0.5 sm:gap-5 lg:overflow-visible">
          <ControlGroup label="Theme">
            <ThemeControl />
          </ControlGroup>

          <ControlGroup label="Language">
            <LanguageControl detectedLanguage={detectedLanguage} />
          </ControlGroup>

          <ControlGroup label="Padding">
            <SegmentedControl<Padding>
              label="Canvas padding"
              options={PADDING_CHOICES}
              value={state.padding}
              onChange={(padding) => update("padding", padding)}
            />
          </ControlGroup>

          <ControlGroup label="Font">
            <TypographyControl />
          </ControlGroup>

          <ControlGroup label="Background">
            <Switch
              label="Show background"
              checked={state.background}
              onCheckedChange={(checked) => update("background", checked)}
            />
          </ControlGroup>

          <ControlGroup label="Dark">
            <Switch
              label="Dark window"
              checked={state.appearance === "dark"}
              onCheckedChange={(checked) => update("appearance", checked ? "dark" : "light")}
            />
          </ControlGroup>

          <ControlGroup label="Lines">
            <Switch
              label="Show line numbers"
              checked={state.lineNumbers}
              onCheckedChange={(checked) => update("lineNumbers", checked)}
            />
          </ControlGroup>
        </div>

        <div className="flex shrink-0 justify-end">
          <ExportButton api={exportApi} modifier={modifier} />
        </div>
      </div>
    </div>
  );
}
