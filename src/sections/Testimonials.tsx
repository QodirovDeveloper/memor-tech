import Link from "next/link";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getProjects, getTestimonials } from "@/server/content";

/** Appears by itself once a real quote is published in the admin panel. */
export async function Testimonials({ lang }: { lang: Locale }) {
  const [list, projects] = await Promise.all([getTestimonials(lang), getProjects(lang)]);
  if (list.length === 0) return null;
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" data-ground="paper" className="section-y">
      <div className="wrap">
        <SectionTitle id="testimonials-title">{getDictionary(lang).testimonials.title}</SectionTitle>
        <ul className={`mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-x-6 gap-y-12 ${list.length > 1 ? "md:grid-cols-2" : ""}`}>
          {list.map((q) => {
            const p = projects.find((x) => x.slug === q.project);
            return (
              <li key={q.id} className="border-t border-ink pt-6">
                <figure>
                  <blockquote className="type-headline">{q.quote}</blockquote>
                  <figcaption className="mt-6">
                    <span className="font-[600]">{q.name}</span>
                    <span className="block text-slate">{[q.position, q.company].filter(Boolean).join(", ")}</span>
                    {p && (
                      <Link href={localePath(lang, `/work/${p.slug}`)} className="link mt-2 inline-block text-leaf">
                        {p.name}
                      </Link>
                    )}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
