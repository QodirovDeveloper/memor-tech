import type { Metadata } from "next";
import { DesignPage } from "@/components/design/DesignPage";
import { servicesOf } from "@/design/data";
import { getDictionary, pageLocale } from "@/i18n";
import { JsonLd, organizationJsonLd, pageMetadata } from "@/lib/seo";
import { getContacts, getDesign } from "@/server/content";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await pageLocale(params);
  const { title, description } = getDictionary(lang).meta;
  return { ...pageMetadata({ lang, path: "/", title, description, image: "/og/home.jpg" }), title: { absolute: title } };
}

/** The sections of the page are made in the constructor of the admin panel (src/design). */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await pageLocale(params);
  const [design, contacts] = await Promise.all([getDesign(), getContacts()]);
  return (
    <DesignPage page="home" lang={lang}>
      <JsonLd data={organizationJsonLd(lang, contacts, servicesOf(design, lang))} />
    </DesignPage>
  );
}
