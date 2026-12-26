"use client";

import Link from "next/link";
import { useState, type ReactNode, type RefObject } from "react";
import { readVersions } from "@/app/admin/actions";
import { sendImage, sendLogo } from "@/components/admin/upload";
import { formatPhone, phoneLink } from "@/lib/contact";
import { when } from "@/lib/date";
import { telegramUrl } from "@/data/site";
import { newCard, newPartner } from "@/design/blank";
import { say } from "@/design/data";
import { duplicateItem, duplicateSection, followAgain, moveSection, onItem, onSection, removeItem, removeSection, toPlace, withText } from "@/design/edit";
import { inOrder, placedOnPhone } from "@/design/grid";
import { design as original } from "@/design/initial";
import { sizesOf } from "@/design/tiles";
import {
  aligns, buttonLooks, cardLooks, corners, formLooks, grounds, markLooks, shapes, tags, themes, tiles, tones, totals,
  type Card, type Corner, type Design, type Item, type ItemOf, type Partner, type Section, type Tile,
} from "@/design/types";
import { Group, Line, List, Mini, Pick, PictureField, Row, Slide, Toggle, Words } from "./controls";
import {
  alignNames, buttonLookNames, cardLookNames, cornerNames, formLookNames, groundNames, hintOf, iconOf, icons, markLookNames, nameOf, pageNames, sectionName, shapeNames, tagNames, themeNames, tileNames, toneNames, totalNames,
} from "./names";
import { useStudio } from "./studio";
import type { Pointer } from "./usePointer";

/** What can be changed about the chosen element, section, or the whole page. Only what matters for it is shown. */
export function Inspector({ pointerRef, onDone }: { pointerRef: RefObject<Pointer | null>; onDone: () => void }) {
  const { item, section, page, select } = useStudio();
  return (
    <>
      <div className="kit-head">
        <nav aria-label="Tanlangan joy" className="kit-path">
        <button type="button" onClick={() => select({ kind: "page" })}>
          {pageNames[page]}
        </button>
        {section && (
          <button type="button" onClick={() => select({ kind: "section", id: section.id })}>
            {sectionName(section)}
          </button>
        )}
        {item && <span>{nameOf(item)}</span>}
        </nav>
        <button type="button" className="studio-close" onClick={onDone}>
          Tayyor
        </button>
      </div>
      {item && section ? <ItemPanel key={item.id} item={item} pointerRef={pointerRef} /> : section ? <SectionPanel key={section.id} section={section} /> : <PagePanel />}
    </>
  );
}

/* ---------- Looks that are shown instead of names ---------- */

const Shape = ({ of }: { of: string }) => <i className="kit-shape" data-of={of} />;
const cornerOptions = corners.map((value) => ({ value, name: cornerNames[value], look: <Shape of={value} /> }));
const Swatch = ({ of }: { of: string }) => <i className="kit-swatch" data-of={of} />;
const columnOptions = (list: number[]) => list.map((value) => ({ value, name: String(value) }));
const cardLookOptions = cardLooks.map((value) => ({ value, name: cardLookNames[value] }));

/** The corners of one element, or those of the whole site */
function Corners({ value, onChange }: { value?: Corner; onChange: (corner: Corner | undefined) => void }) {
  return <Pick label="Burchaklari" value={value ?? "site"} columns={4} onChange={(v) => onChange(v === "site" ? undefined : (v as Corner))} options={[{ value: "site", name: "Saytdagidek" , look: "Sayt" }, ...cornerOptions]} />;
}

const Elsewhere = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="kit-link">
    {children}
    <icons.forward className="size-4.5" />
  </Link>
);

/* ---------- One element ---------- */

type Set = (part: Record<string, unknown>, how?: { key?: string; fits?: boolean }) => void;
interface Panel<I extends Item> {
  item: I;
  set: Set;
  write: (path: string, text: string) => void;
}

