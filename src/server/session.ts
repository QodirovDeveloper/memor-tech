import "server-only";
import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * The admin panel has one password, ADMIN_PASSWORD. Signing in leaves a signed cookie with the day it ends.
 * The signature is made with the password, so changing the password signs everybody out.
 */
const COOKIE = "memortech-admin";
const DAYS = 30;
const SHORTEST = 10;

const password = () => process.env.ADMIN_PASSWORD?.trim() ?? "";
export const passwordIsSet = () => password().length >= SHORTEST;

let key: { from: string; value: Buffer } | undefined;

/** scrypt is slow on purpose: a stolen cookie does not help to guess the password. */
function signature(text: string) {
  const from = password();
  if (key?.from !== from) key = { from, value: scryptSync(from, "memortech-admin", 32) };
  return createHmac("sha256", key.value).update(text).digest("base64url");
}

const digest = (text: string) => createHash("sha256").update(text).digest();
/** Takes the same time for any difference */
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export async function isAdmin() {
  const [end, signed] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(end && signed) && passwordIsSet() && Number(end) > Date.now() && same(signed, signature(end));
}

/** The first line of every page and action of the panel */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function signIn(given: string) {
  if (!passwordIsSet() || !same(given.trim(), password())) return false;
  const end = String(Date.now() + DAYS * 86_400_000);
  const store = await cookies();
  store.set(COOKIE, `${end}.${signature(end)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: DAYS * 86_400 });
  return true;
}

export const signOut = async () => (await cookies()).delete({ name: COOKIE, path: "/admin" });
