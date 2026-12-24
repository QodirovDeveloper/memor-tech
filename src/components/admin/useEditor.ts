"use client";

import { useEffect, useReducer, useState, useSyncExternalStore } from "react";
import type { SaveResult } from "@/app/admin/actions";
import type { Locale } from "@/i18n/config";
import { forgetDraft, keepDraft, never, readDraft } from "./drafts";

type State = "idle" | "saving" | "saved" | "conflict" | "session" | { wrong: string };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const problems = {
  gone: "Bu yozuv oʻchirilgan. Matnni nusxalab, yangisini oching.",
  disk: "Saqlanmadi: omborga yozib boʻlmadi.",
  offline: "Saqlanmadi. Internetni tekshirib, qayta urining.",
};

interface Options<T> {
  /** The name of the draft in this browser */
  name: string;
  initial: T;
  submit: (draft: T, force: boolean) => Promise<SaveResult<T>>;
  /** After the first save of a new entry */
  created?: (value: T) => void;
}

/** What every editor of the panel does: the draft, saving it, and what can go wrong. */
export function useEditor<T extends object>({ name, initial, submit, created }: Options<T>) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Locale>("uz");
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [, render] = useReducer((n: number) => n + 1, 0);
  const dirty = !same(draft, saved);

  useEffect(() => {
    if (dirty) keepDraft(name, draft);
  }, [name, draft, dirty]);

  // What was typed here before and never saved
  const kept = useSyncExternalStore(never, () => readDraft(name), () => null);
  const left = !dirty && kept !== null && state === "idle" ? (JSON.parse(kept) as T) : undefined;

  const change = (make: (draft: T) => T) => {
    setDraft(make);
    if (state !== "saving") setState("idle");
  };

  const save = async (next: Partial<T> = {}, force = false) => {
    if (state === "saving") return;
    setState("saving");
    setErrors({});
    const result = await submit({ ...draft, ...next }, force).catch(() => ({ problem: "offline" }) as const);
    if ("value" in result) {
      const { value } = result;
      forgetDraft(name);
      setSaved(value);
      // Whatever was typed while it was being saved stays.
      setDraft((now) => (now === draft ? value : { ...now, ...next, updated: (value as { updated?: string }).updated }));
      setState("saved");
      created?.(value);
    } else if ("errors" in result) {
      setErrors(result.errors);
      setState({ wrong: Object.values(result.errors)[0] });
      document.getElementById(`f-${Object.keys(result.errors)[0]}`)?.focus();
    } else if ("missing" in result) setState({ wrong: `Saytga chiqarish uchun toʻldiring: ${result.missing.join(", ")}.` });
    else setState(result.problem === "conflict" || result.problem === "session" ? result.problem : { wrong: problems[result.problem] });
  };

  return {
    name,
    draft,
    saved,
    lang,
    setLang,
    state,
    errors,
    dirty,
    change,
    save,
    left: left && !same(left, saved),
    /** Brings back what was typed before, or drops it */
    restore: () => left && setDraft(left),
    drop: () => {
      forgetDraft(name);
      render();
    },
    /** Drops the changes of this page and shows what is saved now */
    reload: () => {
      forgetDraft(name);
      location.reload();
    },
  };
}

export type Editor<T extends object> = ReturnType<typeof useEditor<T>>;
