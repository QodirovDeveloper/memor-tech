"use server";

import { refresh, revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Contacts } from "@/data/site";
import type { Design } from "@/design/types";
import { inquiryStatuses, type InquiryStatus } from "@/lib/contact";
import { idOf, missing, type Entry, type Kind, type Lists } from "@/lib/publish";
import { slugify } from "@/lib/texts";
import { checkContacts, checkMember, checkProject, checkTestimonial, type Errors } from "@/server/check";
import { checkDesign } from "@/server/check-design";
import { changeContent, CONTENT_TAG } from "@/server/content";
import { getVersions, keepVersion } from "@/server/versions";
import { changeInquiry, removeInquiry } from "@/server/inquiries";
import { limiter, visitor } from "@/server/limit";
import { isAdmin, requireAdmin, signIn, signOut } from "@/server/session";

/* Every function here can be called by anyone who knows its address, so each one checks the session first. */

/* ---------- Signing in ---------- */

const tooManyFromOne = limiter(5, 10);
const tooManyAtAll = limiter(100, 10);

export async function login(_: string, form: FormData) {
  if (tooManyFromOne(visitor(await headers())) || tooManyAtAll("all")) return "Juda koʻp urinish. 10 daqiqadan keyin qayta kiring.";
  if (!(await signIn(String(form.get("password") ?? "")))) return "Parol notoʻgʻri.";
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

/* ---------- Projects, team, testimonials ---------- */

export type SaveResult<T> =
  | { value: T }
  /** Wrong fields, by name */
  | { errors: Errors }
  /** Empty fields that have to be filled before publishing */
  | { missing: string[] }
  | { problem: "session" | "conflict" | "gone" | "disk" };

type Check = (input: unknown) => { value: Record<string, unknown> & { name: string; hidden?: boolean }; errors: Errors };
const checks: Record<Kind, Check> = { projects: checkProject, team: checkMember, testimonials: checkTestimonial };
const need = missing as Record<Kind, (e: Entry) => string[]>;

/** All pages of the site are made anew at their next visit. */
const renewSite = () => {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
};

/** An address that no other entry has. "new" is the page where entries are made. */
function freeId(name: string, taken: string[]) {
  const base = slugify(name) || "nomsiz";
  for (let n = 1; ; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    if (id !== "new" && !taken.includes(id)) return id;
  }
}

/** Saves an entry, or adds it when `id` is null. `force` replaces what somebody else has saved in the meantime. */
export async function saveEntry<K extends Kind>(kind: K, id: string | null, input: Lists[K], force = false): Promise<SaveResult<Lists[K]>> {
  if (!(await isAdmin())) return { problem: "session" };
  const { value, errors } = checks[kind](input);
  if (Object.keys(errors).length) return { errors };
  if (!value.hidden) {
    const empty = need[kind](value as unknown as Entry);
    if (empty.length) return { missing: empty };
  }
  let result = { problem: "gone" } as SaveResult<Lists[K]>;
  try {
    await changeContent(kind, (content) => {
      const list = content as Entry[];
      const now = list.find((e) => idOf(e) === id);
      if (id && !now) return undefined;
      if (now && !force && now.updated !== input?.updated) {
        result = { problem: "conflict" };
        return undefined;
      }
      const name = id ?? freeId(value.name, list.map(idOf));
      const entry = { [kind === "projects" ? "slug" : "id"]: name, ...value, updated: new Date().toISOString() } as unknown as Entry;
      result = { value: entry as Lists[K] };
      return (now ? list.map((e) => (e === now ? entry : e)) : [...list, entry]) as typeof content;
    });
  } catch (e) {
    return { problem: notSaved(e) };
  }
  if ("value" in result) renewSite();
  return result;
}

/** Short answers of the lists: nothing when all is well, otherwise the words to show */
type Answer = string | undefined;

const DISK = "Saqlanmadi: omborga yozib boʻlmadi.";
const notSaved = (e: unknown) => {
  console.error("admin: not saved", (e as NodeJS.ErrnoException)?.code ?? e);
  return "disk" as const;
};

async function changeList(kind: Kind, change: (list: Entry[]) => Entry[] | undefined): Promise<Answer> {
  await requireAdmin();
  try {
    await changeContent(kind, (content) => change(content as Entry[]) as typeof content | undefined);
  } catch (e) {
    notSaved(e);
    return DISK;
  }
  renewSite();
}

export async function publishEntry(kind: Kind, id: string, on: boolean): Promise<Answer> {
  let empty: string[] = [];
  const answer = await changeList(kind, (list) =>
    list.map((e) => {
      if (idOf(e) !== id) return e;
      empty = on ? need[kind](e) : [];
      return empty.length ? e : { ...e, hidden: on ? undefined : true, updated: new Date().toISOString() };
    }),
  );
  return answer ?? (empty.length ? `Avval toʻldiring: ${empty.join(", ")}.` : undefined);
}

/** Puts an entry one place up (-1) or down (1). */
export const moveEntry = async (kind: Kind, id: string, by: -1 | 1): Promise<Answer> =>
  changeList(kind, (list) => {
    const from = list.findIndex((e) => idOf(e) === id);
    const to = from + (by < 0 ? -1 : 1);
    if (from < 0 || !list[to]) return undefined;
    const next = [...list];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });

export const removeEntry = async (kind: Kind, id: string): Promise<Answer> => changeList(kind, (list) => list.filter((e) => idOf(e) !== id));

/* ---------- Contacts ---------- */

export async function saveContacts(input: Contacts): Promise<SaveResult<Contacts>> {
  if (!(await isAdmin())) return { problem: "session" };
  const { value, errors } = checkContacts(input);
  if (Object.keys(errors).length) return { errors };
  try {
    await changeContent("contacts", () => value);
  } catch (e) {
    return { problem: notSaved(e) };
  }
  renewSite();
  return { value };
}

/* ---------- The pages, from the constructor ---------- */

/** The order in which projects and people are shown, by their ids */
export interface Order {
  projects: string[];
  team: string[];
}

/** Known ids in the given order, everything else behind them. Undefined when nothing moves. */
function ordered<T extends Entry>(list: T[], ids: string[]) {
  const place = (e: T) => (ids.includes(idOf(e)) ? ids.indexOf(idOf(e)) : ids.length);
  // Hidden entries are not in the constructor. Each stays behind the one it followed.
  let last = -1;
  const keys = list.map((e) => (last = ids.includes(idOf(e)) ? place(e) : last));
  const next = list.map((e, i) => ({ e, key: keys[i], i })).sort((a, b) => a.key - b.key || a.i - b.i);
  return next.every(({ i }, k) => i === k) ? undefined : next.map(({ e }) => e);
}

/** Puts the pages of the constructor on the site. The version they replace is kept. */
export async function publishDesign(input: Design, order: Order, force = false): Promise<SaveResult<Design>> {
  if (!(await isAdmin())) return { problem: "session" };
  const { value, errors } = checkDesign(input);
  if (Object.keys(errors).length) return { errors };
  if (!value.pages.home.length) return { problem: "gone" };
  let result = { problem: "conflict" } as SaveResult<Design>;
  let old: Design | undefined;
  try {
    await changeContent("design", (now) => {
      if (!force && now.updated !== input?.updated) return undefined;
      const next: Design = { ...value, updated: new Date().toISOString() };
      old = now.updated ? now : undefined;
      result = { value: next };
      return next;
    });
    if ("value" in result) {
      if (old) await keepVersion(old).catch((e) => console.error("admin: version not kept", e?.code ?? e));
      const ids = (list: unknown) => (Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : []);
      await changeContent("projects", (list) => ordered(list, ids(order?.projects)));
      await changeContent("team", (list) => ordered(list, ids(order?.team)));
    }
  } catch (e) {
    return { problem: notSaved(e) };
  }
  if ("value" in result) renewSite();
  return result;
}

/** What was on the site before, the newest first */
export async function readVersions(): Promise<Design[]> {
  await requireAdmin();
  return getVersions();
}

/* ---------- Inquiries ---------- */

async function change(job: () => Promise<unknown>): Promise<Answer> {
  await requireAdmin();
  try {
    await job();
  } catch (e) {
    notSaved(e);
    return DISK;
  }
  refresh();
}

export const setStatus = async (id: string, status: InquiryStatus): Promise<Answer> =>
  change(async () => {
    if (inquiryStatuses.includes(status)) await changeInquiry(id, { status });
  });

export const setNote = async (id: string, note: string): Promise<Answer> => change(() => changeInquiry(id, { note: String(note).trim().slice(0, 4000) }));

export const deleteInquiry = async (id: string): Promise<Answer> => change(() => removeInquiry(String(id)));
