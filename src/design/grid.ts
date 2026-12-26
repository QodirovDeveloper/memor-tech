import { COLUMNS, type Box, type Item, type Section, type View } from "./types";

/** Work with places on the grid. Nothing here changes what it is given. */

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** Keeps a box inside the columns. Down there is always room. */
export const inside = (b: Box, view: View): Box => {
  const w = clamp(Math.round(b.w), 1, COLUMNS[view]);
  return { x: clamp(Math.round(b.x), 1, COLUMNS[view] - w + 1), y: clamp(Math.round(b.y), 1, 900), w, h: clamp(Math.round(b.h), 1, 600) };
};

export const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Pictures and the mark may lie under or over anything. Everything else makes room. */
export const layered = (i: Item) => i.kind === "image" || i.kind === "badge" || i.kind === "mark";

/** What is drawn above what: pictures at the bottom, the turning text on top */
export const depth: Record<Item["kind"], number> = { image: 1, mark: 2, line: 3, projects: 3, cards: 3, facts: 3, team: 3, partners: 3, words: 3, form: 3, text: 4, total: 4, links: 4, button: 5, badge: 6 };

/** The place of an element in one view. On phones it may have none. */
export const boxOf = (i: Item, view: View): Box | undefined => (view === "wide" ? i.at : i.phone);
export const withBox = (i: Item, view: View, box: Box): Item => (view === "wide" ? { ...i, at: box } : { ...i, phone: box });
export const shownIn = (i: Item, view: View) => !(view === "wide" ? i.noWide : i.noPhone);

/** Parts of a list with a free line between them: above each other ("y"), or next to each other ("x") */
function parts(items: Item[], axis: "x" | "y") {
  const size = axis === "x" ? "w" : "h";
  const out: Item[][] = [];
  let end = 0;
  for (const i of [...items].sort((a, b) => a.at[axis] - b.at[axis])) {
    if (i.at[axis] >= end) out.push([]);
    out.at(-1)!.push(i);
    end = Math.max(end, i.at[axis] + i.at[size]);
  }
  return out;
}

/** The order in which a section is read: row by row, and where rows cannot be told apart, column by column. */
export function inOrder(items: Item[]): Item[] {
  if (items.length < 2) return items;
  for (const axis of ["y", "x"] as const) {
    const found = parts(items, axis);
    if (found.length > 1) return found.flatMap(inOrder);
  }
  return [...items].sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
}

/** On phones either every element of a section has its own place, or they all follow each other. */
export const placedOnPhone = (s: Section) => s.items.some((i) => i.phone && !i.noPhone);

/**
 * The places of a section on phones, or nothing when its elements follow each other there. An element that has
 * no place yet stands under the others.
 */
export function phonePlaces(s: Section) {
  if (!placedOnPhone(s)) return undefined;
  const places = new Map<string, Box>();
  let free = below(s.items, "phone");
  for (const i of inOrder(s.items)) {
    places.set(i.id, i.phone ?? { x: 1, y: free, w: COLUMNS.phone, h: PHONE_ROWS });
    if (!i.phone && !i.noPhone) free += PHONE_ROWS + 2;
  }
  return places;
}
const PHONE_ROWS = 6;

/**
 * Puts one element into a place. What stands there already moves down, together with what it meets on its way,
 * the way books move on a shelf.
 */
export function place(items: Item[], id: string, box: Box, view: View): Item[] {
  const moved = items.find((i) => i.id === id);
  if (!moved) return items;
  const boxes = new Map<string, Box>([[id, inside(box, view)]]);
  if (!layered(moved)) {
    const settled = [boxes.get(id)!];
    const others = items.filter((i) => i.id !== id && !layered(i) && shownIn(i, view) && boxOf(i, view));
    for (const o of others.sort((a, b) => boxOf(a, view)!.y - boxOf(b, view)!.y)) {
      let b = boxOf(o, view)!;
      for (let hit = settled.find((s) => overlap(s, b)); hit; hit = settled.find((s) => overlap(s, b))) b = { ...b, y: hit.y + hit.h };
      settled.push(b);
      boxes.set(o.id, b);
    }
  }
  return items.map((i) => (boxes.has(i.id) ? withBox(i, view, boxes.get(i.id)!) : i));
}

/**
 * Where a held element would land. Over the upper half of another one it goes above it, over the lower half under
 * it, so nothing is torn apart and no hole is left.
 */
export function landing(box: Box, others: Box[]): Box {
  const shared = (o: Box) => Math.max(0, Math.min(box.y + box.h, o.y + o.h) - Math.max(box.y, o.y)) * Math.max(0, Math.min(box.x + box.w, o.x + o.w) - Math.max(box.x, o.x));
  const under = others.filter((o) => overlap(o, box)).sort((a, b) => shared(b) - shared(a))[0];
  if (!under) return box;
  return { ...box, y: box.y + box.h / 2 < under.y + under.h / 2 ? under.y : under.y + under.h };
}

/** Empty rows at the top of a section are taken away: the space around it has a setting of its own. */
export function trimmed(s: Section): Section {
  if (s.screen) return s;
  const cut = (items: Item[], view: View) => {
    const first = Math.min(...items.flatMap((i) => (shownIn(i, view) ? (boxOf(i, view)?.y ?? []) : [])));
    if (!(first > 1 && first < Infinity)) return items;
    return items.map((i) => {
      const b = boxOf(i, view);
      return b ? withBox(i, view, { ...b, y: Math.max(1, b.y - first + 1) }) : i;
    });
  };
  const items = cut(cut(s.items, "wide"), "phone");
  return items === s.items ? s : { ...s, items };
}

/** The first row under everything */
export const below = (items: Item[], view: View) =>
  1 +
  Math.max(
    0,
    ...items.flatMap((i) => {
      const b = shownIn(i, view) ? boxOf(i, view) : undefined;
      return b ? b.y + b.h - 1 : [];
    }),
  );
