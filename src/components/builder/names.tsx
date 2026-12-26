import type { ReactNode } from "react";
import type { ElementId, SectionId } from "@/design/blank";
import { say } from "@/design/data";
import type { Align, CardLook, Corner, FormItem, Ground, Item, Kind, MarkItem, PageId, Section, Shape, Theme, Tile, Tone, Total, ButtonItem } from "@/design/types";

/** What everything is called in the constructor, and its small pictures. The panel is in Uzbek only. */

type P = { className?: string };
const draw = (children: ReactNode) =>
  function Icon({ className = "size-5" }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden className={`shrink-0 ${className}`}>
        {children}
      </svg>
    );
  };

export const icons = {
  heading: draw(<path d="M5 5v14M19 5v14M5 12h14" />),
  text: draw(<path d="M4 6h16M4 11h16M4 16h10" />),
  button: draw(<><rect x="3" y="7" width="18" height="10" rx="3" /><path d="M8 12h8" /></>),
  image: draw(<><path d="M3.5 4.5h17v15h-17zM3.5 16l5-5 4 4 2.5-2.5 5.5 5.5" /><circle cx="15.5" cy="8.75" r="1.5" /></>),
  badge: draw(<><circle cx="12" cy="12" r="8.5" strokeDasharray="3 2.2" /><path d="M10.2 9v6l5-3z" fill="currentColor" stroke="none" /></>),
  mark: draw(<path d="M4 6c2 3 5 4 8 4v9M4 9.5V19M12 6h4c2 0 3.500 1 4 3v10M4 6h11" />),
  total: draw(<path d="M4 9l3-3v12M12 8.500C12 7 13.300 6 15 6s3 1 3 2.700c0 3-6 5-6 9.300h6.500" />),
  line: draw(<path d="M3 12h18" />),
  links: draw(<><path d="M4 7h3l1.500 4-2 1.500a10 10 0 0 0 5 5L13 15.500l4 1.500v3c0 .5-.5 1-1 1A13 13 0 0 1 3 8c0-.5.5-1 1-1z" /><path d="M14 4h6M14 8h6" /></>),
  cards: draw(<path d="M3.500 4.500h7.500v7H3.500zM13 4.500h7.500v7H13zM3.500 13.500h7.500v6H3.500zM13 13.500h7.500v6H13z" />),
  projects: draw(<path d="M3.500 4.500h10v9h-10zM15.500 4.500h5v4h-5zM15.500 10.500h5v9h-5zM3.500 15.500h4v4h-4zM9.500 15.500h4v4h-4z" />),
  facts: draw(<path d="M4 20V11M10 20V5M16 20v-7M21 20H3" />),
  team: draw(<><circle cx="9" cy="8" r="3.500" /><path d="M2.500 19.500c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M15.500 4.900a3.500 3.500 0 0 1 0 6.200M18 14.100c2.100.8 3.500 2.800 3.500 5.400" /></>),
  words: draw(<path d="M3.500 4.500h17v12h-9L7 20.500v-4H3.500zM8 9h8M8 12.500h5" />),
  partners: draw(<path d="M12.200 7.500 9.500 10.200a1.700 1.700 0 0 0 2.400 2.400l2-2 5.600 5.400-1.800 1.800M12.200 7.500l2.300-1.500 5 .5v9M12.200 7.500 9.800 6l-5.300.500v8.500l5.700 5.300a1.500 1.500 0 0 0 2.100 0l5.400-4.300" />),
  form: draw(<path d="M3.500 5h17v5h-17zM3.500 13h10v5h-10zM16.500 13h4v5h-4z" />),
  empty: draw(<path d="M3.500 5.500h17v13h-17z" strokeDasharray="3 2.500" />),
  picture: draw(<path d="M3.500 5.500h8v13h-8zM14 8h6.500M14 12h6.500M14 16h4" />),
  banner: draw(<path d="M3.500 5.500h17v13h-17zM6.500 10h7M6.500 14h4" />),
  up: draw(<path d="M12 19V5M6 11l6-6 6 6" />),
  down: draw(<path d="M12 5v14M6 13l6 6 6-6" />),
  copy: draw(<path d="M8.500 8.500V4h11v11.500H15M4.500 8.500H15V20H4.500z" />),
  trash: draw(<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 20h10l1-13.500M10 10.500v5.500M14 10.500v5.500" />),
  pen: draw(<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500l3.500 3.500" />),
  eye: draw(<><path d="M2.500 12c2.300-4.200 5.500-6.300 9.500-6.300s7.200 2.100 9.500 6.300c-2.300 4.200-5.500 6.300-9.500 6.300S4.800 16.200 2.500 12z" /><circle cx="12" cy="12" r="2.750" /></>),
  hidden: draw(<path d="M2.500 12c2.300-4.200 5.500-6.300 9.500-6.300s7.200 2.100 9.500 6.300c-2.300 4.200-5.500 6.300-9.500 6.300S4.800 16.200 2.500 12zM4 20 20 4" />),
  plus: draw(<path d="M12 4v16M4 12h16" />),
  undo: draw(<path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" />),
  redo: draw(<path d="m15 5 5 5-5 5M20 10H10a6 6 0 0 0 0 12h3" />),
  computer: draw(<path d="M3 4.500h18v12H3zM9 20.500h6M12 16.500v4" />),
  phone: draw(<path d="M7 3h10v18H7zM10.500 18h3" />),
  left: draw(<path d="M4 6h16M4 11h10M4 16h13" />),
  center: draw(<path d="M4 6h16M7 11h10M5.500 16h13" />),
  right: draw(<path d="M4 6h16M10 11h10M7 16h13" />),
  back: draw(<path d="M19 12H5M11 6l-6 6 6 6" />),
  forward: draw(<path d="M5 12h14M13 6l6 6-6 6" />),
  check: draw(<path d="m5 12.500 4.500 4.500L19 7" />),
  close: draw(<path d="m6 6 12 12M18 6 6 18" />),
  history: draw(<path d="M4 5v5h5M4.700 10a8 8 0 1 1-.7 4M12 8v4.500l3 2" />),
  layers: draw(<path d="m12 4 8.500 4.500L12 13 3.500 8.500zM3.500 13 12 17.500 20.500 13" />),
};

export const pageNames: Record<PageId, string> = { home: "Bosh sahifa", work: "Portfolio" };

export const kindNames: Record<Kind, string> = {
  text: "Matn", button: "Tugma", image: "Rasm", badge: "Aylanma yozuv", mark: "Logo belgisi", total: "Raqam", line: "Chiziq", links: "Aloqa havolalari",
  projects: "Loyihalar", cards: "Kartochkalar", facts: "Natijalar", team: "Jamoa", partners: "Hamkorlar", words: "Mijozlar fikri", form: "Forma",
};

export const isHeading = (i: Item) => i.kind === "text" && i.tag !== "p";
export const nameOf = (i: Item) => (isHeading(i) ? "Sarlavha" : kindNames[i.kind]);
/** The small picture of an element */
export const iconOf = (i: Item, className?: string) => (isHeading(i) ? icons.heading : icons[i.kind])({ className });

const short = (s: string) => (s.length > 26 ? `${s.slice(0, 25).trimEnd()}…` : s);
/** The words of an element, to tell it from others of its kind */
export const hintOf = (i: Item) => ("text" in i ? short(say(i.text, "uz").replace(/\n/g, " ")) : "");

export function sectionName(s: Section): string {
  if (s.menu?.uz) return s.menu.uz;
  const title = s.items.find((i) => isHeading(i));
  if (title && title.kind === "text") return short(say(title.text, "uz").replace(/\n/g, " ")) || "Boʻlim";
  return s.items.length ? nameOf(s.items[0]) : "Boʻsh boʻlim";
}

export const elementNames: Record<ElementId, string> = { ...kindNames, heading: "Sarlavha" };
export const sectionNames: Record<SectionId, string> = {
  empty: "Boʻsh", text: "Sarlavha va matn", picture: "Rasm va matn", banner: "Manzara", cards: "Kartochkalar", projects: "Loyihalar", facts: "Natijalar", team: "Jamoa", partners: "Hamkorlar", words: "Mijozlar fikri", form: "Aloqa formasi",
};

export const groundNames: Record<Ground, string> = { base: "Asosiy", deep: "Toʻq", panel: "Och", green: "Yashil", scene: "Rasm" };
export const toneNames: Record<Tone, string> = { main: "Asosiy", quiet: "Sokin", accent: "Yashil" };
export const alignNames: Record<Align, string> = { left: "Chapga", center: "Oʻrtaga", right: "Oʻngga" };
export const cornerNames: Record<Corner, string> = { sharp: "Oʻtkir", soft: "Yumshoq", round: "Dumaloq" };
export const shapeNames: Record<Shape, string> = { sharp: "Oʻtkir", soft: "Yumshoq", round: "Dumaloq", arch: "Ravoq", circle: "Doira" };
export const themeNames: Record<Theme, string> = { dark: "Tungi", light: "Yorugʻ", device: "Qurilmaga qarab" };
export const buttonLookNames: Record<ButtonItem["look"], string> = { fill: "Toʻla", line: "Chiziqli", plain: "Oddiy" };
export const cardLookNames: Record<CardLook, string> = { fill: "Fonli", line: "Chiziqli", plain: "Oddiy" };
export const markLookNames: Record<MarkItem["look"], string> = { glass: "Shisha", line: "Chiziq", solid: "Rangli" };
export const formLookNames: Record<FormItem["look"], string> = { bar: "Bir qatorda", stack: "Ustma-ust" };
export const tileNames: Record<Tile, string> = { small: "Kichik", wide: "Keng", tall: "Baland", large: "Katta" };
export const totalNames: Record<Total, string> = { projects: "Loyihalar soni", industries: "Sohalar soni", technologies: "Texnologiyalar soni", people: "Jamoa aʼzolari soni" };
export const tagNames = { h1: "Sahifaning bosh sarlavhasi", h2: "Boʻlim sarlavhasi", h3: "Kichik sarlavha", p: "Oddiy matn" };
