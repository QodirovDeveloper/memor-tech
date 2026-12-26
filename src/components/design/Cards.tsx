import type { CSSProperties } from "react";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { say } from "@/design/data";
import type { Card, ItemOf } from "@/design/types";
import { Go } from "./Go";
import { textAt, type Look } from "./look";

/** `lines`: the rows of a list whose cards open */
const block = (i: ItemOf<"cards"> | ItemOf<"facts"> | ItemOf<"words">, lines?: number) => ({ className: "cards", "data-look": i.look, "data-cols": i.columns, "data-opens": lines && true, style: { "--cols": i.columns, "--lines": lines } as CSSProperties });

/** Titles with a line of text. A card with more to say opens. */
export function CardsView({ item: i, look }: { item: ItemOf<"cards">; look: Look }) {
  const List = i.numbers ? "ol" : "ul";
  const projectOf = (c: Card) => look.data.projects.find((p) => p.slug === c.project);
  const opens = i.cards.some((c) => c.more?.length || projectOf(c));
  return (
    <List {...block(i, opens ? Math.ceil(i.cards.length / i.columns) : undefined)}>
      {i.cards.map((c, n) => {
        const project = projectOf(c);
        const head = <Head card={c} path={`cards.${n}`} number={i.numbers ? n + 1 : undefined} look={look} />;
        const part = look.edit ? c.id : undefined;
        if (!c.more?.length && !project) {
          const card = { id: c.id, className: "card", "data-part": part };
          return opens ? (
            <li key={c.id} className="card-cell">
              <div {...card}>{head}</div>
            </li>
          ) : (
            <li key={c.id} {...card}>
              {head}
            </li>
          );
        }
        return (
          <li key={c.id} className="card-cell">
            {/* In the constructor everything that can be written is on view. */}
            <details id={c.id} className="card" open={look.edit} data-part={part}>
              <summary>
                {head}
                <span className="card-plus">
                  <Plus className="size-5" />
                </span>
              </summary>
              <dl className="card-more">
                {c.more?.map((m, k) => (
                  <div key={k}>
                    <dt {...textAt(look, `cards.${n}.more.${k}.name`)}>{say(m.name, look.data.lang)}</dt>
                    <dd {...textAt(look, `cards.${n}.more.${k}.text`)}>{say(m.text, look.data.lang)}</dd>
                  </div>
                ))}
                {project && (
                  <div>
                    <dt>{look.data.t.cards.example}</dt>
                    <dd>
                      <Go look={look} href={`/work/${project.slug}`} className="link inline-flex items-center gap-1.5">
                        {project.name}
                        <ArrowRight />
                      </Go>
                    </dd>
                  </div>
                )}
              </dl>
            </details>
          </li>
        );
      })}
    </List>
  );
}

function Head({ card: c, path, number, look }: { card: Card; path: string; number?: number; look: Look }) {
  const { lang } = look.data;
  const Title = `h${look.level ?? 3}` as const;
  return (
    <>
      {number && (
        <span className="card-number" aria-hidden>
          0{number}
        </span>
      )}
      <Title className="card-title" {...textAt(look, `${path}.title`)}>
        {say(c.title, lang)}
      </Title>
      {(look.edit || say(c.text, lang)) && (
        <p className="card-text" {...textAt(look, `${path}.text`)}>
          {say(c.text, lang)}
        </p>
      )}
    </>
  );
}

/** What was reached in the projects. The numbers come from their pages. */
export function FactsView({ item: i, look }: { item: ItemOf<"facts">; look: Look }) {
  return (
    <ul {...block(i)}>
      {look.data.facts.map((f) => (
        <li key={f.slug} className="card group flex flex-col">
          <p className="card-value">{f.value}</p>
          <p className="card-text mb-6">{f.text}</p>
          <Go look={look} href={`/work/${f.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-[600] text-(--accent) after:absolute after:inset-0">
            <span className="link">{f.name}</span>
            <ArrowRight />
          </Go>
        </li>
      ))}
    </ul>
  );
}

/** Real words of clients, once there are some */
export function WordsView({ item: i, look }: { item: ItemOf<"words">; look: Look }) {
  const { words, projects } = look.data;
  if (words.length === 0) return look.edit ? <p className="empty">Mijozlar fikri hali yoʻq. Birinchisi qoʻshilganda bu boʻlim saytda oʻzi paydo boʻladi.</p> : null;
  return (
    <ul {...block(i)}>
      {words.map((q) => {
        const p = projects.find((x) => x.slug === q.project);
        return (
          <li key={q.id} className="card">
            <figure>
              <blockquote className="card-quote">{q.quote}</blockquote>
              <figcaption className="mt-6">
                <span className="font-[640]">{q.name}</span>
                <span className="block text-(--quiet)">{[q.position, q.company].filter(Boolean).join(", ")}</span>
                {p && (
                  <Go look={look} href={`/work/${p.slug}`} className="link mt-2 inline-block text-(--accent)">
                    {p.name}
                  </Go>
                )}
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
