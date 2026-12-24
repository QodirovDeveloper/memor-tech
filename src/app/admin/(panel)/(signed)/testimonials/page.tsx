import type { Metadata } from "next";
import { EntryList } from "@/components/admin/EntryList";
import { untranslated } from "@/lib/texts";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Fikrlar" };

export default async function Testimonials() {
  await requireAdmin();
  const rows = (await getContent("testimonials")).map((q) => ({ id: q.id, name: [q.name, q.company].filter(Boolean).join(", "), text: q.text.uz.quote, hidden: Boolean(q.hidden), notes: [...(q.agreed ? [] : ["Mijoz roziligi yoʻq"]), ...untranslated(q.text)] }));
  return (
    <EntryList
      kind="testimonials"
      title="Mijozlar fikri"
      add="Fikr qoʻshish"
      rows={rows}
      empty={{ title: "Hali fikr yoʻq.", text: "Birinchi haqiqiy fikr chiqarilguncha bu boʻlim saytda koʻrinmaydi." }}
    />
  );
}
