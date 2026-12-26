"use client";

import { useEffect } from "react";

export const READY = "canvas-ready";

/** The place the constructor draws into. React leaves it alone here, so the two never get in each other's way. */
export function Ready() {
  useEffect(() => {
    document.documentElement.dataset.ready = "";
    parent.postMessage(READY, location.origin);
  }, []);
  return <div id="canvas" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
}
