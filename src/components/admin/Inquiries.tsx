"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteInquiry, setNote, setStatus } from "@/app/admin/actions";
import { Plus } from "@/components/ui/icons";
import { languageNames } from "@/i18n/config";
import { formatPhone, inquiryStatuses, phoneChat, phoneLink, type InquiryStatus } from "@/lib/contact";
import type { StoredInquiry } from "@/server/inquiries";
import { Confirm } from "./Confirm";
import { Choice } from "./fields";
import { Copy, Trash } from "./icons";

const names: Record<InquiryStatus, string> = { new: "Yangi", active: "Jarayonda", done: "Yopilgan" };

interface Dated extends StoredInquiry {
  /** When it arrived, in words */
  time: string;
}

interface Props {
  list: Dated[];
  /** Whether new inquiries are also sent to Telegram */
  telegram: boolean;
}

export function Inquiries({ list, telegram }: Props) {
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");
  const shown = list.filter((q) => filter === "all" || q.status === filter);
  const count = (s: InquiryStatus) => list.filter((q) => q.status === s).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="type-page">Soʻrovlar</h1>
        {list.length > 0 && (
          <Choice
            label="Holati"
            quiet
            value={filter}
            onChange={setFilter}
            options={[{ value: "all", name: "Barchasi" }, ...inquiryStatuses.map((s) => ({ value: s, name: `${names[s]} ${count(s)}` }))]}
          />
        )}
      </div>
      {!telegram && (
        <p className="mt-6 border-l-2 border-green pl-4 text-slate">
          Telegram xabarnomasi ulanmagan. Ulash uchun <code className="font-[600] text-ink">TELEGRAM_BOT_TOKEN</code> va <code className="font-[600] text-ink">TELEGRAM_CHAT_ID</code> kerak.
        </p>
      )}
      {shown.length > 0 ? (
        <ul className="mt-8 border-b border-ink lg:mt-10">
          {shown.map((q) => (
            <Item key={q.id} inquiry={q} />
          ))}
        </ul>
      ) : (
        <div className="mt-8 border-t border-ink pt-8 lg:mt-10">
          <p className="type-headline">{list.length ? "Bu yerda hozircha hech narsa yoʻq." : "Hali soʻrov kelmagan."}</p>
          {list.length === 0 && <p className="type-lead mt-3 max-w-[30em] text-slate">Saytdagi forma toʻldirilganda soʻrov shu yerda paydo boʻladi.</p>}
        </div>
      )}
    </>
  );
}

function Item({ inquiry }: { inquiry: Dated }) {
  const [q, change] = useOptimistic(inquiry, (old, next: Partial<Dated>) => ({ ...old, ...next }));
  const [error, setError] = useState<string>();
  const [, start] = useTransition();
  /** Shows the change at once and takes it back if it could not be saved. */
  const act = (next: Partial<Dated>, job: () => Promise<string | undefined>) =>
    start(async () => {
      change(next);
      setError(await job().catch(() => "Saqlanmadi. Internetni tekshiring."));
    });
  const fresh = q.status === "new";

  return (
    <li className="border-t border-ink">
      <details className="inquiry">
        <summary className="group grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:text-leaf md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]">
          <span className="min-w-0">
            <span className="type-title flex items-center gap-3">
              {fresh && <span className="size-2.5 shrink-0 rounded-full bg-green" />}
              <span className="[overflow-wrap:anywhere]">{q.name}</span>
            </span>
            <span className="mt-0.5 block text-slate tabular-nums">{q.phone ? formatPhone(q.phone) : q.email}</span>
          </span>
          <span className="flex flex-wrap gap-x-4 text-slate max-md:col-start-1 md:justify-end">
            <span className={fresh ? "font-[580] text-leaf" : ""}>{names[q.status]}</span>
            <span className="tabular-nums">{q.time}</span>
          </span>
          <Plus className="plus size-6 max-md:col-start-2 max-md:row-span-2 max-md:row-start-1" />
        </summary>

        <div className="grid gap-x-12 gap-y-9 pt-1 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            {q.message && <p className="type-lead mb-7 max-w-[34em] whitespace-pre-line [overflow-wrap:anywhere]">{q.message}</p>}
            <ul className="grid border-b border-rule">
              {q.phone && <Address name="Telefon" text={formatPhone(q.phone)} href={phoneLink(q.phone)} />}
              {q.phone && <Address name="Telegram" text="Shu raqamga yozish" copy={phoneChat(q.phone)} href={phoneChat(q.phone)} />}
              {q.email && <Address name="Email" text={q.email} href={`mailto:${q.email}?subject=MemorTech`} />}
              {q.telegram && <Address name="Telegram" text={q.telegram} href={telegramLink(q.telegram)} />}
            </ul>
            <p className="type-note mt-3 text-slate">Saytni shu tilda oʻqigan: {languageNames[q.lang]}</p>
          </div>
          <div className="grid content-start gap-7">
            <Choice label="Holati" value={q.status} onChange={(status) => act({ status }, () => setStatus(q.id, status))} options={inquiryStatuses.map((s) => ({ value: s, name: names[s] }))} />
            <Note id={q.id} saved={q.note} onSave={(note) => act({ note }, () => setNote(q.id, note))} />
            <Confirm
              className="link inline-flex min-h-11 items-center gap-2 justify-self-start text-slate"
              title="Soʻrov oʻchirilsinmi?"
              text={`${q.name} qoldirgan aloqa maʼlumotlari butunlay oʻchadi.`}
              action="Oʻchirish"
              onYes={() => act({}, () => deleteInquiry(q.id))}
            >
              <Trash className="size-5" />
              Oʻchirish
            </Confirm>
            {error && (
              <p role="alert" className="text-alarm">
                {error}
              </p>
            )}
          </div>
        </div>
      </details>
    </li>
  );
}

/** A phone number opens its chat as well: t.me/+998… */
const telegramLink = (typed: string) => `https://t.me/${/^@?[a-z]/i.test(typed) ? typed.replace("@", "") : `+${typed.replace(/\D/g, "")}`}`;

function Address({ name, text, href, copy = text }: { name: string; text: string; href: string; copy?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <li className="flex items-center justify-between gap-4 border-t border-rule py-1.5">
      <a href={href} target="_blank" rel="noopener noreferrer" className="grid min-h-11 min-w-0 flex-1 content-center sm:grid-cols-[7rem_1fr]">
        <span className="text-slate max-sm:text-[0.9375rem]">{name}</span>
        <span className="link font-[580] [overflow-wrap:anywhere]">{text}</span>
      </a>
      <button
        type="button"
        aria-label={`${name}: nusxalash`}
        onClick={() => navigator.clipboard?.writeText(copy).then(() => setCopied(true), () => undefined)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center text-slate transition-colors hover:text-ink"
      >
        {copied ? <span className="type-note">Nusxalandi</span> : <Copy className="size-5.5" />}
      </button>
    </li>
  );
}

function Note({ id, saved, onSave }: { id: string; saved: string; onSave: (note: string) => void }) {
  const [text, setText] = useState(saved);
  const changed = text.trim() !== saved;
  return (
    <div>
      <label htmlFor={`note-${id}`} className="font-[560]">
        Eslatma
      </label>
      <textarea id={`note-${id}`} value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} rows={2} placeholder="Faqat jamoa koʻradi" className="input mt-2 min-h-20" />
      {changed && (
        <button type="button" onClick={() => onSave(text.trim())} className="link mt-1 inline-flex min-h-11 items-center font-[580] text-leaf">
          Saqlash
        </button>
      )}
    </div>
  );
}
