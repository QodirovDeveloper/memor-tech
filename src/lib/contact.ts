/** What the contact form sends: who to call and where. Checked with the same rules in the browser and on the server. */
export interface Inquiry {
  name: string;
  /** With the code of the country: +998901234567 */
  phone: string;
}

export type InquiryErrors = Partial<Record<keyof Inquiry, true>>;

/** How far the team is with an inquiry */
export const inquiryStatuses = ["new", "active", "done"] as const;
export type InquiryStatus = (typeof inquiryStatuses)[number];

export const NAME_LIMIT = 80;

/** Any way of writing a number. Nine digits without a code are a number in Uzbekistan. */
export function readPhone(typed: string) {
  const digits = typed.replace(/\D/g, "");
  if (!digits || digits === "998") return "";
  if (digits.length === 9 && !digits.startsWith("998")) return `+998${digits}`;
  // 8 is what was dialled first in the old days: 8 90 123 45 67 at home, 8 912 345 67 89 in Russia.
  if (/^8\d{9}$/.test(digits)) return `+998${digits.slice(1)}`;
  if (/^89\d{9}$/.test(digits)) return `+7${digits.slice(1)}`;
  return `+${digits}`;
}

export const isPhone = (p: string) => (p.startsWith("+998") ? /^\+998\d{9}$/ : /^\+[1-9]\d{7,14}$/).test(p);

/** +998901234567 is +998 90 123 45 67. Half a number gets its spaces as well, while it is being typed. */
export function formatPhone(typed: string) {
  const digits = typed.replace(/\D/g, "").slice(0, 15);
  if (!digits) return typed.trim().startsWith("+") ? "+" : "";
  if (!digits.startsWith("998")) return `+${digits}`;
  const d = digits.slice(3, 12);
  return ["+998", d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}

export function readInquiry(data: Record<string, unknown>): Inquiry {
  const text = (k: string) => (typeof data[k] === "string" ? (data[k] as string).replace(/\s+/g, " ").trim() : "");
  return { name: text("name").slice(0, NAME_LIMIT), phone: readPhone(text("phone")) };
}

export function checkInquiry({ name, phone }: Inquiry): InquiryErrors {
  return { ...(name.length < 2 && { name: true }), ...(!isPhone(phone) && { phone: true }) };
}

/** The chat of a number in Telegram: t.me/+998… */
export const phoneChat = (phone: string) => `https://t.me/${phone.replace(/[^\d+]/g, "")}`;
export const phoneLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
