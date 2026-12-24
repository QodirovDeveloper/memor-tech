/** A file as it was read. `version` tells this very content from any other, where several servers may write. */
export interface Stored {
  data: Uint8Array;
  version?: string;
}

/** A place that keeps files: the disk of the server, or Vercel Blob. Names look like media/work/screen.webp. */
export interface Store {
  /** `forever`: the file never changes, so any cache will do. */
  read(name: string, forever?: boolean): Promise<Stored | undefined>;
  /**
   * Writes a file whole, so nobody ever reads half of it. `over` is the version it replaces, null when there was
   * none; if somebody else was faster, it throws Changed. Without `over` it simply writes.
   */
  write(name: string, data: string | Uint8Array, over?: string | null): Promise<void>;
  /** Puts an old version of a JSON file aside for a while. */
  keep(name: string, data: Uint8Array): Promise<void>;
}

/** Somebody has written the same file in the meantime. */
export class Changed extends Error {}

/** Where an old version goes: backup/projects/2026-12-24T09-30-00-000Z.json */
export const backupName = (name: string) => `backup/${name}/${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
