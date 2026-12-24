import { getDictionary, type Locale } from "@/i18n";
import { getSteps } from "@/data/process";
import { ProcessDrawing } from "@/components/process/ProcessDrawing";
import { Check } from "@/components/ui/icons";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function Process({ lang }: { lang: Locale }) {
  const { process: t } = getDictionary(lang);
  return (
    <section id="process" aria-labelledby="process-title" data-ground="paper" className="section-y bg-sheet">
      <div className="wrap">
        <SectionTitle id="process-title">{t.title}</SectionTitle>
        <ol className="mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-y-12 md:grid-cols-2 md:gap-x-6 xl:grid-cols-4 xl:gap-0">
          {getSteps(lang).map((s, i) => (
            // Shared rows keep the four lists on the same line.
            <li key={s.title} className="xl:row-span-3 xl:grid xl:grid-rows-subgrid">
              <ProcessDrawing stage={i} strip={i} />
              <div className="pt-6 xl:row-span-2 xl:grid xl:grid-rows-subgrid xl:pr-8">
                <div>
                  <h3 className="type-title flex gap-3">
                    <span className="text-slate tabular-nums">0{i + 1}</span>
                    {s.title}
                  </h3>
                  <p className="mt-2">{s.text}</p>
                </div>
                <div className="mt-5 border-t border-rule pt-4">
                  <p className="sr-only">{t.outcome}</p>
                  <ul className="space-y-1">
                    {s.outcome.map((o) => (
                      <li key={o} className="flex gap-2.5 font-[560]">
                        <Check className="mt-[0.2em] size-[1.1em] shrink-0 text-leaf" />
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
