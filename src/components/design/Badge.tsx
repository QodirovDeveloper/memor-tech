"use client";

import { useRef, useState } from "react";
import { MarkShape } from "@/components/brand/Logo";
import { Showreel } from "@/components/stage/Showreel";
import { Cross, Play } from "@/components/ui/icons";
import type { Reel } from "@/design/data";
import type { Dictionary } from "@/i18n";

const RADIUS = 38.5;
const ROUND = 2 * Math.PI * RADIUS;
/** Letters that fit once around, and their size */
const LETTERS = 33;
const SIZE = 11.5;

interface Props {
  id: string;
  text: string;
  /** With projects to show, it is a button that opens the showreel. */
  reel?: Reel[];
  t: Dictionary["stage"];
  still?: boolean;
}

/** Text that turns in a circle */
export function Badge({ id, text, reel, t, still }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The reel and its pictures are loaded by the first click.
  const [open, setOpen] = useState(false);
  const part = `${text} • `;
  const words = part.repeat(Math.max(1, Math.round(LETTERS / part.length)));
  const inner = (
    <>
      <span className="badge-back" />
      <svg viewBox="0 0 100 100" className="turn" aria-hidden>
        <path id={`${id}-round`} d={`M50 50m0-${RADIUS}a${RADIUS} ${RADIUS} 0 1 1-.01 0`} fill="none" />
        {/* Longer words are written smaller, so they never run into each other. */}
        <text textLength={ROUND * 0.99} lengthAdjust="spacing" fontSize={SIZE * Math.min(1, LETTERS / words.length)}>
          <textPath href={`#${id}-round`}>{words}</textPath>
        </text>
      </svg>
      <span className="badge-middle">{reel ? <Play className="w-full" /> : <MarkShape className="w-full" />}</span>
    </>
  );

  if (!reel?.length || still)
    return (
      <div className="badge" role="img" aria-label={text}>
        {inner}
      </div>
    );

  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        className="badge"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <span className="sr-only">
          {text}: {t.reel}
        </span>
        {inner}
      </button>
      <dialog ref={dialog} className="reel" aria-label={t.reel} onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && close()}>
        {open && <Showreel reel={reel} t={t} />}
        <button type="button" onClick={close} aria-label={t.close} className="reel-close">
          <Cross className="size-5" />
        </button>
      </dialog>
    </>
  );
}
