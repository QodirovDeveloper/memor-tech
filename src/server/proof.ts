import "server-only";
import { plural, type Locale, type Localized } from "@/i18n/config";
import { getProjects, getTeam } from "./content";

const distinct = (list: string[]) => new Set(list).size;

const labels: Localized<Record<"projects" | "industries" | "technologies" | "people", Parameters<typeof plural>[2]>> = {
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

/** Counted from what is published, never typed in by hand. Our own products have no industry to serve. */
export async function getTotals(lang: Locale) {
  const [projects, team] = await Promise.all([getProjects(lang), getTeam(lang)]);
  const count = {
    projects: projects.length,
    industries: distinct(projects.filter((p) => p.industry !== "productivity").map((p) => p.industry)),
    technologies: distinct(projects.flatMap((p) => p.stack.flatMap((l) => l.items))),
    // A team of one or two is better introduced than counted.
    people: team.length > 2 ? team.length : 0,
  };
  return Object.entries(count).flatMap(([key, value]) => (value ? [{ value, label: plural(lang, value, labels[lang][key as keyof typeof count]) }] : []));
}

/** The strongest result of the projects chosen for the home page */
export const getFacts = async (lang: Locale) => (await getProjects(lang)).flatMap(({ slug, name, fact, results: [first] }) => (fact && first ? [{ slug, name, ...first }] : []));
