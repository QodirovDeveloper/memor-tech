import "server-only";
import { inside } from "@/design/grid";
import {
  aligns, buttonIcons, buttonLooks, cardLooks, corners, formLooks, grounds, markLooks, pages, shapes, sizes, spaces, tags, themes, tiles, tones, totals,
  type Box, type Card, type Corner, type Design, type Item, type PageId, type Section, type View,
} from "@/design/types";
import type { Localized } from "@/i18n/config";
import { flag, items, line, link, localized, tree, word, WRONG_LINK, type Checked, type Errors, type Tree } from "./check";

/**
 * A design from the constructor is built anew, element by element, the way the other content is: what is not
 * known here never gets on the site. Errors are named after the element they belong to.
 */

const ID = /^[a-z][a-z\d-]{0,47}$/i;
const SLUG = /^[a-z\d-]{1,80}$/;
const PICTURE = /^\/(?:scene|team|partners|media\/(?:site|team))\/[a-z\d-]+\.webp$/;
const HALL = { wide: "/scene/hall-wide.webp", phone: "/scene/hall-phone.webp" };

const from = <T>(options: readonly T[], v: unknown, or = options[0]): T => (options.includes(v as T) ? (v as T) : or);
const count = <T extends number>(options: readonly T[], v: unknown, or: T) => from(options, v, or);
const picture = (v: unknown) => (typeof v === "string" && PICTURE.test(v) ? v : "");

const words = (v: unknown, max: number): Localized<string> => localized((l) => word(l, tree(v)[l], max));
/** A text of the page may have several lines. */
const lines = (v: unknown, max: number): Localized<string> =>
  localized((l) => {
    const text = tree(v)[l];
    return typeof text === "string" ? text.split(/\r?\n/).slice(0, 14).map((row) => word(l, row, max)).join("\n").trim().slice(0, max) : "";
  });

function box(v: unknown, view: View): Box | undefined {
  const b = tree(v);
  const all = [b.x, b.y, b.w, b.h];
  return all.every((n) => typeof n === "number" && Number.isFinite(n)) ? inside(b as unknown as Box, view) : undefined;
}

/** #section, /page, a phone, an email, or the address of another site */
function target(v: unknown) {
  const typed = line(v, 400);
  if (/^#[a-z][a-z\d-]*$/i.test(typed) || /^\/(?!\/)[\w\-/#]*$/.test(typed)) return { href: typed, wrong: false };
  if (/^tel:\+?[\d\s()-]{5,24}$/.test(typed)) return { href: `tel:${typed.replace(/[^\d+]/g, "")}`, wrong: false };
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(typed)) return { href: typed, wrong: false };
  const { href } = link(typed);
  return { href: href ?? "#contact", wrong: !href };
}

const corner = (d: Tree): { corner?: Corner } => (corners.includes(d.corner as Corner) ? { corner: d.corner as Corner } : {});

function card(v: unknown, id: string): Card {
  const c = tree(v);
  const project = line(c.project, 80);
  const more = items(c.more, 6)
    .map((m) => ({ name: words(tree(m).name, 40), text: words(tree(m).text, 240) }))
    .filter((m) => m.name.uz || m.text.uz);
  return { id, title: words(c.title, 90), text: words(c.text, 300), ...(more.length && { more }), ...(SLUG.test(project) && { project }) };
}

