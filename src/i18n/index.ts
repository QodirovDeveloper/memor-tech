import { notFound } from "next/navigation";
import { isLocale, type Locale, type Localized } from "./config";
import { en } from "./en";
import { ru } from "./ru";
import { uz, type Dictionary } from "./uz";

export * from "./config";
export type { Dictionary } from "./uz";

const dictionaries: Localized<Dictionary> = { uz, ru, en };

/** Texts of the site in one language. Client Components get only the part they need, as props. */
export const getDictionary = (lang: Locale) => dictionaries[lang];

/** The language of a page, from its address. */
export async function pageLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}
