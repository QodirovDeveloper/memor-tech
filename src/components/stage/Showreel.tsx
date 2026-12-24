"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Screen } from "@/data/projects/types";
import type { Dictionary } from "@/i18n";
import { ArrowRight, Pause, Play } from "@/components/ui/icons";
import { CutLine } from "./CutLine";
import { Scene, stageSizes } from "./Scene";
import { useCut } from "./useCut";

interface Reel {
  slug: string;
  name: string;
  category: string;
  href: string;
  screens: Screen[];
}

const START = 0.56;
/** Seconds: building the screen, showing it finished, going back to a drawing, showing the drawing. */
const TIME = { build: 3.4, finished: 2.6, clear: 1.3, drawing: 0.5 };

/**
 * The showreel. A section line crosses the screen and turns the drawing into the product; on the way
 * back it uncovers the drawing of the next project. Anyone can take the line and move it by hand.
 */
export function Showreel({ reel, t }: { reel: Reel[]; t: Dictionary["stage"] }) {
  // The product and the drawing change at different moments, so each has its own index.
  const [built, setBuilt] = useState(0);
  const [drawn, setDrawn] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Pictures of the other projects load once the first one is on screen.
  const [loaded, setLoaded] = useState(1);
  const stop = useCallback(() => setPlaying(false), []);
  const { stage, range, cut, set, dragging, grab } = useCut(START, stop);
  const inView = useRef(true);
  const [visible, setVisible] = useState(true);

  // Starts by itself, unless the visitor prefers less motion.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      setLoaded(2);
      setPlaying(true);
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  // Rests while it is off screen or the tab is hidden.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const update = () => setVisible(inView.current && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [stage]);

  useEffect(() => {
    if (!playing || !visible) return;
    let cancelled = false;
    let controls: { stop: () => void } | undefined;
    const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

    const run = async () => {
      const { animate } = await import("motion");
      const slide = (to: number, duration: number) => {
        const c = animate(cut.current, to, { duration, ease: [0.65, 0, 0.25, 1], onUpdate: set });
        controls = c;
        return c;
      };
      let now = built;
      if (now !== drawn) setDrawn(now);
      while (!cancelled) {
        await slide(1, TIME.build * Math.max(0.25, 1 - cut.current));
        if (cancelled) return;
        const next = (now + 1) % reel.length;
        setDrawn(next);
        setLoaded((n) => Math.max(n, next + 2));
        await pause(TIME.finished);
        if (cancelled) return;
        await slide(0, TIME.clear);
        if (cancelled) return;
        setBuilt(next);
        now = next;
        await pause(TIME.drawing);
      }
    };
    run();
    return () => {
      cancelled = true;
      controls?.stop();
    };
    // `built` and `drawn` are read once, when the reel starts or resumes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, visible, reel.length, set, cut]);

  const show = (i: number) => {
    setPlaying(false);
    setLoaded((n) => Math.max(n, i + 1));
    setBuilt(i);
    setDrawn(i);
    if (cut.current < 0.2 || cut.current > 0.85) set(START);
  };

  // While the line is moving back, the old product is on the left and the new drawing on the right.
  const current = reel[built];

  return (
    <div data-ground="night" role="group" aria-label={t.reel} className="bg-night text-white">
      <div ref={stage} className="cut stage" data-dragging={dragging || undefined}>
        <div className="cut-drawing draft">
          {reel.map((p, i) => i < loaded && (
            <div key={p.slug} hidden={i !== drawn}>
              <Scene slug={p.slug} screens={p.screens} mode="drawing" sizes={stageSizes} eager />
            </div>
          ))}
        </div>
        <div className="cut-window">
          <div className="cut-built">
            {reel.map((p, i) => i < loaded && (
              <div key={p.slug} hidden={i !== built}>
                <Scene slug={p.slug} screens={p.screens} mode="built" sizes={stageSizes} eager />
              </div>
            ))}
          </div>
        </div>
        <CutLine
          t={t}
          start={START}
          range={range}
          grab={grab}
          onMove={(v) => {
            setPlaying(false);
            set(v);
          }}
        />
      </div>

      <div className="wrap flex h-18 items-center justify-between gap-6 max-sm:gap-3">
        <Link href={current.href} className="group flex min-w-0 items-baseline gap-3 py-3 max-sm:gap-2">
          <span className="type-title truncate max-sm:text-lg">{current.name}</span>
          <span className="truncate text-mist max-md:hidden">{current.category}</span>
          <ArrowRight className="self-center" />
        </Link>
        <div className="flex items-center gap-1">
          {reel.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => show(i)}
              aria-label={`${t.show}: ${p.name}`}
              aria-current={i === built}
              className="group/dot grid h-11 w-9 place-items-center max-sm:w-6"
            >
              <span className={`h-[3px] w-full transition-colors ${i === built ? "bg-green" : "bg-white/35 group-hover/dot:bg-white/70"}`} />
            </button>
          ))}
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t.pause : t.play} className="-mr-3 ml-1 grid size-11 place-items-center">
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
