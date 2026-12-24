import { getDictionary, type Locale } from "@/i18n";
import { Girih } from "@/components/about/Girih";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function About({ lang }: { lang: Locale }) {
  const { about: t } = getDictionary(lang);
  return (
    <section id="about" aria-labelledby="about-title" data-ground="green" className="relative overflow-hidden bg-green text-black">
      <div className="relative">
        <Girih className="absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,#000_30%,transparent_96%)]" />
        <div className="wrap relative flex min-h-[min(44rem,88svh)] items-end pt-[clamp(14rem,28vw,26rem)] pb-[clamp(1.5rem,3vw,3rem)]">
          <SectionTitle id="about-title" className="max-w-[9em]">
            {t.title}
          </SectionTitle>
        </div>
      </div>
      <div className="wrap pb-[clamp(4.5rem,9vw,9rem)]">
        <div className="grid gap-x-6 gap-y-3 md:grid-cols-2 lg:grid-cols-4">
          <p className="type-lead lg:col-span-2">{t.lead}</p>
          <p className="type-lead lg:col-span-2">{t.text}</p>
        </div>
        <ul className="mt-[clamp(3rem,6vw,6rem)] grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {t.values.map((v) => (
            <li key={v.title} className="rise border-t border-black/40 pt-4">
              <h3 className="type-title">{v.title}</h3>
              <p className="mt-2 max-w-[22em]">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
