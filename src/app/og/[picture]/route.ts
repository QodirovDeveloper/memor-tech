import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { deviceSize, forStage, screenSrc } from "@/data/projects/pictures";
import type { Screen } from "@/data/projects/types";
import { defaultLocale } from "@/i18n/config";
import { getProject, getProjects } from "@/server/content";
import { readMedia } from "@/server/storage";

/**
 * The picture that Telegram, LinkedIn and others show next to a link to a project: its screens on its own colour.
 * It is made from the project's pictures, so a new project gets one by itself. The home page has a fixed one,
 * public/og/home.jpg.
 */
export const dynamic = "force-static";
export const revalidate = 300;
export const generateStaticParams = async () => (await getProjects(defaultLocale)).map((p) => ({ picture: `${p.slug}.jpg` }));

const WIDTH = 1200;
const HEIGHT = 630;

/** Uploaded pictures are in the storage, the others in public/. */
const bytes = (src: string) => (src.startsWith("/media/") ? readMedia(src.slice(7)) : readFile(path.join(process.cwd(), "public", src)));

type Place = { left: number; top: number; width: number; radius: number };
const DESKTOP: Place = { left: 64, top: 176, width: 812, radius: 12 };
const PHONE: Place = { left: 912, top: 224, width: 232, radius: 28 };
const PHONES: Place[] = [
  { left: 290, top: 150, width: 288, radius: 34 },
  { left: 612, top: 204, width: 288, radius: 34 },
];

const svg = (width: number, height: number, content: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`);

/** Where the screens stand: a desktop with a phone next to it, or two phones. */
function placed(cover: Screen[]) {
  const screens = forStage(cover);
  const places = screens[0]?.device === "desktop" ? [DESKTOP, PHONE] : PHONES;
  return screens.map((screen, i) => ({ screen, place: places[i] }));
}

/** The screens with round corners. One may run out of the picture at the bottom. */
const layers = (slug: string, screens: ReturnType<typeof placed>): Promise<OverlayOptions[]> =>
  Promise.all(
    screens.map(async ({ screen, place: { left, top, width, radius } }) => {
      const size = deviceSize[screen.device];
      const full = Math.round((width * size.height) / size.width);
      const height = Math.min(full, HEIGHT - top);
      const frame = svg(width, height, `<rect width="${width}" height="${full}" rx="${radius}" fill="#fff"/>`);
      const input = await sharp(await bytes(screenSrc(slug, screen)))
        .resize(width, full)
        .extract({ left: 0, top: 0, width, height })
        .ensureAlpha()
        .composite([{ input: frame, blend: "dest-in" }])
        .png()
        .toBuffer();
      return { input, left, top };
    }),
  );

/** A soft shadow under every screen */
const shadows = (screens: ReturnType<typeof placed>) =>
  screens
    .map(({ screen, place: { left, top, width, radius } }) => {
      const { width: w, height: h } = deviceSize[screen.device];
      return `<rect x="${left}" y="${top + 22}" width="${width}" height="${Math.round((width * h) / w)}" rx="${radius}" fill="#0a0d0b" fill-opacity=".45" filter="url(#s)"/>`;
    })
    .join("");

export async function GET(_request: Request, { params }: { params: Promise<{ picture: string }> }) {
  const { picture } = await params;
  const project = await getProject(defaultLocale, picture.replace(/\.jpg$/, ""));
  if (!project) return new Response(null, { status: 404 });

  const { color, screens: cover } = project.cover;
  const screens = placed(cover);
  const [shown, logo] = await Promise.all([layers(project.slug, screens), sharp(path.join(process.cwd(), "src/components/brand/logo-on-dark.png")).resize({ height: 60 }).png().toBuffer()]);
  const ground = `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#0a0d0b"/></linearGradient><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter></defs><rect width="100%" height="100%" fill="${color}"/><rect width="100%" height="100%" fill="url(#g)" fill-opacity=".62"/>`;
  const jpeg = await sharp(svg(WIDTH, HEIGHT, ground + shadows(screens)))
    .composite([...shown, { input: logo, left: 61, top: 58 }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
