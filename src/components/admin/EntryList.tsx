"use client";

import Image from "next/image";
import Link from "next/link";
import { useOptimistic, useState, useSyncExternalStore, useTransition } from "react";
import { moveEntry, publishEntry } from "@/app/admin/actions";
import { Scene } from "@/components/stage/Scene";
import { PortraitDrawing } from "@/components/team/PortraitDrawing";
import { buttonClass } from "@/components/ui/Button";
import { ArrowUp, Plus } from "@/components/ui/icons";
import type { Project } from "@/data/projects/types";
import type { Kind } from "@/lib/publish";
import { never, readDraft } from "./drafts";
import { Small } from "./fields";

export interface Row {
  id: string;
  name: string;
  /** The line under the name */
  text: string;
  hidden: boolean;
  /** Short remarks: what the entry does on the home page, what is not translated */
  notes?: string[];
  cover?: Project["cover"];
  photo?: string;
}

interface Props {
  kind: Kind;
  title: string;
  /** The button that makes a new entry */
  add: string;
  rows: Row[];
  /** Shown while there is nothing in the list */
  empty: { title: string; text: string };
}

/** The entries of one kind in the order of the site: published or hidden, moved up or down, opened for editing. */
export function EntryList({ kind, title, add, rows, empty }: Props) {
  const [list, setList] = useOptimistic(rows);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [, start] = useTransition();
  const act = (id: string, next: Row[], job: () => Promise<string | undefined>) =>
    start(async () => {
      setList(next);
      const error = await job().catch(() => "Saqlanmadi. Internetni tekshiring.");
      setErrors({ [id]: error });
    });
  const publish = (row: Row) =>
    act(
      row.id,
      list.map((r) => (r === row ? { ...r, hidden: !r.hidden } : r)),
      () => publishEntry(kind, row.id, row.hidden),
    );
  const move = (i: number, by: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    act(list[i].id, next, () => moveEntry(kind, list[i].id, by));
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="type-page">{title}</h1>
        <Link href={`/admin/${kind}/new`} className={buttonClass("green", "", "sm")}>
          <Plus className="size-5" />
          {add}
        </Link>
      </div>
      {list.length > 0 ? (
        <ul className="mt-8 border-b border-ink lg:mt-10">
          {list.map((r, i) => (
            <li key={r.id} className="group relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-3 border-t border-ink py-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-8">
              {kind !== "testimonials" && <Look row={r} portrait={kind === "team"} />}
              <div className={`min-w-0 ${kind === "testimonials" ? "max-md:col-span-2 md:col-span-2" : ""}`}>
                <h2 className="type-title transition-colors group-hover:text-leaf">
                  <Link href={`/admin/${kind}/${r.id}`} className="[overflow-wrap:anywhere] after:absolute after:inset-0">
                    {r.name}
                  </Link>
                </h2>
                <p className="mt-0.5 line-clamp-2 text-slate">{r.text}</p>
                <Notes name={`${kind}/${r.id}`} notes={r.notes ?? []} />
              </div>
              <div className="relative flex items-center gap-2 max-md:col-span-2 max-md:justify-between">
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="checkbox" role="switch" checked={!r.hidden} onChange={() => publish(r)} aria-label={`${r.name}: saytda koʻrinsin`} className="sr-only" />
                  <span className="switch" />
                  <span aria-hidden className="min-w-18">
                    {r.hidden ? "Yashirin" : "Saytda"}
                  </span>
                </label>
                {list.length > 1 && (
                  <span className="-mr-3 flex">
                    <Small label={`${r.name}: yuqoriga`} disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp className="size-5" />
                    </Small>
                    <Small label={`${r.name}: pastga`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                      <ArrowUp className="size-5 rotate-180" />
                    </Small>
                  </span>
                )}
              </div>
              {errors[r.id] && (
                <p role="alert" className="col-span-full text-alarm">
                  {errors[r.id]}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 border-t border-ink pt-8 lg:mt-10">
          <p className="type-headline">{empty.title}</p>
          <p className="type-lead mt-3 max-w-[30em] text-slate">{empty.text}</p>
        </div>
      )}
    </>
  );
}

function Notes({ name, notes }: { name: string; notes: string[] }) {
  const draft = useSyncExternalStore(never, () => readDraft(name) !== null, () => false);
  const all = draft ? ["Saqlanmagan matn bor", ...notes] : notes;
  return all.length > 0 && <p className="type-note mt-1.5 text-slate">{all.join(" · ")}</p>;
}

const sizes = { desktop: "240px", phone: "120px" };

/** The picture says it too: a hidden entry is a drawing, a published one is the real thing. */
function Look({ row: { id, hidden, cover, photo }, portrait }: { row: Row; portrait: boolean }) {
  if (portrait)
    return photo ? (
      <div className="portrait w-20 md:w-24">
        <Image src={photo} alt="" fill sizes="100px" quality={75} />
      </div>
    ) : (
      <div className="portrait draft w-20 text-black md:w-24 [&_svg]:stroke-[3.5]">
        <PortraitDrawing />
      </div>
    );
  return (
    <div className="cut cover aspect-[16/10] w-28 md:w-56" data-hidden={hidden || undefined}>
      <div className="cut-drawing draft">
        <Scene slug={id} screens={cover?.screens ?? []} mode="drawing" sizes={sizes} />
      </div>
      <div className="cut-window">
        <div className={`cut-built ground-${cover?.ground ?? "stone"}`}>
          <Scene slug={id} screens={(cover?.screens ?? []).map((s) => ({ ...s, text: "" }))} mode="built" sizes={sizes} />
        </div>
      </div>
      <div className="cut-line" />
    </div>
  );
}
