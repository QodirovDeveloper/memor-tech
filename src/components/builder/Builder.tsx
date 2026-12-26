"use client";

import { useRef, useState } from "react";
import { publishDesign } from "@/app/admin/actions";
import { itemOf } from "@/design/edit";
import { pages, type PageId } from "@/design/types";
import { locales } from "@/i18n/config";
import { ArrowOut, Halves } from "@/components/ui/icons";
import { Canvas, type Spot } from "./Canvas";
import { Inspector } from "./Inspector";
import { icons, pageNames } from "./names";
import { Palette } from "./Palette";
import { StudioContext, useStudio, useStudioState, type Start } from "./studio";
import type { Carrier, Pointer } from "./usePointer";

/** The constructor: the bar, the site itself, and the panel for what is chosen */
export default function Builder(start: Start) {
  const studio = useStudioState(start);
  const carrierRef = useRef<Carrier | null>(null);
  const pointerRef = useRef<Pointer | null>(null);
  const spotRef = useRef<Spot | null>(null);
  const chosen = studio.selected.kind !== "page";
  // On a phone the panel comes up from below: for what is chosen, or for the whole page after a press.
  const [open, setOpen] = useState(false);
  return (
    <StudioContext value={studio}>
      <div className="studio" data-open={chosen || open || undefined} data-shade={studio.shade ?? studio.design.theme}>
        <h1 className="sr-only">Sayt konstruktori</h1>
        <Bar pointerRef={pointerRef} onSettings={() => setOpen(!open)} />
        <div className="studio-body">
          <Canvas carrierRef={carrierRef} pointerRef={pointerRef} spotRef={spotRef} />
          <Palette carrierRef={carrierRef} pointerRef={pointerRef} spotRef={spotRef} />
        </div>
        <aside aria-label="Sozlamalar" className="studio-side">
          <Inspector
            pointerRef={pointerRef}
            onDone={() => {
              setOpen(false);
              studio.select({ kind: "page" });
            }}
          />
        </aside>
      </div>
    </StudioContext>
  );
}

type Sent = "sending" | "done" | "conflict" | "session" | { wrong: string };

