import Image from "next/image";
import { drawingSrc, screenSrc } from "@/data/projects/pictures";
import type { Screen } from "@/data/projects/types";

interface Props {
  slug: string;
  screens: Screen[];
  /** "built" is the real screen, "drawing" its line drawing in exactly the same place. */
  mode: "built" | "drawing";
  /** Rendered widths, for responsive images */
  sizes: { desktop: string; phone: string };
  /** First picture of the page */
  eager?: boolean;
}

/** Widths of the screens on a stage */
export const stageSizes = { desktop: "(max-width: 767px) 168vw, 66vw", phone: "(max-width: 767px) 50vw, 18vw" };

const kindOf = (screens: Screen[]) => {
  const phones = screens.filter((s) => s.device === "phone").length;
  if (phones === screens.length) return "phones";
  return phones > 1 ? "trio" : phones === 1 ? "pair" : "desktop";
};

/** One or more product screens laid out by the styles of .stage (site.css) or .cover (system.css). */
export function Scene({ slug, screens, mode, sizes, eager }: Props) {
  return (
    <div className="scene" data-kind={kindOf(screens)}>
      {screens.map((s) => (
        <div key={s.file} className="screen" data-device={s.device}>
          <Image
            src={(mode === "built" ? screenSrc : drawingSrc)(slug, s)}
            alt={mode === "built" ? s.text : ""}
            fill
            sizes={sizes[s.device]}
            quality={mode === "built" ? 75 : 60}
            draggable={false}
            {...(eager ? { loading: "eager" as const, fetchPriority: mode === "built" ? ("high" as const) : ("auto" as const) } : {})}
          />
        </div>
      ))}
    </div>
  );
}
