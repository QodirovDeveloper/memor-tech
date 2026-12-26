"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { SectionView } from "@/components/design/Sections";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { socials } from "@/data/site";
import { formHref, menuOf, servicesOf } from "@/design/data";
import { duplicateItem, duplicateSection, moveSection, onItem, onSection, removeItem, removeSection, toPlace } from "@/design/edit";
import type { Item, View } from "@/design/types";
import { rectOf, type Rect } from "./measure";
import { iconOf, icons, nameOf, sectionName } from "./names";
import { READY } from "./Ready";
import { useStudio, type Studio } from "./studio";
import { useKeys } from "./useKeys";
import { usePointer, type Carrier, type Ghost, type Pointer } from "./usePointer";

/** A phone of the usual size, and the narrowest computer the page is shown at */
const PHONE = { width: 390, height: 844 };
const COMPUTER = 1280;

/** From the window of the panel to the page inside the canvas */
export interface Spot {
  frame: HTMLIFrameElement;
  scale: number;
}

/** What the site writes on <html> */
function dress(html: HTMLElement, { lang, corner, theme, scale }: { lang: string; corner: string; theme: string; scale: number }) {
  html.lang = lang;
  html.dataset.corner = corner;
  if (theme === "device") delete html.dataset.theme;
  else html.dataset.theme = theme;
  html.style.setProperty("--k", String(1 / scale));
}

interface Props {
  carrierRef: RefObject<Carrier | null>;
  pointerRef: RefObject<Pointer | null>;
  spotRef: RefObject<Spot | null>;
}

/**
 * The site itself, in a frame, so that its widths and heights are those of a real screen. React draws the pages
 * into it from here, with the same components the site uses.
 */
