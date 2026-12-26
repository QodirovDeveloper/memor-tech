import "server-only";
import { coverOf } from "@/data/projects/pictures";
import { filters, grounds, industries, layers, statuses, type Picture, type ProjectFile } from "@/data/projects/types";
import type { Contacts } from "@/data/site";
import type { MemberFile } from "@/data/team";
import type { TestimonialFile } from "@/data/testimonials";
import { locales, type Locale, type Localized } from "@/i18n/config";
import { isPhone, readPhone } from "@/lib/contact";
import { uzbek } from "@/lib/texts";

/**
 * Everything the admin panel sends is built anew here, field by field: unknown fields are dropped, texts are
 * cleaned and addresses must be real ones.
 */
export type Errors = Record<string, string>;
export type Tree = Record<string, unknown>;
export type Checked<T> = { value: T; errors: Errors };

export const tree = (v: unknown): Tree => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Tree) : {});
export const items = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
export const line = (v: unknown, max = 160) => (typeof v === "string" ? v.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, max) : "");
export const word = (lang: Locale, v: unknown, max?: number) => (lang === "uz" ? uzbek(line(v, max)) : line(v, max));
const oneOf = <T extends string>(options: readonly T[], v: unknown): T => options.find((o) => o === v) ?? options[0];
const tags = (v: unknown, max = 24) => [...new Set(items(v, max).map((t) => line(t, 40)))].filter(Boolean);
export const localized = <T>(make: (lang: Locale) => T) => Object.fromEntries(locales.map((l) => [l, make(l)])) as Localized<T>;
/** Left out of the file when it is off */
export const flag = <K extends string>(d: Tree, name: K) => (d[name] === true ? ({ [name]: true } as Record<K, true>) : {});

const hasText = (v: unknown): boolean => (typeof v === "string" ? v !== "" : Object.values(tree(v)).some(hasText));

/** A list in all languages. Its rows belong together, so a row stays in every language or goes from all of them. */
function rows<T>(text: Tree, pick: (t: Tree) => unknown, make: (row: unknown, lang: Locale) => T): Localized<T[]> {
  const lists = locales.map((l) => items(pick(tree(text[l])), 12));
  const together = Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => locales.map((lang, k) => make(lists[k][i], lang)));
  const kept = together.filter((row) => row.some(hasText));
  return Object.fromEntries(locales.map((l, k) => [l, kept.map((row) => row[k])])) as Localized<T[]>;
}

