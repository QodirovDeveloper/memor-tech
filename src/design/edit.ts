import type { Locale } from "@/i18n/config";
import { below, boxOf, inside, layered, overlap, place, placedOnPhone, shownIn, trimmed, withBox } from "./grid";
import { COLUMNS, type Box, type Card, type Design, type Item, type PageId, type Section, type View } from "./types";

/** What the constructor does with a design. Every function returns a new one and leaves the old as it was. */

export const onPage = (d: Design, page: PageId, make: (list: Section[]) => Section[]): Design => ({ ...d, pages: { ...d.pages, [page]: make(d.pages[page]) } });

export const onSection = (d: Design, page: PageId, id: string, make: (s: Section) => Section): Design =>
  onPage(d, page, (list) => list.map((s) => (s.id === id ? make(s) : s)));

export const onItem = (d: Design, page: PageId, id: string, make: (i: Item) => Item): Design =>
  onPage(d, page, (list) => list.map((s) => (s.items.some((i) => i.id === id) ? { ...s, items: s.items.map((i) => (i.id === id ? make(i) : i)) } : s)));

export const sectionOf = (d: Design, page: PageId, item: string) => d.pages[page].find((s) => s.items.some((i) => i.id === item));
export const itemOf = (d: Design, page: PageId, id: string) => sectionOf(d, page, id)?.items.find((i) => i.id === id);

/* ---------- Names ---------- */

const random = () => Math.random().toString(36).slice(2, 8);
export const newId = (kind: string) => `${kind}-${random()}`;

const freshCard = (c: Card): Card => ({ ...c, id: newId("card") });
function fresh(i: Item): Item {
  const id = newId(i.kind);
  if (i.kind === "cards") return { ...i, id, cards: i.cards.map(freshCard) };
  if (i.kind === "partners") return { ...i, id, partners: i.partners.map((p) => ({ ...p, id: newId("partner") })) };
  return { ...i, id };
}

/* ---------- Elements ---------- */

/** An element that comes from somewhere else gets a free place in the view that nobody is looking at. */
function arriving(i: Item, s: Section, view: View): Item {
  if (view === "phone") return { ...i, at: { ...i.at, y: below(s.items, "wide") } };
  if (!placedOnPhone(s)) return { ...i, phone: undefined };
  return { ...i, phone: { ...(i.phone ?? { x: 1, w: COLUMNS.phone, h: 6 }), y: below(s.items, "phone") + 1 } };
}

export interface Drop {
  item: Item;
  /** The section it leaves. A new element comes from none. */
  from?: string;
  to: string;
  box: Box;
  view: View;
  /** Where the elements of a section stood on the phone while they were only following each other */
  flow?: Map<string, Box>;
}

/** Puts an element into a place of a section. What stands there already makes room. */
export const drop = (d: Design, page: PageId, { item, from, to, box, view, flow }: Drop): Design =>
  onPage(d, page, (list) =>
    list.map((s) => {
      if (s.id === to) {
        let items = view === "phone" && flow ? s.items.map((i) => (i.phone || !flow.has(i.id) ? i : { ...i, phone: flow.get(i.id) })) : s.items;
        if (from !== to) items = [...items, arriving(item, s, view)];
        return trimmed({ ...s, items: place(items, item.id, box, view) });
      }
      return s.id === from ? trimmed({ ...s, items: s.items.filter((i) => i.id !== item.id) }) : s;
    }),
  );

/**
 * An element became higher or lower because of its content. What stands under it moves by as much, so the
 * distances stay.
 */
export function reflow(items: Item[], id: string, h: number, view: View): Item[] {
  const changed = items.find((i) => i.id === id);
  const old = changed && boxOf(changed, view);
  if (!changed || !old || old.h === h) return items;
  const by = h - old.h;
  const next = new Map<string, Box>([[id, { ...old, h }]]);
  if (!layered(changed)) {
    const under = [old];
    const rest = items.filter((i) => i.id !== id && !layered(i) && shownIn(i, view) && boxOf(i, view)).sort((a, b) => boxOf(a, view)!.y - boxOf(b, view)!.y);
    const still: Box[] = [];
    for (const i of rest) {
      const b = boxOf(i, view)!;
      if (b.y >= old.y + old.h && under.some((u) => b.x < u.x + u.w && u.x < b.x + b.w)) under.push(b);
      else still.push(b);
    }
    const settled = [next.get(id)!, ...still];
    for (const i of rest) {
      const b = boxOf(i, view)!;
      if (!under.includes(b)) continue;
      let to = { ...b, y: Math.max(1, b.y + by) };
      for (let hit = settled.find((s) => overlap(s, to)); hit; hit = settled.find((s) => overlap(s, to))) to = { ...to, y: hit.y + hit.h };
      settled.push(to);
      next.set(i.id, to);
    }
  }
  return items.map((i) => (next.has(i.id) ? withBox(i, view, next.get(i.id)!) : i));
}

