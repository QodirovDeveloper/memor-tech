"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { nav, site } from "@/data/site";
import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { ArrowOut } from "@/components/ui/icons";
import { LanguageMenu, LanguageRow } from "./LanguageMenu";
import { ThemeToggle } from "./ThemeToggle";

type Ground = "paper" | "night" | "green";

interface Props {
  lang: Locale;
  t: Dictionary["header"];
  names: Dictionary["nav"];
  start: string;
  profiles: { label: string; href: string }[];
}

/**
 * Sticky bar. It takes the ground of the section underneath (data-ground on sections) and marks the
 * section being read in the navigation.
 */
export function Header({ lang, t, names, start, profiles }: Props) {
  const pathname = usePathname();
  const [ground, setGround] = useState<Ground>("paper");
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const parts = [...document.querySelectorAll<HTMLElement>("main[data-ground], main [data-ground], footer[data-ground]")];
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(scrollY > 8);
      const under = parts.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 33 && r.bottom > 33;
      });
      // The innermost match wins: a stage inside a section has its own ground.
      setGround((under.at(-1)?.dataset.ground as Ground) ?? "paper");
      setActive(sections.findLast((el) => el.getBoundingClientRect().top <= innerHeight * 0.4)?.id ?? "");
    };
    const onScroll = () => (frame ||= requestAnimationFrame(read));
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const close = () => menu.current?.close();
  const to = (id: string) => localePath(lang, `/#${id}`);

  return (
    <header data-ground={ground} data-scrolled={scrolled || undefined} className="site-header sticky top-0 z-50" style={{ viewTransitionName: "site-header" }}>
      <div className="wrap flex h-16 items-center justify-between gap-5 md:h-[4.5rem]">
        <Link href={localePath(lang, "/")} aria-label={`${site.name}, ${t.home}`} className="text-[1.3125rem]">
          <Logo />
        </Link>
        <nav aria-label={t.main} className="hidden items-center gap-6 lg:flex xl:gap-8">
          {nav.map((id) => (
            <Link key={id} href={to(id)} className="nav-link font-[540]" aria-current={id === active ? "true" : undefined}>
              {names[id]}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <LanguageMenu lang={lang} label={t.language} />
          <ThemeToggle label={t.theme} className="max-sm:hidden" />
          <Link href={to("contact")} className={buttonClass("solid", "ml-2 max-sm:hidden", "sm")}>
            {start}
          </Link>
          <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-label={t.open} onClick={() => menu.current?.showModal()}>
            <svg viewBox="0 0 24 24" className="size-7" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M3 8.5h18M3 15.5h18" />
            </svg>
          </button>
        </div>
      </div>

      <dialog ref={menu} className="menu" data-ground="green" aria-label={t.menu} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="flex min-h-full flex-col">
          <div className="wrap flex h-16 items-center justify-between md:h-[4.5rem]">
            <span className="text-[1.3125rem]">
              <Logo />
            </span>
            <button type="button" className="-mr-2 grid size-11 place-items-center" aria-label={t.close} onClick={close}>
              <svg viewBox="0 0 24 24" className="size-7" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label={t.menu} className="wrap mt-4">
            <ul className="divide-y divide-black/20 border-y border-black/20">
              {nav.map((id) => (
                <li key={id}>
                  <Link href={to(id)} onClick={close} className="type-display block py-3.5">
                    {names[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="wrap mt-auto grid gap-4 pt-8 pb-6">
            <Link href={to("contact")} onClick={close} className={buttonClass("solid", "w-full")}>
              {start}
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-x-6">
              <LanguageRow lang={lang} label={t.language} onChoose={close} />
              <ThemeToggle label={t.theme} />
            </div>
            <ul className="flex flex-wrap gap-x-6 border-t border-black/20 pt-2">
              {profiles.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1.5">
                    {s.label}
                    <ArrowOut />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </header>
  );
}
