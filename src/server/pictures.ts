import "server-only";
import { createHash } from "node:crypto";
import sharp, { type Sharp } from "sharp";
import { deviceSize, screenPart } from "@/data/projects/pictures";
import type { Device } from "@/data/projects/types";
import { slugify } from "@/lib/texts";
import { writeMedia } from "./storage";

/** What is wrong with an uploaded picture. The panel has the words for it. */
export class PictureError extends Error {
  constructor(readonly reason: "format" | "small") {
    super(reason);
  }
}

/** --color-black in system.css */
const INK = [10, 13, 11];

async function open(bytes: Uint8Array) {
  const image = sharp(bytes, { limitInputPixels: 80_000_000 }).autoOrient();
  const about = await image.metadata().catch(() => undefined);
  // SVG and GIF are left out on purpose. AVIF is "heif" here.
  if (!about || !["png", "jpeg", "webp", "heif"].includes(about.format)) throw new PictureError("format");
  return { image, ...about.autoOrient };
}

/** The same picture always gets the same name, so its address can be cached for good. */
async function store(folder: "work" | "team", name: string, bytes: Uint8Array, files: { suffix: string; data: Uint8Array }[]) {
  const id = [slugify(name.replace(/\.\w+$/, "")).slice(0, 40), createHash("sha256").update(bytes).digest("hex").slice(0, 10)].filter(Boolean).join("-");
  await Promise.all(files.map((f) => writeMedia(`${folder}/${id}${f.suffix}.webp`, f.data)));
  return `/media/${folder}/${id}`;
}

/** A screen of a project and its drawing */
export async function saveScreen(bytes: Uint8Array, name: string): Promise<{ file: string; device: Device }> {
  const { image, width, height } = await open(bytes);
  const { device, part } = screenPart(width, height);
  if (width < (device === "desktop" ? 1000 : 500)) throw new PictureError("small");
  const shown = image
    .extract(part)
    .resize({ width: Math.min(deviceSize[device].width, part.width) })
    .flatten({ background: "#fff" });
  const [screen, lines] = await Promise.all([shown.clone().webp({ quality: 88 }).toBuffer(), drawing(shown.clone())]);
  return { device, file: await store("work", name, bytes, [{ suffix: "", data: screen }, { suffix: ".lines", data: lines }]) };
}

/** Outlines are where the brightness changes: a gradient in four directions, turned into transparency. */
async function drawing(screen: Sharp) {
  const grey = await screen.greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = grey.info;
  const gradient = (kernel: number[]) =>
    sharp(grey.data, { raw: grey.info }).blur(0.6).convolve({ width: 3, height: 3, kernel }).extractChannel(0).raw().toBuffer();
  const [down, up, right, left] = await Promise.all([[1, 2, 1, 0, 0, 0, -1, -2, -1], [-1, -2, -1, 0, 0, 0, 1, 2, 1], [1, 0, -1, 2, 0, -2, 1, 0, -1], [-1, 0, 1, -2, 0, 2, -1, 0, 1]].map(gradient));
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const strength = Math.hypot(Math.max(down[i], up[i]), Math.max(left[i], right[i]));
    pixels.set(INK, i * 4);
    pixels[i * 4 + 3] = Math.max(0, Math.min(230, (strength - 12) * 1.7));
  }
  return sharp(pixels, { raw: { width, height, channels: 4 } }).webp({ quality: 60, alphaQuality: 80 }).toBuffer();
}

/** The part of a photo that is kept, in fractions of its size. Its height follows from 4:5. */
export interface Crop {
  x: number;
  y: number;
  width: number;
}

/** A portrait, cut the way the person who uploaded it placed it over the drawing. */
export async function savePortrait(bytes: Uint8Array, name: string, crop: Crop) {
  const { image, width, height } = await open(bytes);
  const part = { width: Math.round(Math.min(crop.width * width, height * 0.8)), height: 0 };
  part.height = Math.min(height, Math.round(part.width * 1.25));
  if (part.width < 400) throw new PictureError("small");
  const left = Math.min(width - part.width, Math.max(0, Math.round(crop.x * width)));
  const top = Math.min(height - part.height, Math.max(0, Math.round(crop.y * height)));
  const data = await image.extract({ left, top, ...part }).resize({ width: Math.min(1200, part.width) }).webp({ quality: 86 }).toBuffer();
  return `${await store("team", name, data, [{ suffix: "", data }])}.webp`;
}