function ItemPanel({ item, pointerRef }: { item: Item; pointerRef: RefObject<Pointer | null> }) {
  const { edit, page, lang, section, view } = useStudio();
  /** `fits`: the element gets as high as its new content. */
  const set: Set = (part, { key, fits } = {}) => {
    edit((d) => onItem(d, page, item.id, (i) => ({ ...i, ...part }) as Item), { key: key && `${item.id}:${key}` });
    if (fits) pointerRef.current?.fit(item.id, true);
  };
  const write = (path: string, text: string) => {
    edit((d) => onItem(d, page, item.id, (i) => withText(i, path, lang, text)), { key: `${item.id}:${path}:${lang}` });
    pointerRef.current?.fit(item.id, true);
  };
  const onWide = !item.noWide;
  const onPhone = !item.noPhone;
  return (
    <div className="kit-body">
      {item.kind === "text" && <TextPanel item={item} set={set} write={write} />}
      {item.kind === "button" && <ButtonPanel item={item} set={set} write={write} />}
      {item.kind === "image" && <ImagePanel item={item} set={set} write={write} />}
      {item.kind === "badge" && (
        <>
          <Words label="Yozuv" value={item.text} max={30} lang={lang} onChange={(v) => write("text", v)} />
          <Toggle label="Loyihalar namoyishi" hint="Bosilganda ochiladi" on={!!item.reel} onChange={(reel) => set({ reel: reel || undefined })} />
        </>
      )}
      {item.kind === "mark" && <Pick label="Koʻrinishi" value={item.look} options={markLooks.map((value) => ({ value, name: markLookNames[value] }))} onChange={(look) => set({ look })} />}
      {item.kind === "total" && (
        <>
          <List label="Nimani sanaydi" value={item.of} options={totals.map((value) => ({ value, name: totalNames[value] }))} onChange={(of) => set({ of })} />
          <p className="kit-hint">Son saytdagi maʼlumotdan oʻzi hisoblanadi.</p>
        </>
      )}
      {item.kind === "links" && (
        <>
          <Align item={item} set={set} />
          <Elsewhere href="/admin/contacts">Telefon, Telegram, email</Elsewhere>
        </>
      )}
      {item.kind === "projects" && <ProjectsPanel item={item} set={set} write={write} />}
      {item.kind === "cards" && <CardsPanel item={item} set={set} write={write} />}
      {item.kind === "facts" && (
        <>
          <Pick label="Ustunlar" value={item.columns} options={columnOptions([1, 2, 3, 4])} onChange={(columns) => set({ columns }, { fits: true })} />
          <Pick label="Koʻrinishi" value={item.look} options={cardLookOptions} onChange={(look) => set({ look }, { fits: true })} />
          <Corners value={item.corner} onChange={(corner) => set({ corner })} />
          <p className="kit-hint">Raqamlar loyihalarning birinchi natijasidan olinadi.</p>
          <Elsewhere href="/admin/projects">Loyihalar</Elsewhere>
        </>
      )}
      {item.kind === "team" && <TeamPanel item={item} set={set} write={write} />}
      {item.kind === "partners" && <PartnersPanel item={item} set={set} write={write} />}
      {item.kind === "words" && (
        <>
          <Pick label="Ustunlar" value={item.columns} options={columnOptions([1, 2, 3])} onChange={(columns) => set({ columns }, { fits: true })} />
          <Pick label="Koʻrinishi" value={item.look} options={cardLookOptions} onChange={(look) => set({ look }, { fits: true })} />
          <Corners value={item.corner} onChange={(corner) => set({ corner })} />
          <Elsewhere href="/admin/testimonials">Mijozlar fikri</Elsewhere>
        </>
      )}
      {item.kind === "form" && (
        <>
          <Pick label="Koʻrinishi" value={item.look} options={formLooks.map((value) => ({ value, name: formLookNames[value] }))} onChange={(look) => set({ look }, { fits: true })} />
          <Corners value={item.corner} onChange={(corner) => set({ corner })} />
          <Elsewhere href="/admin/inquiries">Kelgan soʻrovlar</Elsewhere>
        </>
      )}

      <Group title="Qayerda koʻrinadi">
        {/* It has to be seen somewhere, otherwise it would only be lost. */}
        <Toggle label="Kompyuterda" on={onWide} onChange={(on) => (on || onPhone) && set({ noWide: on ? undefined : true })} />
        <Toggle label="Telefonda" on={onPhone} onChange={(on) => (on || onWide) && set({ noPhone: on ? undefined : true })} />
      </Group>
      <ItemActions item={item} section={section} />
      {view === "phone" && section && placedOnPhone(section) && <Follow section={section} />}
    </div>
  );
}

