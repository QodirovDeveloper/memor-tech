import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberEditor } from "@/components/admin/MemberEditor";
import { getContent } from "@/server/content";
import { knownNames } from "@/server/known";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Jamoa aʼzosi" };

export default async function EditMember({ params }: PageProps<"/admin/team/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const member = (await getContent("team")).find((m) => m.id === id);
  if (!member) notFound();
  return <MemberEditor key={id} id={id} initial={member} known={(await knownNames()).tech} />;
}
