"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { PortraitDrawing } from "@/components/team/PortraitDrawing";
import { buttonClass } from "@/components/ui/Button";
import type { Crop } from "@/server/pictures";
import { sendPortrait } from "./upload";

interface Props {
  file: File;
  onDone: (photo: string) => void;
  onClose: () => void;
}

const SMALLEST = 400;
const between = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** A photo is moved and enlarged under the drawing until the head fits it, so all portraits of the site match. */
export function PortraitTool({ file, onDone, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState("");
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [zoom, setZoom] = useState(1);
  const [middle, setMiddle] = useState({ x: 0.5, y: 0.4 });
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const reader = requestAnimationFrame(() => setSrc(url));
    dialog.current?.showModal();
    return () => {
      cancelAnimationFrame(reader);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // The part that is kept, in fractions of the photo: 4:5, never outside of it.
  const { width: w = 4, height: h = 5 } = size ?? {};
  const fit = Math.min(1, (h * 0.8) / w);
  const most = Math.max(1, Math.min(5, (fit * w) / SMALLEST));
  const width = fit / Math.min(zoom, most);
  const height = (width * w * 1.25) / h;
  const crop: Crop = { x: between(middle.x - width / 2, 0, 1 - width), y: between(middle.y - height / 2, 0, 1 - height), width };

  /** Moves the photo by parts of the frame. */
  const move = (dx: number, dy: number) => setMiddle({ x: crop.x + width / 2 - dx * width, y: crop.y + height / 2 - dy * height });
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const frame = e.currentTarget.getBoundingClientRect();
    move(e.movementX / frame.width, e.movementY / frame.height);
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
    if (!step) return;
    e.preventDefault();
    move(step[0], step[1]);
  };

  const done = async () => {
    setState({ busy: true });
    try {
      onDone((await sendPortrait(file, crop)).photo);
    } catch (e) {
      setState({ error: (e as Error).message });
    }
  };

  return (
    <dialog ref={dialog} data-ground="paper" aria-label="Portretni joylash" className="dialog" onClose={onClose}>
      <div className="p-5 md:p-7">
        <p className="type-title">Boshni chizmaga moslang</p>
        <div
          tabIndex={0}
          role="application"
          aria-label="Suratni strelkalar bilan suring"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={drag}
          onKeyDown={keys}
          className="relative mx-auto mt-4 aspect-[4/5] w-full max-w-[min(20rem,48svh)] cursor-grab touch-none overflow-hidden bg-rule select-none active:cursor-grabbing"
        >
          {src && (
            // A file from the visitor's own disk: there is nothing to optimise.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              draggable={false}
              onLoad={(e) => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
              onError={() => setState({ error: "Bu faylni ochib boʻlmadi." })}
              className="absolute max-w-none"
              style={{ width: `${100 / width}%`, left: `${(-crop.x / width) * 100}%`, top: `${(-crop.y / height) * 100}%` }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 text-white drop-shadow-[0_0_1px_rgb(10_13_11)]">
            <PortraitDrawing />
          </div>
        </div>
        <label className="mt-4 flex min-h-11 items-center gap-4">
          <span className="text-slate">Kattaligi</span>
          <input type="range" min={1} max={most} step={0.01} value={Math.min(zoom, most)} disabled={most <= 1} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-green" />
        </label>
        {state.error && (
          <p role="alert" className="type-note mt-1 text-alarm">
            {state.error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={done} disabled={!size || state.busy} className={buttonClass("green", "disabled:opacity-45", "sm")}>
            {state.busy ? "Yuklanmoqda…" : "Tayyor"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()} className={buttonClass("line", "", "sm")}>
            Bekor qilish
          </button>
        </div>
      </div>
    </dialog>
  );
}
