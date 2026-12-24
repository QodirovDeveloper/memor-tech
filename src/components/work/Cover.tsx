"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects/types";
import { Scene } from "@/components/stage/Scene";

interface Props {
  slug: string;
  cover: Project["cover"];
  sizes: { desktop: string; phone: string };
  className?: string;
}

/**
 * A project's picture. With a mouse, the section line follows the pointer over the whole card (the
 * closest .group) and uncovers the drawing; on touch screens the line crosses the cover once while it
 * scrolls into view (see site.css).
 */
export function Cover({ slug, cover, sizes, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  // The drawing is an extra picture, so it is fetched only when the page is about to need it.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    const card = el?.closest<HTMLElement>(".group");
    if (!el || !card) return;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    const move = ({ pointerType, clientX }: PointerEvent) => {
      if (pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--cut", Math.min(1, Math.max(0, (clientX - r.left) / r.width)).toFixed(4));
      });
    };
    // The first movement glides from the edge, then the line keeps up with the pointer.
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      move(e);
      timer = setTimeout(() => (el.dataset.follow = ""), 420);
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      delete el.dataset.follow;
      el.style.removeProperty("--cut");
    };
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    return () => {
      leave();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} className={`cut cover ${className}`} data-build={near || undefined}>
      <div className="cut-drawing draft">{near && <Scene slug={slug} screens={cover.screens} mode="drawing" sizes={sizes} />}</div>
      <div className="cut-window">
        <div className={`cut-built ground-${cover.ground}`}>
          <Scene slug={slug} screens={cover.screens} mode="built" sizes={sizes} />
        </div>
      </div>
      <div className="cut-line" />
    </div>
  );
}
