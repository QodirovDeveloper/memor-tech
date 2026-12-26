import "server-only";
import type { Reel, SiteData } from "@/design/data";
import type { Total } from "@/design/types";
import { forStage } from "@/data/projects/pictures";
import { getDictionary, localePath, plural, type Locale, type Localized } from "@/i18n";
import { getContacts, getProjects, getTeam, getTestimonials } from "./content";

const distinct = (list: string[]) => new Set(list).size;

const labels: Localized<Record<Total, Parameters<typeof plural>[2]>> = {
  uz: { projects: { other: "loyiha" }, industries: { other: "soha" }, technologies: { other: "texnologiya" }, people: { other: "jamoa aʼzosi" } },
  ru: {
    projects: { one: "проект", few: "проекта", other: "проектов" },
    industries: { one: "отрасль", few: "отрасли", other: "отраслей" },
    technologies: { one: "технология", few: "технологии", other: "технологий" },
    people: { one: "человек в команде", few: "человека в команде", other: "человек в команде" },
  },
  en: {
    projects: { one: "project", other: "projects" },
    industries: { one: "industry", other: "industries" },
    technologies: { one: "technology", other: "technologies" },
    people: { one: "person on the team", other: "people on the team" },
  },
};

/** Everything the pages show in one language. Numbers are counted from what is published, never typed in by hand. */
export async function getSiteData(lang: Locale): Promise<SiteData> {
  const [projects, team, words, contacts] = await Promise.all([getProjects(lang), getTeam(lang), getTestimonials(lang), getContacts()]);
  const { start, stage, work, team: teamTexts, cards, form } = getDictionary(lang);
  const count: Record<Total, number> = {
    projects: projects.length,
    // Our own products have no industry to serve.
    industries: distinct(projects.filter((p) => p.industry !== "productivity").map((p) => p.industry)),
    technologies: distinct(projects.flatMap((p) => p.stack.flatMap((l) => l.items))),
    people: team.length,
  };
  const total = (of: Total) => ({ value: count[of], label: plural(lang, count[of], labels[lang][of]) });
  return {
    lang,
    t: { start, stage, work, team: teamTexts, cards, form },
    projects: projects.map(({ slug, name, category, filters, cover }) => ({ slug, name, category, filters, cover })),
    reel: projects
      .filter((p) => p.reel)
      .map(({ slug, name, category, cover }): Reel => ({ slug, name, category, href: localePath(lang, `/work/${slug}`), color: cover.color, screens: forStage(cover.screens) })),
    facts: projects.flatMap(({ slug, name, fact, results: [first] }) => (fact && first ? [{ slug, name, ...first }] : [])),
    totals: { projects: total("projects"), industries: total("industries"), technologies: total("technologies"), people: total("people") },
    team,
    words,
    contacts,
  };
}
