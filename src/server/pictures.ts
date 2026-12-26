import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { deviceSize, screenPart } from "@/data/projects/pictures";
import type { Device } from "@/data/projects/types";
import { slugify } from "@/lib/texts";
import { writeMedia } from "./storage";

/** What is wrong with an uploaded picture. The panel has the words for it. */
export class PictureError extends Error {
  constructor(readonly reason: "format" | "small" | "tiny") {
    super(reason);
  }
}

async function open(bytes: Uint8Array) {
  const image = sharp(bytes, { limitInputPixels: 80_000_000 }).autoOrient();
  const about = await image.metadata().catch(() => undefined);
  // SVG and GIF are left out on purpose. AVIF is "heif" here.
  if (!about || !["png", "jpeg", "webp", "heif"].includes(about.format)) throw new PictureError("format");
  return { image, ...about.autoOrient };
}

/** The same picture always gets the same name, so its address can be cached for good. */
async function store(folder: "work" | "team" | "site", name: string, bytes: Uint8Array, picture: Uint8Array) {
  const id = [slugify(name.replace(/\.\w+$/, "")).slice(0, 40), createHash("sha256").update(bytes).digest("hex").slice(0, 10)].filter(Boolean).join("-");
  await writeMedia(`${folder}/${id}.webp`, picture);
  return `/media/${folder}/${id}`;
}

/** A screen of a project */
export async function saveScreen(bytes: Uint8Array, name: string): Promise<{ file: string; device: Device }> {
  const { image, width, height } = await open(bytes);
  const { device, part } = screenPart(width, height);
  if (width < (device === "desktop" ? 1000 : 500)) throw new PictureError("small");
  const screen = await image
    .extract(part)
    .resize({ width: Math.min(deviceSize[device].width, part.width) })
    .flatten({ background: "#fff" })
    .webp({ quality: 88 })
    .toBuffer();
  return { device, file: await store("work", name, bytes, screen) };
}

/** The part of a photo that is kept, in fractions of its size. Its height follows from 4:5. */
export interface Crop {
  x: number;
  y: number;
  width: number;
}

/** A portrait, cut the way the person who uploaded it placed it under the guide lines. */
export async function savePortrait(bytes: Uint8Array, name: string, crop: Crop) {
  const { image, width, height } = await open(bytes);
  const part = { width: Math.round(Math.min(crop.width * width, height * 0.8)), height: 0 };
  part.height = Math.min(height, Math.round(part.width * 1.25));
  if (part.width < 400) throw new PictureError("small");
  const left = Math.min(width - part.width, Math.max(0, Math.round(crop.x * width)));
  const top = Math.min(height - part.height, Math.max(0, Math.round(crop.y * height)));
  const data = await image.extract({ left, top, ...part }).resize({ width: Math.min(1200, part.width) }).webp({ quality: 86 }).toBuffer();
  return `${await store("team", name, data, data)}.webp`;
}

const WIDEST = 2400;

/** A picture for the pages. It keeps its shape and may be see-through. */
export async function saveImage(bytes: Uint8Array, name: string) {
  const { image, width } = await open(bytes);
  if (width < 200) throw new PictureError("tiny");
  const data = await image.resize({ width: Math.min(WIDEST, width) }).webp({ quality: 84 }).toBuffer();
  return `${await store("site", name, data, data)}.webp`;
}

/**
 * A logo of a partner, turned into its shape: one colour and see-through, so all logos match and are seen on any
 * ground. What has the colour of the corners is the ground and goes. Of the rest the tone that is met most is
 * solid, and what stands out against it (white letters on a blue badge) lets the page through. The logo in its own
 * colours is kept next to it, together with the ground it was made for.
 */
export async function saveLogo(bytes: Uint8Array, name: string) {
  const { image, width } = await open(bytes);
  if (width < 80) throw new PictureError("tiny");
  const { data, info } = await image.resize({ width: Math.min(1400, width) }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((i) => [...data.subarray(i * 4, i * 4 + 4)]);
  const solid = corners.every((c) => c[3] > 250);
  const ground = [0, 1, 2].map((k) => corners.reduce((sum, c) => sum + c[k], 0) / 4);

  const seen = new Float32Array(w * h);
  const light = new Float32Array(w * h);
  const met = new Array<number>(16).fill(0);
  for (let i = 0; i < w * h; i++) {
    const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
    const away = Math.max(Math.abs(r - ground[0]), Math.abs(g - ground[1]), Math.abs(b - ground[2])) / 255;
    seen[i] = (a / 255) * (solid ? Math.min(1, Math.max(0, (away - 0.06) / 0.3)) : 1);
    light[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    if (seen[i] > 0.9) met[Math.min(15, Math.floor(light[i] * 16))]++;
  }
  const main = (met.indexOf(Math.max(...met)) + 0.5) / 16;
  const shape = Buffer.alloc(w * h * 4, 255);
  for (let i = 0; i < w * h; i++) shape[i * 4 + 3] = Math.round(255 * seen[i] * (1 - 0.9 * Math.min(1, Math.max(0, (Math.abs(light[i] - main) - 0.3) / 0.35))));


  /** Both pictures are cut the same way, so they lie exactly on each other. */
  const own = Buffer.from(data);
  for (let i = 0; i < w * h; i++) own[i * 4 + 3] = Math.round(255 * seen[i]);
  let [left, top, right, bottom] = [w, h, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (seen[y * w + x] > 0.08) [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
  if (right < left) throw new PictureError("tiny");
  const file = (pixels: Buffer) =>
    sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
      .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
      .resize({ width: 900, height: 400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100 })
      .toBuffer();
  const [plain, colored] = await Promise.all([file(shape), file(own)]);
  const [logo, color] = await Promise.all([store("site", name, plain, plain), store("site", name, colored, colored)]);
  const hex = (c: number[]) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("")}`;
  return { logo: `${logo}.webp`, color: `${color}.webp`, ground: solid ? hex(ground) : main > 0.78 ? "#10130f" : "#ffffff" };
}
