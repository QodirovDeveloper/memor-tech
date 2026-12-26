import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formHref } from "@/design/data";
import { defaultLocale, pageLocale } from "@/i18n";
import { pageMetadata } from "@/lib/seo";
import { CaseStudy } from "@/sections/CaseStudy";
import { getDesign, getProject, getProjects, nextProject } from "@/server/content";

type Props = PageProps<"/[lang]/work/[slug]">;

export const generateStaticParams = async () => (await getProjects(defaultLocale)).map(({ slug }) => ({ slug }));

async function read(params: Props["params"]) {
  const lang = await pageLocale(params);
  const project = await getProject(lang, (await params).slug);
  if (!project) notFound();
  return { lang, project };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, project: p } = await read(params);
  return pageMetadata({ lang, path: `/work/${p.slug}`, title: `${p.name}: ${p.category}`, description: p.summary, image: `/og/${p.slug}.jpg` });
}

export default async function Page({ params }: Props) {
  const { lang, project } = await read(params);
  return <CaseStudy lang={lang} project={project} next={await nextProject(lang, project.slug)} contact={formHref(await getDesign(), lang)} />;
}
