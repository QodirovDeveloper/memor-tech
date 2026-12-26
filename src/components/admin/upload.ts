import { deviceSize, screenPart } from "@/data/projects/pictures";
import type { Picture } from "@/data/projects/types";
import type { Crop } from "@/server/pictures";

export const PICTURE_TYPES = "image/png,image/jpeg,image/webp,image/avif";
/** Vercel takes at most 4.5 MB in one request, so larger pictures are made smaller before they are sent. */
const MOST = 4 * 1024 * 1024;

const words: Record<string, string> = {
  session: "Kirish muddati tugagan. Yangi oynada kirib, qayta yuklang.",
  large: "Rasm juda katta. Kichikroq nusxasini yuklang.",
  format: "Faqat PNG, JPEG, WebP yoki AVIF rasm boʻladi.",
  small: "Rasm juda kichik. Kompyuter ekrani uchun eni kamida 1000 px, telefon ekrani va portret uchun 500 px kerak.",
  tiny: "Rasm juda kichik. Kattaroq nusxasini yuklang.",
  disk: "Serverga saqlab boʻlmadi.",
};

type Part = { left: number; top: number; width: number; height: number };

/** Draws the part of a picture that will be kept, at most `widest` pixels wide. */
async function smaller(file: File, choose: (width: number, height: number) => { part: Part; widest: number }): Promise<Blob> {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode().catch(() => {
      throw new Error(words.format);
    });
    const { part, widest } = choose(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(widest, Math.round(part.width));
    canvas.height = Math.round((canvas.width * part.height) / part.width);
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, part.left, part.top, part.width, part.height, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.94, 0.85, 0.7]) {
      const drawn = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (drawn && drawn.size <= MOST) return drawn;
    }
    throw new Error(words.large);
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

/** Sends one picture to the server. Throws words that can be shown. */
async function send<T>(name: string, body: Blob, query: Record<string, string>): Promise<T> {
  const res = await fetch(`/admin/upload?${new URLSearchParams({ name, ...query })}`, { method: "POST", body }).catch(() => undefined);
  if (!res) throw new Error("Yuklanmadi. Internetni tekshiring.");
  if (res.ok) return res.json();
  // A proxy in front of the site may refuse a large file by itself.
  const reason = res.status === 413 ? "large" : ((await res.json().catch(() => ({}))) as { error?: string }).error;
  throw new Error(words[reason ?? ""] ?? "Rasm yuklanmadi.");
}

export async function sendScreen(file: File) {
  const body = file.size <= MOST ? file : await smaller(file, (w, h) => { const { device, part } = screenPart(w, h); return { part, widest: deviceSize[device].width }; });
  return send<Picture>(file.name, body, {});
}

/** A large photo is already cut here, so the server keeps all of it. */
export async function sendPortrait(file: File, { x, y, width }: Crop) {
  if (file.size <= MOST) return send<{ photo: string }>(file.name, file, { portrait: [x, y, width].map((n) => n.toFixed(5)).join(",") });
  const body = await smaller(file, (w, h) => ({ part: { left: x * w, top: y * h, width: width * w, height: Math.min(width * w * 1.25, h) }, widest: 1200 }));
  return send<{ photo: string }>(file.name, body, { portrait: "0,0,1" });
}

const asItIs = (file: File, widest: number) => (file.size <= MOST ? file : smaller(file, (width, height) => ({ part: { left: 0, top: 0, width, height }, widest })));

/** A picture for the pages, in its own shape */
export const sendImage = async (file: File) => (await send<{ src: string }>(file.name, await asItIs(file, 2400), { page: "1" })).src;

/** A logo of a partner: its shape, itself in its own colours, and the ground it was made for */
export const sendLogo = async (file: File) => send<{ logo: string; color: string; ground: string }>(file.name, await asItIs(file, 1400), { logo: "1" });
