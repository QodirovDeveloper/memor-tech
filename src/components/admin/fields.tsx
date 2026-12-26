"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Cross, Plus } from "@/components/ui/icons";
import type { Locale } from "@/i18n/config";

interface Common {
  label: string;
  hint?: string;
  error?: string;
}

/** The language a field is being written in */
const Tongue = ({ lang }: { lang: Locale }) => <span className="type-note rounded-[3px] border border-rule px-1.5 text-slate uppercase">{lang}</span>;

const Under = ({ id, hint, error }: { id: string } & Pick<Common, "hint" | "error">) => (
  <>
    {hint && !error && (
      <p id={`${id}-hint`} className="type-note mt-1.5 text-slate">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="type-note mt-1.5 text-alarm">
        {error}
      </p>
    )}
  </>
);

interface TextProps extends Common {
  /** Used to jump to the field when it is wrong */
  name?: string;
  value: string;
  onChange: (value: string) => void;
  lang?: Locale;
  /** What the site shows while this language is empty */
  main?: string;
  placeholder?: string;
  max?: number;
  lines?: number;
  type?: "text" | "email" | "url" | "tel";
  /** The label is read out but not shown */
  bare?: boolean;
}

export function Text({ label, hint, error, name, value, onChange, lang, main, placeholder, max = 160, lines, type = "text", bare }: TextProps) {
  const auto = useId();
  const id = name ? `f-${name}` : auto;
  const input = {
    id,
    value,
    lang,
    maxLength: max,
    placeholder: placeholder ?? (lang && lang !== "uz" ? main : undefined),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={bare ? "sr-only" : "flex items-center justify-between gap-3 pb-2 font-[560]"}>
        {label}
        {lang && !bare && <Tongue lang={lang} />}
      </label>
      {lines ? (
        // It grows with its text, but it is one paragraph: Enter would only be lost on the site.
        <textarea {...input} rows={lines} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className="input" />
      ) : (
        <input {...input} type={type} autoComplete="off" {...(type === "text" ? {} : { autoCapitalize: "none", spellCheck: false })} className="input" />
      )}
      <Under id={id} hint={hint} error={error} />
    </div>
  );
}

interface Option<T extends string> {
  value: T;
  name: ReactNode;
}

/** One out of a few */
export function Choice<T extends string>({ label, value, onChange, options, quiet }: { label: string; value: T; onChange: (value: T) => void; options: Option<T>[]; quiet?: boolean }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={quiet ? "sr-only" : "pb-2 font-[560]"}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="pick cursor-pointer">
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} className="sr-only" />
            <span className="flex min-h-11 items-center rounded-[3px] px-3.5 whitespace-nowrap transition-colors">{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Several out of a few */
export function Checks<T extends string>({ label, hint, value, onChange, options }: Common & { value: T[]; onChange: (value: T[]) => void; options: Option<T>[] }) {
  const id = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="pb-2 font-[560]">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="pick cursor-pointer">
            <input
              type="checkbox"
              checked={value.includes(o.value)}
              onChange={(e) => onChange(options.map((x) => x.value).filter((x) => (x === o.value ? e.target.checked : value.includes(x))))}
              className="sr-only"
            />
            <span className="flex min-h-11 items-center rounded-[3px] px-3.5 transition-colors">{o.name}</span>
          </label>
        ))}
      </div>
      <Under id={id} hint={hint} />
    </fieldset>
  );
}

export function Select<T extends string>({ label, hint, value, onChange, options }: Common & { value: T; onChange: (value: T) => void; options: { value: T; name: string }[] }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block pb-2 font-[560]">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.name}
          </option>
        ))}
      </select>
      <Under id={id} hint={hint} />
    </div>
  );
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 py-3">
      <span>
        <span className="block font-[560]">{label}</span>
        {hint && <span className="type-note block text-slate">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      <span className="switch" />
    </label>
  );
}

/** A list of short names: written one by one, or several with commas */
export function Tags({ label, hint, value, onChange, known = [], placeholder }: Common & { value: string[]; onChange: (value: string[]) => void; known?: string[]; placeholder?: string }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const add = (text: string) => {
    const names = text
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (names.length) onChange([...new Set([...value, ...names])]);
    setTyped("");
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block pb-2 font-[560]">
        {label}
      </label>
      <div className="input flex flex-wrap gap-1.5 p-1.5!">
        {value.map((t) => (
          <span key={t} className="flex items-center rounded-[3px] bg-paper pl-2.5 font-[520]">
            {t}
            <button type="button" aria-label={`${t}: olib tashlash`} onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-9 place-items-center text-slate transition-colors hover:text-ink">
              <Cross className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          list={`${id}-known`}
          value={typed}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="done"
          placeholder={value.length ? "" : placeholder}
          aria-describedby={hint && `${id}-hint`}
          // A chosen suggestion or a comma finishes a name.
          onChange={(e) => (e.target.value.includes(",") || known.includes(e.target.value) ? add(e.target.value) : setTyped(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(typed);
            } else if (e.key === "Backspace" && !typed) onChange(value.slice(0, -1));
          }}
          onBlur={() => add(typed)}
          className="h-9 min-w-16 flex-1 bg-transparent px-2 outline-none"
        />
      </div>
      <datalist id={`${id}-known`}>
        {known.filter((k) => !value.includes(k)).map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <Under id={id} hint={hint} />
    </div>
  );
}

interface RowsProps {
  label: string;
  /** The label is read out but not shown */
  quiet?: boolean;
  /** The word for one row: "Qadam" */
  one: string;
  count: number;
  max?: number;
  onAdd: () => void;
  onRemove: (i: number) => void;
  /** Swaps a row with the next one */
  onSwap: (i: number) => void;
  children: (i: number) => ReactNode;
}

/** A list whose rows can be added, removed and put in order */
export function Rows({ label, quiet, one, count, max = 12, onAdd, onRemove, onSwap, children }: RowsProps) {
  const list = useRef<HTMLOListElement>(null);
  const added = useRef(false);
  // A new row is ready to be written in.
  useEffect(() => {
    if (added.current) list.current?.lastElementChild?.querySelector<HTMLElement>("input, textarea")?.focus();
    added.current = false;
  }, [count]);
  return (
    <fieldset className="min-w-0">
      <legend className={quiet ? "sr-only" : "pb-2 font-[560]"}>{label}</legend>
      <ol ref={list} className="grid gap-3">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
            {children(i)}
            <span className="flex max-sm:-mr-2.5 max-sm:[&_button]:w-9">
              <Small label={`${one} ${i + 1}: yuqoriga`} disabled={i === 0} onClick={() => onSwap(i - 1)}>
                <ArrowUp className="size-4.5" />
              </Small>
              <Small label={`${one} ${i + 1}: oʻchirish`} onClick={() => onRemove(i)}>
                <Cross className="size-4.5" />
              </Small>
            </span>
          </li>
        ))}
      </ol>
      {count < max && (
        <button
          type="button"
          onClick={() => {
            added.current = true;
            onAdd();
          }}
          className="mt-2 inline-flex min-h-11 items-center gap-2 font-[580] text-leaf"
        >
          <Plus className="size-5" />
          {one} qoʻshish
        </button>
      )}
    </fieldset>
  );
}

/** A button with only an icon */
export function Small({ label, children, ...rest }: { label: string; children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className="grid size-11 place-items-center rounded-[3px] text-slate transition-colors hover:text-ink disabled:opacity-30">
      {children}
    </button>
  );
}
