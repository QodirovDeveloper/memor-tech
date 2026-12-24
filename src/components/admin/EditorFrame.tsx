"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { removeEntry } from "@/app/admin/actions";
import { buttonClass } from "@/components/ui/Button";
import { ArrowOut, ArrowRight } from "@/components/ui/icons";
import { locales, type Localized } from "@/i18n/config";
import type { Kind } from "@/lib/publish";
import { gaps } from "@/lib/texts";
import { Confirm } from "./Confirm";
import { forgetDraft } from "./drafts";
import { Trash } from "./icons";
import type { Editor } from "./useEditor";

type AnyEntry = { hidden?: boolean; text: Localized<unknown> };

interface Props<T extends object> {
  editor: Editor<T>;
  title: string;
  back?: { href: string; name: string };
  /** An entry of a list. Without it there is nothing to publish or delete. */
  entry?: { kind: Kind; id?: string; name: string; view?: string; preview?: string };
  /** A preview beside the form, on wide screens */
  aside?: ReactNode;
  children: ReactNode;
}

/** The bar with the languages and the buttons, the notices under it, and the form itself */
export function EditorFrame<T extends object>({ editor, title, back, entry, aside, children }: Props<T>) {
  const { draft, saved, state, dirty, save } = editor;
  const text = (draft as Partial<AnyEntry>).text;
  const hidden = (saved as Partial<AnyEntry>).hidden;
  const publish = entry && (hidden || !entry.id);
  const busy = state === "saving";
  const put = (change: { hidden?: boolean }) => save(change as Partial<T>);

  return (
    <form
      noValidate
      className="editor"
      onSubmit={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          save();
        }
      }}
    >
      <div className="sticky top-0 z-30 -mx-5 -mt-8 flex min-h-16 items-center justify-between gap-3 border-b border-rule bg-paper px-5 md:-mx-10 md:px-10 lg:-mx-14 lg:-mt-12 lg:px-14">
        <div className="flex items-center gap-3 sm:gap-6">
          {back && (
            <Link href={back.href} aria-label={back.name} className="group -ml-2.5 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-slate transition-colors hover:text-ink sm:ml-0">
              <ArrowRight className="rotate-180" />
              <span className="max-sm:hidden">{back.name}</span>
            </Link>
          )}
          {text && <Languages editor={editor} text={text} />}
        </div>
        <div className="flex items-center gap-2.5 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:min-h-18 max-lg:border-t max-lg:border-rule max-lg:bg-paper max-lg:px-5">
          <p role="status" className="type-note mr-auto min-w-0 truncate text-slate lg:mr-2">
            {busy ? "Saqlanmoqda…" : dirty ? "Saqlanmagan" : state === "saved" ? "Saqlandi" : ""}
          </p>
          <button type="button" onClick={() => save()} disabled={busy || !dirty} className={buttonClass(publish ? "line" : "green", "disabled:pointer-events-none disabled:opacity-45", "sm")}>
            Saqlash
          </button>
          {publish && (
            <button type="button" onClick={() => put({ hidden: undefined })} disabled={busy} className={buttonClass("green", "whitespace-nowrap disabled:opacity-45", "sm")}>
              <span>
                <span className="max-sm:sr-only">Saytga </span>
                chiqarish
              </span>
            </button>
          )}
        </div>
      </div>

      <div aria-live="polite">
        <Notice editor={editor} />
      </div>

      <div className={aside ? "xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-14" : "max-w-[52rem]"}>
        <div>
          <div className="mt-9 lg:mt-12">
            <h1 className="type-page [overflow-wrap:anywhere]">{title}</h1>
            {entry?.id && (
              <p className="mt-3 flex min-h-11 flex-wrap items-center gap-x-6 text-slate">
                <span className="flex items-center gap-2.5 text-ink">
                  <span className={`size-2.5 rounded-full ${hidden ? "border border-line" : "bg-green"}`} />
                  {hidden ? "Yashirin" : "Saytda"}
                </span>
                {(hidden ? entry.preview : entry.view) && (
                  <a href={hidden ? entry.preview : entry.view} target="_blank" className="link inline-flex min-h-11 items-center gap-1.5">
                    {hidden ? "Koʻrib chiqish" : "Saytda ochish"}
                    <ArrowOut />
                  </a>
                )}
                {!hidden && (
                  <button type="button" disabled={busy} onClick={() => put({ hidden: true })} className="link min-h-11">
                    Yashirish
                  </button>
                )}
              </p>
            )}
          </div>
          {children}
          {entry?.id && <Remove kind={entry.kind} id={entry.id} name={entry.name} draft={editor.name} back={back?.href ?? "/admin"} />}
        </div>
        {aside}
      </div>
    </form>
  );
}

