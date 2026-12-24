"use client";

import { themeScript } from "@/lib/theme";

/**
 * Puts the chosen theme on the page before the first paint. In the browser React never runs the scripts it
 * renders and warns about them, so there this one is plain text.
 */
export function ThemeScript() {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
