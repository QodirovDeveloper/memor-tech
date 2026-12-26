import type { Viewport } from "next";
import type { Design, Theme as Start } from "@/design/types";

/** Colour of the browser's own bar, the same as the top of the pages. */
const barColors = { light: "#f4f6f3", dark: "#0a0d0b" } as const;

export type Theme = keyof typeof barColors;

/** The theme a page opens in is chosen in the constructor. "device" follows the visitor's device. */
export const themeViewport = (start: Start = "device"): Viewport =>
  start === "device"
    ? {
        colorScheme: "light dark",
        themeColor: [
          { media: "(prefers-color-scheme: light)", color: barColors.light },
          { media: "(prefers-color-scheme: dark)", color: barColors.dark },
        ],
      }
    : { colorScheme: start, themeColor: barColors[start] };

/** For <html>: the theme and the corners of the whole site */
export const htmlLook = ({ theme, corner }: Pick<Design, "theme" | "corner">) => ({
  "data-corner": corner,
  ...(theme !== "device" && { "data-theme": theme, "data-start": theme }),
});

/** Runs before the first paint, so a chosen theme never flashes in the other one. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t=="light"||t=="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const root = () => document.documentElement;
const BAR = "theme-bar";

/** The browser uses the first theme-color tag that fits, so the chosen one goes before those of the layout. */
function paintBar() {
  document.getElementById(BAR)?.remove();
  const theme = root().dataset.theme as Theme | undefined;
  if (theme) document.head.prepend(Object.assign(document.createElement("meta"), { id: BAR, name: "theme-color", content: barColors[theme] }));
}

/** React builds <html> anew when the language changes. This puts the chosen theme back. */
export function restoreTheme() {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") root().dataset.theme = stored;
  } catch {
    // Storage is off: the page stays in the theme it opens in.
  }
  paintBar();
}

/** The page opens in its own theme until the visitor chooses the other one. Choosing the first one again forgets the choice. */
export function switchTheme() {
  const start = root().dataset.start as Theme | undefined;
  const own: Theme = start ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next: Theme = (root().dataset.theme ?? own) === "dark" ? "light" : "dark";
  const apply = () => {
    if (next === own && !start) delete root().dataset.theme;
    else root().dataset.theme = next;
    try {
      if (next === own) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      // Storage is off: the theme lasts until the page is closed.
    }
    paintBar();
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  // The new theme crosses the page behind a line (data-wipe in system.css).
  root().dataset.wipe = "";
  document.startViewTransition(apply).finished.finally(() => delete root().dataset.wipe);
}
