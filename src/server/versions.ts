import "server-only";
import type { Design } from "@/design/types";
import { changeJson, readJson } from "./storage";

/** The last published versions of the pages, for going back in the constructor */
const NAME = "design-versions";
const KEEP = 8;

export const getVersions = async () => (await readJson<Design[]>(NAME)) ?? [];
export const keepVersion = (old: Design) => changeJson<Design[]>(NAME, [], (list) => [old, ...list.filter((d) => d.updated !== old.updated)].slice(0, KEEP), { backup: false });