function ItemActions({ item, section }: { item: Item; section?: Section }) {
  const { edit, design, page } = useStudio();
  return (
    <div className="kit-actions">
      <button
        type="button"
        onClick={() => {
          const { design: next, id } = duplicateItem(design, page, item.id);
          edit(() => next, { select: { kind: "item", id } });
        }}
      >
        <icons.copy /> Nusxalash
      </button>
      <button type="button" onClick={() => edit((d) => removeItem(d, page, item.id), { select: section ? { kind: "section", id: section.id } : { kind: "page" } })}>
        <icons.trash /> Oʻchirish
      </button>
    </div>
  );
}

function Follow({ section }: { section: Section }) {
  const { edit, page } = useStudio();
  return (
    <button type="button" className="kit-link" onClick={() => edit((d) => followAgain(d, page, section.id))}>
      Telefonda oʻzi joylashsin
      <icons.undo className="size-4.5" />
    </button>
  );
}

const Align = ({ item, set }: { item: ItemOf<"text"> | ItemOf<"links">; set: Set }) => (
  <Pick label="Tekislash" value={item.align} options={aligns.map((value) => { const Icon = icons[value]; return { value, name: alignNames[value], look: <Icon /> }; })} onChange={(align) => set({ align })} />
);

function TextPanel({ item, set, write }: Panel<ItemOf<"text">>) {
  const { lang } = useStudio();
  return (
    <>
      <Words label="Matn" value={item.text} max={600} rows={3} lang={lang} onChange={(v) => write("text", v)} />
      <Slide label="Kattaligi" value={item.size} min={1} max={8} onChange={(size) => set({ size }, { key: "size", fits: true })} />
      <Pick label="Rangi" value={item.tone} options={tones.map((value) => ({ value, name: toneNames[value], look: <Swatch of={value} /> }))} onChange={(tone) => set({ tone })} />
      <Align item={item} set={set} />
      <Toggle label="Qalin" on={!!item.bold} onChange={(bold) => set({ bold: bold || undefined }, { fits: true })} />
      <Toggle label="BOSH HARFLAR" on={!!item.caps} onChange={(caps) => set({ caps: caps || undefined }, { fits: true })} />
      <List label="Qidiruv tizimlari uchun" value={item.tag} options={tags.map((value) => ({ value, name: tagNames[value] }))} onChange={(tag) => set({ tag })} />
    </>
  );
}

function ButtonPanel({ item, set, write }: Panel<ItemOf<"button">>) {
  const { lang, design, data } = useStudio();
  const { phone, telegram } = data.contacts;
  const places = [
    ...design.pages.home.filter((s) => !s.hidden && s.items.length > 0).map((s) => ({ value: `#${s.id}`, name: `Boʻlim: ${sectionName(s)}` })),
    { value: "/work", name: "Portfolio sahifasi" },
    ...(telegram ? [{ value: telegramUrl(telegram), name: `Telegram: @${telegram}` }] : []),
    ...(phone ? [{ value: phoneLink(phone), name: `Telefon: ${formatPhone(phone)}` }] : []),
  ];
  const known = places.some((p) => p.value === item.href);
  const [own, setOwn] = useState(!known);
  return (
    <>
      <Words label="Yozuvi" value={item.text} max={60} lang={lang} onChange={(v) => write("text", v)} />
      <List
        label="Bosilganda qayerga oʻtadi"
        value={own ? "own" : item.href}
        options={[...places, { value: "own", name: "Boshqa manzil" }]}
        onChange={(v) => {
          setOwn(v === "own");
          if (v !== "own") set({ href: v });
          else set({ href: "https://" });
        }}
      />
      {own && <Line label="Manzil" value={item.href} placeholder="https://" onChange={(href) => set({ href }, { key: "href" })} />}
      <Pick label="Koʻrinishi" value={item.look} options={buttonLooks.map((value) => ({ value, name: buttonLookNames[value] }))} onChange={(look) => set({ look })} />
      <Pick
        label="Belgisi"
        value={item.icon}
        onChange={(icon) => set({ icon })}
        options={[
          { value: "none", name: "Belgisiz", look: <icons.close /> },
          { value: "out", name: "Yuqori oʻngga", look: <span className="-rotate-45"><icons.forward /></span> },
          { value: "right", name: "Oʻngga", look: <icons.forward /> },
          { value: "down", name: "Pastga", look: <icons.down /> },
          { value: "phone", name: "Telefon", look: <icons.links /> },
        ]}
      />
      <Corners value={item.corner} onChange={(corner) => set({ corner })} />
      <Toggle label="Katta yozuv" on={!!item.large} onChange={(large) => set({ large: large || undefined })} />
    </>
  );
}

