"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { login } from "@/app/admin/actions";
import { buttonClass } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/icons";
import { never } from "./drafts";

export function LoginForm() {
  const [error, submit, busy] = useActionState(login, "");
  const [shown, setShown] = useState(false);
  // Without https the browser drops the session cookie, and signing in would seem to do nothing.
  const secure = useSyncExternalStore(never, () => isSecureContext, () => true);
  return (
    <form action={submit}>
      {!secure && <p className="mb-6 border-l-2 border-alarm pl-4 text-alarm">Bu manzil https emas. Panelga faqat https orqali kiriladi.</p>}
      <div className="flex items-baseline justify-between gap-4 pb-2">
        <label htmlFor="password" className="font-[560]">
          Parol
        </label>
        <button type="button" onClick={() => setShown(!shown)} className="link type-note -my-3 py-3 text-slate">
          {shown ? "Yashirish" : "Koʻrsatish"}
        </button>
      </div>
      <input
        id="password"
        name="password"
        type={shown ? "text" : "password"}
        required
        autoFocus
        autoComplete="current-password"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby="password-error"
        className="input"
      />
      <p id="password-error" role="alert" className="type-note mt-2 text-alarm empty:hidden">
        {error}
      </p>
      <button type="submit" disabled={busy} className={buttonClass("green", "mt-6 w-full disabled:opacity-60")}>
        {busy ? "Tekshirilmoqda…" : "Kirish"}
        {!busy && <ArrowRight />}
      </button>
    </form>
  );
}