/** Undefined for a kind that does not exist */
function item(v: unknown, name: (wanted: unknown, kind: string) => string, errors: Errors): Item | undefined {
  const d = tree(v);
  const at = box(d.at, "wide");
  if (!at) return undefined;
  const phone = box(d.phone, "phone");
  const common = { id: name(d.id, String(d.kind)), at, ...(phone && { phone }), ...flag(d, "noPhone"), ...flag(d, "noWide") };
  switch (d.kind) {
    case "text":
      return { ...common, kind: "text", tag: from(tags, d.tag, "p"), text: lines(d.text, 600), size: count(sizes, d.size, 3), tone: from(tones, d.tone), align: from(aligns, d.align), ...flag(d, "bold"), ...flag(d, "caps") };
    case "button": {
      const { href, wrong } = target(d.href);
      if (wrong) errors[common.id] = WRONG_LINK;
      return { ...common, kind: "button", text: words(d.text, 60), href, look: from(buttonLooks, d.look), icon: from(buttonIcons, d.icon, "none"), ...flag(d, "large"), ...corner(d) };
    }
    case "image":
      return { ...common, kind: "image", src: picture(d.src), alt: words(d.alt, 160), shape: from(shapes, d.shape, "soft"), ...flag(d, "grey") };
    case "badge":
      return { ...common, kind: "badge", text: words(d.text, 30), ...flag(d, "reel") };
    case "mark":
      return { ...common, kind: "mark", look: from(markLooks, d.look) };
    case "total":
      return { ...common, kind: "total", of: from(totals, d.of) };
    case "line":
      return { ...common, kind: "line" };
    case "links":
      return { ...common, kind: "links", align: from(aligns, d.align) };
    case "projects": {
      const chosen = Object.entries(tree(d.sizes)).filter(([slug, size]) => SLUG.test(slug) && tiles.includes(size as never));
      return { ...common, kind: "projects", columns: count([2, 3, 4] as const, d.columns, 4), ...flag(d, "filter"), sizes: Object.fromEntries(chosen.slice(0, 80)) as Record<string, (typeof tiles)[number]>, ...corner(d) };
    }
    case "cards":
      return {
        ...common, kind: "cards", columns: count([1, 2, 3, 4] as const, d.columns, 3), look: from(cardLooks, d.look), ...flag(d, "numbers"),
        cards: items(d.cards, 24).map((c) => card(c, name(tree(c).id, "card"))), ...corner(d),
      };
    case "facts":
      return { ...common, kind: "facts", columns: count([1, 2, 3, 4] as const, d.columns, 4), look: from(cardLooks, d.look), ...corner(d) };
    case "team":
      return { ...common, kind: "team", columns: count([1, 2, 3, 4] as const, d.columns, 2), shape: from(shapes, d.shape, "soft") };
    case "partners":
      return {
        ...common, kind: "partners", columns: count([2, 3, 4, 5] as const, d.columns, 4), look: from(cardLooks, d.look), ...corner(d),
        partners: items(d.partners, 60).flatMap((v) => {
          const p = tree(v);
          const called = line(p.name, 60);
          const logo = picture(p.logo);
          const color = picture(p.color);
          const ground = line(p.ground, 7);
          const { href, wrong } = link(p.href);
          if (wrong) errors[common.id] = WRONG_LINK;
          return called ? [{ id: name(p.id, "partner"), name: called, ...(logo && { logo }), ...(logo && color && { color }), ...(logo && /^#[\da-f]{6}$/i.test(ground) && { ground }), ...(href && { href }) }] : [];
        }),
      };
    case "words":
      return { ...common, kind: "words", columns: count([1, 2, 3] as const, d.columns, 2), look: from(cardLooks, d.look), ...corner(d) };
    case "form":
      return { ...common, kind: "form", look: from(formLooks, d.look), ...corner(d) };
  }
}

function section(v: unknown, name: (wanted: unknown, kind: string) => string, errors: Errors): Section {
  const d = tree(v);
  const menu = words(d.menu, 30);
  const ground = from(grounds, d.ground, "base");
  const wide = picture(tree(d.picture).wide);
  const phone = picture(tree(d.picture).phone);
  return {
    id: name(d.id, "bolim"),
    ...(menu.uz && { menu }),
    ground,
    ...(ground === "scene" && { picture: wide ? { wide, ...(phone && { phone }) } : HALL }),
    ...flag(d, "screen"),
    top: count(spaces, d.top, 3),
    bottom: count(spaces, d.bottom, 3),
    ...flag(d, "hidden"),
    items: items(d.items, 80).flatMap((i) => item(i, name, errors) ?? []),
  };
}

export function checkDesign(input: unknown): Checked<Omit<Design, "updated">> {
  const d = tree(input);
  const errors: Errors = {};
  const page = (id: PageId) => {
    // Every id is an address on the page, so there is only one of each.
    const taken = new Set(["main", "top-of-page"]);
    const name = (wanted: unknown, kind: string) => {
      const base = typeof wanted === "string" && ID.test(wanted) ? wanted : kind.replace(/[^a-z]/gi, "") || "x";
      let free = base;
      for (let n = 2; taken.has(free); n++) free = `${base}-${n}`;
      taken.add(free);
      return free;
    };
    return items(tree(d.pages)[id], 40).map((s) => section(s, name, errors));
  };
  return { errors, value: { theme: from(themes, d.theme), corner: from(corners, d.corner, "soft"), pages: Object.fromEntries(pages.map((p) => [p, page(p)])) as Design["pages"] } };
}