function ImagePanel({ item, set, write }: Panel<ItemOf<"image">>) {
  const { lang } = useStudio();
  return (
    <>
      <PictureField label="Rasm" src={item.src} send={async (file) => set({ src: await sendImage(file) })} />
      <Pick label="Shakli" value={item.shape} options={shapes.map((value) => ({ value, name: shapeNames[value], look: <Shape of={value} /> }))} onChange={(shape) => set({ shape }, { fits: shape === "circle" })} />
      <Toggle label="Oq-qora" on={!!item.grey} onChange={(grey) => set({ grey: grey || undefined })} />
      <Words label="Rasmda nima bor" value={item.alt} lang={lang} onChange={(v) => write("alt", v)} />
    </>
  );
}

const TileLook = ({ of }: { of: Tile }) => <i className="kit-tile" data-of={of} />;

function ProjectsPanel({ item, set }: Panel<ItemOf<"projects">>) {
  const { data, now, part, select, change } = useStudio();
  const slugs = data.projects.map((p) => p.slug);
  const sizes = sizesOf(item, slugs);
  const chosen = data.projects.find((p) => p.slug === part);
  const move = (at: number, by: -1 | 1) => change((w) => ({ ...w, projects: toPlace(w.projects, at, at + by) }));
  /** One chosen size makes the others stay as they are now. */
  const size = (slug: string, tile: Tile) => set({ sizes: { ...Object.fromEntries(slugs.map((s, i) => [s, sizes[i]])), [slug]: tile } }, { fits: true });
  if (chosen)
    return (
      <>
        <Pick label={`${chosen.name}: oʻlchami`} value={sizes[slugs.indexOf(chosen.slug)]} options={tiles.map((value) => ({ value, name: tileNames[value], look: <TileLook of={value} /> }))} onChange={(tile) => size(chosen.slug, tile)} />
        <Elsewhere href={`/admin/projects/${chosen.slug}`}>Matni, rasmlari, rangi</Elsewhere>
        <button type="button" className="kit-link" onClick={() => select({ kind: "item", id: item.id })}>
          <span className="inline-flex items-center gap-2">
            <icons.back className="size-4.5" /> Barcha loyihalar
          </span>
        </button>
      </>
    );
  return (
    <>
      <Pick label="Ustunlar" value={item.columns} options={columnOptions([2, 3, 4])} onChange={(columns) => set({ columns }, { fits: true })} />
      <Toggle label="Saralash tugmalari" hint="Veb, Mobil, SaaS" on={!!item.filter} onChange={(filter) => set({ filter: filter || undefined }, { fits: true })} />
      <Corners value={item.corner} onChange={(corner) => set({ corner })} />
      <Group title="Loyihalar tartibi">
        <ul className="kit-list">
          {data.projects.map((p, i) => (
            <Row key={p.slug} icon={<TileLook of={sizes[i]} />} name={p.name} onClick={() => select({ kind: "item", id: item.id, part: p.slug })}>
              <Mini name={`${p.name}: oldinga`} icon="up" off={i === 0} onClick={() => move(now.projects.indexOf(p.slug), -1)} />
              <Mini name={`${p.name}: keyinga`} icon="down" off={i === data.projects.length - 1} onClick={() => move(now.projects.indexOf(p.slug), 1)} />
            </Row>
          ))}
        </ul>
      </Group>
      {Object.keys(item.sizes).length > 0 && (
        <button type="button" className="kit-link" onClick={() => set({ sizes: {} }, { fits: true })}>
          Oʻlchamlarni oʻzi tanlasin
          <icons.undo className="size-4.5" />
        </button>
      )}
      <Elsewhere href="/admin/projects/new">Yangi loyiha</Elsewhere>
    </>
  );
}

