"use client";

import { buttonClass } from "@/components/ui/Button";

/** Most often a file in the storage folder that was edited by hand and is no longer JSON. */
export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1 className="type-page">Sahifa ochilmadi</h1>
      <p className="type-lead mt-3 max-w-[32em] text-slate">Maʼlumot faylini oʻqib boʻlmadi. Qayta urining. Yordam bermasa, server jurnalini va storage papkasini tekshiring.</p>
      <button type="button" onClick={reset} className={buttonClass("green", "mt-8")}>
        Qayta urinish
      </button>
    </>
  );
}
