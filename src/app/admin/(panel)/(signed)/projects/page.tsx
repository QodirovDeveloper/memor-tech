import type { Metadata } from "next";
import { EntryList } from "@/components/admin/EntryList";
import { projectIn } from "@/data/projects/view";
import { untranslated } from "@/lib/texts";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Loyihalar" };

export default async function Projects() {
  await requireAdmin();
  const rows = (await getContent("projects")).map((p) => {
    const { name, category, cover } = projectIn("uz", p);
    const notes = [p.reel && "Namoyishda", p.fact && "Raqamlarda", ...untranslated(p.text)].filter((n) => typeof n === "string");
    return { id: p.slug, name, text: category, hidden: Boolean(p.hidden), notes, cover };
  });
  return <EntryList kind="projects" title="Loyihalar" add="Loyiha qoʻshish" rows={rows} empty={{ title: "Hali loyiha yoʻq.", text: "Birinchi loyihani qoʻshing, u saytning bosh sahifasida chiqadi." }} />;
}
