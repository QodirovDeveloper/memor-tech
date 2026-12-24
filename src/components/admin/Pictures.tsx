"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUp, Cross } from "@/components/ui/icons";
import { deviceSize, screenSrc } from "@/data/projects/pictures";
import type { Picture } from "@/data/projects/types";
import type { Locale } from "@/i18n/config";
import { Small, Text } from "./fields";
import { Picture as PictureIcon } from "./icons";
import { PICTURE_TYPES, sendScreen } from "./upload";

interface Props {
  slug: string;
  pictures: Picture[];
  lang: Locale;
  /** The words under each picture, in the language being written and in Uzbek */
  captions: Record<string, string>;
  main: Record<string, string>;
  onChange: (make: (pictures: Picture[]) => Picture[]) => void;
  onCaption: (file: string, text: string) => void;
}

/** A cover has room for one desktop screen and two phones, so a new one takes the place of the oldest. */
function cover(pictures: Picture[], file: string, on: boolean) {
  const { device } = pictures.find((p) => p.file === file)!;
  const others = pictures.filter((p) => p.cover && p.device === device && p.file !== file);
  const out = on ? others.slice(0, Math.max(0, others.length + 1 - (device === "desktop" ? 1 : 2))) : [];
  return pictures.map((p) => (p.file === file ? { ...p, cover: on || undefined } : out.includes(p) ? { ...p, cover: undefined } : p));
}

/** The first pictures make the cover by themselves; every picture goes on the project's page. */
function added(pictures: Picture[], p: Picture) {
  if (pictures.some((x) => x.file === p.file)) return pictures;
  const next = [...pictures, { ...p, page: true }];
  return pictures.some((x) => x.cover && x.device === p.device) ? next : cover(next, p.file, true);
}

export function Pictures({ slug, pictures, lang, captions, main, onChange, onCaption }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ at: number; of: number }>();
  const [wrong, setWrong] = useState<string[]>([]);
  const [over, setOver] = useState(false);

  // One by one: the server draws every picture, and the order of the files stays.
  const take = async (files: File[]) => {
    if (!files.length || progress) return;
    setWrong([]);
    for (const [i, file] of files.entries()) {
      setProgress({ at: i + 1, of: files.length });
      try {
        const picture = await sendScreen(file);
        onChange((now) => added(now, picture));
      } catch (e) {
        setWrong((now) => [...now, `${file.name}: ${(e as Error).message}`]);
      }
    }
    setProgress(undefined);
    if (input.current) input.current.value = "";
  };

  const swap = (i: number) =>
    onChange((now) => {
      const next = [...now];
      [next[i], next[i + 1]] = [next[i + 1], next[i]];
      return next;
    });

  return (
    <div className="grid gap-5">
      {pictures.length > 0 && (
        <ol className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
          {pictures.map((p, i) => (
            <li key={p.file} className="min-w-0">
              <div className="grid h-52 place-items-center overflow-hidden bg-rule/60 p-4">
                <Image
                  src={screenSrc(slug, p)}
                  alt={captions[p.file] || main[p.file] || `${i + 1}-rasm`}
                  {...deviceSize[p.device]}
                  sizes={p.device === "desktop" ? "300px" : "120px"}
                  quality={75}
                  className={`max-h-44 w-auto shadow-[0_0_0_1px_var(--color-rule)] ${p.device === "phone" ? "rounded-[10px]" : "rounded-[4px]"}`}
                />
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
                <span className="flex gap-2">
                  <Tick name="Muqova" on={Boolean(p.cover)} onChange={(on) => onChange((now) => cover(now, p.file, on))} />
                  <Tick name="Sahifa" on={Boolean(p.page)} onChange={(on) => onChange((now) => now.map((x) => (x.file === p.file ? { ...x, page: on || undefined } : x)))} />
                </span>
                <span className="-mr-3 flex">
                  <Small label={`${i + 1}-rasm: oldinga`} disabled={i === 0} onClick={() => swap(i - 1)}>
                    <ArrowUp className="size-4.5 -rotate-90" />
                  </Small>
                  <Small label={`${i + 1}-rasm: orqaga`} disabled={i === pictures.length - 1} onClick={() => swap(i)}>
                    <ArrowUp className="size-4.5 rotate-90" />
                  </Small>
                  <Small label={`${i + 1}-rasm: olib tashlash`} onClick={() => onChange((now) => now.filter((x) => x.file !== p.file))}>
                    <Cross className="size-4.5" />
                  </Small>
                </span>
              </div>
              <Text bare label={`${i + 1}-rasm izohi`} lang={lang} main={main[p.file]} placeholder={lang === "uz" || !main[p.file] ? "Rasmda nima bor?" : undefined} value={captions[p.file] ?? ""} onChange={(v) => onCaption(p.file, v)} />
            </li>
          ))}
        </ol>
      )}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take([...e.dataTransfer.files]);
        }}
        className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[3px] border border-dashed p-5 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-(--focus) hover:border-ink ${over ? "border-ink bg-sheet" : "border-line"}`}
      >
        <input ref={input} type="file" accept={PICTURE_TYPES} multiple disabled={Boolean(progress)} onChange={(e) => take([...(e.target.files ?? [])])} className="sr-only" />
        <PictureIcon className="size-7" />
        <span className="font-[580]" role="status">
          {progress ? `Yuklanmoqda: ${progress.at} / ${progress.of}` : "Skrinshot qoʻshish"}
        </span>
        <span className="type-note text-slate">Kompyuter ekrani 2880 × 1800, telefon ekrani 1170 × 2532</span>
      </label>
      {wrong.length > 0 && (
        <ul role="alert" className="type-note grid gap-1 text-alarm">
          {wrong.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const Tick = ({ name, on, onChange }: { name: string; on: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-2 pr-2">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-green" />
    {name}
  </label>
);
