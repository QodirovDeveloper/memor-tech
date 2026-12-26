"use client";

import dynamic from "next/dynamic";

/** The constructor lives in the browser only: it begins with the draft that was left there. */
export const StudioLoader = dynamic(() => import("./Builder"), { ssr: false, loading: () => <p className="studio-wait">Konstruktor ochilmoqda…</p> });
