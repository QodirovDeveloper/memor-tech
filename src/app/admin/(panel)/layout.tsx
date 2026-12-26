import type { Metadata } from "next";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { site } from "@/data/site";
import { fonts } from "@/fonts";
import { themeViewport } from "@/lib/theme";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: `Boshqaruv | ${site.name}`, template: `%s | ${site.name}` },
  robots: { index: false, follow: false },
};
export const viewport = themeViewport();

/** The panel is a document of its own: the site's header, footer and styles are not loaded here. */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="uz" className={fonts} suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
