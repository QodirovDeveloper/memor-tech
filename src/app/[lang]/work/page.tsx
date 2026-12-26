import type { Metadata } from "next";
import { DesignPage } from "@/components/design/DesignPage";
import { getDictionary, pageLocale } from "@/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const lang = await pageLocale(params);
  const { title, description } = getDictionary(lang).work;
  return pageMetadata({ lang, path: "/work", title, description, image: "/og/home.jpg" });
}

/** All projects. This page is made in the constructor as well. */
export default async function Work({ params }: PageProps<"/[lang]/work">) {
  return <DesignPage page="work" lang={await pageLocale(params)} />;
}
