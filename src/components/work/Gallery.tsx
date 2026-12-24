import Image from "next/image";
import { deviceSize, screenSrc } from "@/data/projects/pictures";
import type { Project, Screen } from "@/data/projects/types";

type Row = { kind: "wide" | "duo" | "phones" | "mixed"; screens: Screen[] };

/** Reads the list from the top and pairs neighbours: two phones, two desktops, or a desktop with one phone. */
function rows(screens: Screen[]): Row[] {
  const out: Row[] = [];
  for (let i = 0; i < screens.length; ) {
    const [a, b, c] = screens.slice(i, i + 3);
    if (a.device === "phone" && b?.device === "phone") out.push({ kind: "phones", screens: [a, b] });
    else if (a.device === "desktop" && b?.device === "phone" && c?.device !== "phone") out.push({ kind: "mixed", screens: [a, b] });
    else if (a.device === "desktop" && b?.device === "desktop") out.push({ kind: "duo", screens: [a, b] });
    else out.push({ kind: "wide", screens: [a] });
    i += out.at(-1)!.screens.length;
  }
  return out;
}

const layout: Record<Row["kind"], { grid: string; cells: string[]; sizes: string[] }> = {
  wide: { grid: "", cells: ["md:col-span-12"], sizes: ["94vw"] },
  duo: { grid: "", cells: ["md:col-span-7", "md:col-span-5"], sizes: ["(max-width: 767px) 92vw, 54vw", "(max-width: 767px) 92vw, 38vw"] },
  phones: {
    grid: "grid-cols-2",
    cells: ["md:col-span-4 md:col-start-2", "md:col-span-4 md:col-start-8 md:mt-[clamp(3rem,9vw,9rem)]"],
    sizes: ["(max-width: 767px) 45vw, 30vw", "(max-width: 767px) 45vw, 30vw"],
  },
  mixed: { grid: "items-end", cells: ["md:col-span-9", "max-md:w-3/5 md:col-span-3"], sizes: ["(max-width: 767px) 92vw, 70vw", "(max-width: 767px) 55vw, 22vw"] },
};

/** Screens of a case study with their captions. */
export function Gallery({ project: p }: { project: Project }) {
  return (
    <div className="mt-[clamp(2.5rem,5vw,5rem)] grid gap-y-[clamp(2.5rem,6vw,6.5rem)]">
      {rows(p.gallery).map(({ kind, screens }) => {
        const { grid, cells, sizes } = layout[kind];
        return (
          <div key={screens[0].file} className={`grid gap-x-4 gap-y-10 md:grid-cols-12 md:gap-x-6 ${grid}`}>
            {screens.map((s, i) => (
              <figure key={s.file} className={cells[i]}>
                <Image
                  src={screenSrc(p.slug, s)}
                  alt={s.text}
                  {...deviceSize[s.device]}
                  sizes={sizes[i]}
                  quality={75}
                  className={`h-auto w-full bg-white shadow-[0_0_0_1px_var(--color-rule),0_28px_56px_-28px_rgb(10_13_11/0.35)] ${s.device === "phone" ? "rounded-[clamp(14px,2.2vw,34px)]" : "rounded-[clamp(4px,0.7vw,12px)]"}`}
                />
                {/* The same words as the alt text, so they are read once. */}
                <figcaption aria-hidden className="mt-3.5 text-slate">
                  {s.text}
                </figcaption>
              </figure>
            ))}
          </div>
        );
      })}
    </div>
  );
}
