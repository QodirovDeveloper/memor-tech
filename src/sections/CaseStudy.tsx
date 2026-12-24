import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { getDictionary, localePath, type Dictionary, type Locale } from "@/i18n";
import { forStage } from "@/data/projects/pictures";
import type { Project } from "@/data/projects/types";
import { CaseStage } from "@/components/stage/CaseStage";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowOut, ArrowRight } from "@/components/ui/icons";
import { Cover } from "@/components/work/Cover";
import { Gallery } from "@/components/work/Gallery";
import { JsonLd, projectJsonLd } from "@/lib/seo";

interface Props {
  lang: Locale;
  project: Project;
  next?: Project;
}

/** A project's page. A part that has not been written in the admin panel is left out. */
export function CaseStudy({ lang, project: p, next }: Props) {
  const { project: t, work, start } = getDictionary(lang);
  const { problem, solution } = p;

  return (
    <main id="main">
      <JsonLd data={projectJsonLd(lang, p)} />
      <article>
        <Opening project={p} lang={lang} />

        {(problem.title || problem.points.length > 0) && (
          <section aria-labelledby="problem" data-ground="night" className="section-y bg-night text-white">
            <div className="wrap grid gap-x-6 gap-y-10 md:grid-cols-12">
              <Heading id="problem" label={t.problem} quiet="text-mist" className="md:col-span-7">
                {problem.title}
              </Heading>
              {problem.points.length > 0 && (
                <ul className="self-end md:col-span-5 lg:col-span-4 lg:col-start-9">
                  {problem.points.map((text) => (
                    <li key={text} className="type-title border-t border-seam py-4 last:pb-0">
                      {text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {(solution.title || solution.steps.length > 0) && (
          <section aria-labelledby="solution" data-ground="paper" className="section-y">
            <div className="wrap">
              <Heading id="solution" label={t.solution} className="max-w-[64rem]">
                {solution.title}
              </Heading>
              {solution.steps.length > 0 && (
                <ol className={`mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-x-6 gap-y-9 sm:grid-cols-2 ${columns(solution.steps.length)}`}>
                  {solution.steps.map((s) => (
                    <li key={s.title + s.text} className="rise border-t border-ink pt-4">
                      <h3 className="type-title">{s.title}</h3>
                      <p className="mt-2 max-w-[24em] text-slate">{s.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        )}

        {p.gallery.length > 0 && (
          <section aria-labelledby="interface" data-ground="paper" className="section-y bg-sheet">
            <div className="wrap">
              <h2 id="interface" className="type-display rise">
                {t.interface}
              </h2>
              <Gallery project={p} />
            </div>
          </section>
        )}

        {(p.did.length > 0 || p.stack.length > 0) && (
          <section data-ground="paper" className="section-y">
            <div className="wrap grid gap-x-6 gap-y-14 md:grid-cols-12">
              {p.did.length > 0 && (
                <div className="md:col-span-5">
                  <h2 className="type-headline">{t.did}</h2>
                  <ul className="mt-6 border-b border-rule">
                    {p.did.map((text) => (
                      <li key={text} className="type-title border-t border-rule py-4 font-[520]">
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {p.stack.length > 0 && (
                <div className="md:col-span-6 md:col-start-7">
                  <h2 className="type-headline">{t.tech}</h2>
                  <dl className="mt-6 border-b border-rule">
                    {p.stack.map((l) => (
                      <div key={l.layer} className="grid gap-x-6 gap-y-0.5 border-t border-rule py-4 sm:grid-cols-[10rem_1fr]">
                        <dt className="text-slate sm:pt-[0.2em]">{t.layers[l.layer]}</dt>
                        <dd className="type-title font-[520]">{l.items.join(", ")}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </section>
        )}

        {p.results.length > 0 && (
          <section aria-labelledby="results" data-ground="green" className="section-y bg-green text-black">
            <div className="wrap">
              <h2 id="results" className="type-display rise">
                {t.results}
              </h2>
              <ul className={`mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-x-6 gap-y-12 ${p.results.length % 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                {p.results.map((r) => (
                  <li key={r.value + r.text} className="border-t border-black/40 pt-6">
                    <p className="type-number">{r.value}</p>
                    <p className="type-lead mt-5 max-w-[17em]">{r.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </article>

      <section aria-labelledby={next && "next"} data-ground="paper" className="section-y">
        <div className="wrap">
          {next && (
            <Link href={localePath(lang, `/work/${next.slug}`)} className="group mb-[clamp(4rem,8vw,8rem)] block">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <h2 id="next">
                  <span className="type-lead block text-slate">{t.next}</span>
                  <span className="type-display mt-2 block">{next.name}</span>
                </h2>
                <p className="flex items-center gap-2 pb-2 font-[580] text-leaf">
                  <span className="link">{work.open}</span>
                  <ArrowRight />
                </p>
              </div>
              <ViewTransition name={`work-${next.slug}`} share="morph" default="none">
                <Cover
                  slug={next.slug}
                  cover={next.cover}
                  sizes={{ desktop: "(max-width: 767px) 112vw, 60vw", phone: "(max-width: 767px) 44vw, 18vw" }}
                  className="mt-7 aspect-[4/5] md:mt-9 md:aspect-[2.2/1]"
                />
              </ViewTransition>
            </Link>
          )}
          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-ink pt-8">
            <p className="type-headline">{t.similar}</p>
            <ButtonLink href={localePath(lang, "/#contact")}>
              {start}
              <ArrowRight />
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Up to four steps stand in one row, more of them in even rows. */
const columns = (count: number) => (count <= 2 ? "" : count % 3 === 0 || count === 5 ? "lg:grid-cols-3" : "lg:grid-cols-4");

function Opening({ project: p, lang }: { project: Project; lang: Locale }) {
  const { project: t, stage: cut }: Dictionary = getDictionary(lang);
  const stage = forStage(p.cover.screens);
  const meta = [
    [t.client, p.client],
    [t.industry, t.industries[p.industry]],
    [t.platform, p.platforms.join(", ")],
    [t.status, [t.statuses[p.status], p.year].filter(Boolean).join(", ")],
  ].filter(([, value]) => value);
  return (
    <header data-ground="paper">
      <div className="wrap pt-6 pb-[clamp(2.5rem,5vw,4.5rem)] md:pt-9">
        <Link href={localePath(lang, "/#work")} className="group inline-flex min-h-11 items-center gap-2 text-slate transition-colors hover:text-ink">
          <ArrowRight className="rotate-180" />
          {t.back}
        </Link>
        <h1 className="type-hero mt-4 -ml-[0.04em] [overflow-wrap:anywhere]">{p.name}</h1>
        <div className="mt-[clamp(1.75rem,3.4vw,3.5rem)] grid gap-x-6 gap-y-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="type-headline max-w-[17em]">{p.summary}</p>
            {(p.links.live || p.links.code) && (
              <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
                {p.links.live && <Out href={p.links.live}>{t.live}</Out>}
                {p.links.code && <Out href={p.links.code}>{t.code}</Out>}
              </div>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-end md:col-span-5 md:col-start-8">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {stage.length > 0 && (
        <ViewTransition name={`work-${p.slug}`} share="morph" default="none">
          <div>
            <CaseStage slug={p.slug} name={p.name} screens={stage} t={cut} />
          </div>
        </ViewTransition>
      )}
    </header>
  );
}

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1.5 font-[580] text-leaf">
    {children}
    <ArrowOut />
  </a>
);

function Heading({ id, label, children, quiet = "text-slate", className = "" }: { id: string; label: string; children: string; quiet?: string; className?: string }) {
  return (
    <h2 id={id} className={className}>
      <span className={children ? `type-lead block ${quiet}` : "type-display"}>{label}</span>
      {children && <span className="type-display mt-2 block">{children}</span>}
    </h2>
  );
}
