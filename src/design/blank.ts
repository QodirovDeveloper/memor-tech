import type { Localized } from "@/i18n/config";
import { newId } from "./edit";
import type { Box, Card, Item, Partner, Section } from "./types";

/** New elements and sections of the constructor. They come with words, so it is seen at once what they are. */

const l = (uz: string, ru: string, en: string): Localized<string> => ({ uz, ru, en });
const at = (w: number, h: number, x = 1): Box => ({ x, y: 1, w, h });

const heading = l("Yangi sarlavha", "Новый заголовок", "New heading");
const sentence = l("Bu yerga matningizni yozing.", "Напишите здесь свой текст.", "Write your text here.");
const start = l("Loyihani boshlash", "Обсудить проект", "Start a project");

export const newCard = (): Card => ({ id: newId("card"), title: l("Yangi kartochka", "Новая карточка", "New card"), text: l("Qisqa izoh", "Короткое описание", "A short line") });

export const newPartner = (): Partner => ({ id: newId("partner"), name: "Kompaniya nomi" });

/** Everything that can be put on a page, in the order of the list */
export const elements = {
  heading: () => ({ id: newId("text"), kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: at(14, 6), text: heading }),
  text: () => ({ id: newId("text"), kind: "text", tag: "p", size: 3, tone: "quiet", align: "left", at: at(10, 3), text: sentence }),
  button: () => ({ id: newId("button"), kind: "button", look: "fill", icon: "out", at: at(5, 5), text: start, href: "#contact" }),
  image: () => ({ id: newId("image"), kind: "image", src: "/scene/hall-tall.webp", shape: "soft", alt: l("", "", ""), at: at(8, 30) }),
  badge: () => ({ id: newId("badge"), kind: "badge", at: at(3, 13), text: l("MemorTech", "MemorTech", "MemorTech") }),
  mark: () => ({ id: newId("mark"), kind: "mark", look: "solid", at: at(4, 17) }),
  total: () => ({ id: newId("total"), kind: "total", of: "projects", at: at(5, 6) }),
  line: () => ({ id: newId("line"), kind: "line", at: at(24, 1) }),
  links: () => ({ id: newId("links"), kind: "links", align: "left", at: at(9, 8) }),
  cards: () => ({ id: newId("cards"), kind: "cards", columns: 3, look: "fill", at: at(24, 12), cards: [newCard(), newCard(), newCard()] }),
  projects: () => ({ id: newId("projects"), kind: "projects", columns: 4, sizes: {}, at: at(24, 60) }),
  facts: () => ({ id: newId("facts"), kind: "facts", columns: 4, look: "fill", at: at(24, 20) }),
  team: () => ({ id: newId("team"), kind: "team", columns: 3, shape: "soft", at: at(24, 50) }),
  partners: () => ({ id: newId("partners"), kind: "partners", columns: 4, look: "fill", at: at(24, 11), partners: [newPartner(), newPartner(), newPartner(), newPartner()] }),
  words: () => ({ id: newId("words"), kind: "words", columns: 2, look: "fill", at: at(24, 16) }),
  form: () => ({ id: newId("form"), kind: "form", look: "bar", at: at(24, 13) }),
} as const satisfies Record<string, () => Item>;

export type ElementId = keyof typeof elements;

const section = (items: Item[], more: Partial<Section> = {}): Section => ({ id: newId("bolim"), ground: "base", top: 3, bottom: 3, items, ...more });
/** Puts an element lower, or beside another one */
const put = (i: Item, box: Partial<Box>): Item => ({ ...i, at: { ...i.at, ...box } });

const titled = (block: Item): Section => section([elements.heading(), put(block, { y: 10 })]);

export const sections = {
  empty: () => section([]),
  text: () => section([elements.heading(), put(elements.text(), { y: 9 }), put(elements.button(), { y: 15 })]),
  picture: () => section([put(elements.image(), { w: 11, h: 36 }), put(elements.heading(), { x: 14, y: 8, w: 11 }), put(elements.text(), { x: 14, y: 17 }), put(elements.button(), { x: 14, y: 24 })]),
  banner: () =>
    section([put(elements.heading(), { y: 14, w: 15 }), put(elements.text(), { y: 23, w: 11 }), put(elements.button(), { y: 30 })], {
      ground: "scene",
      picture: { wide: "/scene/hall-wide.webp", phone: "/scene/hall-phone.webp" },
    }),
  cards: () => titled(elements.cards()),
  projects: () => titled(elements.projects()),
  facts: () => titled(elements.facts()),
  team: () => titled(elements.team()),
  partners: () => titled(elements.partners()),
  words: () => titled(elements.words()),
  form: () => section([elements.heading(), put(elements.links(), { x: 16 }), put(elements.form(), { y: 12 })], { ground: "panel" }),
} satisfies Record<string, () => Section>;

export type SectionId = keyof typeof sections;
