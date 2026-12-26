"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { telegramUrl, type Contacts } from "@/data/site";
import type { FormItem } from "@/design/types";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { checkInquiry, formatPhone, NAME_LIMIT, phoneLink, readInquiry, readPhone, type Inquiry, type InquiryErrors } from "@/lib/contact";

type State = { step: "form" | "sending" } | { step: "sent"; name: string } | { step: "failed"; busy: boolean };

interface Props {
  lang: Locale;
  t: Dictionary["form"];
  look: FormItem["look"];
  /** Another way to the team, when the form does not work */
  contacts: Contacts;
  /** In the constructor nothing is sent. */
  still?: boolean;
}

/** The spaces of the number appear while it is typed. The cursor stays behind the digit it was at. */
function onPhone({ target: el }: ChangeEvent<HTMLInputElement>) {
  const digits = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, "").length;
  const next = formatPhone(el.value);
  if (next === el.value) return;
  el.value = next;
  let at = 0;
  for (let seen = 0; at < next.length && seen < digits; at++) if (/\d/.test(next[at])) seen++;
  el.setSelectionRange(Math.max(at, 1), Math.max(at, 1));
}

/** The code of the country is there before the first digit, and goes again if nothing was typed after it. */
const begin = ({ target: el }: FocusEvent<HTMLInputElement>) => {
  if (!el.value) el.value = "+998 ";
};
const finish = ({ target: el }: FocusEvent<HTMLInputElement>) => {
  el.value = formatPhone(readPhone(el.value));
};

/** A name and a phone number: all that is needed to call back. */
export function ContactForm({ lang, t, look, contacts, still }: Props) {
  const [state, setState] = useState<State>({ step: "form" });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);

  // The answer is read out and scrolled to as soon as it appears.
  useEffect(() => {
    if (state.step === "sent" || state.step === "failed") notice.current?.focus();
  }, [state.step]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (still) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const inquiry = readInquiry(data);
    const found = checkInquiry(inquiry);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setState({ step: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...inquiry, lang, website: data.website }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) return setState({ step: "sent", name: inquiry.name.split(" ")[0] });
      if (res.status === 422) {
        setErrors(((await res.json()) as { errors: InquiryErrors }).errors);
        return setState({ step: "form" });
      }
      setState({ step: "failed", busy: res.status === 429 });
    } catch {
      setState({ step: "failed", busy: false });
    }
  };

  if (state.step === "sent") {
    return (
      <div className="form-card" data-look={look}>
        <div ref={notice} tabIndex={-1} role="status" className="outline-none">
          <p className="txt" data-size="4" data-bold="">
            {t.sent.replace("{name}", state.name)}
          </p>
          <p className="mt-1.5 text-(--quiet)">{t.reply}</p>
          <button type="button" onClick={() => setState({ step: "form" })} className="link mt-3 min-h-11">
            {t.another}
          </button>
        </div>
      </div>
    );
  }

  // A field's message goes away as soon as the visitor starts correcting it.
  const clear = (name: keyof Inquiry) => setErrors((all) => (all[name] ? { ...all, [name]: undefined } : all));
  const sending = state.step === "sending";
  const input = (name: keyof Inquiry) => ({
    id: `c-${name}`,
    name,
    required: true,
    className: "form-field",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `c-${name}-error` : undefined,
  });
  const error = (name: keyof Inquiry) =>
    errors[name] && (
      <p id={`c-${name}-error`} className="type-note mt-2 text-(--wrong)">
        {t.errors[name]}
      </p>
    );

  return (
    <div className="form-card" data-look={look}>
      {state.step === "failed" && (
        <div ref={notice} tabIndex={-1} role="alert" className="mb-5 outline-none">
          <p className="font-[640] text-(--wrong)">{state.busy ? t.busy : t.failed}</p>
          <p className="flex flex-wrap items-center gap-x-5">
            <span>{t.kept}</span>
            {contacts.phone && (
              <a href={phoneLink(contacts.phone)} className="link inline-flex min-h-11 items-center font-[600]">
                {formatPhone(contacts.phone)}
              </a>
            )}
            {contacts.telegram && (
              <a href={telegramUrl(contacts.telegram)} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-[600]">
                @{contacts.telegram}
              </a>
            )}
            <a href={`mailto:${contacts.email}`} className="link inline-flex min-h-11 items-center font-[600]">
              {contacts.email}
            </a>
          </p>
        </div>
      )}
      <form ref={form} onSubmit={submit} noValidate>
        <div>
          <label htmlFor="c-name" className="font-[600]">
            {t.name}
          </label>
          <input {...input("name")} type="text" maxLength={NAME_LIMIT} autoComplete="name" placeholder={t.nameHint} onChange={() => clear("name")} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="c-phone" className="font-[600]">
            {t.phone}
          </label>
          <input
            {...input("phone")}
            type="tel"
            inputMode="tel"
            maxLength={24}
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            onFocus={begin}
            onBlur={finish}
            onChange={(e) => {
              onPhone(e);
              clear("phone");
            }}
          />
          {error("phone")}
        </div>
        {/* Hidden from people, filled in by scripts */}
        <div aria-hidden className="absolute -left-[9999px]">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button type="submit" disabled={sending} className="btn form-send disabled:opacity-60" data-look="fill" data-icon={sending ? undefined : ""}>
          {sending ? t.sending : t.send}
          {!sending && (
            <span className="btn-icon">
              <ArrowRight className="size-4.5" />
            </span>
          )}
        </button>
      </form>
      <p className="type-note mt-4 text-(--quiet)">{t.privacy}</p>
    </div>
  );
}
