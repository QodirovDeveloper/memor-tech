import type { ProjectsItem, Tile } from "./types";

/* Blocks of pictures that fill whole rows, by the number of projects. */
const four: Tile[][] = [
  [],
  ["large"],
  ["large", "large"],
  ["large", "wide", "wide"],
  ["large", "small", "small", "wide"],
  ["large", "small", "small", "small", "small"],
  ["large", "small", "large", "small", "small", "small"],
  ["large", "wide", "wide", "small", "small", "small", "small"],
  ["large", "small", "small", "wide", "small", "small", "small", "small"],
  ["large", "small", "small", "small", "small", "small", "small", "small", "small"],
];
const three: Tile[][] = [[], ["wide"], ["wide", "small"], ["large", "small", "small"], ["wide", "small", "small", "wide"], ["large", "small", "small", "wide", "small"], ["large", "small", "small", "small", "large", "small"]];

const fill = (n: number, blocks: Tile[][]): Tile[] => (n < blocks.length ? blocks[n] : [...blocks[6], ...fill(n - 6, blocks)]);

/** Sizes for any number of projects: no empty places, large and small in turn */
export const autoSizes = (n: number, columns: ProjectsItem["columns"]): Tile[] =>
  columns === 2 ? Array.from({ length: n }, (_, i) => (i === 0 && n % 2 ? "wide" : "small")) : fill(n, columns === 3 ? three : four);

/** The sizes chosen in the constructor, or the automatic ones while nothing is chosen */
export const sizesOf = (item: Pick<ProjectsItem, "sizes" | "columns">, slugs: string[]): Tile[] =>
  Object.keys(item.sizes).length ? slugs.map((s) => item.sizes[s] ?? "small") : autoSizes(slugs.length, item.columns);