function CardsPanel({ item, set, write }: Panel<ItemOf<"cards">>) {
  const { part, select, lang } = useStudio();
  const at = item.cards.findIndex((c) => c.id === part);
  const cards = (next: Card[], fits = true) => set({ cards: next }, { fits });
  if (item.cards[at]) return <CardPanel item={item} at={at} set={set} write={write} />;
  return (
    <>
      <Group title="Kartochkalar">
        <ul className="kit-list">
          {item.cards.map((c, i) => (
            <Row key={c.id} name={say(c.title, lang)} onClick={() => select({ kind: "item", id: item.id, part: c.id })}>
              <Mini name="Oldinga" icon="up" off={i === 0} onClick={() => cards(toPlace(item.cards, i, i - 1))} />
              <Mini name="Keyinga" icon="down" off={i === item.cards.length - 1} onClick={() => cards(toPlace(item.cards, i, i + 1))} />
              <Mini name="Oʻchirish" icon="trash" onClick={() => cards(item.cards.filter((o) => o !== c))} />
            </Row>
          ))}
        </ul>
        <button
          type="button"
          className="kit-add"
          onClick={() => {
            const card = newCard();
            cards([...item.cards, card]);
            select({ kind: "item", id: item.id, part: card.id });
          }}
        >
          <icons.plus className="size-4.5" /> Kartochka
        </button>
      </Group>
      <Pick label="Ustunlar" value={item.columns} options={columnOptions([1, 2, 3, 4])} onChange={(columns) => set({ columns }, { fits: true })} />
      <Pick label="Koʻrinishi" value={item.look} options={cardLookOptions} onChange={(look) => set({ look }, { fits: true })} />
      <Corners value={item.corner} onChange={(corner) => set({ corner })} />
      <Toggle label="Raqamlangan" hint="01, 02, 03" on={!!item.numbers} onChange={(numbers) => set({ numbers: numbers || undefined }, { fits: true })} />
    </>
  );
}

const blankLine = () => ({ name: { uz: "", ru: "", en: "" }, text: { uz: "", ru: "", en: "" } });

function CardPanel({ item, at, set, write }: Panel<ItemOf<"cards">> & { at: number }) {
  const { lang, data, select } = useStudio();
  const c = item.cards[at];
  const change = (part: Partial<Card>) => set({ cards: item.cards.map((o) => (o === c ? { ...o, ...part } : o)) }, { fits: true });
  const more = c.more ?? [];
  return (
    <>
      <Words label="Sarlavha" value={c.title} max={90} lang={lang} onChange={(v) => write(`cards.${at}.title`, v)} />
      <Words label="Matn" value={c.text} max={300} rows={2} lang={lang} onChange={(v) => write(`cards.${at}.text`, v)} />
      <Group title="Ochilganda chiqadigan qatorlar">
        <div className="grid gap-3">
          {more.map((m, k) => (
            <div key={k} className="kit-pair">
              <input aria-label={`${k + 1}-qator nomi`} value={m.name[lang] ?? ""} placeholder={lang === "uz" ? "Nomi" : m.name.uz} maxLength={40} onChange={(e) => write(`cards.${at}.more.${k}.name`, e.target.value)} className="input" />
              <Mini name={`${k + 1}-qatorni oʻchirish`} icon="trash" onClick={() => change({ more: more.length > 1 ? more.filter((o) => o !== m) : undefined })} />
              <textarea aria-label={`${k + 1}-qator matni`} value={m.text[lang] ?? ""} placeholder={lang === "uz" ? "Matni" : m.text.uz} rows={2} maxLength={240} onChange={(e) => write(`cards.${at}.more.${k}.text`, e.target.value)} className="input" />
            </div>
          ))}
        </div>
        {more.length < 6 && (
          <button type="button" className="kit-add" onClick={() => change({ more: [...more, blankLine()] })}>
            <icons.plus className="size-4.5" /> Qator
          </button>
        )}
      </Group>
      <List label="Misol loyiha" value={c.project ?? ""} options={[{ value: "", name: "Yoʻq" }, ...data.projects.map((p) => ({ value: p.slug, name: p.name }))]} onChange={(project) => change({ project: project || undefined })} />
      <button type="button" className="kit-link" onClick={() => select({ kind: "item", id: item.id })}>
        <span className="inline-flex items-center gap-2">
          <icons.back className="size-4.5" /> Barcha kartochkalar
        </span>
      </button>
    </>
  );
}

