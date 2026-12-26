import type { Metadata } from "next";
import { fonts } from "@/fonts";
import "../../../[lang]/site.css";
import "./canvas.css";

export const metadata: Metadata = { title: "Sahifa", robots: { index: false, follow: false } };

/** An empty document in the styles of the site. The constructor shows it in a frame and draws the pages into it. */
export default function CanvasLayout({ children }: LayoutProps<"/admin/canvas">) {
  return (
    <html lang="uz" className={fonts} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
