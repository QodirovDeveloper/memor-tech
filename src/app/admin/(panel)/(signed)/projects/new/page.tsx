import type { Metadata } from "next";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { blankProject } from "@/lib/blank";
import { knownNames } from "@/server/known";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Yangi loyiha" };

export default async function NewProject() {
  await requireAdmin();
  return <ProjectEditor initial={blankProject()} known={await knownNames()} />;
}
