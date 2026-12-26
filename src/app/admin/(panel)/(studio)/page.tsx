import type { Metadata } from "next";
import { StudioLoader } from "@/components/builder/StudioLoader";
import { getDictionary, locales, type Localized } from "@/i18n";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";
import { getSiteData } from "@/server/site-data";

export const metadata: Metadata = { title: "Dizayn" };

const inAll = async <T,>(make: (lang: (typeof locales)[number]) => T | Promise<T>) =>
  Object.fromEntries(await Promise.all(locales.map(async (l) => [l, await make(l)] as const))) as Localized<T>;

export default async function Studio() {
  await requireAdmin();
  const [design, data, texts] = await Promise.all([
    getContent("design"),
    inAll(getSiteData),
    inAll((l) => {
      const { header, footer, start } = getDictionary(l);
      return { header, footer, start };
    }),
  ]);
  return <StudioLoader design={design} data={data} texts={texts} year={new Date().getFullYear()} />;
}
