import type { Metadata } from "next";
import { getDictionary, localePath, locales, type Locale, type Localized } from "@/i18n";
import type { Project } from "@/data/projects/types";
import { site, socials, type Contacts } from "@/data/site";

const ogLocale: Localized<string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };

/** The addresses of one page in every language, for search engines. */
export const alternates = (path: string, base = "") => ({
  ...Object.fromEntries(locales.map((l) => [l, base + localePath(l, path)])),
  "x-default": base + path,
});

interface Page {
  lang: Locale;
  /** Address without the language */
  path: string;
  title: string;
  description: string;
  /** Share picture, 1200 × 630 */
  image: string;
}

export const pageMetadata = ({ lang, path, title, description, image }: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: localePath(lang, path), languages: alternates(path) },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: ogLocale[lang],
    alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocale[l]),
    url: localePath(lang, path),
    title,
    description,
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image" },
});

/** Structured data for search engines */
export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so the text can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organizationJsonLd = (lang: Locale, contacts: Contacts, services: { name: string; text: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: `${site.url}/apple-icon.png`,
  image: `${site.url}/og/home.jpg`,
  description: getDictionary(lang).meta.description,
  email: contacts.email,
  ...(contacts.phone && { telephone: contacts.phone }),
  address: { "@type": "PostalAddress", addressCountry: "UZ" },
  knowsLanguage: locales,
  sameAs: socials(contacts).map((s) => s.href),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: getDictionary(lang).footer.services,
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.text } })),
  },
});

export const projectJsonLd = (lang: Locale, p: Project) => ({
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: p.name,
  headline: `${p.name}: ${p.category}`,
  description: p.summary,
  inLanguage: lang,
  url: site.url + localePath(lang, `/work/${p.slug}`),
  image: `${site.url}/og/${p.slug}.jpg`,
  about: getDictionary(lang).project.industries[p.industry],
  keywords: p.tech.join(", "),
  creator: { "@id": `${site.url}/#organization` },
});
