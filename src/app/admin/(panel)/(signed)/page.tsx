import type { Metadata } from "next";
import { Inquiries } from "@/components/admin/Inquiries";
import { uz } from "@/i18n/uz";
import { when } from "@/lib/date";
import { getInquiries } from "@/server/inquiries";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Soʻrovlar" };

/** The dates are written here, so the server and the browser never disagree about "Bugun". */
async function read() {
  const now = Date.now();
  return (await getInquiries()).map((q) => ({ ...q, time: when(q.at, now) }));
}

export default async function InquiriesPage() {
  await requireAdmin();
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  return <Inquiries list={await read()} types={uz.contact.form.types} telegram={Boolean(token && chat)} />;
}
