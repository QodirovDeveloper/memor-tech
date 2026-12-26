"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { languageNames, localePath, locales, withoutLocale, type Locale } from "@/i18n/config";
import { Check, Chevron, Globe } from "@/components/ui/icons";

/** The same page in the other languages. It stays at the same height, so the reader keeps the place. */
const useLanguages = () => {
  const path = withoutLocale(usePathname());
  return locales.map((l) => ({ lang: l, name: languageNames[l], href: localePath(l, path) }));
};

/** Button with the current language and the list under it */
export function LanguageMenu({ lang, label }: { lang: Locale; label: string }) {
  const list = useRef<HTMLUListElement>(null);
  return (
    <>
      <button type="button" popoverTarget="languages" aria-label={`${label}: ${lang.toUpperCase()}, ${languageNames[lang]}`} className="languages-button inline-flex min-h-10 items-center justify-center gap-1.5 px-3 font-[600] uppercase">
        <Globe className="size-4.5" />
        {lang}
        <Chevron className="size-4 max-lg:hidden" />
      </button>
      <ul ref={list} id="languages" popover="auto" data-ground="paper" className="languages">
        {useLanguages().map((l) => (
          <li key={l.lang}>
            <Link
              href={l.href}
              hrefLang={l.lang}
              lang={l.lang}
              scroll={false}
              aria-current={l.lang === lang ? "true" : undefined}
              onClick={() => list.current?.hidePopover()}
              className="flex min-h-11 items-center justify-between gap-6 rounded-[3px] px-3 hover:bg-paper"
            >
              {l.name}
              {l.lang === lang && <Check className="size-4.5 text-leaf" />}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** All languages in a row, for the menu on phones */
export function LanguageRow({ lang, label, onChoose }: { lang: Locale; label: string; onChoose: () => void }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-6">
      {useLanguages().map((l) => (
        <li key={l.lang}>
          <Link
            href={l.href}
            hrefLang={l.lang}
            lang={l.lang}
            scroll={false}
            aria-current={l.lang === lang ? "true" : undefined}
            onClick={onChoose}
            className={`inline-flex min-h-11 items-center ${l.lang === lang ? "font-[640] underline decoration-2 underline-offset-[0.35em]" : ""}`}
          >
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