/** Adds an element under the others, in both views. */
export const addItem = (d: Design, page: PageId, to: string, item: Item): Design =>
  onSection(d, page, to, (s) => {
    const placed = placedOnPhone(s);
    const gap = s.items.length ? 2 : 0;
    const at = inside({ ...item.at, y: below(s.items, "wide") + gap }, "wide");
    const phone = placed ? inside({ ...(item.phone ?? { x: 1, y: 1, w: COLUMNS.phone, h: 6 }), y: below(s.items, "phone") + gap }, "phone") : undefined;
    return { ...s, items: [...s.items, { ...item, at, phone }] };
  });

/** A copy stands under its original; a picture lies a little aside. */
export function duplicateItem(d: Design, page: PageId, id: string): { design: Design; id: string } {
  const item = itemOf(d, page, id);
  if (!item) return { design: d, id };
  const copy = fresh(item);
  const under = (b: Box) => (layered(item) ? { ...b, x: b.x + 1, y: b.y + 2 } : { ...b, y: b.y + b.h + 1 });
  const design = onPage(d, page, (list) =>
    list.map((s) => {
      if (!s.items.includes(item)) return s;
      let items: Item[] = place([...s.items, { ...copy, phone: item.phone && inside(under(item.phone), "phone") }], copy.id, under(item.at), "wide");
      if (item.phone) items = place(items, copy.id, under(item.phone), "phone");
      return { ...s, items };
    }),
  );
  return { design, id: copy.id };
}

export const removeItem = (d: Design, page: PageId, id: string): Design =>
  onPage(d, page, (list) => list.map((s) => (s.items.some((i) => i.id === id) ? trimmed({ ...s, items: s.items.filter((i) => i.id !== id) }) : s)));

/** On phones the elements of a section follow each other again. */
export const followAgain = (d: Design, page: PageId, id: string) => onSection(d, page, id, (s) => ({ ...s, items: s.items.map((i) => ({ ...i, phone: undefined })) }));

/* ---------- Sections ---------- */

export const addSection = (d: Design, page: PageId, s: Section, after?: string): Design =>
  onPage(d, page, (list) => {
    const at = after ? list.findIndex((o) => o.id === after) + 1 : list.length;
    return [...list.slice(0, at), s, ...list.slice(at)];
  });

export function duplicateSection(d: Design, page: PageId, id: string) {
  const s = d.pages[page].find((o) => o.id === id);
  if (!s) return { design: d, id };
  // The menu has the original already.
  const copy: Section = { ...s, id: newId("bolim"), menu: undefined, items: s.items.map(fresh) };
  return { design: addSection(d, page, copy, id), id: copy.id };
}

export const removeSection = (d: Design, page: PageId, id: string) => onPage(d, page, (list) => list.filter((s) => s.id !== id));

export const moveSection = (d: Design, page: PageId, id: string, by: -1 | 1) =>
  onPage(d, page, (list) => {
    const from = list.findIndex((s) => s.id === id);
    if (from < 0 || !list[from + by]) return list;
    const next = [...list];
    [next[from], next[from + by]] = [next[from + by], next[from]];
    return next;
  });

/** Moves one of a list to the place of another. */
export function toPlace<T>(list: T[], from: number, to: number): T[] {
  if (from === to || !(from in list) || !(to in list)) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/* ---------- Texts ---------- */

/** Writes a text where it is kept: "text", "cards.2.title", "cards.0.more.1.text" */
export function withText(item: Item, path: string, lang: Locale, value: string): Item {
  const write = (v: unknown, keys: string[]): unknown => {
    if (keys.length === 0) return { ...(v as object), [lang]: value };
    const [key, ...rest] = keys;
    if (Array.isArray(v)) return v.map((x, i) => (i === Number(key) ? write(x, rest) : x));
    return { ...(v as object), [key]: write((v as Record<string, unknown>)[key], rest) };
  };
  return write(item, path.split(".")) as Item;
}

export function textAt(item: Item, path: string, lang: Locale): string {
  const found = path.split(".").reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], item);
  return (found as Record<string, string> | undefined)?.[lang] ?? "";
}
