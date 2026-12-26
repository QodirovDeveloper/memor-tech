import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { boxOf, depth, inOrder, phonePlaces } from "@/design/grid";
import type { Item, Section } from "@/design/types";
import { Badge } from "./Badge";
import { CardsView, FactsView, WordsView } from "./Cards";
import { ContactForm } from "./ContactForm";
import type { Look } from "./look";
import { Partners } from "./Partners";
import { People } from "./People";
import { Projects } from "./Projects";
import { ButtonView, LinksView, MarkView, PictureView, TextView, TotalView } from "./Simple";

/** The sections of a page. The site and the constructor both draw them with this. */
export function Sections(look: Look) {
  return look.sections.map((s) => <SectionView key={s.id} section={s} look={look} />);
}

const rowsOf = (boxes: (ReturnType<typeof boxOf> | undefined)[]) => Math.max(1, ...boxes.map((b) => (b ? b.y + b.h - 1 : 0)));

export function SectionView({ section: s, look: page }: { section: Section; look: Look }) {
  const items = inOrder(s.items);
  const phone = phonePlaces(s);
  const title = items.find((i) => i.kind === "text" && (i.tag === "h1" || i.tag === "h2"));
  const look: Look = { ...page, level: title?.kind === "text" && title.tag === "h1" ? 2 : 3 };
  const style = { "--top": s.top, "--bottom": s.bottom } as CSSProperties;
  const rows = { "--rows": rowsOf(items.map((i) => (i.noWide ? undefined : i.at))), "--phone-rows": rowsOf(items.map((i) => (i.noPhone ? undefined : phone?.get(i.id)))) } as CSSProperties;
  return (
    <section id={s.id} aria-labelledby={title?.id} className="sec" data-ground={s.ground} data-screen={s.screen || undefined} style={style}>
      {s.ground === "scene" && s.picture && <Scenery picture={s.picture} first={look.sections[0] === s} />}
      <div className="wrap board" data-placed={phone ? "" : undefined} data-still={look.edit || undefined} style={rows}>
        {items.map((i) => (
          <Element key={i.id} item={i} phone={phone?.get(i.id)} look={look} />
        ))}
      </div>
    </section>
  );
}

/** The picture behind a section. Screens that are higher than wide get their own one. */
function Scenery({ picture: { wide, phone }, first }: { picture: NonNullable<Section["picture"]>; first: boolean }) {
  const common = { alt: "", fill: true, sizes: "100vw", quality: 85 } as const;
  const loading = first ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  const { props } = getImageProps({ ...common, ...loading, src: wide });
  const tall = phone && getImageProps({ ...common, src: phone }).props.srcSet;
  return (
    <picture className="scenery">
      {tall && <source media="(max-aspect-ratio: 1/1)" srcSet={tall} sizes="100vw" />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- made by getImageProps, a decoration */}
      <img {...props} />
    </picture>
  );
}

function Element({ item: i, phone, look }: { item: Item; phone?: Item["at"]; look: Look }) {
  const { x, y, w, h } = i.at;
  const style = { "--x": x, "--y": y, "--w": w, "--h": h, "--z": depth[i.kind], ...(phone && { "--px": phone.x, "--py": phone.y, "--pw": phone.w, "--ph": phone.h }) } as CSSProperties;
  return (
    <div
      className="el"
      data-id={look.edit ? i.id : undefined}
      data-kind={i.kind}
      data-align={"align" in i ? i.align : undefined}
      data-corner={"corner" in i ? i.corner : undefined}
      data-no-phone={i.noPhone ? "" : undefined}
      data-no-wide={i.noWide ? "" : undefined}
      style={style}
    >
      <Content item={i} look={look} />
    </div>
  );
}

function Content({ item: i, look }: { item: Item; look: Look }) {
  const { data } = look;
  switch (i.kind) {
    case "text":
      return <TextView item={i} look={look} />;
    case "button":
      return <ButtonView item={i} look={look} />;
    case "image":
      return <PictureView item={i} look={look} />;
    case "mark":
      return <MarkView look={i.look} />;
    case "badge":
      return <Badge id={i.id} text={i.text[data.lang] || i.text.uz} reel={i.reel ? data.reel : undefined} t={data.t.stage} still={look.edit} />;
    case "total":
      return <TotalView {...data.totals[i.of]} />;
    case "line":
      return <hr className="rule" />;
    case "links":
      return <LinksView item={i} look={look} />;
    case "projects": {
      // Two blocks with the same projects: only the first one grows into the page of the project.
      const first = look.sections.flatMap((s) => s.items).find((o) => o.kind === "projects") === i;
      return <Projects projects={data.projects} lang={data.lang} t={data.t.work} columns={i.columns} filter={i.filter} sizes={i.sizes} level={look.level} edit={look.edit} grows={first && !look.edit} />;
    }
    case "cards":
      return <CardsView item={i} look={look} />;
    case "facts":
      return <FactsView item={i} look={look} />;
    case "team":
      return <People item={i} look={look} />;
    case "partners":
      return <Partners item={i} look={look} />;
    case "words":
      return <WordsView item={i} look={look} />;
    case "form":
      return <ContactForm lang={data.lang} t={data.t.form} look={i.look} contacts={data.contacts} still={look.edit} />;
  }
}
