"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { duplicateItem, duplicateSection, removeItem, removeSection } from "@/design/edit";
import type { Studio } from "./studio";
import type { Pointer } from "./usePointer";

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** The keyboard works the same in the panel and in the page inside the canvas. */
export function useKeys(root: HTMLElement | null, studio: Studio, hands: Pointer) {
  const live = useRef({ studio, hands });
  useLayoutEffect(() => {
    live.current = { studio, hands };
  });

  useEffect(() => {
    if (!root) return;
    const press = (e: KeyboardEvent) => {
      const { studio: s, hands: h } = live.current;
      const t = e.target as HTMLElement;
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (h.isTyping()) {
        // One line ends with Enter. A text of the page may have several.
        if (key === "escape") h.stopTyping(false);
        else if (key === "enter" && !e.shiftKey && !t.matches(".txt")) {
          e.preventDefault();
          h.stopTyping(true);
        }
        return;
      }
      const act = (job: () => void) => {
        e.preventDefault();
        job();
      };
      if (mod && key === "z") return act(e.shiftKey ? s.redo : s.undo);
      if (mod && key === "y") return act(s.redo);
      // The draft is kept by itself.
      if (mod && key === "s") return e.preventDefault();
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return key === "escape" ? t.blur() : undefined;
      if (t.closest?.("[role=dialog]")) return key === "escape" ? s.setAdding(undefined) : undefined;

      const { selected, item, section, page, design, edit, select } = s;
      if (key === "escape") {
        if (h.busy === "moving") return h.cancel();
        if (s.part && item) return select({ kind: "item", id: item.id });
        return select(item && section ? { kind: "section", id: section.id } : { kind: "page" });
      }
      if (selected.kind === "page") return;
      if (key === "delete" || key === "backspace")
        return act(() =>
          item
            ? edit((d) => removeItem(d, page, item.id), { select: section ? { kind: "section", id: section.id } : { kind: "page" } })
            : section && edit((d) => removeSection(d, page, section.id), { select: { kind: "page" } }),
        );
      if (mod && key === "d")
        return act(() => {
          const { design: next, id } = item ? duplicateItem(design, page, item.id) : duplicateSection(design, page, section!.id);
          edit(() => next, { select: { kind: item ? "item" : "section", id } });
        });
      if (key === "enter" && item && t.tagName !== "BUTTON" && t.tagName !== "A") return act(() => h.write(item.id));
      const arrow = ARROWS[e.key];
      if (arrow && item && !mod) return act(() => h.nudge(arrow[0], arrow[1]));
    };
    const view = root.ownerDocument.defaultView!;
    addEventListener("keydown", press);
    view.addEventListener("keydown", press);
    return () => {
      removeEventListener("keydown", press);
      view.removeEventListener("keydown", press);
    };
  }, [root]);
}
