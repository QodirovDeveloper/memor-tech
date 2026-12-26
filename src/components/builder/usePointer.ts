"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { drop, onItem, onPage, reflow, toPlace, withText } from "@/design/edit";
import { boxOf, inside, landing, layered, shownIn } from "@/design/grid";
import type { Box, Item, View } from "@/design/types";
import { uzbek } from "@/lib/texts";
import { boxRect, colAt, colEndAt, gridOf, placesNow, rectOf, rowAt, rowEndAt, rowsNeeded, type Grid, type Rect } from "./measure";
import type { Studio } from "./studio";

/** Where an element would land */
export interface Ghost {
  rect: Rect;
  grid: Grid;
}

interface Hit {
  section?: string;
  item?: string;
  part?: string;
  /** The text under the pointer */
  path?: string;
}

interface Point {
  x: number;
  y: number;
}

interface Carried {
  item: Item;
  /** None for a new element, which comes from the list */
  from?: string;
  el?: HTMLElement;
  rect: Rect;
  box: Box;
  start: Point;
  /** The sections it has been held over, with the places that are taken there */
  seen: Map<string, { grid: Grid; taken: Box[] }>;
  to?: string;
  at?: Box;
}

type Act =
  | { do: "press"; hit: Hit; start: Point; target: Element; pointer: number; touch: boolean }
  | ({ do: "move" } & Carried)
  | { do: "size"; id: string; section: string; el: HTMLElement; edge: string; rect: Rect; box: Box; start: Point; grid: Grid; flow: boolean; at: Box }
  | { do: "part"; id: string; part: string; start: Point; rect: Rect; over?: string };

interface Typing {
  el: HTMLElement;
  id: string;
  path: string;
  before: string;
}

const PARTS = "[data-part]";
const partOf = (el: Element | null | undefined) => (el as HTMLElement | null | undefined)?.dataset.part;

const hitOf = (t: Element): Hit => ({
  section: t.closest("main > .sec")?.id,
  item: t.closest<HTMLElement>(".el[data-id]")?.dataset.id,
  part: partOf(t.closest(PARTS)),
  path: t.closest<HTMLElement>("[data-path]")?.dataset.path,
});

/** The typed text. innerText would give capitals where the style only shows them. */
const typed = (node: Node): string =>
  [...node.childNodes].map((n) => (n.nodeType === 3 ? (n.nodeValue ?? "") : n.nodeName === "BR" ? "\n" : `${/^(DIV|P)$/.test(n.nodeName) ? "\n" : ""}${typed(n)}`)).join("");

const VARS = { wide: ["--x", "--y", "--w", "--h"], phone: ["--px", "--py", "--pw", "--ph"] } as const;
const show = (el: HTMLElement, view: View, { x, y, w, h }: Box) => [x, y, w, h].forEach((n, i) => el.style.setProperty(VARS[view][i], String(n)));

/** Moving with a mouse starts after a few pixels, so a click stays a click. */
const SLACK = 4;

/** For elements that come from the list beside the canvas. The point is given in pixels of the canvas. */
export interface Carrier {
  begin: (item: Item) => void;
  over: (at: Point, inside: boolean) => void;
  /** False when it was let go outside of the canvas */
  end: () => boolean;
}

/**
 * Everything that is done in the canvas with a mouse or a finger: choosing, moving, resizing, putting in order,
 * and writing texts in their place.
 */
