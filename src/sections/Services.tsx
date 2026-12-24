import Image from "next/image";
import Link from "next/link";
import { getDictionary, localePath, type Dictionary, type Locale } from "@/i18n";
import { deviceSize, screenSrc } from "@/data/projects/pictures";
import type { Project } from "@/data/projects/types";
import { getServices, type Service } from "@/data/services";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getProjects } from "@/server/content";

export async function Services({ lang }: { lang: Locale }) {
  const { services: t } = getDictionary(lang);
  const projects = await getProjects(lang);
  return (
    <section id="services" aria-labelledby="services-title" data-ground="paper" className="section-y">
      <div className="wrap">
        <SectionTitle id="services-title">{t.title}</SectionTitle>
        <div className="mt-[clamp(2.25rem,4.5vw,4.5rem)] border-b border-ink">
          {getServices(lang).map((s, i) => (
            <ServiceRow key={s.id} service={s} example={projects.find((p) => p.slug === s.project)} open={i === 0} lang={lang} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}

interface Row {
  service: Service;
  /** Not there while the project is hidden */
  example?: Project;
  open: boolean;
  lang: Locale;
  t: Dictionary["services"];
}

function ServiceRow({ service: s, example: p, open, lang, t }: Row) {
  const screens = p ? [...p.gallery, ...p.cover.screens] : [];
  const screen = screens.find((x) => x.file === s.screen) ?? screens[0];
  const phone = screen?.device === "phone";
  return (
    // Same name: opening one closes the others, without a script.
    <details id={s.id} name="services" open={open} className="service scroll-mt-28 border-t border-ink">
      <summary className="group flex items-center justify-between gap-6 py-5 transition-colors hover:text-leaf md:py-7">
        <h3 className="type-headline">{s.name}</h3>
        <Plus className="plus size-7 shrink-0 md:size-9" />
      </summary>
      <div className="grid gap-x-6 gap-y-8 pt-1 pb-10 md:grid-cols-12 md:pb-16">
        <dl className="self-start border-b border-rule md:col-span-7 lg:col-span-6">
          {[
            [t.what, s.what],
            [t.problem, s.problem],
            [t.value, s.value],
          ].map(([label, text]) => (
            <div key={label} className="grid gap-x-6 gap-y-1 border-t border-rule py-4 sm:grid-cols-[8rem_1fr] sm:py-5">
              <dt className="text-slate sm:pt-[0.2em]">{label}</dt>
              <dd className="type-title">{text}</dd>
            </div>
          ))}
        </dl>
        {p && screen && (
          <Link href={localePath(lang, `/work/${p.slug}`)} className="group block md:col-span-5 lg:col-start-8">
            <span className="draft relative block aspect-[4/3] overflow-hidden">
              <Image
                src={screenSrc(p.slug, screen)}
                alt=""
                {...deviceSize[screen.device]}
                sizes={phone ? "(max-width: 767px) 45vw, 20vw" : "(max-width: 767px) 100vw, 44vw"}
                quality={75}
                className={`absolute transition-[translate] duration-700 ease-out group-hover:-translate-y-2 ${phone ? "top-[14%] left-1/2 w-[46%] -translate-x-1/2 rounded-[1.1rem]" : "top-[14%] left-[9%] w-[112%] max-w-none rounded-[8px]"}`}
              />
            </span>
            <span className="mt-3 flex items-center justify-between gap-4">
              <span>
                <span className="text-slate">{t.example}: </span>
                <span className="link font-[580]">{p.name}</span>
              </span>
              <ArrowRight />
            </span>
          </Link>
        )}
      </div>
    </details>
  );
}
