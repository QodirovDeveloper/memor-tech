import { getDictionary, type Locale } from "@/i18n";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { WorkGrid } from "@/components/work/WorkGrid";
import { getProjects } from "@/server/content";

export async function SelectedWork({ lang }: { lang: Locale }) {
  const { work: t } = getDictionary(lang);
  // Only what a card shows goes to the browser.
  const cards = (await getProjects(lang)).map(({ slug, name, category, summary, platforms, tech, filters, cover }) => ({ slug, name, category, summary, platforms, tech, filters, cover }));
  return (
    <section id="work" aria-labelledby="work-title" data-ground="paper" className="section-y">
      <div className="wrap">
        <WorkGrid projects={cards} lang={lang} t={t} title={<SectionTitle id="work-title">{t.title}</SectionTitle>} />
      </div>
    </section>
  );
}
