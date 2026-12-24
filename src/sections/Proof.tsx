import Link from "next/link";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { ArrowRight } from "@/components/ui/icons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getFacts, getTotals } from "@/server/proof";

export async function Proof({ lang }: { lang: Locale }) {
  const { proof: t } = getDictionary(lang);
  const [totals, facts] = await Promise.all([getTotals(lang), getFacts(lang)]);
  return (
    <section id="proof" aria-labelledby="proof-title" data-ground="night" className="section-y bg-night text-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
          <SectionTitle id="proof-title">{t.title}</SectionTitle>
          <dl className="flex flex-wrap gap-x-10 gap-y-3 md:pb-2">
            {totals.map((n) => (
              <div key={n.label} className="flex flex-row-reverse items-baseline gap-2.5">
                <dt className="text-mist">{n.label}</dt>
                <dd className="type-headline tabular-nums">{n.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="mt-[clamp(2.5rem,5vw,5rem)] grid gap-x-6 md:grid-cols-2">
          {facts.map((f) => (
            <li key={f.slug} className="rise group relative border-t border-seam pt-6 pb-10 transition-colors duration-300 hover:border-green md:pt-8 md:pb-[clamp(3rem,5vw,5rem)]">
              <p className="type-number">{f.value}</p>
              <p className="type-lead mt-5 max-w-[17em]">{f.text}</p>
              <Link href={localePath(lang, `/work/${f.slug}`)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-green after:absolute after:inset-0">
                <span className="link">{f.name}</span>
                <ArrowRight />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
