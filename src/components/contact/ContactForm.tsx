"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { projectTypes, type ProjectType } from "@/data/services";
import { site, telegramUrl } from "@/data/site";
import { checkInquiry, inquiryText, limits, readInquiry, type Inquiry, type InquiryErrors } from "@/lib/contact";
import { buttonClass } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/icons";

type Texts = Dictionary["contact"]["form"];
type State = { step: "form" | "sending" } | { step: "sent"; name: string } | { step: "failed"; inquiry: Inquiry; busy: boolean };

interface Props {
  lang: Locale;
  t: Texts;
  /** Where the visitor can write when the form does not work */
  email: string;
  telegram: string;
}

export function ContactForm({ lang, t, email, telegram }: Props) {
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
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const inquiry = readInquiry(data);
    const found = checkInquiry(inquiry);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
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
      setState({ step: "failed", inquiry, busy: res.status === 429 });
    } catch {
      setState({ step: "failed", inquiry, busy: false });
    }
  };

  if (state.step === "sent") {
    return (
      <div ref={notice} tabIndex={-1} role="status" className="border-t border-white pt-8 outline-none">
        <p className="type-headline">{t.sent.replace("{name}", state.name)}</p>
        <p className="type-lead mt-3 text-mist">{t.reply}</p>
        <button type="button" onClick={() => setState({ step: "form" })} className="link mt-6 min-h-11">
          {t.another}
        </button>
      </div>
    );
  }

  // A field's message goes away as soon as the visitor starts correcting it.
  const clear = (name: keyof Inquiry) => setErrors((all) => (all[name] ? { ...all, [name]: undefined } : all));
  const input = (name: keyof Inquiry) => ({
    id: `c-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `c-${name}-error` : undefined,
    onChange: () => clear(name),
  });
  const error = (name: keyof Inquiry) => {
    const id = errors[name];
    return id && <ErrorText name={name}>{t.errors[id]}</ErrorText>;
  };
  const sending = state.step === "sending";

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
      {state.step === "failed" && <Failed ref={notice} inquiry={state.inquiry} busy={state.busy} t={t} email={email} telegram={telegram} />}

      <Field name="name" label={t.name} error={error("name")}>
        <input {...input("name")} type="text" required maxLength={limits.name} autoComplete="name" className="field" />
      </Field>
      <Field name="email" label={t.email} error={error("email")}>
        <input {...input("email")} type="email" required maxLength={limits.email} autoComplete="email" inputMode="email" className="field" />
      </Field>

      <fieldset className="sm:col-span-2" aria-describedby={errors.type ? "c-type-error" : undefined}>
        <legend className="text-mist">{t.type}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {projectTypes.map((id) => (
            <label key={id} className="choice cursor-pointer">
              <input type="radio" name="type" value={id} required className="sr-only" onChange={() => clear("type")} />
              <span className="flex min-h-11 items-center rounded-[3px] px-4 transition-colors">{t.types[id]}</span>
            </label>
          ))}
        </div>
        {error("type")}
      </fieldset>

      <Field name="message" label={t.message} error={error("message")} wide>
        <textarea {...input("message")} required maxLength={limits.message} rows={3} placeholder={t.messageHint} className="field" />
      </Field>
      <Field name="telegram" label={t.telegram} error={error("telegram")} wide>
        <input {...input("telegram")} type="text" maxLength={limits.telegram} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="@username" className="field" />
      </Field>

      {/* Hidden from people, filled in by scripts */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 sm:col-span-2">
        <button type="submit" disabled={sending} className={buttonClass("green", "min-w-52 disabled:opacity-60")}>
          {sending ? t.sending : t.send}
          {!sending && <ArrowRight />}
        </button>
        <p className="type-note text-mist">{t.privacy}</p>
      </div>
    </form>
  );
}

function Field({ name, label, error, wide, children }: { name: string; label: string; error?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`c-${name}`} className="text-mist">
        {label}
      </label>
      {children}
      {error}
    </div>
  );
}

const ErrorText = ({ name, children }: { name: string; children: ReactNode }) => (
  <p id={`c-${name}-error`} className="type-note mt-2 text-[#ff9d8a]">
    {children}
  </p>
);

/** The form could not deliver the message: the visitor sends the same text another way. */
function Failed({ ref, inquiry, busy, t, email, telegram }: Omit<Props, "lang"> & { ref: React.Ref<HTMLDivElement>; inquiry: Inquiry; busy: boolean }) {
  const [copied, setCopied] = useState(false);
  const text = inquiryText(inquiry, t.types);
  const subject = `${site.name}: ${t.types[inquiry.type as ProjectType]}`;
  const mail = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="border border-white p-5 outline-none sm:col-span-2 md:p-6">
      <p className="type-title">{busy ? t.busy : t.failed}</p>
      <p className="mt-1.5 text-mist">{t.kept}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={mail} className={buttonClass("solid")}>
          {t.byEmail}
        </a>
        {telegram && (
          <a
            href={telegramUrl(telegram)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined)}
            className={buttonClass("line")}
          >
            {t.byTelegram}
          </a>
        )}
      </div>
      <p className="type-note mt-3 text-mist empty:hidden" aria-live="polite">
        {copied && t.copied}
      </p>
    </div>
  );
}
