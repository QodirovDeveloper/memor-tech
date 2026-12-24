"use client";

import { useLayoutEffect } from "react";
import { Halves } from "@/components/ui/icons";
import { restoreTheme, switchTheme } from "@/lib/theme";

export function ThemeToggle({ label, className = "" }: { label: string; className?: string }) {
  // Before the browser paints
  useLayoutEffect(restoreTheme, []);
  return (
    <button type="button" onClick={switchTheme} aria-label={label} className={`grid size-11 place-items-center ${className}`}>
      <Halves className="size-5.5" />
    </button>
  );
}
