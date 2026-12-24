import type { Metadata } from "next";
import { MemberEditor } from "@/components/admin/MemberEditor";
import { blankMember } from "@/lib/blank";
import { knownNames } from "@/server/known";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Yangi aʼzo" };

export default async function NewMember() {
  await requireAdmin();
  return <MemberEditor initial={blankMember()} known={(await knownNames()).tech} />;
}
