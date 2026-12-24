import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/data/projects/types";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { ArrowRight } from "@/components/ui/icons";
import { Cover } from "./Cover";

export type CardSize = "wide" | "large" | "small";
/** What a card shows of a project */
export type Card = Pick<Project, "slug" | "name" | "category" | "summary" | "platforms" | "tech" | "filters" | "cover">;

const span: Record<CardSize, string> = {
  wide: "md:col-span-12",
  large: "md:col-span-7",
  small: "md:col-span-5",
};
const shape: Record<CardSize, string> = {
  wide: "aspect-[4/5] md:aspect-[2/1]",
  large: "aspect-[4/5] md:aspect-auto md:h-[clamp(24rem,46vw,52rem)]",
  small: "aspect-[4/5] md:aspect-auto md:h-[clamp(24rem,46vw,52rem)]",
};
const sizes: Record<CardSize, { desktop: string; phone: string }> = {
  wide: { desktop: "(max-width: 767px) 112vw, 60vw", phone: "(max-width: 767px) 44vw, 18vw" },
  large: { desktop: "(max-width: 767px) 112vw, 48vw", phone: "(max-width: 767px) 48vw, 21vw" },
  small: { desktop: "(max-width: 767px) 112vw, 44vw", phone: "(max-width: 767px) 48vw, 19vw" },
};

export function ProjectCard({ project: p, size, lang, t }: { project: Card; size: CardSize; lang: Locale; t: Dictionary["work"] }) {
  const wide = size === "wide";
  return (
    <article className={`group relative ${span[size]}`}>
      <ViewTransition name={`work-${p.slug}`} share="morph" default="none">
        <Cover slug={p.slug} cover={p.cover} sizes={sizes[size]} className={shape[size]} />
      </ViewTransition>
      <div className={`mt-5 grid gap-x-6 gap-y-3 ${wide ? "md:grid-cols-12" : size === "large" ? "lg:grid-cols-[1fr_1.2fr]" : ""}`}>
        <div className={wide ? "md:col-span-6" : ""}>
          <h3 className="type-headline">
            {/* The link covers the whole card, picture included. */}
            <Link href={localePath(lang, `/work/${p.slug}`)} className="after:absolute after:inset-0 after:z-10">
              {p.name}
            </Link>
          </h3>
          <p className="mt-1.5 text-slate">{p.category}</p>
        </div>
        <div className={wide ? "md:col-span-6" : ""}>
          <p className="type-title max-w-[24em] font-[520]">{p.summary}</p>
          <dl className="mt-3 text-slate">
            <div>
              <dt className="sr-only">{t.platform}</dt>
              <dd>{p.platforms.join(", ")}</dd>
            </div>
            <div>
              <dt className="sr-only">{t.tech}</dt>
              <dd>{p.tech.join(", ")}</dd>
            </div>
          </dl>
          <p className="mt-4 inline-flex items-center gap-2 font-[580] text-leaf" aria-hidden>
            <span className="link">{t.open}</span>
            <ArrowRight />
          </p>
        </div>
      </div>
    </article>
  );
}
