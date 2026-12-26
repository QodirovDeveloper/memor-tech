import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SectionLinks } from "@/components/layout/SectionLinks";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { site, socials } from "@/data/site";
import { formHref, menuOf, servicesOf } from "@/design/data";
import { fonts } from "@/fonts";
import { defaultLocale, getDictionary, isLocale, locales } from "@/i18n";
import { htmlLook, themeViewport } from "@/lib/theme";
import { getContacts, getDesign } from "@/server/content";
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

export const generateViewport = async (): Promise<Viewport> => themeViewport((await getDesign()).theme);

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const param = (await params).lang;
  // An unknown address (/abc) still gets a whole page: "not found" in the main language.
  const lang = isLocale(param) ? param : defaultLocale;
  const t = getDictionary(lang);
  const [design, contacts] = await Promise.all([getDesign(), getContacts()]);
  const menu = menuOf(design, lang);
  return (
    // The theme script may have changed <html> before React starts.
    <html lang={lang} className={fonts} {...htmlLook(design)} suppressHydrationWarning>
      <body>
        <ThemeScript />
        <a href="#main" className="sr-only z-60 bg-green px-5 py-3 text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t.header.skip}
        </a>
        <SectionLinks />
        <Header lang={lang} t={t.header} menu={menu} start={t.start} contact={formHref(design, lang)} phone={contacts.phone} profiles={socials(contacts)} />
        {children}
        <Footer lang={lang} t={t.footer} home={t.header.home} menu={menu} services={servicesOf(design, lang)} contacts={contacts} year={new Date().getFullYear()} />
      </body>
    </html>
  );
}
