import type { Localized } from "@/i18n/config";

/**
 * The design of the pages: sections one under another, and in every section elements on a grid. The site and
 * the constructor in the admin panel draw it with the same components (src/components/design), so what is moved
 * in the constructor looks the same on the site.
 */

/** Columns of the grid on a computer and on a phone. Rows are thin (--unit in design.css) and grow with their text. */
export const COLUMNS = { wide: 24, phone: 8 } as const;
export type View = keyof typeof COLUMNS;

/** A place on the grid, counted from 1 */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/* ---------- Choices. The names people see are in src/components/builder/names.tsx ---------- */

export const pages = ["home", "work"] as const;
export const grounds = ["scene", "deep", "base", "panel", "green"] as const;
export const corners = ["sharp", "soft", "round"] as const;
export const tones = ["main", "quiet", "accent"] as const;
export const aligns = ["left", "center", "right"] as const;
export const spaces = [0, 1, 2, 3] as const;
export const sizes = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const tags = ["h1", "h2", "h3", "p"] as const;
export const buttonLooks = ["fill", "line", "plain"] as const;
export const buttonIcons = ["out", "right", "down", "phone", "none"] as const;
export const shapes = ["sharp", "soft", "round", "arch", "circle"] as const;
export const markLooks = ["glass", "line", "solid"] as const;
export const cardLooks = ["fill", "line", "plain"] as const;
export const tiles = ["small", "wide", "tall", "large"] as const;
export const totals = ["projects", "industries", "technologies", "people"] as const;
export const formLooks = ["bar", "stack"] as const;
export const themes = ["dark", "light", "device"] as const;

export type PageId = (typeof pages)[number];
export type Ground = (typeof grounds)[number];
export type Corner = (typeof corners)[number];
export type Tone = (typeof tones)[number];
export type Align = (typeof aligns)[number];
export type Space = (typeof spaces)[number];
export type Size = (typeof sizes)[number];
export type Shape = (typeof shapes)[number];
export type CardLook = (typeof cardLooks)[number];
export type Tile = (typeof tiles)[number];
export type Total = (typeof totals)[number];
export type Theme = (typeof themes)[number];

/* ---------- Elements ---------- */

interface Common {
  id: string;
  /** The place on a computer */
  at: Box;
  /** The place on a phone. Without one the element stands there in reading order, over the whole width. */
  phone?: Box;
  /** Not on phones */
  noPhone?: boolean;
  /** Not on computers */
  noWide?: boolean;
}

export interface TextItem extends Common {
  kind: "text";
  /** What it is for search engines and screen readers */
  tag: (typeof tags)[number];
  text: Localized<string>;
  size: Size;
  tone: Tone;
  align: Align;
  bold?: boolean;
  caps?: boolean;
}

export interface ButtonItem extends Common {
  kind: "button";
  text: Localized<string>;
  /** #section, /page or a whole address */
  href: string;
  look: (typeof buttonLooks)[number];
  icon: (typeof buttonIcons)[number];
  /** Larger letters */
  large?: boolean;
  /** Without one it follows the corners of the whole site */
  corner?: Corner;
}

export interface ImageItem extends Common {
  kind: "image";
  src: string;
  alt: Localized<string>;
  shape: Shape;
  /** One grey tone, like the portraits */
  grey?: boolean;
}

/** Text that turns in a circle. With the reel it opens the showreel. */
export interface BadgeItem extends Common {
  kind: "badge";
  text: Localized<string>;
  reel?: boolean;
}

/** The company mark, large */
export interface MarkItem extends Common {
  kind: "mark";
  look: (typeof markLooks)[number];
}

/** A number that counts itself */
export interface TotalItem extends Common {
  kind: "total";
  of: Total;
}

export interface LineItem extends Common {
  kind: "line";
}

/** Phone, Telegram and email from the contacts */
export interface LinksItem extends Common {
  kind: "links";
  align: Align;
}

export interface ProjectsItem extends Common {
  kind: "projects";
  columns: 2 | 3 | 4;
  /** Buttons that sort the projects */
  filter?: boolean;
  /** How large the pictures are, by project. While it is empty the pictures find their sizes by themselves. */
  sizes: Record<string, Tile>;
  corner?: Corner;
}

export interface Card {
  id: string;
  title: Localized<string>;
  text: Localized<string>;
  /** Lines that open under the card: a name ("Muammo") and what it says */
  more?: { name: Localized<string>; text: Localized<string> }[];
  /** Slug of the project that shows it */
  project?: string;
}

export interface CardsItem extends Common {
  kind: "cards";
  columns: 1 | 2 | 3 | 4;
  look: CardLook;
  numbers?: boolean;
  cards: Card[];
  corner?: Corner;
}

/** The first results of the projects that are marked for it */
export interface FactsItem extends Common {
  kind: "facts";
  columns: 1 | 2 | 3 | 4;
  look: CardLook;
  corner?: Corner;
}

export interface TeamItem extends Common {
  kind: "team";
  columns: 1 | 2 | 3 | 4;
  shape: Shape;
}

/** Words of clients. While there are none, the section with them is not on the site. */
export interface WordsItem extends Common {
  kind: "words";
  columns: 1 | 2 | 3;
  look: CardLook;
  corner?: Corner;
}

export interface Partner {
  id: string;
  name: string;
  /** The shape of its logo, see-through. Without one the name stands there in letters. */
  logo?: string;
  /** The same logo in its own colours, for the moment somebody points at it */
  color?: string;
  /** What the coloured logo is made for: #ffffff, or something dark for a white one */
  ground?: string;
  href?: string;
}

/** Companies the team works with, as a row of logos */
export interface PartnersItem extends Common {
  kind: "partners";
  columns: 2 | 3 | 4 | 5;
  look: CardLook;
  partners: Partner[];
  corner?: Corner;
}

export interface FormItem extends Common {
  kind: "form";
  look: (typeof formLooks)[number];
  corner?: Corner;
}

export type Item = TextItem | ButtonItem | ImageItem | BadgeItem | MarkItem | TotalItem | LineItem | LinksItem | ProjectsItem | CardsItem | FactsItem | TeamItem | PartnersItem | WordsItem | FormItem;
export type Kind = Item["kind"];
export type ItemOf<K extends Kind> = Extract<Item, { kind: K }>;

/* ---------- Sections and the whole ---------- */

export interface Section {
  /** Also its address on the page: /#services */
  id: string;
  /** Its name in the menu. Without one it is not in the menu. */
  menu?: Localized<string>;
  ground: Ground;
  /** The picture behind a "scene" */
  picture?: { wide: string; phone?: string };
  /** As high as the screen */
  screen?: boolean;
  /** Empty space above and below */
  top: Space;
  bottom: Space;
  hidden?: boolean;
  items: Item[];
}

export interface Design {
  /** When it was last published from the constructor */
  updated?: string;
  theme: Theme;
  corner: Corner;
  pages: Record<PageId, Section[]>;
}
