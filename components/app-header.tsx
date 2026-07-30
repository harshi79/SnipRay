"use client";

import { Keyboard, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";

export type AppHeaderProps = {
  onOpenShortcuts: () => void;
  onClear: () => void;
};

export function AppHeader({ onOpenShortcuts, onClear }: AppHeaderProps) {
  return (
    <header className="relative z-10 flex w-full items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <Wordmark />

      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={onClear}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Clear</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenShortcuts}>
          <Keyboard className="h-4 w-4" />
          <span className="hidden sm:inline">Shortcuts</span>
        </Button>
      </div>
    </header>
  );
}
