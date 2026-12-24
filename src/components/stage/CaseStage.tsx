"use client";

import type { Screen } from "@/data/projects/types";
import type { Dictionary } from "@/i18n";
import { CutLine } from "./CutLine";
import { Scene, stageSizes } from "./Scene";
import { useCut } from "./useCut";

const START = 0.5;

/** The opening of a case study: one project, cut where the visitor puts the line. */
export function CaseStage({ slug, name, screens, t }: { slug: string; name: string; screens: Screen[]; t: Dictionary["stage"] }) {
  const { stage, range, set, dragging, grab } = useCut(START);
  return (
    <div
      ref={stage}
      className="cut stage"
      style={{ "--cut": START } as React.CSSProperties}
      data-ground="night"
      data-dragging={dragging || undefined}
      role="group"
      aria-label={name}
    >
      <div className="cut-drawing draft">
        <Scene slug={slug} screens={screens} mode="drawing" sizes={stageSizes} eager />
      </div>
      <div className="cut-window">
        <div className="cut-built">
          <Scene slug={slug} screens={screens} mode="built" sizes={stageSizes} eager />
        </div>
      </div>
      <CutLine t={t} start={START} range={range} grab={grab} onMove={set} />
    </div>
  );
}