function Bar({ pointerRef, onSettings }: { pointerRef: React.RefObject<Pointer | null>; onSettings: () => void }) {
  const s = useStudio();
  const { page, view, lang, look, undo, redo, past, future, dirty, now, updated, published, select, adding, setAdding, shade, setShade, design, old, dropOld, change } = s;
  const [sent, setSent] = useState<Sent>();
  // Older news go as soon as something is changed again.
  const news = dirty && sent === "done" ? undefined : sent;

  const publish = async (force = false) => {
    pointerRef.current?.stopTyping(true);
    setSent("sending");
    const work = now;
    const result = await publishDesign({ ...work.design, updated }, { projects: work.projects, team: work.team }, force).catch(() => undefined);
    if (!result) return setSent({ wrong: "Chiqmadi. Internetni tekshirib, qayta bosing. Oʻzgarishlar shu yerda saqlanib turibdi." });
    if ("value" in result) {
      published(result.value, work);
      return setSent("done");
    }
    if ("errors" in result) {
      const [id, text] = Object.entries(result.errors)[0];
      const on = pages.find((p) => itemOf(work.design, p, id));
      if (on) {
        look({ page: on });
        select({ kind: "item", id });
      }
      return setSent({ wrong: text });
    }
    if ("missing" in result) return setSent({ wrong: result.missing.join(", ") });
    setSent(result.problem === "conflict" || result.problem === "session" ? result.problem : { wrong: result.problem === "gone" ? "Bosh sahifada hech boʻlmasa bitta boʻlim qolsin." : "Saqlanmadi: omborga yozib boʻlmadi." });
  };

  const theme = shade ?? (design.theme === "device" ? "dark" : design.theme);
  return (
    <>
      <header className="studio-bar">
        <button type="button" className="studio-add" aria-label="Qoʻshish" aria-expanded={Boolean(adding)} onClick={() => setAdding(adding ? undefined : { tab: "elements" })}>
          <icons.plus className="size-5" />
          <span>Qoʻshish</span>
        </button>
        <div role="group" aria-label="Sahifa" className="kit-tabs studio-pages">
          {pages.map((p: PageId) => (
            <button key={p} type="button" aria-pressed={p === page} onClick={() => look({ page: p })}>
              {pageNames[p]}
            </button>
          ))}
        </div>
        <div className="studio-look">
          <div role="group" aria-label="Qurilma" className="kit-tabs">
            {(["wide", "phone"] as const).map((v) => {
              const Icon = v === "wide" ? icons.computer : icons.phone;
              return (
                <button key={v} type="button" aria-label={v === "wide" ? "Kompyuter" : "Telefon"} title={v === "wide" ? "Kompyuterda" : "Telefonda"} aria-pressed={v === view} onClick={() => look({ view: v })}>
                  <Icon className="size-5" />
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Til" className="kit-tabs uppercase">
            {locales.map((l) => (
              <button key={l} type="button" aria-pressed={l === lang} onClick={() => look({ lang: l })}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="kit-mini" aria-label="Boshqa rangda koʻrish" title="Yorugʻ va tungi koʻrinishni koʻrish" onClick={() => setShade(theme === "dark" ? "light" : "dark")}>
            <Halves className="size-5" />
          </button>
          <button type="button" className="kit-mini studio-settings" aria-label="Sahifa sozlamalari" onClick={onSettings}>
            <icons.layers className="size-5" />
          </button>
        </div>
        <div className="studio-end">
          <button type="button" className="kit-mini" aria-label="Ortga qaytarish" title="Ortga (Ctrl+Z)" disabled={past.length === 0} onClick={undo}>
            <icons.undo className="size-5" />
          </button>
          <button type="button" className="kit-mini" aria-label="Yana qilish" title="Oldinga (Ctrl+Shift+Z)" disabled={future.length === 0} onClick={redo}>
            <icons.redo className="size-5" />
          </button>
          <button type="button" className="studio-publish" aria-label="Saytga chiqarish" disabled={!dirty || news === "sending"} onClick={() => publish()}>
            {news === "sending" ? "Chiqmoqda…" : <><span className="max-lg:hidden">Saytga chiqarish</span><span className="lg:hidden">Chiqarish</span></>}
          </button>
        </div>
      </header>
      <div aria-live="polite" className="studio-news empty:hidden">
        {news === "done" && (
          <p>
            <icons.check className="size-5 text-leaf" /> Saytga chiqdi.
            <a href={page === "work" ? "/work" : "/"} target="_blank" className="link inline-flex items-center gap-1.5">
              Saytni ochish <ArrowOut />
            </a>
          </p>
        )}
        {news === "conflict" && (
          <p data-wrong>
            Siz ishlayotganda sayt boshqa oynadan oʻzgartirilgan.
            <button type="button" className="link" onClick={() => publish(true)}>
              Meniki chiqsin
            </button>
            <button type="button" className="link" onClick={() => location.reload()}>
              Yangisini ochish
            </button>
          </p>
        )}
        {news === "session" && (
          <p data-wrong>
            Kirish muddati tugagan.
            <a href="/admin/login" target="_blank" className="link">
              Yangi oynada kiring
            </a>
            va yana bosing.
          </p>
        )}
        {typeof news === "object" && (
          <p data-wrong role="alert">
            {news.wrong}
          </p>
        )}
        {old && !news && (
          <p>
            Bu brauzerda eski qoralama qolgan.
            <button
              type="button"
              className="link"
              onClick={() => {
                change(() => old, { select: { kind: "page" } });
                dropOld();
              }}
            >
              Ochish
            </button>
            <button type="button" className="link" onClick={dropOld}>
              Tashlab yuborish
            </button>
          </p>
        )}
      </div>
    </>
  );
}
