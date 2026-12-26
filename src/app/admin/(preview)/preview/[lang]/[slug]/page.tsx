import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { projectIn } from "@/data/projects/view";
import { formHref } from "@/design/data";
import { locales, pageLocale } from "@/i18n";
import { CaseStudy } from "@/sections/CaseStudy";
import { getContent, getDesign, nextProject } from "@/server/content";
import { requireAdmin } from "@/server/session";

export default async function Preview({ params }: PageProps<"/admin/preview/[lang]/[slug]">) {
  await requireAdmin();
  const lang = await pageLocale(params);
  const { slug } = await params;
  const project = (await getContent("projects")).find((p) => p.slug === slug);
  if (!project) notFound();
  return (
    <>
      <div data-ground="night" className="sticky top-0 z-50 bg-night text-white">
        <div className="wrap flex min-h-14 items-center justify-between gap-4">
          <p>
            <Link href={`/admin/projects/${slug}`} className="link inline-flex min-h-11 items-center font-[580]">
              Tahrirlash
            </Link>
            <span className="ml-5 text-mist max-sm:hidden">{project.hidden ? "Hali saytda emas" : "Saytda"}</span>
          </p>
          <div className="flex items-center">
            {locales.map((l) => (
              <Link key={l} href={`/admin/preview/${l}/${slug}`} scroll={false} aria-current={l === lang ? "true" : undefined} className="nav-link mx-2.5 font-[560] uppercase">
                {l}
              </Link>
            ))}
            <ThemeToggle label="Rangni almashtirish" className="-mr-2.5" />
          </div>
        </div>
      </div>
      <CaseStudy lang={lang} project={projectIn(lang, project)} next={await nextProject(lang, slug)} contact={formHref(await getDesign(), lang)} />
    </>
  );
}
