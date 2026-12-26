import type { Project, Screen } from "@/data/projects/types";
import type { Contacts } from "@/data/site";
import type { Member } from "@/data/team";
import { defaultLocale, localePath, type Dictionary, type Locale, type Localized } from "@/i18n";
import type { Design, PageId, Section, Total } from "./types";

/** What the elements of a page show, in one language. The pages and the constructor get the same. */
export interface SiteData {
  lang: Locale;
  t: Pick<Dictionary, "start" | "stage" | "work" | "team" | "cards" | "form">;
  projects: ProjectTile[];
  reel: Reel[];
  facts: { slug: string; name: string; value: string; text: string }[];
  totals: Record<Total, { value: number; label: string }>;
  team: Member[];
  words: { id: string; name: string; company?: string; project?: string; quote: string; position: string }[];
  contacts: Contacts;
}

export type ProjectTile = Pick<Project, "slug" | "name" | "category" | "filters" | "cover">;

export interface Reel {
  slug: string;
  name: string;
  category: string;
  href: string;
  /** What stands behind the screens */
  color: string;
  screens: Screen[];
}

/** A text in the visitor's language, or in Uzbek while it is not translated */
export const say = (text: Localized<string>, lang: Locale) => text[lang]?.trim() || text[defaultLocale];

export const shownSections = (design: Design, page: PageId) => design.pages[page].filter((s) => !s.hidden);

/** Words of clients come one day. Until then a section made for them would be an empty place. */
export const hasSomething = (s: Section, data: SiteData) => {
  const full = { words: data.words, facts: data.facts, team: data.team, projects: data.projects };
  const lists = s.items.flatMap((i) => (i.kind === "partners" ? [i.partners.length] : i.kind in full ? [full[i.kind as keyof typeof full].length] : []));
  return s.items.length > 0 && (lists.length === 0 || lists.some((n) => n > 0));
};

export interface MenuLink {
  id: string;
  name: string;
  href: string;
}

/** The menu follows the home page: the sections that have a name for it, in their order. Portfolio has a page of its own. */
export const menuOf = (design: Design, lang: Locale): MenuLink[] =>
  shownSections(design, "home").flatMap((s) => (s.menu ? [{ id: s.id, name: say(s.menu, lang), href: localePath(lang, s.id === "work" ? "/work" : `/#${s.id}`) }] : []));

/** Where "Start a project" leads: the section with the form, whatever it is called now */
export const formHref = (design: Design, lang: Locale) => {
  const s = shownSections(design, "home").find((o) => o.items.some((i) => i.kind === "form"));
  return localePath(lang, s ? `/#${s.id}` : "/");
};

/** The cards of the services, for the footer and for search engines. They are the ones that tell more when opened. */
export const servicesOf = (design: Design, lang: Locale) => {
  const all = shownSections(design, "home").flatMap((s) => s.items.flatMap((i) => (i.kind === "cards" ? [{ section: s.id, cards: i.cards }] : [])));
  const found = all.find((c) => c.section === "services") ?? all.find((c) => c.cards.some((card) => card.more?.length));
  return (found?.cards ?? []).map((c) => ({ id: c.id, name: say(c.title, lang), text: say(c.text, lang) }));
};

/** An address the way it was typed in the constructor, for a page: a section of this page, or of the home page */
export function hrefOn(page: PageId, sections: Section[], lang: Locale, href: string) {
  if (href.startsWith("#")) return localePath(lang, (sections.some((s) => `#${s.id}` === href) && page === "work" ? "/work" : "/") + href);
  return href.startsWith("/") ? localePath(lang, href) : href;
}
