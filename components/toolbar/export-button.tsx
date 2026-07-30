"use client";

import { ChevronUp, Clipboard, Download, FileCode2, Link2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu-item";
import { Popover } from "@/components/ui/popover";
import { EXPORT_SCALES } from "@/lib/url-state";
import type { ExportApi } from "@/hooks/use-export";
import type { ExportScale } from "@/types";

export type ExportButtonProps = {
  api: ExportApi;
  modifier: string;
};

export function ExportButton({ api, modifier }: ExportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-stretch">
      <Button
        variant="primary"
        onClick={() => void api.savePng()}
        disabled={api.busy}
        className="h-8 rounded-r-none pr-3"
      >
        <Download className="h-3.5 w-3.5" />
        Export
      </Button>

      <Popover
        label="More export options"
        align="end"
        className="w-[240px]"
        open={open}
        onOpenChange={setOpen}
        triggerClassName="flex h-8 w-8 items-center justify-center rounded-l-none rounded-r-lg border-l border-white/20 bg-[var(--color-accent)] text-white transition-colors hover:bg-[#8b6dff]"
        trigger={<ChevronUp className="h-3.5 w-3.5" />}
      >
        {(close) => (
          <div>
            <MenuItem
              icon={<Download className="h-3.5 w-3.5" />}
              hint={`${modifier} S`}
              onSelect={() => {
                close();
                void api.savePng();
              }}
            >
              Save PNG
            </MenuItem>
            <MenuItem
              icon={<FileCode2 className="h-3.5 w-3.5" />}
              hint={`${modifier} ⇧ S`}
              onSelect={() => {
                close();
                void api.saveSvg();
              }}
            >
              Save SVG
            </MenuItem>
            {api.clipboardSupported ? (
              <MenuItem
                icon={<Clipboard className="h-3.5 w-3.5" />}
                hint={`${modifier} ⇧ C`}
                onSelect={() => {
                  close();
                  void api.copyImage();
                }}
              >
                Copy image
              </MenuItem>
            ) : null}
            <MenuItem
              icon={<Link2 className="h-3.5 w-3.5" />}
              hint={`${modifier} ⇧ L`}
              onSelect={() => {
                close();
                void api.copyLink();
              }}
            >
              Copy link
            </MenuItem>

            <MenuSeparator />
            <MenuLabel>Resolution</MenuLabel>
            <div className="grid grid-cols-3 gap-1 p-1">
              {EXPORT_SCALES.map((scale: ExportScale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => api.setScale(scale)}
                  className={
                    scale === api.scale
                      ? "rounded-lg bg-white/12 py-1.5 text-[13px] text-white"
                      : "rounded-lg py-1.5 text-[13px] text-neutral-300 hover:bg-white/6"
                  }
                >
                  {scale}×
                </button>
              ))}
            </div>
          </div>
        )}
      </Popover>
    </div>
  );
}
