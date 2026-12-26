import Image from "next/image";
import { deviceSize, screenSrc } from "@/data/projects/pictures";
import type { Project, Screen } from "@/data/projects/types";

type Row = { kind: "wide" | "phone" | "duo" | "phones" | "mixed" | "turned"; screens: Screen[] };

/** Reads the list from the top and pairs neighbours: two phones, two desktops, or a desktop with one phone next to it. */
function rows(screens: Screen[]): Row[] {
  const out: Row[] = [];
  for (let i = 0; i < screens.length; ) {
    const [a, b, c] = screens.slice(i, i + 3);
    if (a.device === "phone" && b?.device === "phone") out.push({ kind: "phones", screens: [a, b] });
    else if (a.device === "desktop" && b?.device === "phone" && c?.device !== "phone") out.push({ kind: "mixed", screens: [a, b] });
    else if (a.device === "desktop" && b?.device === "desktop") out.push({ kind: "duo", screens: [a, b] });
    else if (a.device === "phone") out.push(b ? { kind: "turned", screens: [a, b] } : { kind: "phone", screens: [a] });
    else out.push({ kind: "wide", screens: [a] });
    i += out.at(-1)!.screens.length;
  }
  return out;
}

/** Widths of the pictures in a row, on a computer and on a phone */
const sizes: Record<Row["kind"], [string, string?]> = {
  wide: ["(max-width: 1023px) 86vw, 84vw"],
  duo: ["(max-width: 767px) 86vw, 42vw", "(max-width: 767px) 86vw, 42vw"],
  phones: ["(max-width: 767px) 40vw, 24vw", "(max-width: 767px) 40vw, 24vw"],
  phone: ["(max-width: 767px) 50vw, 24vw"],
  mixed: ["(max-width: 767px) 86vw, 62vw", "(max-width: 767px) 50vw, 18vw"],
  turned: ["(max-width: 767px) 50vw, 18vw", "(max-width: 767px) 86vw, 62vw"],
};

/** Screens of a case study with their captions, each row on a plate in the colour of the project */
export function Gallery({ project: p, screens }: { project: Project; screens: Screen[] }) {
  return (
    <div className="case-gallery">
      {rows(screens).map(({ kind, screens: row }) => (
        <div key={row[0].file} className="case-plate" data-kind={kind} style={{ "--own": p.cover.color } as React.CSSProperties}>
          {row.map((s, i) => (
            <figure key={s.file} data-device={s.device}>
              <Image src={screenSrc(p.slug, s)} alt={s.text} {...deviceSize[s.device]} sizes={sizes[kind][i]} quality={75} />
              {/* The same words as the alt text, so they are read once. */}
              <figcaption aria-hidden>{s.text}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}
