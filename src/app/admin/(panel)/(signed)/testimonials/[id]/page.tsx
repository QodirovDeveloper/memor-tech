import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestimonialEditor } from "@/components/admin/TestimonialEditor";
import { getContent } from "@/server/content";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Mijoz fikri" };

export default async function EditTestimonial({ params }: PageProps<"/admin/testimonials/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [list, projects] = await Promise.all([getContent("testimonials"), getContent("projects")]);
  const testimonial = list.find((q) => q.id === id);
  if (!testimonial) notFound();
  return <TestimonialEditor key={id} id={id} initial={testimonial} projects={projects.map(({ slug, name }) => ({ slug, name }))} />;
}
