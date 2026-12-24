import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "404" };

/** Every address without a page ends here, so the visitor sees "not found" in the right language. */
export default function Unknown() {
  notFound();
}
