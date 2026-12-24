import { readMedia } from "@/server/storage";

/** Pictures uploaded in the admin panel. A new picture always gets a new name, so browsers keep them for good. */
export async function GET(_request: Request, { params }: { params: Promise<{ folder: string; name: string }> }) {
  const { folder, name } = await params;
  const known = /^(?:work|team)$/.test(folder) && /^[a-z\d-]+(?:\.lines)?\.webp$/.test(name);
  const data = known ? await readMedia(`${folder}/${name}`) : undefined;
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" } });
}