function TeamPanel({ item, set }: Panel<ItemOf<"team">>) {
  const { data, now, change, select } = useStudio();
  const move = (id: string, by: -1 | 1) => change((w) => ({ ...w, team: toPlace(w.team, now.team.indexOf(id), now.team.indexOf(id) + by) }));
  return (
    <>
      <Pick label="Ustunlar" value={item.columns} options={columnOptions([1, 2, 3, 4])} onChange={(columns) => set({ columns }, { fits: true })} />
      <Pick label="Surat shakli" value={item.shape} options={shapes.map((value) => ({ value, name: shapeNames[value], look: <Shape of={value} /> }))} onChange={(shape) => set({ shape }, { fits: true })} />
      <Group title="Tartibi">
        <ul className="kit-list">
          {data.team.map((m, i) => (
            <Row key={m.id} name={m.name} hint={m.role} onClick={() => select({ kind: "item", id: item.id, part: m.id })}>
              <Mini name={`${m.name}: oldinga`} icon="up" off={i === 0} onClick={() => move(m.id, -1)} />
              <Mini name={`${m.name}: keyinga`} icon="down" off={i === data.team.length - 1} onClick={() => move(m.id, 1)} />
            </Row>
          ))}
        </ul>
      </Group>
      <Elsewhere href="/admin/team">Suratlar va maʼlumotlar</Elsewhere>
    </>
  );
}

function PartnersPanel({ item, set }: Panel<ItemOf<"partners">>) {
  const { part, select } = useStudio();
  const put = (partners: Partner[], key?: string) => set({ partners }, { key, fits: true });
  const p = item.partners.find((o) => o.id === part);
  const back = () => select({ kind: "item", id: item.id });
  if (p) {
    const change = (next: Partial<Partner>, key?: string) => put(item.partners.map((o) => (o === p ? { ...o, ...next } : o)), key && `${p.id}:${key}`);
    return (
      <>
        <PictureField label="Logotipi" logo src={p.logo} send={async (file) => change(await sendLogo(file))} />
        <p className="kit-hint">Fonini oʻzi olib tashlaydi. Saytda bir rangda turadi, ustiga borilganda oʻz rangiga qaytadi.</p>
        {p.logo && (
          <button type="button" className="kit-link" onClick={() => change({ logo: undefined, color: undefined, ground: undefined })}>
            Logotipsiz, faqat nomi
            <icons.text className="size-4.5" />
          </button>
        )}
        <Line label="Nomi" value={p.name} onChange={(name) => change({ name }, "name")} />
        <Line label="Sayti (boʻlsa)" value={p.href ?? ""} placeholder="https://" onChange={(href) => change({ href: href || undefined }, "href")} />
        <button type="button" className="kit-link" onClick={back}>
          <span className="inline-flex items-center gap-2">
            <icons.back className="size-4.5" /> Barcha hamkorlar
          </span>
        </button>
      </>
    );
  }
  return (
    <>
      <Group title="Hamkorlar">
        <ul className="kit-list">
          {item.partners.map((o, i) => (
            <Row key={o.id} name={o.name} hint={o.logo ? undefined : "Logotipsiz"} onClick={() => select({ kind: "item", id: item.id, part: o.id })}>
              <Mini name={`${o.name}: oldinga`} icon="up" off={i === 0} onClick={() => put(toPlace(item.partners, i, i - 1))} />
              <Mini name={`${o.name}: keyinga`} icon="down" off={i === item.partners.length - 1} onClick={() => put(toPlace(item.partners, i, i + 1))} />
              <Mini name={`${o.name}: oʻchirish`} icon="trash" onClick={() => put(item.partners.filter((x) => x !== o))} />
            </Row>
          ))}
        </ul>
        <button
          type="button"
          className="kit-add"
          onClick={() => {
            const added = newPartner();
            put([...item.partners, added]);
            select({ kind: "item", id: item.id, part: added.id });
          }}
        >
          <icons.plus className="size-4.5" /> Hamkor
        </button>
      </Group>
      <Pick label="Ustunlar" value={item.columns} options={columnOptions([2, 3, 4, 5])} onChange={(columns) => set({ columns }, { fits: true })} />
      <Pick label="Koʻrinishi" value={item.look} options={cardLookOptions} onChange={(look) => set({ look })} />
      <Corners value={item.corner} onChange={(corner) => set({ corner })} />
    </>
  );
}

