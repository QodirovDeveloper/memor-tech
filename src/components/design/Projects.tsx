"use client";

import Link from "next/link";
import { addTransitionType, startTransition, useState, ViewTransition, type CSSProperties } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { Cover } from "@/components/work/Cover";
import type { ProjectTile } from "@/design/data";
import { sizesOf } from "@/design/tiles";
import type { ProjectsItem, Tile } from "@/design/types";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

type FilterId = keyof Dictionary["work"]["filters"];

interface Props extends Pick<ProjectsItem, "columns" | "filter" | "sizes"> {
  projects: ProjectTile[];
  lang: Locale;
  t: Dictionary["work"];
  level?: 2 | 3;
  edit?: boolean;
  /** The picture grows into the page of the project. */
  grows: boolean;
}

// Pictures move one by one only when the filter changes, not when the visitor leaves for another page.
const onFilter = (name: string) => ({ filter: name, default: "none" });

/** Widths of the screens inside a picture, by its size and by the number of columns */
const widths = (size: Tile, columns: number) => {
  const wide = size === "wide" || size === "large";
  const share = (wide ? 2 : 1) * (92 / columns);
  const phone = wide ? 92 : 46;
  return wide
    ? { desktop: `(max-width: 1023px) ${Math.round(phone * 0.86)}vw, ${Math.round(share * 0.86)}vw`, phone: `(max-width: 1023px) ${Math.round(phone * 0.24)}vw, ${Math.round(share * 0.24)}vw` }
    : { desktop: `(max-width: 1023px) ${Math.round(phone * 1.04)}vw, ${Math.round(share * 1.04)}vw`, phone: `(max-width: 1023px) ${Math.round(phone * 0.32)}vw, ${Math.round(share * 0.32)}vw` };
};

/** Projects as pictures of different sizes, large and small in turn */
export function Projects({ projects, lang, t, columns, filter, sizes, level, edit, grows }: Props) {
  const [chosen, setChosen] = useState<FilterId>("all");
  const inside = (id: FilterId) => projects.filter((p) => id === "all" || p.filters.includes(id));
  const shown = filter ? inside(chosen) : projects;
  // The chosen sizes are made for the whole list. A part of it finds its own.
  const tiles = sizesOf({ sizes: shown.length === projects.length ? sizes : {}, columns }, shown.map((p) => p.slug));
  const choose = (id: FilterId) =>
    startTransition(() => {
      addTransitionType("filter");
      setChosen(id);
    });

  return (
    <>
      {filter && (
        <>
          <div role="group" aria-label={t.filter} className="chips">
            {(Object.keys(t.filters) as FilterId[]).map((id) => (
              <button key={id} type="button" aria-pressed={chosen === id} onClick={() => !edit && choose(id)} className="chip">
                {t.filters[id]}
                <span>{inside(id).length}</span>
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {t.shown}: {shown.length}
          </p>
        </>
      )}
      <div className="tiles" data-cols={columns} style={{ "--cols": columns } as CSSProperties}>
        {shown.map((p, i) => {
          const tile = <ProjectView key={p.slug} project={p} size={tiles[i]} columns={columns} lang={lang} t={t} level={level} edit={edit} grows={grows} />;
          return edit ? (
            tile
          ) : (
            <ViewTransition key={p.slug} update={onFilter("shuffle")} enter={onFilter("auto")} exit={onFilter("auto")} default="none">
              {tile}
            </ViewTransition>
          );
        })}
      </div>
    </>
  );
}

function ProjectView({ project: p, size, columns, lang, t, level = 3, edit, grows }: { project: ProjectTile; size: Tile; columns: number } & Pick<Props, "lang" | "t" | "level" | "edit" | "grows">) {
  const Title = `h${level}` as const;
  const cover = <Cover slug={p.slug} cover={p.cover} sizes={widths(size, columns)} />;
  const href = localePath(lang, `/work/${p.slug}`);
  // The link covers the whole picture.
  const link = "after:absolute after:inset-0 after:z-10";
  return (
    <article className="tile group" data-size={size} data-part={edit ? p.slug : undefined}>
      {grows ? (
        <ViewTransition name={`work-${p.slug}`} share="morph" default="none">
          {cover}
        </ViewTransition>
      ) : (
        cover
      )}
      <div className="tile-shade" />
      <div className="tile-text">
        <Title className="tile-name">
          {edit ? (
            p.name
          ) : (
            <Link href={href} className={link}>
              {p.name}
              <span className="sr-only">: {t.open}</span>
            </Link>
          )}
        </Title>
        <p className="tile-kind">{p.category}</p>
      </div>
      <span className="tile-go" aria-hidden>
        <ArrowRight className="size-5" />
      </span>
    </article>
  );
}
