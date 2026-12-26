"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { forgetDraft, keepDraft, readDraft } from "@/components/admin/drafts";
import type { SiteData } from "@/design/data";
import { itemOf, sectionOf } from "@/design/edit";
import type { Design, Item, PageId, Section, View } from "@/design/types";
import type { Dictionary } from "@/i18n";
import type { Locale, Localized } from "@/i18n/config";

/** Everything the constructor changes: the pages, and the order of the projects and of the people */
export interface Work {
  design: Design;
  projects: string[];
  team: string[];
}

export type Selected = { kind: "page" } | { kind: "section"; id: string } | { kind: "item"; id: string; /** A project, a card or a person inside it */ part?: string };

export interface Start {
  design: Design;
  data: Localized<SiteData>;
  texts: Localized<Pick<Dictionary, "header" | "footer" | "start">>;
  year: number;
}

interface State {
  past: Work[];
  now: Work;
  future: Work[];
  /** What is on the site */
  saved: Work;
  /** When the site was published, to notice somebody else's work */
  updated?: string;
  /** Changes with the same key in a row are one step back: letters of a word, steps of a slider. */
  key?: string;
  page: PageId;
  view: View;
  lang: Locale;
  selected: Selected;
}

type Act =
  | { do: "change"; make: (w: Work) => Work; key?: string; select?: Selected }
  /** A change that belongs to the one before it, like the height of a text that was just written */
  | { do: "settle"; make: (w: Work) => Work }
  | { do: "undo" | "redo" }
  | { do: "select"; selected: Selected }
  | { do: "look"; look: Partial<Pick<State, "page" | "view" | "lang">> }
  | { do: "published"; design: Design; sent: Work };

const STEPS = 100;
const page: Selected = { kind: "page" };

/** What was selected may be gone after a step back. */
const stillThere = (s: Selected, w: Work, id: PageId): Selected =>
  s.kind === "page" || (s.kind === "section" ? w.design.pages[id].some((o) => o.id === s.id) : itemOf(w.design, id, s.id)) ? s : page;

function reduce(s: State, a: Act): State {
  switch (a.do) {
    case "change": {
      const now = a.make(s.now);
      if (now === s.now) return a.select ? { ...s, selected: a.select } : s;
      const same = a.key && a.key === s.key;
      return { ...s, now, past: same ? s.past : [...s.past.slice(-STEPS), s.now], future: [], key: a.key, selected: stillThere(a.select ?? s.selected, now, s.page) };
    }
    case "settle":
      return { ...s, now: a.make(s.now) };
    case "undo": {
      const now = s.past.at(-1);
      return now ? { ...s, now, past: s.past.slice(0, -1), future: [s.now, ...s.future], key: undefined, selected: stillThere(s.selected, now, s.page) } : s;
    }
    case "redo": {
      const [now, ...future] = s.future;
      return now ? { ...s, now, past: [...s.past, s.now], future, key: undefined, selected: stillThere(s.selected, now, s.page) } : s;
    }
    case "select":
      return { ...s, selected: a.selected, key: undefined };
    case "look":
      return { ...s, ...a.look, selected: a.look.page && a.look.page !== s.page ? page : s.selected };
    case "published": {
      const { updated, ...design } = a.design;
      const saved = { ...a.sent, design };
      // What was changed while it was being sent stays.
      return { ...s, saved, updated, now: s.now === a.sent ? saved : s.now, key: undefined };
    }
  }
}

const DRAFT = "design";
/** Goes up when an old draft could no longer be opened. */
const FORM = 1;
const text = (w: Work) => JSON.stringify([w.design.theme, w.design.corner, w.design.pages, w.projects, w.team]);

interface Draft {
  form: number;
  work: Work;
  updated?: string;
}
const readKept = (): Draft | undefined => {
  try {
    const kept = JSON.parse(readDraft(DRAFT) ?? "null") as Draft | null;
    return kept?.form === FORM && kept.work?.design?.pages?.home ? kept : undefined;
  } catch {
    return undefined;
  }
};

