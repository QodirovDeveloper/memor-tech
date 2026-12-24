"use client";

import { useEffect, useId, useRef } from "react";
import { girihGrid, girihTile } from "@/lib/girih";

const SIZE = 200;
const REST = 62;

/**
 * The pattern grows out of its grid while the section scrolls past: plain octagons first, then stars.
 * Without scripts or with reduced motion it stays at its finished state.
 */
export function Girih({ className }: { className?: string }) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let on = false;
    const draw = () => {
      frame = 0;
      const box = svg.current?.getBoundingClientRect();
      if (!box) return;
      // 0 when the drawing enters at the bottom, 1 when its middle passes the upper third
      const t = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight * 0.7 + box.height / 2)));
      const eased = t * t * (3 - 2 * t);
      line.current?.setAttribute("d", girihTile(SIZE, 4 + eased * (REST - 4)));
    };
    const onScroll = () => on && (frame ||= requestAnimationFrame(draw));
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      onScroll();
    });
    if (svg.current) io.observe(svg.current);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <svg ref={svg} viewBox="0 0 1000 560" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden fill="none">
      <defs>
        <pattern id={id} width={SIZE} height={SIZE} patternUnits="userSpaceOnUse">
          <path d={girihGrid(SIZE)} stroke="#fff" strokeOpacity=".35" strokeWidth=".75" strokeDasharray="3 5" />
          <path ref={line} d={girihTile(SIZE, REST)} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </pattern>
      </defs>
      {/* Wider than the drawing: "slice" shows more of it on tall screens. */}
      <rect x="-1000" width="3000" height="3000" fill={`url(#${id})`} />
    </svg>
  );
}