/* ---------- A section ---------- */

const spaceNames = ["Yoʻq", "Kam", "Oʻrta", "Koʻp"];
const spaceOptions = spaceNames.map((name, value) => ({ value: value as Section["top"], name }));

function SectionPanel({ section: s }: { section: Section }) {
  const { edit, page, lang, view, design, select, setAdding } = useStudio();
  const set = (part: Partial<Section>, key?: string) => edit((d) => onSection(d, page, s.id, (o) => ({ ...o, ...part })), { key: key && `${s.id}:${key}` });
  const title = s.items.find((i) => i.kind === "text" && i.tag !== "p");
  const list = design.pages[page];
  const at = list.findIndex((o) => o.id === s.id);
  const items = inOrder(s.items);
  return (
    <div className="kit-body">
      <Pick
        label="Foni"
        value={s.ground}
        columns={5}
        options={grounds.map((value) => ({ value, name: groundNames[value], look: <Swatch of={`ground-${value}`} /> }))}
        onChange={(ground) => set({ ground, ...(ground === "scene" && !s.picture && { picture: { wide: "/scene/hall-wide.webp", phone: "/scene/hall-phone.webp" } }) })}
      />
      {s.ground === "scene" && (
        <div className="grid grid-cols-[1.7fr_1fr] gap-3">
          <PictureField label="Kompyuterda" src={s.picture?.wide} send={async (file) => { const wide = await sendImage(file); set({ picture: { ...s.picture, wide } }); }} />
          <PictureField label="Telefonda" tall src={s.picture?.phone ?? s.picture?.wide} send={async (file) => { const phone = await sendImage(file); set({ picture: { wide: s.picture?.wide ?? phone, phone } }); }} />
        </div>
      )}
      <Toggle label="Butun ekran balandligida" on={!!s.screen} onChange={(screen) => set({ screen: screen || undefined })} />
      <Pick label="Yuqorida boʻsh joy" value={s.top} options={spaceOptions} onChange={(top) => set({ top })} />
      <Pick label="Pastda boʻsh joy" value={s.bottom} options={spaceOptions} onChange={(bottom) => set({ bottom })} />
      {page === "home" && (
        <>
          <Toggle
            label="Menyuda koʻrinsin"
            on={!!s.menu}
            onChange={(on) => set({ menu: on ? (title?.kind === "text" ? title.text : { uz: "Boʻlim", ru: "Раздел", en: "Section" }) : undefined })}
          />
          {s.menu && <Words label="Menyudagi nomi" value={s.menu} max={30} lang={lang} onChange={(v) => set({ menu: { ...s.menu!, [lang]: v } }, `menu:${lang}`)} />}
        </>
      )}
      <Group title="Elementlar">
        <ul className="kit-list">
          {items.map((i) => (
            <Row key={i.id} icon={iconOf(i, "size-4.5")} name={hintOf(i) || nameOf(i)} onClick={() => select({ kind: "item", id: i.id })}>
              <Mini name={`${nameOf(i)}: oʻchirish`} icon="trash" onClick={() => edit((d) => removeItem(d, page, i.id))} />
            </Row>
          ))}
        </ul>
        <button type="button" className="kit-add" onClick={() => setAdding({ tab: "elements" })}>
          <icons.plus className="size-4.5" /> Element
        </button>
      </Group>
      {view === "phone" && placedOnPhone(s) && <Follow section={s} />}
      <div className="kit-actions">
        <button type="button" disabled={at === 0} onClick={() => edit((d) => moveSection(d, page, s.id, -1))}>
          <icons.up /> Yuqoriga
        </button>
        <button type="button" disabled={at === list.length - 1} onClick={() => edit((d) => moveSection(d, page, s.id, 1))}>
          <icons.down /> Pastga
        </button>
        <button
          type="button"
          onClick={() => {
            const { design: next, id } = duplicateSection(design, page, s.id);
            edit(() => next, { select: { kind: "section", id } });
          }}
        >
          <icons.copy /> Nusxalash
        </button>
        <button type="button" onClick={() => set({ hidden: s.hidden ? undefined : true })}>
          {s.hidden ? <icons.eye /> : <icons.hidden />} {s.hidden ? "Koʻrsatish" : "Yashirish"}
        </button>
        <button type="button" onClick={() => edit((d) => removeSection(d, page, s.id), { select: { kind: "page" } })}>
          <icons.trash /> Oʻchirish
        </button>
      </div>
    </div>
  );
}

