import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import type { Inquiry, InquiryStatus } from "@/lib/contact";
import { changeJson, readJson } from "./storage";

/** An inquiry from the contact form */
export interface StoredInquiry extends Inquiry {
  id: string;
  /** When it arrived, ISO */
  at: string;
  /** Language of the page it was written on */
  lang: Locale;
  status: InquiryStatus;
  /** For the team only */
  note: string;
  /** The first form of the site asked for these instead of the phone. */
  email?: string;
  telegram?: string;
  message?: string;
}

/** No old versions are kept here, so deleting an inquiry really removes the person's data. */
const change = (make: (list: StoredInquiry[]) => StoredInquiry[] | undefined) => changeJson("inquiries", [], make, { backup: false });

export async function storeInquiry(inquiry: Inquiry, lang: Locale) {
  const at = new Date().toISOString();
  const added: StoredInquiry = { id: randomBytes(8).toString("hex"), at, lang, status: "new", note: "", ...inquiry };
  await change((list) => [...list, added]);
}

/** The newest first. Read once per page. */
export const getInquiries = cache(async () => ((await readJson<StoredInquiry[]>("inquiries")) ?? []).sort((a, b) => b.at.localeCompare(a.at)));

export const changeInquiry = (id: string, next: Partial<Pick<StoredInquiry, "status" | "note">>) =>
  change((list) => (list.some((q) => q.id === id) ? list.map((q) => (q.id === id ? { ...q, ...next } : q)) : undefined));

export const removeInquiry = (id: string) => change((list) => (list.some((q) => q.id === id) ? list.filter((q) => q.id !== id) : undefined));
