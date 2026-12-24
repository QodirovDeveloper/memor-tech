import type { Metadata } from "next";
import { lang as addressLang } from "next/root-params";
import { ButtonLink } from "@/components/ui/Button";
import { defaultLocale, getDictionary, isLocale, localePath } from "@/i18n";

export const metadata: Metadata = { title: "404" };

export default async function NotFound() {
  const param = await addressLang();
  const lang = param && isLocale(param) ? param : defaultLocale;
  const { notFound: t, nav } = getDictionary(lang);
  return (
    // Starts under the header, so the header is green as well.
    <main id="main" data-ground="green" className="draft -mt-16 flex min-h-svh flex-col justify-end text-black md:-mt-[4.5rem]">
      <div className="wrap section-y">
        <h1 className="type-hero -ml-[0.04em]">
          {t.title[0]} <br />
          {t.title[1]}
        </h1>
        <p className="type-lead mt-[0.5em] md:mt-[1.6em]">{t.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={localePath(lang, "/")} tone="solid">
            {t.home}
          </ButtonLink>
          <ButtonLink href={localePath(lang, "/#work")} tone="line">
            {nav.work}
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
