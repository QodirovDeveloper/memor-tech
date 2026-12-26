import { after } from "next/server";
import { site } from "@/data/site";
import { defaultLocale, isLocale, languageNames } from "@/i18n/config";
import { checkInquiry, formatPhone, phoneChat, readInquiry } from "@/lib/contact";
import { storeInquiry } from "@/server/inquiries";
import { limiter, visitor } from "@/server/limit";

/**
 * Keeps an inquiry for the admin panel and tells the team's Telegram chat about it (TELEGRAM_BOT_TOKEN and
 * TELEGRAM_CHAT_ID). One of the two is enough. When neither works, the form offers email and Telegram instead,
 * so no inquiry is lost.
 */
const MAX_BODY = 4_000;
const tooMany = limiter(5, 10);

const reply = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function tellTelegram(text: string) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8000),
    });
    // The status only: the address holds the bot's token.
    if (!res.ok) console.error("contact: Telegram answered", res.status);
    return res.ok;
  } catch (e) {
    console.error("contact: Telegram is unreachable", e instanceof Error ? e.name : "error");
    return false;
  }
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: "too_long" });

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { error: "bad_request" });
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return reply(400, { error: "bad_request" });

  // A field people never see. Scripts fill it in, so we thank them and drop the message.
  if (data.website) return reply(200, { ok: true });

  const inquiry = readInquiry(data);
  const errors = checkInquiry(inquiry);
  if (Object.keys(errors).length) return reply(422, { errors });
  if (tooMany(visitor(request.headers))) return reply(429, { error: "too_many" });

  const lang = typeof data.lang === "string" && isLocale(data.lang) ? data.lang : defaultLocale;
  const stored = await storeInquiry(inquiry, lang).then(
    () => true,
    (e) => {
      console.error("contact: not stored", (e as NodeJS.ErrnoException)?.code ?? e);
      return false;
    },
  );

  // The team reads it in Uzbek and sees which language to speak.
  const text = [`Yangi soʻrov (sayt tili: ${languageNames[lang]})`, "", inquiry.name, formatPhone(inquiry.phone), phoneChat(inquiry.phone), ...(stored ? ["", `${site.url}/admin/inquiries`] : [])].join("\n");
  if (stored) {
    after(() => tellTelegram(text));
    return reply(200, { ok: true });
  }
  return (await tellTelegram(text)) ? reply(200, { ok: true }) : reply(503, { error: "not_sent" });
}
