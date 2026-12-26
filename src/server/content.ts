import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { contacts, type Contacts } from "@/data/site";
import { projects } from "@/data/projects";
import type { ProjectFile } from "@/data/projects/types";
import { projectIn } from "@/data/projects/view";
import { team, type Member, type MemberFile } from "@/data/team";
import { testimonials, type TestimonialFile } from "@/data/testimonials";
import { design } from "@/design/initial";
import type { Design } from "@/design/types";
import { defaultLocale, type Locale } from "@/i18n/config";
import { filled } from "@/lib/texts";
import { changeJson, onBlob, readJson } from "./storage";

/** The content that is edited in the admin panel. The words of the buttons and of the form are in src/i18n. */
export interface Content {
  projects: ProjectFile[];
  team: MemberFile[];
  testimonials: TestimonialFile[];
  contacts: Contacts;
  design: Design;
}

/** What the site starts with. A part is read from the storage once it has been saved there. */
const initial: Content = { projects, team, testimonials, contacts, design };

const read = async <K extends keyof Content>(part: K): Promise<Content[K]> => (await readJson<Content[K]>(part)) ?? initial[part];

/** For the panel: a part of the content as it is now, hidden entries as well. Read once per page. */
export const getContent = cache(read);

/** Saves what `change` returns. Nothing is written when it returns undefined. */
export const changeContent = <K extends keyof Content>(part: K, change: (now: Content[K]) => Content[K] | undefined) => changeJson(part, initial[part], change);

/** What the pages of the site remember has this tag. Saving in the panel makes them forget it. */
export const CONTENT_TAG = "content";

// Reads from Vercel Blob are slow and counted, so there the site reads each part once after every save.
const remembered = onBlob ? unstable_cache(async (part: string) => (await readJson(part)) ?? null, [CONTENT_TAG], { tags: [CONTENT_TAG] }) : readJson;
const onSite = cache(async <K extends keyof Content>(part: K): Promise<Content[K]> => ((await remembered(part)) as Content[K] | null | undefined) ?? initial[part]);

const published = <T extends { hidden?: boolean }>(list: T[]) => list.filter((e) => !e.hidden);

/* ---------- Projects ---------- */

export const getProjects = async (lang: Locale) => published(await onSite("projects")).map((p) => projectIn(lang, p));
export const getProject = async (lang: Locale, slug: string) => (await getProjects(lang)).find((p) => p.slug === slug);

/** The next project in the list, wrapping around. None if there is only one. */
export async function nextProject(lang: Locale, slug: string) {
  const all = await getProjects(lang);
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length];
  return next?.slug === slug ? undefined : next;
}

/* ---------- People, words of clients, contacts ---------- */

export const getTeam = async (lang: Locale): Promise<Member[]> =>
  published(await onSite("team")).map(({ id, name, tech, photo, links, text }) => ({ id, name, tech, photo, links, ...filled(text[lang], text[defaultLocale]) }));

export const getTestimonials = async (lang: Locale) =>
  published(await onSite("testimonials")).map(({ id, name, company, project, text }) => ({ id, name, company, project, ...filled(text[lang], text[defaultLocale]) }));

export const getContacts = () => onSite("contacts");

/** The sections of a page that are shown */
export const getDesign = () => onSite("design");
