import type { ReactNode } from "react";
import { formHref, hasSomething, shownSections } from "@/design/data";
import type { PageId } from "@/design/types";
import type { Locale } from "@/i18n/config";
import { getDesign } from "@/server/content";
import { getSiteData } from "@/server/site-data";
import { Sections } from "./Sections";

/** A page of the site, the way it was published from the constructor */
export async function DesignPage({ page, lang, children }: { page: PageId; lang: Locale; children?: ReactNode }) {
  const [design, data] = await Promise.all([getDesign(), getSiteData(lang)]);
  return (
    <main id="main">
      {children}
      <Sections page={page} sections={shownSections(design, page).filter((s) => hasSomething(s, data))} data={data} form={formHref(design, lang)} />
    </main>
  );
}
