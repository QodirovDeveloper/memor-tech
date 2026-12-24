import type { Metadata } from "next";
import { getDictionary, pageLocale } from "@/i18n";
import { JsonLd, organizationJsonLd, pageMetadata } from "@/lib/seo";
import { About } from "@/sections/About";
import { Contact } from "@/sections/Contact";
import { Hero } from "@/sections/Hero";
import { Process } from "@/sections/Process";
import { Proof } from "@/sections/Proof";
import { SelectedWork } from "@/sections/SelectedWork";
import { Services } from "@/sections/Services";
import { Team } from "@/sections/Team";
import { Testimonials } from "@/sections/Testimonials";
import { getContacts } from "@/server/content";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await pageLocale(params);
  const { title, description } = getDictionary(lang).meta;
  return { ...pageMetadata({ lang, path: "/", title, description, image: "/og/home.jpg" }), title: { absolute: title } };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await pageLocale(params);
  return (
    <main id="main">
      <JsonLd data={organizationJsonLd(lang, await getContacts())} />
      <Hero lang={lang} />
      <SelectedWork lang={lang} />
      <Proof lang={lang} />
      <Services lang={lang} />
      <About lang={lang} />
      <Team lang={lang} />
      <Process lang={lang} />
      <Testimonials lang={lang} />
      <Contact lang={lang} />
    </main>
  );
}
