import type { PointerEvent, RefObject } from "react";
import type { Dictionary } from "@/i18n";
import { Section } from "@/components/ui/icons";

interface Props {
  t: Dictionary["stage"];
  start: number;
  range: RefObject<HTMLInputElement | null>;
  /** The mark was taken with the mouse or a finger. */
  grab: (e: PointerEvent) => void;
  /** The line was moved with the keyboard. */
  onMove: (cut: number) => void;
}

/** The section line: its mark, what lies on each side, and a slider that moves it from the keyboard. */
export function CutLine({ t, start, range, grab, onMove }: Props) {
  return (
    <>
      <input
        ref={range}
        type="range"
        min={0}
        max={100}
        defaultValue={start * 100}
        aria-label={t.line}
        className="sr-only"
        onChange={(e) => onMove(Number(e.target.value) / 100)}
      />
      <div className="cut-line" aria-hidden>
        <span className="cut-side type-note" data-side="built">
          {t.built}
        </span>
        <span className="cut-side type-note" data-side="drawn">
          {t.drawn}
        </span>
        <span className="section-mark" onPointerDown={grab}>
          <Section className="size-6" />
        </span>
      </div>
    </>
  );
}