export function useStudioState({ design, data, texts, year }: Start) {
  const [kept, setKept] = useState(readKept);
  const [state, act] = useReducer(reduce, null, (): State => {
    const { updated, ...pages } = design;
    const ids = (kind: "projects" | "team") => (kind === "projects" ? data.uz.projects.map((p) => p.slug) : data.uz.team.map((m) => m.id));
    const saved: Work = { design: pages, projects: ids("projects"), team: ids("team") };
    // What was left here last time goes on, unless the site has changed since.
    const goesOn = kept && kept.updated === updated && text(kept.work) !== text(saved);
    const phone = typeof innerWidth === "number" && innerWidth < 1024;
    return { past: goesOn ? [saved] : [], now: goesOn ? kept.work : saved, future: [], saved, updated, page: "home", view: phone ? "phone" : "wide", lang: "uz", selected: page };
  });
  const { now, saved, updated, lang } = state;
  const dirty = useMemo(() => text(now) !== text(saved), [now, saved]);

  useEffect(() => {
    if (dirty) keepDraft(DRAFT, { form: FORM, work: now, updated } satisfies Draft);
    else if (now === saved) forgetDraft(DRAFT);
  }, [dirty, now, saved, updated]);

  /** What the elements show, in the order that is being chosen */
  const shown = useMemo<SiteData>(() => {
    const sorted = <T,>(list: T[], ids: string[], id: (e: T) => string) => [...list].sort((a, b) => ids.indexOf(id(a)) - ids.indexOf(id(b)));
    const d = data[lang];
    return { ...d, projects: sorted(d.projects, now.projects, (p) => p.slug), team: sorted(d.team, now.team, (m) => m.id) };
  }, [data, lang, now.projects, now.team]);

  const change = useCallback((make: (w: Work) => Work, options: { key?: string; select?: Selected } = {}) => act({ do: "change", make, ...options }), []);
  /** The same for the pages alone */
  const design_ = useCallback((make: (d: Design) => Design, options?: { key?: string; select?: Selected }) => change((w) => ({ ...w, design: make(w.design) }), options), [change]);
  const settle = useCallback((make: (d: Design) => Design) => act({ do: "settle", make: (w) => { const next = make(w.design); return next === w.design ? w : { ...w, design: next }; } }), []);

  const [adding, setAdding] = useState<{ tab: "elements" | "sections"; after?: string }>();
  const [shade, setShade] = useState<"light" | "dark">();

  const section: Section | undefined = state.selected.kind === "section" ? now.design.pages[state.page].find((s) => s.id === (state.selected as { id: string }).id) : state.selected.kind === "item" ? sectionOf(now.design, state.page, state.selected.id) : undefined;
  const item: Item | undefined = state.selected.kind === "item" ? itemOf(now.design, state.page, state.selected.id) : undefined;

  return {
    ...state,
    design: now.design,
    data: shown,
    texts: texts[lang],
    year,
    dirty,
    section,
    item,
    part: state.selected.kind === "item" ? state.selected.part : undefined,
    change,
    edit: design_,
    settle,
    select: useCallback((selected: Selected) => act({ do: "select", selected }), []),
    look: useCallback((look: Partial<Pick<State, "page" | "view" | "lang">>) => act({ do: "look", look }), []),
    undo: useCallback(() => act({ do: "undo" }), []),
    redo: useCallback(() => act({ do: "redo" }), []),
    published: useCallback((design: Design, sent: Work) => act({ do: "published", design, sent }), []),
    /** The list of new elements and sections */
    adding,
    setAdding,
    /** The other theme, only to look at it here */
    shade,
    setShade,
    /** A draft made on an older version of the site */
    old: kept && kept.updated !== updated && text(kept.work) !== text(saved) ? kept.work : undefined,
    dropOld: useCallback(() => setKept(undefined), []),
  };
}

export type Studio = ReturnType<typeof useStudioState>;

const Context = createContext<Studio | null>(null);
export const StudioContext = Context.Provider;
export function useStudio() {
  const studio = useContext(Context);
  if (!studio) throw new Error("useStudio is used outside of the constructor");
  return studio;
}
