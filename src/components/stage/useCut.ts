"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Moves the section line of a stage: --cut on the stage element, 0 to 1.
 * The value lives outside React, so dragging never re-renders.
 */
export function useCut(start: number, onGrab?: () => void) {
  const stage = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const cut = useRef(start);
  const [dragging, setDragging] = useState(false);

  const set = useCallback((v: number) => {
    cut.current = clamp(v);
    stage.current?.style.setProperty("--cut", cut.current.toFixed(4));
    if (range.current) range.current.value = String(Math.round(cut.current * 100));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: globalThis.PointerEvent) => {
      const box = stage.current?.getBoundingClientRect();
      if (box) set((e.clientX - box.left) / box.width);
    };
    const stop = () => setDragging(false);
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
    };
  }, [dragging, set]);

  const grab = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      onGrab?.();
      setDragging(true);
    },
    [onGrab],
  );

  return { stage, range, cut, set, dragging, grab };
}
