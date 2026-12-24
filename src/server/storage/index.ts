import "server-only";
import { blob } from "./blob";
import { disk } from "./disk";
import { Changed, type Store } from "./store";

/**
 * What the admin panel saves: content and inquiries as JSON, and uploaded pictures. On a server of our own it is
 * a folder (STORAGE_DIR). Vercel has no lasting disk, so there it is a private Blob store, found by the variables
 * that Vercel adds when the store is connected to the project.
 */
export const onBlob = Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const store: Store = onBlob ? blob : disk;

/** False on Vercel until a Blob store is connected: the site shows what it started with, nothing can be saved. */
export const canSave = onBlob || !process.env.VERCEL;

const parse = <T>(data: Uint8Array) => JSON.parse(new TextDecoder().decode(data)) as T;

export async function readJson<T>(name: string): Promise<T | undefined> {
  const file = await store.read(`${name}.json`);
  return file && parse<T>(file.data);
}

const shared = globalThis as typeof globalThis & { storageQueue?: Promise<unknown> };

/** One change at a time, so two people who save together do not lose each other's work. */
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const run = (shared.storageQueue ?? Promise.resolve()).then(job);
  shared.storageQueue = run.catch(() => undefined);
  return run;
}

const ATTEMPTS = 8;

/**
 * Saves what `change` makes of a JSON file; nothing is written when it returns undefined. If another server has
 * changed the file in the meantime, `change` is asked again with the new content.
 */
export const changeJson = <T>(name: string, start: T, change: (now: T) => T | undefined, { backup = true } = {}) =>
  inTurn(async () => {
    for (let attempt = 1; ; attempt++) {
      const old = await store.read(`${name}.json`);
      const next = change(old ? parse<T>(old.data) : start);
      if (next === undefined) return;
      try {
        await store.write(`${name}.json`, JSON.stringify(next, null, 2), old ? old.version : null);
      } catch (e) {
        if (!(e instanceof Changed) || attempt === ATTEMPTS) throw e;
        await new Promise((r) => setTimeout(r, Math.random() * 80 * attempt));
        continue;
      }
      // It is saved by now. A missing copy of the old version is no reason to say otherwise.
      if (old && backup) await store.keep(name, old.data).catch((e) => console.error("storage: no backup", e?.code ?? e));
      return;
    }
  });

/** Uploaded pictures. Every new picture has a new name, so what is read once stays true. */
export const readMedia = async (name: string) => (await store.read(`media/${name}`, true))?.data;
export const writeMedia = (name: string, data: Uint8Array) => store.write(`media/${name}`, data);