export function usePointer(root: HTMLElement | null, studio: Studio, carrierRef: RefObject<Carrier | null>) {
  const live = useRef(studio);
  useLayoutEffect(() => {
    live.current = studio;
  });
  const act = useRef<Act | null>(null);
  const last = useRef<Point>({ x: 0, y: 0 });
  const loop = useRef(0);
  const typing = useRef<Typing | null>(null);
  const [ghost, setGhost] = useState<Ghost>();
  const [busy, setBusy] = useState<"moving" | "typing">();

  const find = useCallback((id: string) => root?.querySelector<HTMLElement>(`.el[data-id="${CSS.escape(id)}"]`) ?? undefined, [root]);

  /* ---------- Height that follows the content ---------- */

  const toFit = useRef<{ id: string; exact: boolean } | null>(null);
  const fit = useCallback((id: string, exact: boolean) => {
    toFit.current = { id, exact };
  }, []);
  // After every change that was drawn. An element whose words became longer takes more rows, and pushes the others down.
  useLayoutEffect(() => {
    const wanted = toFit.current;
    if (!wanted || !root) return;
    toFit.current = null;
    const { design, page, view } = live.current;
    const s = design.pages[page].find((o) => o.items.some((i) => i.id === wanted.id));
    const item = s?.items.find((i) => i.id === wanted.id);
    const el = find(wanted.id);
    const box = item && boxOf(item, view);
    if (!s || !item || !el || !box) return;
    const need = rowsNeeded(el, gridOf(el.parentElement!, view));
    const free = item.kind === "image" || item.kind === "button" || item.kind === "line";
    const h = wanted.exact && !free ? need : Math.max(box.h, need);
    if (h !== box.h) live.current.settle((d) => onPage(d, page, (list) => list.map((o) => (o.id === s.id ? { ...o, items: reflow(o.items, item.id, h, view) } : o))));
  });

  /* ---------- Writing in place ---------- */

  const stopTyping = useCallback(
    (keep: boolean) => {
      const t = typing.current;
      if (!t) return;
      typing.current = null;
      const { page, lang, edit } = live.current;
      const lines = typed(t.el).replace(/\u00a0/g, " ").replace(/\n+$/, "");
      const now = (t.path === "text" && t.el.matches(".txt") ? lines : lines.replace(/\s*\n\s*/g, " ")).trim();
      // React has to find what it left here.
      t.el.textContent = t.before;
      t.el.removeAttribute("contenteditable");
      t.el.blur();
      setBusy(undefined);
      if (!keep || now === t.before) return;
      edit((d) => onItem(d, page, t.id, (i) => withText(i, t.path, lang, lang === "uz" ? uzbek(now) : now)));
      fit(t.id, true);
    },
    [fit],
  );

  const startTyping = useCallback(
    (el: HTMLElement, at?: Point) => {
      const id = el.closest<HTMLElement>(".el[data-id]")?.dataset.id;
      const path = el.dataset.path;
      if (!id || !path) return;
      stopTyping(true);
      const doc = el.ownerDocument;
      const view = doc.defaultView!;
      typing.current = { el, id, path, before: el.textContent ?? "" };
      el.setAttribute("contenteditable", "plaintext-only");
      view.focus();
      el.focus({ preventScroll: true });
      const choose = view.getSelection();
      const spot = at && doc.caretPositionFromPoint?.(at.x, at.y);
      if (spot && el.contains(spot.offsetNode)) choose?.collapse(spot.offsetNode, spot.offset);
      else choose?.selectAllChildren(el);
      el.addEventListener("blur", () => typing.current?.el === el && stopTyping(true), { once: true });
      setBusy("typing");
    },
    [stopTyping],
  );

  /** Writes in the first text of the chosen element. */
  const write = useCallback(
    (id: string) => {
      const el = find(id)?.querySelector<HTMLElement>("[data-path]");
      if (el) startTyping(el);
    },
    [find, startTyping],
  );

  /* ---------- Moving, resizing, putting in order ---------- */

  const here = useCallback((): Point => {
    const view = root!.ownerDocument.defaultView!;
    return { x: last.current.x + view.scrollX, y: last.current.y + view.scrollY };
  }, [root]);

  const boardOf = useCallback((section: string) => root?.querySelector<HTMLElement>(`main > .sec[id="${CSS.escape(section)}"] > .board`) ?? undefined, [root]);

  const flowing = useCallback((section: string) => live.current.view === "phone" && !boardOf(section)?.hasAttribute("data-placed"), [boardOf]);

  const update = useCallback(() => {
    const a = act.current;
    if (!a || a.do === "press" || !root) return;
    const { view, design, page } = live.current;
    const p = here();
    const dx = p.x - a.start.x;
    const dy = p.y - a.start.y;

    if (a.do === "move") {
      if (a.el) a.el.style.translate = `${dx}px ${dy}px`;
      // The section under the pointer, or the nearest one
      const all = [...root.querySelectorAll<HTMLElement>("main > .sec")].map((el) => ({ el, r: rectOf(el) }));
      const away = (r: Rect) => (p.y < r.top ? r.top - p.y : Math.max(0, p.y - r.top - r.height));
      const to = all.reduce<(typeof all)[number] | undefined>((best, o) => (!best || away(o.r) < away(best.r) ? o : best), undefined)?.el;
      const board = to && boardOf(to.id);
      if (!to || !board) return;
      let there = a.seen.get(to.id);
      if (!there) {
        const now = flowing(to.id) ? placesNow(board, view) : undefined;
        const others = (design.pages[page].find((s) => s.id === to.id)?.items ?? []).filter((i) => i.id !== a.item.id && !layered(i) && shownIn(i, view));
        there = { grid: gridOf(board, view), taken: others.flatMap((i) => now?.get(i.id) ?? boxOf(i, view) ?? []) };
        a.seen.set(to.id, there);
      }
      const { grid, taken } = there;
      const free = inside({ ...a.box, x: colAt(grid, a.rect.left + dx), y: rowAt(grid, a.rect.top + dy) }, view);
      const at = layered(a.item) ? free : landing(free, taken);
      if (a.to === to.id && a.at && a.at.x === at.x && a.at.y === at.y) return;
      a.to = to.id;
      a.at = at;
      setGhost({ rect: boxRect(grid, at), grid });
      return;
    }

    if (a.do === "size") {
      const { grid: g, rect: r, box, edge } = a;
      let { x, y } = box;
      let right = x + box.w - 1;
      let bottom = y + box.h - 1;
      if (edge.includes("e")) right = Math.max(x, colEndAt(g, r.left + r.width + dx));
      if (edge.includes("w")) x = Math.min(right, colAt(g, r.left + dx));
      if (edge.includes("s")) bottom = Math.max(y, rowEndAt(g, r.top + r.height + dy));
      if (edge.includes("n")) y = Math.min(bottom, rowAt(g, r.top + dy));
      const at = inside({ x, y, w: right - x + 1, h: bottom - y + 1 }, view);
      if (Object.entries(at).every(([k, v]) => a.at[k as keyof Box] === v)) return;
      a.at = at;
      if (!a.flow) show(a.el, view, at);
      setGhost({ rect: boxRect(g, at), grid: g });
      return;
    }

    // One of a list: it follows the pointer, and takes the place of the one it is held over.
    const el = [...(find(a.id)?.querySelectorAll<HTMLElement>(PARTS) ?? [])].find((o) => partOf(o) === a.part);
    if (!el) return;
    el.style.translate = "";
    const own = rectOf(el);
    el.dataset.carried = "";
    el.style.translate = `${a.rect.left + dx - own.left}px ${a.rect.top + dy - own.top}px`;
    const over = partOf(root.ownerDocument.elementsFromPoint(last.current.x, last.current.y).map((o) => o.closest(PARTS)).find((o) => o && partOf(o) !== a.part && find(a.id)?.contains(o)));
    if (over === a.over) return;
    a.over = over;
    if (!over) return;
    const item = design.pages[page].flatMap((s) => s.items).find((i) => i.id === a.id);
    const swap = <T,>(list: T[], id: (e: T) => string) => toPlace(list, list.findIndex((e) => id(e) === a.part), list.findIndex((e) => id(e) === over));
    live.current.change(
      (w) => {
        if (item?.kind === "projects") return { ...w, projects: swap(w.projects, (s) => s) };
        if (item?.kind === "team") return { ...w, team: swap(w.team, (s) => s) };
        return { ...w, design: onItem(w.design, page, a.id, (i) => (i.kind === "cards" ? { ...i, cards: swap(i.cards, (c) => c.id) } : i.kind === "partners" ? { ...i, partners: swap(i.partners, (p) => p.id) } : i)) };
      },
      { key: `order:${a.id}:${a.start.x}:${a.start.y}` },
    );
  }, [root, here, boardOf, find, flowing]);

  // The page rolls while something is held at its upper or lower edge.
  const run = useCallback(() => {
    if (!root) return;
    const view = root.ownerDocument.defaultView!;
    const step = () => {
      if (!act.current || act.current.do === "press") return void (loop.current = 0);
      const edge = view.innerHeight * 0.09;
      const { y } = last.current;
      const by = y < edge ? (y - edge) / 4 : y > view.innerHeight - edge ? (y - view.innerHeight + edge) / 4 : 0;
      if (by) view.scrollBy(0, by);
      update();
      loop.current = view.requestAnimationFrame(step);
    };
    loop.current ||= view.requestAnimationFrame(step);
  }, [root, update]);

  const begin = useCallback(
    (next: Act) => {
      act.current = next;
      setBusy("moving");
      run();
    },
    [run],
  );

  /** The place of an element, or what comes nearest to where it stands on the phone by itself */
  const placeOf = useCallback(
    (item: Item, section: string, el: HTMLElement): Box | undefined => {
      const { view } = live.current;
      return (flowing(section) ? undefined : boxOf(item, view)) ?? placesNow(el.parentElement!, view).get(item.id);
    },
    [flowing],
  );

  const finish = useCallback(
    (keep: boolean) => {
      const a = act.current;
      act.current = null;
      setGhost(undefined);
      setBusy(undefined);
      if (!a || a.do === "press" || !root) return;
      const { page, view, edit } = live.current;
      if (a.do === "move") {
        if (a.el) {
          a.el.style.translate = "";
          delete a.el.dataset.moving;
        }
        const board = a.to && boardOf(a.to);
        if (!keep || !a.to || !a.at || !board) return;
        const { to, at: box } = a;
        if (to === a.from && box.x === a.box.x && box.y === a.box.y) return;
        const flow = flowing(to) ? placesNow(board, view) : undefined;
        edit((d) => drop(d, page, { item: a.item, from: a.from, to, box, view, flow }), { select: { kind: "item", id: a.item.id } });
        fit(a.item.id, false);
      } else if (a.do === "size") {
        if (!a.flow) show(a.el, view, a.box);
        if (!keep || a.at === a.box) return;
        const flow = a.flow ? placesNow(boardOf(a.section)!, view) : undefined;
        const { item } = live.current;
        if (item) edit((d) => drop(d, page, { item, from: a.section, to: a.section, box: a.at, view, flow }));
        fit(a.id, false);
      } else
        for (const el of root.querySelectorAll<HTMLElement>("[data-carried]")) {
          delete el.dataset.carried;
          el.style.translate = "";
        }
    },
    [root, boardOf, flowing, fit],
  );

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const t = e.target as HTMLElement;
    if (e.button !== 0 || act.current) return;
    if (typing.current) {
      if (typing.current.el.contains(t)) return;
      stopTyping(true);
    }
    if (t.closest("[data-tool]")) return;
    // The keyboard follows the hand: a field of the panel no longer has it.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    root?.ownerDocument.defaultView?.focus();
    last.current = { x: e.clientX, y: e.clientY };
    const edge = t.closest<HTMLElement>("[data-handle]")?.dataset.handle;
    const { item, section, view } = studio;
    if (edge && item && section) {
      const el = find(item.id);
      const box = el && placeOf(item, section.id, el);
      if (!el || !box) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      begin({ do: "size", id: item.id, section: section.id, el, edge, rect: rectOf(el), box, at: box, start: here(), grid: gridOf(el.parentElement!, view), flow: flowing(section.id) });
      return;
    }
    act.current = { do: "press", hit: hitOf(t), start: here(), target: t, pointer: e.pointerId, touch: e.pointerType !== "mouse" };
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const a = act.current;
    if (!a) return;
    last.current = { x: e.clientX, y: e.clientY };
    if (a.do !== "press") return;
    const p = here();
    if (Math.hypot(p.x - a.start.x, p.y - a.start.y) < SLACK) return;
    const { item: id, part } = a.hit;
    const { selected, design, page } = studio;
    const chosen = selected.kind === "item" && selected.id === id;
    // A finger that is not on the chosen element rolls the page.
    if (!id || (a.touch && !chosen)) return void (act.current = null);
    const el = find(id);
    const section = design.pages[page].find((s) => s.items.some((i) => i.id === id));
    const item = section?.items.find((i) => i.id === id);
    if (!el || !section || !item) return void (act.current = null);
    e.currentTarget.setPointerCapture(a.pointer);
    if (chosen && part && selected.part === part) {
      const own = a.target.closest(PARTS)!;
      begin({ do: "part", id, part, start: a.start, rect: rectOf(own) });
      return;
    }
    const box = placeOf(item, section.id, el);
    if (!box) return void (act.current = null);
    if (!chosen) studio.select({ kind: "item", id });
    el.dataset.moving = "";
    begin({ do: "move", item, from: section.id, el, rect: rectOf(el), box, start: a.start, seen: new Map() });
  };

  const onPointerUp = () => {
    const a = act.current;
    if (a?.do !== "press") return finish(true);
    act.current = null;
    const { hit, target } = a;
    const { selected, select } = studio;
    if (!hit.item) return select(hit.section ? { kind: "section", id: hit.section } : { kind: "page" });
    if (selected.kind !== "item" || selected.id !== hit.item) return select({ kind: "item", id: hit.item });
    // The second click goes deeper: to a card or a project, and then to its words.
    if (hit.part && selected.part !== hit.part) return select({ kind: "item", id: hit.item, part: hit.part });
    const words = target.closest<HTMLElement>("[data-path]");
    if (words) startTyping(words, last.current);
  };

  const onDoubleClick = (e: MouseEvent) => {
    const words = (e.target as HTMLElement).closest<HTMLElement>("[data-path]");
    if (words && !typing.current) startTyping(words, { x: e.clientX, y: e.clientY });
  };

  // Links, buttons and fields of the page do nothing here.
  const quiet = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-tool]")) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const onMouseDown = (e: MouseEvent) => {
    if (!typing.current?.el.contains(e.target as Node) && !(e.target as HTMLElement).closest("[data-tool]")) e.preventDefault();
  };

  const cancel = useCallback(() => finish(false), [finish]);

  /** One step with the arrow keys */
  const nudge = useCallback(
    (x: number, y: number) => {
      const { item, section, view, page, edit } = live.current;
      const el = item && find(item.id);
      const box = item && section && el && placeOf(item, section.id, el);
      if (!item || !section || !el || !box) return;
      const flow = flowing(section.id) ? placesNow(el.parentElement!, view) : undefined;
      edit((d) => drop(d, page, { item, from: section.id, to: section.id, box: inside({ ...box, x: box.x + x, y: box.y + y }, view), view, flow }), { key: `nudge:${item.id}` });
    },
    [find, placeOf, flowing],
  );

  /* ---------- New elements, carried from the list ---------- */

  useEffect(() => {
    if (!root) return;
    const away = { left: 0, top: 0, width: 0, height: 0 };
    carrierRef.current = {
      begin: (item) => {
        const box = live.current.view === "phone" ? (item.phone ?? { x: 1, y: 1, w: 8, h: 6 }) : item.at;
        begin({ do: "move", item, box, rect: away, start: { x: 0, y: 0 }, seen: new Map() });
      },
      over: (at, within) => {
        last.current = at;
        const a = act.current;
        if (a?.do !== "move" || within) return;
        a.to = a.at = undefined;
        setGhost(undefined);
      },
      end: () => {
        const a = act.current;
        const landed = a?.do === "move" && Boolean(a.to);
        finish(landed);
        return landed;
      },
    };
    return () => {
      carrierRef.current = null;
    };
  }, [root, carrierRef, begin, finish]);

  return {
    ghost,
    busy,
    fit,
    write,
    nudge,
    stopTyping,
    cancel,
    isTyping: () => typing.current !== null,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancel, onDoubleClick, onMouseDown, onClickCapture: quiet, onDragStart: (e: { preventDefault: () => void }) => e.preventDefault() },
  };
}

export type Pointer = ReturnType<typeof usePointer>;
