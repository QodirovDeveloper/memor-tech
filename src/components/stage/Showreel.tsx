"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Pause, Play } from "@/components/ui/icons";
import type { Reel } from "@/design/data";
import type { Dictionary } from "@/i18n";
import { Scene, stageSizes } from "./Scene";

/** How long a project is shown. The bar in site.css fills in the same time. */
const SHOW = 4800;

/** The projects one after another, on their own colours. It is only drawn after a click, so it may ask the browser. */
export function Showreel({ reel, t }: { reel: Reel[]; t: Dictionary["stage"] }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  // The pictures of a project are loaded while the one before it is shown.
  const [ready, setReady] = useState(2);
  const touch = useRef<number>(undefined);
  const go = (i: number) => {
    setAt((i + reel.length) % reel.length);
    setReady((n) => Math.max(n, i + 2));
  };

  useEffect(() => {
    if (!playing || reel.length < 2) return;
    const timer = setTimeout(() => {
      setAt((at + 1) % reel.length);
      setReady((n) => Math.max(n, at + 3));
    }, SHOW);
    return () => clearTimeout(timer);
  }, [playing, at, reel.length]);

  const show = (i: number) => {
    setPlaying(false);
    go(i);
  };
  const now = reel[at];

  return (
    <div data-ground="night" role="group" aria-label={t.reel} className="bg-night text-white">
      <div
        className="stage"
        onPointerDown={(e) => (touch.current = e.pointerType === "mouse" ? undefined : e.clientX)}
        onPointerUp={(e) => {
          const by = touch.current === undefined ? 0 : e.clientX - touch.current;
          if (Math.abs(by) > 40) show(at - Math.sign(by));
        }}
      >
        {reel.map((p, i) => i < ready && (
          <div key={p.slug} className="slide" data-on={i === at || undefined} aria-hidden={i !== at} style={{ "--own": p.color } as CSSProperties}>
            <Scene slug={p.slug} screens={p.screens} sizes={stageSizes} eager />
          </div>
        ))}
      </div>
      <div className="wrap flex h-18 items-center justify-between gap-6 max-sm:gap-3">
        <Link href={now.href} className="group flex min-w-0 items-baseline gap-3 py-3 max-sm:gap-2">
          <span className="type-title truncate max-sm:text-lg">{now.name}</span>
          <span className="truncate text-mist max-md:hidden">{now.category}</span>
          <ArrowRight className="self-center" />
        </Link>
        <div className="flex items-center gap-1" data-playing={playing || undefined}>
          {reel.map((p, i) => (
            <button key={p.slug} type="button" onClick={() => show(i)} aria-label={`${t.show}: ${p.name}`} aria-current={i === at} className="slide-dot">
              <span key={i === at ? `on-${playing}` : "off"} />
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