function Languages<T extends object>({ editor, text }: { editor: Editor<T>; text: Localized<unknown> }) {
  return (
    <div role="group" aria-label="Matn tili" className="flex">
      {locales.map((l) => {
        const empty = gaps(text[l], text.uz);
        return (
          <button
            key={l}
            type="button"
            aria-pressed={l === editor.lang}
            aria-label={`${l.toUpperCase()}${empty ? `, ${empty} ta matn yoʻq` : ""}`}
            onClick={() => editor.setLang(l)}
            className={`relative inline-flex min-h-11 min-w-12 items-center justify-center gap-1 px-2 font-[580] uppercase transition-colors after:absolute after:inset-x-1.5 after:bottom-1 after:h-0.5 after:bg-green after:transition-[scale] ${l === editor.lang ? "text-ink after:scale-x-100" : "text-slate after:scale-x-0 hover:text-ink"}`}
          >
            {l}
            {empty > 0 && <span className="text-[0.8125rem] font-[560] text-alarm tabular-nums">{empty}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Notice<T extends object>({ editor }: { editor: Editor<T> }) {
  const { state, save, left, restore, drop, reload } = editor;
  const box = (text: ReactNode, buttons?: ReactNode, wrong = false) => (
    <div className={`mt-6 border-l-2 pl-4 ${wrong ? "border-alarm" : "border-green"}`}>
      <p className={wrong ? "text-alarm" : ""}>{text}</p>
      {buttons && <div className="flex flex-wrap gap-x-6">{buttons}</div>}
    </div>
  );
  const button = (name: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="link min-h-11 font-[580]">
      {name}
    </button>
  );
  if (state === "conflict")
    return box(
      "Siz yozayotganda buni boshqa oynada yoki boshqa odam oʻzgartirgan.",
      <>
        {button("Meniki qolsin", () => save({}, true))}
        {button("Yangisini ochish", reload)}
      </>,
      true,
    );
  if (state === "session")
    return box(
      "Kirish muddati tugagan. Yangi oynada kiring, keyin shu yerda yana saqlang.",
      <a href="/admin/login" target="_blank" className="link inline-flex min-h-11 items-center font-[580]">
        Kirish
      </a>,
      true,
    );
  if (typeof state === "object") return box(state.wrong, undefined, true);
  if (left)
    return box(
      "Bu yerda saqlanmagan matn qolgan.",
      <>
        {button("Tiklash", restore)}
        {button("Tashlab yuborish", drop)}
      </>,
    );
  return null;
}

function Remove({ kind, id, name, draft, back }: { kind: Kind; id: string; name: string; draft: string; back: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const remove = async () => {
    const answer = await removeEntry(kind, id).catch(() => "Oʻchirilmadi. Internetni tekshiring.");
    if (answer) return setError(answer);
    forgetDraft(draft);
    router.push(back);
  };
  return (
    <div className="mt-16 border-t border-rule pt-5">
      <Confirm
        className="link inline-flex min-h-11 items-center gap-2 text-slate"
        title={`“${name}” oʻchirilsinmi?`}
        text="Saytdan va shu roʻyxatdan butunlay oʻchadi. Vaqtincha olib turish uchun “Yashirish” yetarli."
        action="Oʻchirish"
        onYes={remove}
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
  );
}

/** A part of the form under its own title */
export function Part({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className="mt-12 border-t border-ink pt-5">
      <h2 className="type-title">{title}</h2>
      <div className={`mt-6 grid gap-x-5 gap-y-7 ${className}`}>{children}</div>
    </section>
  );
}
