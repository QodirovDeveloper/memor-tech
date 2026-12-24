import type { Viewport } from "next";

/** Colour of the browser's own bar, the same as --color-paper in system.css. */
const barColors = { light: "#eff1ee", dark: "#0a0d0b" } as const;

export const themeViewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: barColors.light },
    { media: "(prefers-color-scheme: dark)", color: barColors.dark },
  ],
};

export type Theme = keyof typeof barColors;

/** Runs before the first paint, so a chosen theme never flashes in the other one. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t=="light"||t=="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const root = () => document.documentElement;
const BAR = "theme-bar";

/** The browser uses the first theme-color tag that fits, so the chosen one goes before the two of the layout. */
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
    // Storage is off: the site follows the device.
  }
  paintBar();
}

/**
 * The site follows the device until the visitor chooses a theme. Choosing the device's own theme forgets the
 * choice, so the site follows the device again.
 */
export function switchTheme() {
  const device: Theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const next: Theme = (root().dataset.theme ?? device) === "dark" ? "light" : "dark";
  const apply = () => {
    if (next === device) delete root().dataset.theme;
    else root().dataset.theme = next;
    try {
      if (next === device) localStorage.removeItem("theme");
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
