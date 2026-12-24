"use client";

import { addTransitionType, startTransition, useState, ViewTransition, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { ProjectCard, type Card, type CardSize } from "./ProjectCard";

type FilterId = keyof Dictionary["work"]["filters"];

// Cards move one by one only when the filter changes, not when the visitor leaves for another page.
const onFilter = (name: string) => ({ filter: name, default: "none" });

/**
 * Sizes for any number of cards: pairs lean left and right in turn, and an odd card (or both ends of a
 * long list) takes the full width.
 */
function rhythm(count: number): CardSize[] {
  const ends = count % 2 ? 1 : count > 4 ? 2 : 0;
  const pairs = (count - ends) / 2;
  const middle = Array.from({ length: pairs }, (_, i): CardSize[] => ((i + (ends ? 1 : 0)) % 2 ? ["small", "large"] : ["large", "small"])).flat();
  return [...(ends ? (["wide"] as const) : []), ...middle, ...(ends === 2 ? (["wide"] as const) : [])];
}

export function WorkGrid({ projects, lang, t, title }: { projects: Card[]; lang: Locale; t: Dictionary["work"]; title: ReactNode }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const inside = (id: FilterId) => projects.filter((p) => id === "all" || p.filters.includes(id));
  const shown = inside(filter);
  const sizes = rhythm(shown.length);
  const choose = (id: FilterId) =>
    startTransition(() => {
      addTransitionType("filter");
      setFilter(id);
    });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        {title}
        <div role="group" aria-label={t.filter} className="flex flex-wrap gap-x-7 gap-y-1 text-lg md:pb-1.5">
          {(Object.keys(t.filters) as FilterId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => choose(id)}
              className={`flex min-h-11 items-center gap-1.5 border-b-2 font-[560] transition-colors ${filter === id ? "border-green text-ink" : "border-transparent text-slate hover:text-ink"}`}
            >
              {t.filters[id]}
              <span className="type-note text-slate">{inside(id).length}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {t.shown}: {shown.length}
      </p>
      <div className="mt-8 grid gap-x-6 gap-y-16 md:mt-12 md:grid-cols-12 md:gap-y-24">
        {shown.map((p, i) => (
          <ViewTransition key={p.slug} update={onFilter("shuffle")} enter={onFilter("auto")} exit={onFilter("auto")} default="none">
            <ProjectCard project={p} size={sizes[i]} lang={lang} t={t} />
          </ViewTransition>
        ))}
      </div>
    </>
  );
}
