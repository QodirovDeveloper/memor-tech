import { defaultLocale, type Locale } from "@/i18n/config";
import { filled } from "@/lib/texts";
import { colorOf } from "./colors";
import { coverOf } from "./pictures";
import type { Picture, Project, ProjectFile } from "./types";

/** The other platform names are the same in every language. */
const web = { uz: "Veb", ru: "Веб", en: "Web" };

/** A project in one language: what is not translated yet is shown in Uzbek. */
export function projectIn(lang: Locale, { text, pictures, color, ground, platforms, ...facts }: ProjectFile): Project {
  const { screens, ...words } = filled(text[lang], text[defaultLocale]);
  const named = (list: Picture[]) => list.map(({ file, device }) => ({ file, device, text: screens[file] ?? "" }));
  return {
    ...facts,
    ...words,
    platforms: platforms.map((p) => (p === "Web" ? web[lang] : p)),
    cover: { color: colorOf({ slug: facts.slug, color, ground }), screens: named(coverOf(pictures)) },
    gallery: named(pictures.filter((p) => p.page)),
  };
}
