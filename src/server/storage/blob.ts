import "server-only";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { backupName, Changed, type Store } from "./store";

/** The store has to be a private one: inquiries hold people's addresses. */
const access = "private";
/** Vercel deletes old versions by itself after this time. */
const KEEP_DAYS = 60;
/** The library repeats failed requests for minutes. A person who is waiting for an answer needs it sooner. */
const inTime = () => AbortSignal.timeout(12_000);

const body = (data: string | Uint8Array) => (typeof data === "string" ? data : Buffer.from(data));

/** Vercel Blob, for a server whose own disk does not last. Several copies of the site may write at once here. */
export const blob: Store = {
  async read(name, forever = false) {
    // After a change Vercel's cache may give the old version for a minute, so JSON is read past it.
    const found = await get(name, { access, useCache: forever, abortSignal: inTime() });
    if (!found?.stream) return undefined;
    return { data: new Uint8Array(await new Response(found.stream).arrayBuffer()), version: found.blob.etag.replace(/^W\//, "") };
  },
  async write(name, data, over) {
    try {
      await put(name, body(data), { access, addRandomSuffix: false, allowOverwrite: over !== null, ifMatch: over || undefined, abortSignal: inTime() });
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError || (over === null && /already exists/i.test(String(e)))) throw new Changed();
      throw e;
    }
  },
  async keep(name, data) {
    await put(backupName(name), body(data), { access, addRandomSuffix: false, ttlDays: KEEP_DAYS, abortSignal: inTime() });
  },
};
