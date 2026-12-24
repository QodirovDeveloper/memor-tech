import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { backupName, type Store } from "./store";

/** Old versions of each JSON file that are kept */
const KEEP = 40;

const place = (name: string) => path.join(/* turbopackIgnore: true */ path.resolve(/* turbopackIgnore: true */ process.env.STORAGE_DIR || "storage"), name);
const codeOf = (e: unknown) => (e as NodeJS.ErrnoException | undefined)?.code ?? "";

/** Writes next to the old file and then takes its place. */
async function write(name: string, data: string | Uint8Array) {
  const file = place(name);
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, data);
  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(temp, file);
    } catch (e) {
      // Windows refuses for a moment while someone is reading the old file.
      if (attempt > 5 || !["EPERM", "EBUSY", "EACCES"].includes(codeOf(e))) {
        await rm(temp, { force: true });
        throw e;
      }
      await new Promise((r) => setTimeout(r, 40 * attempt));
    }
  }
}

/** One folder outside the code. A new version of the site never touches it, and a copy of it is a full backup. */
export const disk: Store = {
  read: (name) =>
    readFile(place(name)).then(
      (data) => ({ data }),
      (e) => {
        if (codeOf(e) === "ENOENT") return undefined;
        throw e;
      },
    ),
  write,
  async keep(name, data) {
    await write(backupName(name), data);
    const folder = place(`backup/${name}`);
    const old = (await readdir(folder)).sort().slice(0, -KEEP);
    await Promise.all(old.map((f) => rm(path.join(folder, f), { force: true })));
  },
};
