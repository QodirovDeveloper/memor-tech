import type { Metadata } from "next";
import { TestimonialEditor } from "@/components/admin/TestimonialEditor";
import { blankTestimonial } from "@/lib/blank";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Yangi fikr" };

export default async function NewTestimonial() {
  await requireAdmin();
  return <TestimonialEditor initial={blankTestimonial()} projects={(await getContent("projects")).map(({ slug, name }) => ({ slug, name }))} />;
}
