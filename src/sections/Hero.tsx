import { getDictionary, localePath, type Locale } from "@/i18n";
import { forStage } from "@/data/projects/pictures";
import { Showreel } from "@/components/stage/Showreel";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowDown, ArrowRight } from "@/components/ui/icons";
import { getProjects } from "@/server/content";

export async function Hero({ lang }: { lang: Locale }) {
  const { hero: t, stage, start } = getDictionary(lang);
  const reel = (await getProjects(lang))
    .filter((p) => p.reel)
    .map(({ slug, name, category, cover }) => ({ slug, name, category, href: localePath(lang, `/work/${slug}`), screens: forStage(cover.screens) }));
  return (
    <section aria-labelledby="hero-title" data-ground="paper">
      <div className="wrap pt-[clamp(2.25rem,4.2vw,4.5rem)] pb-[clamp(2.25rem,3.6vw,4rem)]">
        <h1 id="hero-title" className="type-hero -ml-[0.04em]">
          {t.title[0]} <br className="max-sm:hidden" />
          {t.title[1]}
        </h1>
        <div className="mt-[clamp(1.75rem,3.2vw,3.25rem)] flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
          <p className="type-lead max-w-[25em]">{t.text}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={localePath(lang, "/#work")}>
              {t.work}
              <ArrowDown />
            </ButtonLink>
            <ButtonLink href={localePath(lang, "/#contact")} tone="line">
              {start}
              <ArrowRight />
            </ButtonLink>
          </div>
        </div>
      </div>
      {reel.length > 0 && <Showreel reel={reel} t={stage} />}
    </section>
  );
}
