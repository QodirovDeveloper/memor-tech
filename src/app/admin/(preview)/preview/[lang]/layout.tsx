import type { Metadata } from "next";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { fonts } from "@/fonts";
import { pageLocale } from "@/i18n";
import { themeViewport } from "@/lib/theme";
import "../../../../[lang]/site.css";

export const metadata: Metadata = { title: "Koʻrib chiqish", robots: { index: false, follow: false } };
export const viewport = themeViewport;

/** A project before it is published, in the styles of the site */
export default async function PreviewLayout({ children, params }: LayoutProps<"/admin/preview/[lang]">) {
  return (
    <html lang={await pageLocale(params)} className={fonts} suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
