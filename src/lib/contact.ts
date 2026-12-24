import { projectTypes, type ProjectType } from "@/data/services";

/** What the contact form sends. Checked with the same rules in the browser and on the server. */
export interface Inquiry {
  name: string;
  email: string;
  type: string;
  message: string;
  telegram: string;
}

/** What is wrong with a field: a key of contact.form.errors in src/i18n. */
export type InquiryError = "name" | "email" | "type" | "message" | "long" | "telegram";
export type InquiryErrors = Partial<Record<keyof Inquiry, InquiryError>>;

/** How far the team is with an inquiry */
export const inquiryStatuses = ["new", "active", "done"] as const;
export type InquiryStatus = (typeof inquiryStatuses)[number];

export const limits = { name: 80, email: 160, message: 4000, telegram: 64 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEGRAM = /^(?:@?[a-z][a-z0-9_]{3,31}|\+?[\d\s()-]{7,20})$/i;

export function readInquiry(data: Record<string, unknown>): Inquiry {
  const text = (k: string) => (typeof data[k] === "string" ? (data[k] as string).trim() : "");
  return {
    name: text("name"),
    email: text("email"),
    type: text("type"),
    message: text("message"),
    // People paste links, the server wants the username.
    telegram: text("telegram").replace(/^https?:\/\/(?:www\.)?t\.me\//i, "@"),
  };
}

export function checkInquiry(q: Inquiry): InquiryErrors {
  const e: InquiryErrors = {};
  if (q.name.length < 2) e.name = "name";
  else if (q.name.length > limits.name) e.name = "long";
  if (!EMAIL.test(q.email) || q.email.length > limits.email) e.email = "email";
  if (!(projectTypes as readonly string[]).includes(q.type)) e.type = "type";
  if (q.message.length < 10) e.message = "message";
  else if (q.message.length > limits.message) e.message = "long";
  if (q.telegram && !TELEGRAM.test(q.telegram)) e.telegram = "telegram";
  return e;
}

/** The message as it arrives in Telegram, and in the email the visitor can send instead. */
export const inquiryText = (q: Inquiry, types: Record<ProjectType, string>) =>
  [q.name, q.email, q.telegram, types[q.type as ProjectType], "", q.message].filter((line, i) => line || i === 4).join("\n");
