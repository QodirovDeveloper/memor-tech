/**
 * Unsaved text stays in this browser until it is saved: a phone may close the page at any moment, and a
 * session may end. The names are "projects/smeta", "team/new", "contacts".
 */
const KEY = "memortech-admin:";

const quietly = <T,>(job: () => T) => {
  try {
    return job();
  } catch {
    // Storage is off or full: only this protection is missing.
    return undefined;
  }
};

export const readDraft = (name: string) => quietly(() => localStorage.getItem(KEY + name)) ?? null;
export const keepDraft = (name: string, draft: object) => quietly(() => localStorage.setItem(KEY + name, JSON.stringify(draft)));
export const forgetDraft = (name: string) => quietly(() => localStorage.removeItem(KEY + name));

/** For useSyncExternalStore: read again with every render, nobody else changes it. */
export const never = () => () => undefined;
