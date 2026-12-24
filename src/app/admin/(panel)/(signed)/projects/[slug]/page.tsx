import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { getContent } from "@/server/content";
import { knownNames } from "@/server/known";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Loyiha" };

export default async function EditProject({ params }: PageProps<"/admin/projects/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const project = (await getContent("projects")).find((p) => p.slug === slug);
  if (!project) notFound();
  return <ProjectEditor key={slug} id={slug} initial={project} known={await knownNames()} />;
}
