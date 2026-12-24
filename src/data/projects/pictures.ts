import type { Device, Picture, Screen } from "./types";

/** Pixel sizes of the two kinds of pictures */
export const deviceSize: Record<Device, { width: number; height: number }> = {
  desktop: { width: 2880, height: 1800 },
  phone: { width: 1170, height: 2532 },
};

/** Tall pictures are phones, except a long page of a computer that was captured from top to bottom. */
const deviceOf = (width: number, height: number): Device => (width >= height || (width >= 1400 && width / height < 0.4) ? "desktop" : "phone");

/** What is kept of a screenshot. What does not fit is cut from the sides or from the bottom: a page begins at its top. */
export function screenPart(width: number, height: number) {
  const device = deviceOf(width, height);
  const { width: w, height: h } = deviceSize[device];
  const part = width / height > w / h ? { width: Math.round((height * w) / h), height } : { width, height: Math.min(height, Math.round((width * h) / w)) };
  return { device, part: { left: Math.floor((width - part.width) / 2), top: 0, ...part } };
}

const address = (slug: string, file: string) => (file.startsWith("/") ? file : `/work/${slug}/${file}`);

/** Addresses of a screen and of its drawing */
export const screenSrc = (slug: string, s: Pick<Screen, "file">) => `${address(slug, s.file)}.webp`;
export const drawingSrc = (slug: string, s: Pick<Screen, "file">) => `${address(slug, s.file)}.lines.webp`;

/** The pictures of a cover: one desktop screen and up to two phones. Two phones stand in front, so they come first. */
export function coverOf<T extends Picture>(pictures: T[]): T[] {
  const chosen = pictures.filter((p) => p.cover);
  const desktop = chosen.filter((p) => p.device === "desktop").slice(0, 1);
  const phones = chosen.filter((p) => p.device === "phone").slice(0, 2);
  return phones.length === 2 ? [...phones, ...desktop] : [...desktop, ...phones];
}

/** A stage has room for a desktop screen and one phone, or for two phones. */
export function forStage(cover: Screen[]) {
  const desktop = cover.find((s) => s.device === "desktop");
  const phones = cover.filter((s) => s.device === "phone");
  return desktop ? [desktop, ...phones.slice(0, 1)] : phones;
}