export function Canvas({ carrierRef, pointerRef, spotRef }: Props) {
  const studio = useStudio();
  const { design, view, lang, shade, page } = studio;
  const frame = useRef<HTMLIFrameElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [space, setSpace] = useState<{ width: number; height: number }>();

  // The document of the frame says when it is ready to be drawn into.
  useEffect(() => {
    const take = () => {
      const doc = frame.current?.contentDocument;
      if (doc && "ready" in doc.documentElement.dataset) setRoot(doc.getElementById("canvas"));
    };
    const hear = (e: MessageEvent) => e.origin === location.origin && e.data === READY && take();
    addEventListener("message", hear);
    take();
    return () => removeEventListener("message", hear);
  }, []);

  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => setSpace({ width: e.contentRect.width, height: e.contentRect.height }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const wide = view === "wide";
  const width = wide ? Math.max(COMPUTER, space?.width ?? 0) : PHONE.width;
  const scale = space ? Math.min(1, space.width / width) : 1;
  const height = space ? (wide ? space.height : Math.min(space.height, PHONE.height)) / scale : PHONE.height;

  useLayoutEffect(() => {
    if (frame.current) spotRef.current = { frame: frame.current, scale };
    if (root) dress(root.ownerDocument.documentElement, { lang, corner: design.corner, theme: shade ?? design.theme, scale });
  }, [root, lang, design.corner, design.theme, shade, scale, spotRef]);

  // Another page starts at its top.
  useEffect(() => {
    root?.ownerDocument.defaultView?.scrollTo(0, 0);
  }, [root, page]);

  // On a phone the panel covers the lower half, so what was chosen comes up from under it.
  const { selected } = studio;
  useEffect(() => {
    if (!root || innerWidth >= 1024 || selected.kind === "page") return;
    const id = CSS.escape(selected.id);
    const el = root.querySelector(selected.kind === "item" ? `.el[data-id="${id}"]` : `main > .sec[id="${id}"]`);
    const view = root.ownerDocument.defaultView!;
    if (!el || el.getBoundingClientRect().top < view.innerHeight * 0.3) return;
    view.scrollTo({ top: rectOf(el).top - 130, behavior: "smooth" });
  }, [root, selected]);

  const hands = usePointer(root, studio, carrierRef);
  useKeys(root, studio, hands);
  useLayoutEffect(() => {
    pointerRef.current = hands;
  });

  return (
    <div ref={room} className="stage-room" data-view={view}>
      <div className="stage-frame" style={{ width: width * scale, height: height * scale }}>
        <iframe ref={frame} src="/admin/canvas" title="Sayt" style={{ width, height, transform: `scale(${scale})`, visibility: space ? undefined : "hidden" }} />
        {!root && <p className="stage-wait">Sahifa ochilmoqda…</p>}
      </div>
      {root && createPortal(<Page root={root} view={view} hands={hands} />, root)}
    </div>
  );
}

function Page({ root, view, hands }: { root: HTMLElement; view: View; hands: Pointer }) {
  const studio = useStudio();
  const { design, page, data, texts, lang, year, edit, select } = studio;
  const list = design.pages[page];
  const look = { page, sections: list.filter((s) => !s.hidden), data, form: formHref(design, lang), edit: true };
  const menu = menuOf(design, lang);
  return (
    <div className="canvas" data-view={view} data-busy={hands.busy} {...hands.handlers}>
      <Header lang={lang} t={texts.header} menu={menu} start={texts.start} contact={formHref(design, lang)} phone={data.contacts.phone} profiles={socials(data.contacts)} />
      <main id="main">
        {list.map((s) =>
          s.hidden ? (
            <div key={s.id} className="sec-hidden" data-tool>
              <icons.hidden className="size-[calc(20px*var(--k))]" />
              {sectionName(s)}: saytda koʻrinmaydi
              <button type="button" className="link" onClick={() => edit((d) => onSection(d, page, s.id, (o) => ({ ...o, hidden: undefined })), { select: { kind: "section", id: s.id } })}>
                Koʻrsatish
              </button>
              <button type="button" className="link" onClick={() => select({ kind: "section", id: s.id })}>
                Sozlash
              </button>
            </div>
          ) : (
            <SectionView key={s.id} section={s} look={look} />
          ),
        )}
      </main>
      <Footer lang={lang} t={texts.footer} home={texts.header.home} menu={menu} services={servicesOf(design, lang)} contacts={data.contacts} year={year} />
      <Frames root={root} hands={hands} ghost={hands.ghost} />
    </div>
  );
}

/** Marks the chosen element, which a finger may move. */
function choose(root: HTMLElement, id: string) {
  const el = root.querySelector<HTMLElement>(`.el[data-id="${CSS.escape(id)}"]`);
  for (const o of root.querySelectorAll<HTMLElement>(".el[data-on]")) if (o !== el) delete o.dataset.on;
  if (el) el.dataset.on = "";
  return el;
}

const EDGES = ["n", "e", "s", "w", "nw", "ne", "se", "sw"];

const put = (el: HTMLElement | null, r: Rect | undefined) => {
  if (!el) return;
  el.hidden = !r;
  if (r) Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
};

/** What lies over the page: the frame of the chosen element, its tools, and the place a moved element would take */
function Frames({ root, hands, ghost }: { root: HTMLElement; hands: Pointer; ghost?: Ghost }) {
  const studio = useStudio();
  const { selected, section, item, part, page, edit, select, setAdding, design } = studio;
  const main = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const around = useRef<HTMLDivElement>(null);
  const moving = hands.busy === "moving";

  // The frames are laid by hand after everything that may have moved the page, without drawing it once more.
  const lay = useCallback(() => {
    const el = item ? choose(root, item.id) : null;
    const shown = el && el.offsetParent !== null ? rectOf(el) : undefined;
    put(main.current, shown);
    if (main.current) main.current.toggleAttribute("data-low", Boolean(shown && shown.top < 130));
    const one = el && part ? el.querySelector(`[data-part="${CSS.escape(part)}"]`) : undefined;
    put(inner.current, one ? rectOf(one) : undefined);
    const sec = selected.kind === "section" ? root.querySelector(`main > .sec[id="${CSS.escape(selected.id)}"]`) : null;
    put(around.current, sec ? rectOf(sec) : undefined);
  }, [root, item, part, selected]);
  useLayoutEffect(lay);
  useEffect(() => {
    const watch = new ResizeObserver(lay);
    for (const el of root.querySelectorAll("main, main > .sec")) watch.observe(el);
    return () => watch.disconnect();
  }, [root, lay, design]);

  const list = design.pages[page];
  const at = section ? list.findIndex((s) => s.id === section.id) : -1;
  const writable = item && (item.kind === "text" || item.kind === "button");

  return (
    <>
      {ghost && <GhostView {...ghost} />}
      {selected.kind === "section" && section && !section.hidden && (
        <div ref={around} className="frame" data-kind="section">
          {!moving && (
            <>
              <div className="tools" data-tool>
                <span className="tools-name">{sectionName(section)}</span>
                <Tool name="Yuqoriga" icon="up" off={at === 0} onClick={() => edit((d) => moveSection(d, page, section.id, -1))} />
                <Tool name="Pastga" icon="down" off={at === list.length - 1} onClick={() => edit((d) => moveSection(d, page, section.id, 1))} />
                <Tool name="Element qoʻshish" icon="plus" onClick={() => setAdding({ tab: "elements" })} />
                <Tool name="Nusxalash" icon="copy" onClick={() => { const { design: next, id } = duplicateSection(design, page, section.id); edit(() => next, { select: { kind: "section", id } }); }} />
                <Tool name="Yashirish" icon="eye" onClick={() => edit((d) => onSection(d, page, section.id, (s) => ({ ...s, hidden: true })))} />
                <Tool name="Oʻchirish" icon="trash" onClick={() => edit((d) => removeSection(d, page, section.id), { select: { kind: "page" } })} />
              </div>
              <button type="button" data-tool className="add-here" onClick={() => setAdding({ tab: "sections", after: section.id })}>
                <icons.plus /> Boʻlim
              </button>
            </>
          )}
        </div>
      )}
      {item && (
        <div ref={main} className="frame" data-kind="item" style={moving ? { visibility: "hidden" } : undefined}>
          {hands.busy !== "typing" && (
            <>
              {!part && (
                <div className="tools" data-tool>
                  <span className="tools-name">
                    {iconOf(item)}
                    {nameOf(item)}
                  </span>
                  {writable && <Tool name="Yozish" icon="pen" onClick={() => hands.write(item.id)} />}
                  <Tool name="Nusxalash" icon="copy" onClick={() => { const { design: next, id } = duplicateItem(design, page, item.id); edit(() => next, { select: { kind: "item", id } }); }} />
                  <Tool name="Oʻchirish" icon="trash" onClick={() => edit((d) => removeItem(d, page, item.id), { select: section ? { kind: "section", id: section.id } : { kind: "page" } })} />
                </div>
              )}
              {!part && EDGES.map((edge) => <i key={edge} className="handle" data-handle={edge} />)}
            </>
          )}
        </div>
      )}
      {item && part && (
        <div ref={inner} className="frame" data-kind="part" style={moving ? { visibility: "hidden" } : undefined}>
          {hands.busy !== "typing" && <PartTools item={item} part={part} studio={studio} select={select} />}
        </div>
      )}
    </>
  );
}

/** A card, a project or a person inside the chosen block: its place in the list */
function PartTools({ item, part, studio, select }: { item: NonNullable<Studio["item"]>; part: string; studio: Studio; select: Studio["select"] }) {
  const { page, change, data, now } = studio;
  const own = item.kind === "cards" || item.kind === "partners";
  const ids = item.kind === "cards" ? item.cards.map((c) => c.id) : item.kind === "partners" ? item.partners.map((p) => p.id) : item.kind === "projects" ? now.projects : now.team;
  const at = ids.indexOf(part);
  const name =
    item.kind === "projects" ? data.projects.find((p) => p.slug === part)?.name : item.kind === "team" ? data.team.find((m) => m.id === part)?.name : item.kind === "partners" ? item.partners[at]?.name : "Kartochka";
  const inside = (make: <T extends { id: string }>(list: T[]) => T[]) => (i: Item): Item => (i.kind === "cards" ? { ...i, cards: make(i.cards) } : i.kind === "partners" ? { ...i, partners: make(i.partners) } : i);
  const move = (by: -1 | 1) =>
    change((w) => {
      if (item.kind === "projects") return { ...w, projects: toPlace(w.projects, at, at + by) };
      if (item.kind === "team") return { ...w, team: toPlace(w.team, at, at + by) };
      return { ...w, design: onItem(w.design, page, item.id, inside((list) => toPlace(list, at, at + by))) };
    });
  return (
    <div className="tools" data-tool>
      <span className="tools-name">{name}</span>
      <Tool name="Oldinga" icon="back" off={at <= 0} onClick={() => move(-1)} />
      <Tool name="Keyinga" icon="forward" off={at === ids.length - 1} onClick={() => move(1)} />
      {own && (
        <Tool
          name="Oʻchirish"
          icon="trash"
          onClick={() => {
            studio.edit((d) => onItem(d, page, item.id, inside((list) => list.filter((o) => o.id !== part))));
            select({ kind: "item", id: item.id });
          }}
        />
      )}
    </div>
  );
}

function Tool({ name, icon, onClick, off }: { name: string; icon: keyof typeof icons; onClick: () => void; off?: boolean }) {
  const Icon = icons[icon];
  return (
    <button type="button" title={name} aria-label={name} disabled={off} onClick={onClick}>
      <Icon />
    </button>
  );
}

function GhostView({ rect, grid: { cols, rows } }: Ghost) {
  const first = cols[0];
  const top = rows[0].start;
  const lines = {
    left: first.start,
    top,
    width: cols.at(-1)!.end - first.start,
    height: Math.max(rows.at(-1)!.end, rect.top + rect.height) - top,
    "--col": `${first.end - first.start}px`,
    "--step": `${(cols[1]?.start ?? first.end) - first.start}px`,
  } as React.CSSProperties;
  return (
    <>
      <div className="lines" style={lines} />
      <div className="ghost" style={{ ...rect }} />
    </>
  );
}
