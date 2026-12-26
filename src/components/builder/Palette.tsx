"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { elements, sections, type ElementId, type SectionId } from "@/design/blank";
import { addItem, addSection } from "@/design/edit";
import type { Spot } from "./Canvas";
import { elementNames, icons, sectionNames } from "./names";
import { useStudio } from "./studio";
import type { Carrier, Pointer } from "./usePointer";

interface Props {
  carrierRef: RefObject<Carrier | null>;
  pointerRef: RefObject<Pointer | null>;
  spotRef: RefObject<Spot | null>;
}

/** New elements and sections. A press adds one under the others, an element can also be pulled right to its place. */
export function Palette({ carrierRef, pointerRef, spotRef }: Props) {
  const { adding, setAdding, edit, design, page, section } = useStudio();
  const [carried, setCarried] = useState<At>();
  const box = useRef<HTMLDivElement>(null);
  const open = Boolean(adding);
  useEffect(() => {
    if (open) box.current?.querySelector<HTMLElement>("button[data-first]")?.focus({ preventScroll: true });
  }, [open]);
  if (!adding) return null;

  /** The chosen section, or the one in the middle of the screen */
  const target = () => {
    if (section && !section.hidden) return section.id;
    const doc = spotRef.current?.frame.contentDocument;
    const middle = (doc?.defaultView?.innerHeight ?? 0) / 2;
    const under = [...(doc?.querySelectorAll<HTMLElement>("main > .sec") ?? [])].find((el) => el.getBoundingClientRect().bottom > middle);
    return under?.id ?? design.pages[page].find((s) => !s.hidden)?.id;
  };
  /** Shows what was added. */
  const reveal = (id: string) =>
    requestAnimationFrame(() => {
      const view = spotRef.current?.frame.contentWindow;
      const el = view?.document.querySelector(`[data-id="${id}"], main > .sec[id="${id}"]`);
      if (!view || !el) return;
      // Not scrollIntoView: that would roll the panel around the canvas as well.
      const r = el.getBoundingClientRect();
      view.scrollBy({ top: r.top - Math.max(100, (view.innerHeight - r.height) / 2), behavior: "smooth" });
    });

  const add = (id: ElementId) => {
    const to = target();
    const item = elements[id]();
    if (!to) {
      const s = { ...sections.empty(), items: [item] };
      edit((d) => addSection(d, page, s), { select: { kind: "item", id: item.id } });
    } else edit((d) => addItem(d, page, to, item), { select: { kind: "item", id: item.id } });
    pointerRef.current?.fit(item.id, false);
    setAdding(undefined);
    reveal(item.id);
  };
  const addWhole = (id: SectionId) => {
    const s = sections[id]();
    edit((d) => addSection(d, page, s, adding.after ?? section?.id), { select: { kind: "section", id: s.id } });
    setAdding(undefined);
    reveal(s.id);
  };

  const Icon = carried && icons[carried.id];
  return (
    <>
      <div ref={box} role="dialog" aria-label="Qoʻshish" className="palette" data-away={carried ? "" : undefined}>
        <div className="flex items-center justify-between gap-3">
          <div role="tablist" className="kit-tabs">
            {(["elements", "sections"] as const).map((tab, i) => (
              <button key={tab} type="button" role="tab" data-first={i === 0 || undefined} aria-selected={adding.tab === tab} onClick={() => setAdding({ ...adding, tab })}>
                {tab === "elements" ? "Elementlar" : "Boʻlimlar"}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Yopish" className="kit-mini" onClick={() => setAdding(undefined)}>
            <icons.close className="size-5" />
          </button>
        </div>
        <p className="kit-hint mt-3">{adding.tab === "elements" ? "Bosing yoki sahifaga torting." : "Tanlangan boʻlimdan keyin qoʻshiladi."}</p>
        {adding.tab === "elements" ? (
          <ul className="palette-list">
            <Sources carrierRef={carrierRef} spotRef={spotRef} onCarry={setCarried} onLanded={() => setAdding(undefined)} onPress={add} />
          </ul>
        ) : (
          <ul className="palette-list">
            <Wholes onPress={addWhole} />
          </ul>
        )}
      </div>
      {carried && Icon && (
        <div className="palette-carried" style={{ left: carried.x, top: carried.y }}>
          <Icon className="size-5" />
          {elementNames[carried.id]}
        </div>
      )}
    </>
  );
}

type At = { id: ElementId; x: number; y: number };

interface SourceProps {
  carrierRef: RefObject<Carrier | null>;
  spotRef: RefObject<Spot | null>;
  onCarry: (at: At | undefined) => void;
  onLanded: () => void;
  onPress: (id: ElementId) => void;
}

const Sources = (props: SourceProps) =>
  (Object.keys(elements) as ElementId[]).map((id) => (
    <li key={id}>
      <Source id={id} {...props}>
        {icons[id]({ className: "size-6" })}
        {elementNames[id]}
      </Source>
    </li>
  ));

const Wholes = ({ onPress }: { onPress: (id: SectionId) => void }) =>
  (Object.keys(sections) as SectionId[]).map((id) => (
    <li key={id}>
      <button type="button" onClick={() => onPress(id)}>
        {icons[id]({ className: "size-6" })}
        {sectionNames[id]}
      </button>
    </li>
  ));

/** One of the list: pressed, or pulled onto the page with the mouse */
function Source({ id, carrierRef, spotRef, onCarry, onLanded, onPress, children }: SourceProps & { id: ElementId; children: ReactNode }) {
  const from = useRef<{ x: number; y: number } | null>(null);
  /** The browser sends a click after every pull as well. */
  const pulled = useRef(false);

  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { x: e.clientX, y: e.clientY };
    pulled.current = false;
  };
  const move = ({ clientX: x, clientY: y, pointerType }: PointerEvent<HTMLElement>) => {
    const spot = spotRef.current;
    // A finger rolls the list. Pulling is for the mouse.
    if (!from.current || !spot || pointerType === "touch") return;
    if (!pulled.current) {
      if (Math.hypot(x - from.current.x, y - from.current.y) < 6) return;
      carrierRef.current?.begin(elements[id]());
      pulled.current = true;
    }
    onCarry({ id, x, y });
    const r = spot.frame.getBoundingClientRect();
    carrierRef.current?.over({ x: (x - r.left) / spot.scale, y: (y - r.top) / spot.scale }, x > r.left && x < r.right && y > r.top && y < r.bottom);
  };
  const letGo = () => {
    const landed = from.current && pulled.current && carrierRef.current?.end();
    from.current = null;
    onCarry(undefined);
    if (landed) onLanded();
  };
  return (
    <button
      type="button"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onClick={() => {
        if (!pulled.current) onPress(id);
        pulled.current = false;
      }}
    >
      {children}
    </button>
  );
}
