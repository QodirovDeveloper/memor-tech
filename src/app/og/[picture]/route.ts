import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { deviceSize, drawingSrc, forStage, screenSrc } from "@/data/projects/pictures";
import type { Screen } from "@/data/projects/types";
import { defaultLocale } from "@/i18n/config";
import { getProject, getProjects } from "@/server/content";
import { readMedia } from "@/server/storage";

/**
 * The picture that Telegram, LinkedIn and others show next to a link to a project: its cover, half built and half
 * drawn. It is made from the project's own screens, so a new project gets one by itself.
 * The home page has a fixed one, public/og/home.jpg.
 */
export const dynamic = "force-static";
export const revalidate = 300;
export const generateStaticParams = async () => (await getProjects(defaultLocale)).map((p) => ({ picture: `${p.slug}.jpg` }));

const WIDTH = 1200;
const HEIGHT = 630;
/** Built to the left of this line, drawn to the right */
const CUT = 700;

const BLACK = "#0a0d0b";
const GREEN = "#0cb027";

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

async function screenLayers(slug: string, screens: ReturnType<typeof placed>, mode: "built" | "drawing"): Promise<OverlayOptions[]> {
  return Promise.all(
    screens.map(async ({ screen, place: { left, top, width, radius } }) => {
      const size = deviceSize[screen.device];
      const full = Math.round((width * size.height) / size.width);
      // A screen may run out of the picture at the bottom.
      const height = Math.min(full, HEIGHT - top);
      const frame = (attributes: string) => svg(width, height, `<rect x="1" y="1" width="${width - 2}" height="${full - 2}" rx="${radius}" ${attributes}/>`);
      const src = (mode === "built" ? screenSrc : drawingSrc)(slug, screen);
      const outline = frame(`fill="none" stroke="${BLACK}" stroke-width="2"`);
      const input = await sharp(await bytes(src))
        .resize(width, full)
        .extract({ left: 0, top: 0, width, height })
        .ensureAlpha()
        .composite([{ input: frame('fill="#fff"'), blend: "dest-in" }, ...(mode === "drawing" ? [{ input: outline }] : [])])
        .png()
        .toBuffer();
      return { input, left, top };
    }),
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ picture: string }> }) {
  const { picture } = await params;
  const project = await getProject(defaultLocale, picture.replace(/\.jpg$/, ""));
  if (!project) return new Response(null, { status: 404 });

  const screens = placed(project.cover.screens);
  const [builtScreens, drawnScreens, logo] = await Promise.all([
    screenLayers(project.slug, screens, "built"),
    screenLayers(project.slug, screens, "drawing"),
    sharp(path.join(process.cwd(), "src/components/brand/logo-on-dark.png")).resize({ height: 60 }).png().toBuffer(),
  ]);

  const built = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: BLACK } })
    .composite([...builtScreens, { input: logo, left: 61, top: 58 }])
    .png()
    .toBuffer();

  const grid = `<defs><pattern id="g" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M0 .5h42M.5 0v42" stroke="${BLACK}" stroke-opacity=".12"/></pattern></defs>`;
  const line = `<path d="M${CUT} 0v${HEIGHT}" stroke="#fff" stroke-width="4"/><circle cx="${CUT}" cy="80" r="34" fill="#fff"/><path d="M${CUT - 5} 71v18l-10-9zM${CUT + 5} 71v18l10-9z" fill="${BLACK}"/>`;
  const jpeg = await sharp(svg(WIDTH, HEIGHT, `${grid}<rect width="100%" height="100%" fill="${GREEN}"/><rect width="100%" height="100%" fill="url(#g)"/>`))
    .composite([...drawnScreens, { input: await sharp(built).extract({ left: 0, top: 0, width: CUT, height: HEIGHT }).png().toBuffer(), left: 0, top: 0 }, { input: svg(WIDTH, HEIGHT, line) }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
