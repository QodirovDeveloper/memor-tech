"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Links to a section of the page (/#work, /#mobile). The hash does not stay in the address: with one, the
 * back button returns to that section instead of the place the visitor left.
 */
export function SectionLinks() {
  const pathname = usePathname();

  // A link to a section of this page, or the logo on the home page
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.origin !== location.origin || a.pathname !== location.pathname) return;
      const target = a.hash ? document.getElementById(a.hash.slice(1)) : document.documentElement;
      if (!target) return;
      e.preventDefault();
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      // After the other handlers, so that the mobile menu has closed and given the focus back.
      requestAnimationFrame(() => (a.hash ? goTo(target, behavior) : scrollTo({ top: 0, behavior })));
    };
    // Before the router sees the click
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Arrived from another page, from outside, or by typing a hash into the address
  useEffect(() => {
    const arrive = () => {
      if (!location.hash) return;
      const target = document.getElementById(location.hash.slice(1));
      history.replaceState(null, "", location.pathname + location.search);
      if (target) goTo(target, "instant");
    };
    arrive();
    addEventListener("hashchange", arrive);
    return () => removeEventListener("hashchange", arrive);
  }, [pathname]);

  return null;
}

function goTo(el: HTMLElement, behavior: ScrollBehavior) {
  let focus = el;
  if (el instanceof HTMLDetailsElement) {
    // Opening a service closes another one above it. Without animation the page has its final height
    // before it scrolls.
    if (!el.open) {
      const list = el.parentElement;
      if (list) list.dataset.instant = "";
      el.open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => delete list?.dataset.instant));
    }
    focus = el.querySelector("summary") ?? el;
  } else {
    el.tabIndex = -1;
  }
  el.scrollIntoView({ behavior });
  // Keyboard and screen reader users continue from here.
  focus.focus({ preventScroll: true });
}
