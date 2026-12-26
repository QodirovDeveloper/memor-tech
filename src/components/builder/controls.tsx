"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { PICTURE_TYPES } from "@/components/admin/upload";
import type { Locale, Localized } from "@/i18n/config";
import { icons } from "./names";

/** The small parts of the panel beside the canvas. What is chosen is seen, not only read. */

export const Group = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => (
  <fieldset className="kit-group">
    <legend className="sr-only">{title}</legend>
    <div className="kit-title" aria-hidden>
      {title}
    </div>
    {action}
    {children}
  </fieldset>
);

interface Option<T> {
  value: T;
  name: string;
  /** What is shown instead of the name */
  look?: ReactNode;
}

/** One out of a few, side by side */
export function Pick<T extends string | number>({ label, value, options, onChange, columns }: { label: string; value: T | undefined; options: Option<T>[]; onChange: (value: T) => void; columns?: number }) {
  const name = useId();
  return (
    <Group title={label}>
      <div className="kit-pick" style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <label key={o.value} title={o.name}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} className="sr-only" />
            <span>
              {o.look && <span aria-hidden>{o.look}</span>}
              <span className={o.look ? "sr-only" : ""}>{o.name}</span>
            </span>
          </label>
        ))}
      </div>
    </Group>
  );
}

export function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="kit-toggle">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      <span className="switch" />
    </label>
  );
}

/** Small to large */
export function Slide({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <Group title={label}>
      <div className="kit-slide">
        <button type="button" aria-label="Kichikroq" disabled={value <= min} onClick={() => onChange(value - 1)}>
          A
        </button>
        <input type="range" aria-label={label} min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
        <button type="button" aria-label="Kattaroq" disabled={value >= max} onClick={() => onChange(value + 1)}>
          A
        </button>
      </div>
    </Group>
  );
}

/** A text in the language that is chosen above the canvas */
export function Words({ label, value, lang, onChange, max = 160, rows }: { label: string; value: Localized<string>; lang: Locale; onChange: (text: string) => void; max?: number; rows?: number }) {
  const id = useId();
  const field = { id, lang, maxLength: max, value: value[lang] ?? "", placeholder: lang === "uz" ? "" : value.uz, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  const empty = (["uz", "ru", "en"] as const).filter((l) => value.uz && !value[l]?.trim());
  return (
    <div className="kit-group">
      <label htmlFor={id} className="kit-title">
        {label} <span className="kit-lang">{lang}</span>
      </label>
      {rows ? <textarea {...field} rows={rows} className="input" /> : <input {...field} className="input" />}
      {empty.length > 0 && <p className="kit-hint">Tarjimasi yoʻq: {empty.join(", ").toUpperCase()}</p>}
    </div>
  );
}

export function Line({ label, value, onChange, placeholder, wrong }: { label: string; value: string; onChange: (text: string) => void; placeholder?: string; wrong?: boolean }) {
  const id = useId();
  return (
    <div className="kit-group">
      <label htmlFor={id} className="kit-title">
        {label}
      </label>
      <input id={id} value={value} placeholder={placeholder} aria-invalid={wrong || undefined} autoCapitalize="none" spellCheck={false} onChange={(e) => onChange(e.target.value)} className="input" />
    </div>
  );
}

export function List<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; name: string }[]; onChange: (value: T) => void }) {
  const id = useId();
  return (
    <div className="kit-group">
      <label htmlFor={id} className="kit-title">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}

interface PictureProps {
  label: string;
  src?: string;
  /** Takes the chosen file to the server, and puts it into its place. */
  send: (file: File) => Promise<void>;
  tall?: boolean;
  logo?: boolean;
}

/** Shows a picture and takes another one from the computer or the phone */
export function PictureField({ label, src, send: take, tall, logo }: PictureProps) {
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  const send = async (chosen?: File) => {
    if (!chosen) return;
    setState({ busy: true });
    try {
      await take(chosen);
      setState({});
    } catch (e) {
      setState({ error: (e as Error).message });
    }
  };
  return (
    <div className="kit-group">
      <span className="kit-title">{label}</span>
      <button
        type="button"
        className="kit-picture"
        data-tall={tall || undefined}
        data-logo={logo || undefined}
        disabled={state.busy}
        onClick={() => file.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          send(e.dataTransfer.files[0]);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- as small as a thumb, and just uploaded */}
        {src && <img src={src} alt="" />}
        <span>
          <icons.image className="size-4.5" />
          {state.busy ? "Yuklanmoqda…" : src ? "Almashtirish" : "Rasm tanlash"}
        </span>
      </button>
      <input
        ref={file}
        type="file"
        accept={PICTURE_TYPES}
        hidden
        onChange={(e) => {
          send(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {state.error && (
        <p role="alert" className="kit-hint text-alarm">
          {state.error}
        </p>
      )}
    </div>
  );
}

/** A row of a list: a name to press, and small buttons behind it */
export const Row = ({ icon, name, hint, on, onClick, children }: { icon?: ReactNode; name: string; hint?: string; on?: boolean; onClick: () => void; children?: ReactNode }) => (
  <li className="kit-row" data-on={on || undefined}>
    <button type="button" onClick={onClick} className="kit-row-name">
      {icon}
      <span>
        {name}
        {hint && <small>{hint}</small>}
      </span>
    </button>
    {children}
  </li>
);

export const Mini = ({ name, icon, onClick, off, on }: { name: string; icon: keyof typeof icons; onClick: () => void; off?: boolean; on?: boolean }) => {
  const Icon = icons[icon];
  return (
    <button type="button" aria-label={name} title={name} disabled={off} aria-pressed={on} onClick={onClick} className="kit-mini">
      <Icon className="size-4.5" />
    </button>
  );
};
