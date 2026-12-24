export const locales = ["uz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];

/** The language the site opens in. Its pages have no prefix: / is Uzbek, /ru and /en are the others. */
export const defaultLocale: Locale = "uz";

/** A text in every language. TypeScript points at the one that is missing. */
export type Localized<T> = Record<Locale, T>;

export const languageNames: Localized<string> = { uz: "Oʻzbekcha", ru: "Русский", en: "English" };

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** localePath("ru", "/work/smeta") is /ru/work/smeta, localePath("ru", "/#work") is /ru#work. */
export const localePath = (lang: Locale, path: string) => (lang === defaultLocale ? path : `/${lang}${path.replace(/^\/(?=#|$)/, "")}`);

/** The same address without its language. */
export const withoutLocale = (pathname: string) => pathname.replace(/^\/(?:uz|ru|en)(?=\/|$)/, "") || "/";

type PluralForms = { one?: string; few?: string; many?: string; other: string };

/** The right form for a number: 1 отрасль, 4 отрасли, 6 отраслей. */
export const plural = (lang: Locale, n: number, forms: PluralForms) => forms[new Intl.PluralRules(lang).select(n) as keyof PluralForms] ?? forms.other;
