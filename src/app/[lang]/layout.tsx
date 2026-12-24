import type { Metadata } from "next";
import { fonts } from "@/fonts";
import { defaultLocale, getDictionary, isLocale, locales } from "@/i18n";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SectionLinks } from "@/components/layout/SectionLinks";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { site, socials } from "@/data/site";
import { themeViewport } from "@/lib/theme";
import { getContacts } from "@/server/content";
import "./site.css";

// The admin panel renews the pages after every save. This is for the rest: files copied by hand, or a build made
// on another machine.
export const revalidate = 300;

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  applicationName: site.name,
  formatDetection: { telephone: false },
};

export const viewport = themeViewport;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const param = (await params).lang;
  // An unknown address (/abc) still gets a whole page: "not found" in the main language.
  const lang = isLocale(param) ? param : defaultLocale;
  const t = getDictionary(lang);
  return (
    // The theme script may have changed <html> before React starts.
    <html lang={lang} className={fonts} suppressHydrationWarning>
      <body>
        <ThemeScript />
        <a href="#main" className="sr-only z-60 bg-green px-5 py-3 text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t.header.skip}
        </a>
        <SectionLinks />
        <Header lang={lang} t={t.header} names={t.nav} start={t.start} profiles={socials(await getContacts())} />
        {children}
        <Footer lang={lang} />
      </body>
    </html>
  );
}
