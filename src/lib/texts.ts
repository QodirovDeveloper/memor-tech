import { defaultLocale, locales, type Localized } from "@/i18n/config";

/** Work with the texts of the content: the same functions serve the pages and the admin panel. */

type Tree = Record<string, unknown>;
const isTree = (v: unknown): v is Tree => typeof v === "object" && v !== null && !Array.isArray(v);

/** What is not translated yet is shown in the main language, so a page never has a hole in it. */
export function filled<T>(text: T | undefined, main: T): T {
  if (typeof main === "string") return (typeof text === "string" && text.trim() ? text : main) as T;
  if (Array.isArray(main)) return main.map((m, i) => filled((text as unknown[] | undefined)?.[i], m)) as T;
  if (isTree(main)) return Object.fromEntries(Object.entries(main).map(([k, m]) => [k, filled((text as Tree | undefined)?.[k], m)])) as T;
  return text ?? main;
}

/** How many texts of the main language have no translation */
export function gaps(text: unknown, main: unknown): number {
  if (typeof main === "string") return main.trim() && !(typeof text === "string" && text.trim()) ? 1 : 0;
  if (Array.isArray(main)) return main.reduce<number>((n, m, i) => n + gaps((text as unknown[] | undefined)?.[i], m), 0);
  if (isTree(main)) return Object.entries(main).reduce((n, [k, m]) => n + gaps((text as Tree | undefined)?.[k], m), 0);
  return 0;
}

/** Typed apostrophes become letters of the alphabet: o' is oʻ, ma'lumot is maʼlumot. */
export const uzbek = (s: string) => s.replace(/([OoGg])['`‘’´ʼ]/g, "$1ʻ").replace(/(\p{L})['`‘’´](?=\p{L})/gu, "$1ʼ");

const cyrillic: Record<string, string> = Object.fromEntries(
  "а-a б-b в-v г-g д-d е-e ё-yo ж-j з-z и-i й-y к-k л-l м-m н-n о-o п-p р-r с-s т-t у-u ф-f х-x ц-ts ч-ch ш-sh щ-sh ъ- ы-i ь- э-e ю-yu я-ya ў-o қ-q ғ-g ҳ-h".split(" ").map((p) => p.split("-") as [string, string]),
);

/** A name as part of an address: "Sogʻlom Bola" is soglom-bola. */
export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[а-яёўқғҳ]/g, (c) => cyrillic[c] ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'`‘’´ʻʼ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

/** What is not translated yet, in words: "RU: 3 ta matn yoʻq" */
export const untranslated = (text: Localized<unknown>) =>
  locales.flatMap((l) => {
    const empty = gaps(text[l], text[defaultLocale]);
    return empty ? [`${l.toUpperCase()}: ${empty} ta matn yoʻq`] : [];
  });