/** Only http and https, so nothing else can ever become a link on the site. A bare username becomes a profile. */
export function link(v: unknown, profile?: string) {
  const typed = line(v, 400);
  if (!typed) return { href: undefined, wrong: false };
  if (profile && /^@?[\w-]+$/.test(typed)) return { href: profile + typed.replace("@", ""), wrong: false };
  try {
    const { protocol, hostname, href } = new URL(/^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`);
    if (/^https?:$/.test(protocol) && hostname.includes(".")) return { href: href.replace(/\/$/, ""), wrong: false };
  } catch {
    // Not an address
  }
  return { href: undefined, wrong: true };
}

export const WRONG_LINK = "Havolani tekshiring.";
const PICTURE = /^(?:[a-z\d-]+|\/media\/work\/[a-z\d-]+)$/;
const PORTRAIT = /^\/(?:media\/)?team\/[a-z\d-]+\.webp$/;
const SLUG = /^[a-z\d-]+$/;
const COLOR = /^#[\da-f]{6}$/i;

export function checkProject(input: unknown): Checked<Omit<ProjectFile, "slug">> {
  const d = tree(input);
  const text = tree(d.text);
  const errors: Errors = {};

  const name = line(d.name, 60);
  if (!name) errors.name = "Nomini yozing.";
  const live = link(tree(d.links).live);
  const code = link(tree(d.links).code);
  if (live.wrong) errors.live = WRONG_LINK;
  if (code.wrong) errors.code = WRONG_LINK;

  const names = new Set<string>();
  const chosen = items(d.pictures, 40).flatMap((v): Picture[] => {
    const p = tree(v);
    const file = line(p.file, 120);
    if (!PICTURE.test(file) || names.has(file)) return [];
    names.add(file);
    return [{ file, device: p.device === "phone" ? "phone" : "desktop", ...flag(p, "cover"), ...flag(p, "page") }];
  });
  const cover = new Set(coverOf(chosen));
  const pictures = chosen.map((p) => (p.cover && !cover.has(p) ? { ...p, cover: undefined } : p));

  const points = rows(text, (t) => tree(t.problem).points, (v, l) => word(l, v));
  const steps = rows(text, (t) => tree(t.solution).steps, (v, l) => ({ title: word(l, tree(v).title), text: word(l, tree(v).text, 300) }));
  const did = rows(text, (t) => t.did, (v, l) => word(l, v));
  const results = rows(text, (t) => t.results, (v, l) => ({ value: line(tree(v).value, 16), text: word(l, tree(v).text) }));

  const stack = items(d.stack, 20).map(tree);
  return {
    errors,
    value: {
      name,
      ...flag(d, "hidden"),
      ...flag(d, "reel"),
      ...flag(d, "fact"),
      filters: filters.filter((f) => items(d.filters, 9).includes(f)),
      platforms: tags(d.platforms, 8),
      tech: tags(d.tech, 8),
      year: line(d.year, 12),
      status: oneOf(statuses, d.status),
      industry: oneOf(industries, d.industry),
      links: { ...(live.href && { live: live.href }), ...(code.href && { code: code.href }) },
      ...(COLOR.test(line(d.color)) && { color: line(d.color).toLowerCase() }),
      ground: oneOf(grounds, d.ground),
      pictures,
      stack: layers.flatMap((layer) => {
        const list = tags(stack.find((s) => s.layer === layer)?.items);
        return list.length ? [{ layer, items: list }] : [];
      }),
      text: localized((l) => {
        const t = tree(text[l]);
        return {
          category: word(l, t.category, 80),
          summary: word(l, t.summary),
          client: word(l, t.client, 120),
          problem: { title: word(l, tree(t.problem).title), points: points[l] },
          solution: { title: word(l, tree(t.solution).title), steps: steps[l] },
          did: did[l],
          screens: Object.fromEntries(pictures.map(({ file }) => [file, word(l, tree(t.screens)[file])])),
          results: results[l],
        };
      }),
    },
  };
}

export function checkMember(input: unknown): Checked<Omit<MemberFile, "id">> {
  const d = tree(input);
  const errors: Errors = {};
  const name = line(d.name, 60);
  if (!name) errors.name = "Ism va familiyani yozing.";
  const typed = tree(d.links);
  const links: MemberFile["links"] = {};
  for (const [key, profile] of [["github", "https://github.com/"], ["linkedin", "https://www.linkedin.com/in/"], ["telegram", "https://t.me/"], ["site", undefined]] as const) {
    const { href, wrong } = link(typed[key], profile);
    if (href) links[key] = href;
    if (wrong) errors[key] = WRONG_LINK;
  }
  const photo = line(d.photo, 120);
  return {
    errors,
    value: {
      name,
      ...flag(d, "hidden"),
      tech: tags(d.tech, 12),
      ...(PORTRAIT.test(photo) && { photo }),
      links,
      text: localized((l) => ({ role: word(l, tree(tree(d.text)[l]).role, 80), bio: word(l, tree(tree(d.text)[l]).bio) })),
    },
  };
}

export function checkTestimonial(input: unknown): Checked<Omit<TestimonialFile, "id">> {
  const d = tree(input);
  const name = line(d.name, 60);
  const company = line(d.company, 80);
  const project = line(d.project, 80);
  return {
    errors: name ? {} : { name: "Mijozning ismini yozing." },
    value: {
      name,
      ...flag(d, "hidden"),
      ...flag(d, "agreed"),
      ...(company && { company }),
      ...(SLUG.test(project) && { project }),
      text: localized((l) => ({ quote: word(l, tree(tree(d.text)[l]).quote, 600), position: word(l, tree(tree(d.text)[l]).position, 80) })),
    },
  };
}

export function checkContacts(input: unknown): Checked<Contacts> {
  const d = tree(input);
  const errors: Errors = {};
  const email = line(d.email, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Emailni tekshiring.";
  const telegram = line(d.telegram, 80).replace(/^(?:https?:\/\/)?t\.me\//i, "").replace(/^@/, "");
  if (telegram && !/^[a-z]\w{3,31}$/i.test(telegram)) errors.telegram = "Telegram nomini tekshiring, masalan: @memortech.";
  const phone = readPhone(line(d.phone, 40));
  if (phone && !isPhone(phone)) errors.phone = "Raqamni toʻliq yozing, masalan: +998 90 123 45 67.";
  const github = link(d.github, "https://github.com/");
  const linkedin = link(d.linkedin, "https://www.linkedin.com/in/");
  if (github.wrong) errors.github = WRONG_LINK;
  if (linkedin.wrong) errors.linkedin = WRONG_LINK;
  return { errors, value: { phone, email, telegram, github: github.href ?? "", linkedin: linkedin.href ?? "" } };
}
