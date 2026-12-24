import type { Metadata } from "next";
import { ContactsEditor } from "@/components/admin/ContactsEditor";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Aloqa" };

export default async function ContactsPage() {
  await requireAdmin();
  return <ContactsEditor initial={await getContent("contacts")} />;
}
