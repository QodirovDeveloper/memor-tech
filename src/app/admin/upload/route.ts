import { PictureError, savePortrait, saveScreen } from "@/server/pictures";
import { isAdmin } from "@/server/session";

/** Takes one picture as the body of the request. ?portrait=x,y,width is the part of a photo to keep. */
const MAX = 15 * 1024 * 1024;

const refuse = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // The session cookie never travels with requests of other sites. This is a second lock on the same door.
  if (!["same-origin", null].includes(request.headers.get("sec-fetch-site"))) return refuse(403, "origin");
  if (!(await isAdmin())) return refuse(401, "session");
  if (Number(request.headers.get("content-length")) > MAX) return refuse(413, "large");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX) return refuse(413, "large");

  const query = new URL(request.url).searchParams;
  const name = query.get("name") ?? "";
  const portrait = query.get("portrait")?.split(",").map(Number);
  try {
    if (!portrait) return Response.json(await saveScreen(bytes, name));
    const [x, y, width] = portrait;
    if (![x, y, width].every((n) => n >= 0 && n <= 1)) return refuse(400, "crop");
    return Response.json({ photo: await savePortrait(bytes, name, { x, y, width }) });
  } catch (e) {
    if (e instanceof PictureError) return refuse(422, e.reason);
    console.error("admin: picture not stored", (e as NodeJS.ErrnoException)?.code ?? e);
    return refuse(500, "disk");
  }
}