/* ---------- The page and the whole site ---------- */

function PagePanel() {
  const { design, page, edit, select, setAdding } = useStudio();
  const list = design.pages[page];
  return (
    <div className="kit-body">
      <p className="kit-tip">Bosing: tanlanadi. Torting: koʻchadi. Ikki marta bosing: yoziladi.</p>
      <Group title="Boʻlimlar">
        <ul className="kit-list">
          {list.map((s, i) => (
            <Row key={s.id} icon={<Swatch of={`ground-${s.ground}`} />} name={sectionName(s)} hint={s.hidden ? "Yashirin" : s.menu ? "Menyuda" : undefined} onClick={() => select({ kind: "section", id: s.id })}>
              <Mini name={`${sectionName(s)}: yuqoriga`} icon="up" off={i === 0} onClick={() => edit((d) => moveSection(d, page, s.id, -1))} />
              <Mini name={`${sectionName(s)}: pastga`} icon="down" off={i === list.length - 1} onClick={() => edit((d) => moveSection(d, page, s.id, 1))} />
              <Mini name={`${sectionName(s)}: ${s.hidden ? "koʻrsatish" : "yashirish"}`} icon={s.hidden ? "hidden" : "eye"} onClick={() => edit((d) => onSection(d, page, s.id, (o) => ({ ...o, hidden: o.hidden ? undefined : true })))} />
            </Row>
          ))}
        </ul>
        <button type="button" className="kit-add" onClick={() => setAdding({ tab: "sections", after: list.at(-1)?.id })}>
          <icons.plus className="size-4.5" /> Boʻlim
        </button>
      </Group>
      <Pick label="Butun sayt burchaklari" value={design.corner} options={cornerOptions} onChange={(corner) => edit((d) => ({ ...d, corner }))} />
      <Pick label="Sayt qaysi rangda ochiladi" value={design.theme} options={themes.map((value) => ({ value, name: themeNames[value], look: <i className="kit-theme" data-of={value} /> }))} onChange={(theme) => edit((d) => ({ ...d, theme }))} />
      <Versions />
    </div>
  );
}

const DAY = { day: "numeric", month: "2-digit", year: "numeric" } as const;

/** Takes the pages back to what they were. It is only a change like any other until it is published. */
function Versions() {
  const { edit } = useStudio();
  const [list, setList] = useState<{ design: Design; at: string }[]>();
  const [state, setState] = useState<"busy" | "failed">();
  const open = async () => {
    setState("busy");
    try {
      const now = Date.now();
      setList((await readVersions()).map((design) => ({ design, at: design.updated ? when(design.updated, now) : "" })));
      setState(undefined);
    } catch {
      setState("failed");
    }
  };
  const take = ({ theme, corner, pages }: Design) => edit(() => ({ theme, corner, pages }), { select: { kind: "page" } });
  return (
    <Group title="Oldingi versiyalar">
      {list ? (
        <ul className="kit-list">
          {list.map(({ design, at }) => (
            <Row key={design.updated} icon={<icons.history className="size-4.5" />} name={at || new Date(design.updated ?? 0).toLocaleDateString("uz", DAY)} onClick={() => take(design)} />
          ))}
          <Row icon={<icons.undo className="size-4.5" />} name="Boshlangʻich dizayn" onClick={() => take(original)} />
        </ul>
      ) : (
        <button type="button" className="kit-add" onClick={open} disabled={state === "busy"}>
          <icons.history className="size-4.5" /> {state === "busy" ? "Ochilmoqda…" : "Roʻyxatni ochish"}
        </button>
      )}
      {state === "failed" && <p className="kit-hint text-alarm">Ochilmadi. Internetni tekshiring.</p>}
    </Group>
  );
}

