import { inside } from "@/design/grid";
import { COLUMNS, type Box, type View } from "@/design/types";

/** Between the screen and the grid. All lengths are pixels of the page inside the canvas, counted from its top left corner. */

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Track {
  start: number;
  end: number;
}

export interface Grid {
  cols: Track[];
  rows: Track[];
  /** The height of an empty row */
  unit: number;
}

export function rectOf(el: Element): Rect {
  const { left, top, width, height } = el.getBoundingClientRect();
  const { scrollX, scrollY } = el.ownerDocument.defaultView!;
  return { left: left + scrollX, top: top + scrollY, width, height };
}

/** --unit is a formula, so a line of that height tells how much it is here. */
function unitOf(board: HTMLElement) {
  const probe = board.ownerDocument.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;height:var(--unit)";
  board.append(probe);
  const { height } = probe.getBoundingClientRect();
  probe.remove();
  return height || 8;
}

export function gridOf(board: HTMLElement, view: View): Grid {
  const style = board.ownerDocument.defaultView!.getComputedStyle(board);
  const { left, top, width, height } = rectOf(board);
  const n = COLUMNS[view];
  const gap = parseFloat(style.columnGap) || 0;
  const from = left + parseFloat(style.paddingLeft);
  const col = (width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - gap * (n - 1)) / n;
  const cols = Array.from({ length: n }, (_, i) => ({ start: from + i * (col + gap), end: from + i * (col + gap) + col }));
  const tracks = style.display === "grid" ? style.gridTemplateRows.split(" ").map(parseFloat).filter((h) => h >= 0) : [];
  // On a section as high as the screen the rows stand in the middle.
  const spare = style.alignContent === "center" ? height - tracks.reduce((sum, h) => sum + h, 0) : 0;
  let y = top + parseFloat(style.paddingTop) + Math.max(0, spare) / 2;
  const rows = tracks.map((h) => ({ start: y, end: (y += h) }));
  return { cols, rows: rows.length ? rows : [{ start: y, end: y + unitOf(board) }], unit: unitOf(board) };
}

/** A row, counted from 1. Under the last one the grid goes on with empty rows. */
function row(g: Grid, n: number): Track {
  if (n < 1) return { start: g.rows[0].start - (1 - n) * g.unit, end: g.rows[0].start - -n * g.unit };
  const last = g.rows.at(-1)!;
  const over = n - g.rows.length;
  return over <= 0 ? g.rows[n - 1] : { start: last.end + (over - 1) * g.unit, end: last.end + over * g.unit };
}

const nearest = (count: number, distance: (i: number) => number) => {
  let best = 1;
  for (let i = 2; i <= count; i++) if (distance(i) < distance(best)) best = i;
  return best;
};
const far = (g: Grid, y: number) => g.rows.length + Math.max(0, Math.ceil((y - g.rows.at(-1)!.end) / g.unit)) + 2;

export const colAt = (g: Grid, x: number) => nearest(g.cols.length, (i) => Math.abs(g.cols[i - 1].start - x));
export const colEndAt = (g: Grid, x: number) => nearest(g.cols.length, (i) => Math.abs(g.cols[i - 1].end - x));
export const rowAt = (g: Grid, y: number) => nearest(far(g, y), (i) => Math.abs(row(g, i).start - y));
export const rowEndAt = (g: Grid, y: number) => nearest(far(g, y), (i) => Math.abs(row(g, i).end - y));

export function boxRect(g: Grid, b: Box): Rect {
  const left = g.cols[b.x - 1].start;
  const top = row(g, b.y).start;
  return { left, top, width: g.cols[Math.min(g.cols.length, b.x + b.w - 1) - 1].end - left, height: row(g, b.y + b.h - 1).end - top };
}

/** The rows an element takes up when it is as high as its content */
export function rowsNeeded(el: HTMLElement, g: Grid) {
  const before = el.style.alignSelf;
  el.style.alignSelf = "start";
  const { height } = el.getBoundingClientRect();
  el.style.alignSelf = before;
  return Math.max(1, Math.ceil((height - 2) / g.unit));
}

/** Places for elements that only follow each other on the phone: where they stand right now */
export function placesNow(board: HTMLElement, view: View) {
  const g = gridOf(board, view);
  const places = new Map<string, Box>();
  for (const el of board.querySelectorAll<HTMLElement>(":scope > .el")) {
    const r = rectOf(el);
    if (!r.width) continue;
    const x = colAt(g, r.left);
    const y = Math.max(1, Math.round((r.top - g.rows[0].start) / g.unit) + 1);
    places.set(el.dataset.id!, inside({ x, y, w: Math.max(1, colEndAt(g, r.left + r.width) - x + 1), h: Math.max(1, Math.ceil((r.height - 2) / g.unit)) }, view));
  }
  return places;
}
