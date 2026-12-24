import type { Metadata } from "next";
import { EntryList } from "@/components/admin/EntryList";
import { untranslated } from "@/lib/texts";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Jamoa" };

export default async function Team() {
  await requireAdmin();
  const rows = (await getContent("team")).map((m) => ({ id: m.id, name: m.name, text: m.text.uz.role, hidden: Boolean(m.hidden), photo: m.photo, notes: [...(m.photo ? [] : ["Surat yoʻq"]), ...untranslated(m.text)] }));
  return <EntryList kind="team" title="Jamoa" add="Aʼzo qoʻshish" rows={rows} empty={{ title: "Hali hech kim yoʻq.", text: "Jamoa boʻlimi saytda birinchi aʼzo qoʻshilgandan keyin paydo boʻladi." }} />;
}
