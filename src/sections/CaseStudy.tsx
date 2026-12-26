import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { Scene, stageSizes } from "@/components/stage/Scene";
import { ArrowOut, ArrowRight } from "@/components/ui/icons";
import { Cover } from "@/components/work/Cover";
import { Gallery } from "@/components/work/Gallery";
import { forStage } from "@/data/projects/pictures";
import type { Project } from "@/data/projects/types";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { JsonLd, projectJsonLd } from "@/lib/seo";

interface Props {
  lang: Locale;
  project: Project;
  next?: Project;
  /** Where the form is */
  contact: string;
}

/** A project's page: one large sheet on the dark ground. A part that has not been written in the panel is left out. */
export function CaseStudy({ lang, project: p, next, contact }: Props) {
  const { project: t, work, start } = getDictionary(lang);
  const { problem, solution } = p;

  return (
    <main id="main" data-ground="deep" className="case">
      <JsonLd data={projectJsonLd(lang, p)} />
      <div className="wrap">
        <article data-ground="base" className="case-sheet">
          <Opening project={p} lang={lang} />

          {(problem.title || problem.points.length > 0) && (
            <Part id="problem" label={t.problem} title={problem.title}>
              <ul className="case-lines">
                {problem.points.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </Part>
          )}

          {p.gallery.length > 0 && <Gallery project={p} screens={p.gallery.slice(0, 2)} />}

          {(solution.title || solution.steps.length > 0) && (
            <Part id="solution" label={t.solution} title={solution.title}>
              <ol className="cards" data-look="fill" data-cols="2" style={{ "--cols": 2 } as React.CSSProperties}>
                {solution.steps.map((s) => (
                  <li key={s.title + s.text} className="card">
                    <h3 className="card-title case-step">{s.title}</h3>
                    <p className="card-text">{s.text}</p>
                  </li>
                ))}
              </ol>
            </Part>
          )}

          {p.gallery.length > 2 && <Gallery project={p} screens={p.gallery.slice(2)} />}

          {(p.did.length > 0 || p.stack.length > 0) && (
            <section className="case-part grid gap-x-10 gap-y-12 lg:grid-cols-2">
              {p.did.length > 0 && (
                <div>
                  <h2 className="txt" data-size="5" data-bold="">
                    {t.did}
                  </h2>
                  <ul className="case-lines mt-6">
                    {p.did.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </div>
              )}
              {p.stack.length > 0 && (
                <div>
                  <h2 className="txt" data-size="5" data-bold="">
                    {t.tech}
                  </h2>
                  <dl className="case-lines mt-6">
                    {p.stack.map((l) => (
                      <div key={l.layer}>
                        <dt className="type-note text-(--quiet)">{t.layers[l.layer]}</dt>
                        <dd>{l.items.join(", ")}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </section>
          )}

          {p.results.length > 0 && (
            <section aria-labelledby="results" data-ground="green" className="case-results">
              <h2 id="results" className="txt" data-size="5" data-bold="">
                {t.results}
              </h2>
              <ul className={p.results.length % 2 ? "md:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-4"}>
                {p.results.map((r) => (
                  <li key={r.value + r.text}>
                    <p className="card-value">{r.value}</p>
                    <p className="mt-3 max-w-[17em]">{r.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <div className={`mt-[clamp(0.75rem,1.4vw,1.25rem)] grid gap-[clamp(0.75rem,1.4vw,1.25rem)] ${next ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}>
          {next && (
            <div className="tile group case-next" data-size="wide">
              <ViewTransition name={`work-${next.slug}`} share="morph" default="none">
                <Cover slug={next.slug} cover={next.cover} sizes={{ desktop: "(max-width: 1023px) 80vw, 50vw", phone: "(max-width: 1023px) 24vw, 14vw" }} />
              </ViewTransition>
              <div className="tile-shade" />
              <h2 className="tile-text">
                <span className="tile-kind block">{t.next}</span>
                <Link href={localePath(lang, `/work/${next.slug}`)} className="tile-name mt-1.5 block after:absolute after:inset-0 after:z-10">
                  {next.name}
                  <span className="sr-only">: {work.open}</span>
                </Link>
              </h2>
              <span className="tile-go" aria-hidden>
                <ArrowRight className="size-5" />
              </span>
            </div>
          )}
          <div data-ground="panel" className="case-similar">
            <p className="txt" data-size="5" data-bold="">
              {t.similar}
            </p>
            <Link href={contact} className="btn self-start" data-look="fill" data-large data-icon>
              {start}
              <span className="btn-icon">
                <ArrowRight className="size-4.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function Opening({ project: p, lang }: { project: Project; lang: Locale }) {
  const { project: t } = getDictionary(lang);
  const stage = forStage(p.cover.screens);
  const meta = [
    [t.client, p.client],
    [t.industry, t.industries[p.industry]],
    [t.platform, p.platforms.join(", ")],
    [t.status, [t.statuses[p.status], p.year].filter(Boolean).join(", ")],
  ].filter(([, value]) => value);
  return (
    <header>
      <div className="case-head">
        <Link href={localePath(lang, "/work")} className="group inline-flex min-h-11 items-center gap-2 text-(--quiet) transition-colors hover:text-(--on)">
          <ArrowRight className="rotate-180" />
          {t.back}
        </Link>
        <ul className="case-tags" aria-label={t.tech}>
          {p.tech.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
      <h1 className="case-title" style={{ background: p.cover.color }}>
        <span>{p.name}</span> <small>{p.category}</small>
      </h1>
      {stage.length > 0 && (
        <ViewTransition name={`work-${p.slug}`} share="morph" default="none">
          <div className="stage case-stage" style={{ "--own": p.cover.color } as React.CSSProperties}>
            <Scene slug={p.slug} screens={stage} sizes={stageSizes} eager />
          </div>
        </ViewTransition>
      )}
      <div className="case-part grid gap-x-10 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="txt max-w-[17em]" data-size="5" data-bold="">
            {p.summary}
          </p>
          {(p.links.live || p.links.code) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {p.links.live && (
                <Out href={p.links.live} look="fill">
                  {t.live}
                </Out>
              )}
              {p.links.code && (
                <Out href={p.links.code} look="line">
                  {t.code}
                </Out>
              )}
            </div>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-start">
          {meta.map(([k, v]) => (
            <div key={k}>
              <dt className="type-note text-(--quiet)">{k}</dt>
              <dd className="mt-0.5 font-[600]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

const Out = ({ href, look, children }: { href: string; look: "fill" | "line"; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="btn" data-look={look} data-icon>
    {children}
    <span className="btn-icon">
      <ArrowOut className="size-4.5" />
    </span>
  </a>
);

/** A name ("Muammo"), what it says, and the details next to it */
const Part = ({ id, label, title, children }: { id: string; label: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="case-part grid gap-x-10 gap-y-7 lg:grid-cols-[1fr_1.25fr]">
    <h2 id={id}>
      <span className="txt block" data-size="2" data-tone="accent" data-bold="" data-caps="">
        {label}
      </span>
      {title && (
        <span className="txt mt-2.5 block" data-size="5" data-bold="">
          {title}
        </span>
      )}
    </h2>
    {children}
  </section>
);
