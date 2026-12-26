import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { lang as addressLang } from "next/root-params";
import { defaultLocale, getDictionary, isLocale, localePath } from "@/i18n";

export const metadata: Metadata = { title: "404" };

export default async function NotFound() {
  const param = await addressLang();
  const lang = param && isLocale(param) ? param : defaultLocale;
  const { notFound: t, work } = getDictionary(lang);
  return (
    <main id="main" data-ground="scene" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-black text-white">
      <Image src="/scene/hall-wide.webp" alt="" fill sizes="100vw" quality={85} loading="eager" className="-z-10 object-cover object-[76%_62%] max-lg:opacity-60" />
      <div className="wrap section-y">
        <h1 className="txt" data-size="8" data-bold="">
          {t.title[0]} <br />
          {t.title[1]}
        </h1>
        <p className="txt mt-5" data-size="3" data-tone="quiet">
          {t.text}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={localePath(lang, "/")} className="btn" data-look="fill" data-large>
            {t.home}
          </Link>
          <Link href={localePath(lang, "/work")} className="btn" data-look="line" data-large>
            {work.title}
          </Link>
        </div>
      </div>
    </main>
  );
}
