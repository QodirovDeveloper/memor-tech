"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ArrowOut, ArrowRight, Phone } from "@/components/ui/icons";
import { site } from "@/data/site";
import type { MenuLink } from "@/design/data";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { formatPhone, phoneLink } from "@/lib/contact";
import { LanguageMenu, LanguageRow } from "./LanguageMenu";
import { ThemeToggle } from "./ThemeToggle";

export interface HeaderProps {
  lang: Locale;
  t: Dictionary["header"];
  menu: MenuLink[];
  start: string;
  /** Where the form is */
  contact: string;
  phone?: string;
  profiles: { label: string; href: string }[];
}

/**
 * The bar over the page. At the top it is see-through, further down it takes the ground of the section under it
 * (data-ground) and marks the section that is being read.
 */
export function Header({ lang, t, menu, start, contact, phone, profiles }: HeaderProps) {
  const pathname = usePathname();
  const [ground, setGround] = useState<string>();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // In the constructor the page stands in a window of its own.
    const doc = bar.current!.ownerDocument;
    const view = doc.defaultView!;
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(view.scrollY > 24);
      const under = [...doc.querySelectorAll<HTMLElement>("main[data-ground], main [data-ground], footer[data-ground]")].findLast((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 33 && r.bottom > 33;
      });
      setGround(under?.dataset.ground ?? "base");
      setActive([...doc.querySelectorAll<HTMLElement>("main section[id]")].findLast((el) => el.getBoundingClientRect().top <= view.innerHeight * 0.4)?.id ?? "");
    };
    const onScroll = () => (frame ||= view.requestAnimationFrame(read));
    onScroll();
    view.addEventListener("scroll", onScroll, { passive: true });
    view.addEventListener("resize", onScroll);
    return () => {
      view.cancelAnimationFrame(frame);
      view.removeEventListener("scroll", onScroll);
      view.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const close = () => dialog.current?.close();

  return (
    <header ref={bar} data-ground={ground} data-scrolled={scrolled || undefined} className="site-header" style={{ viewTransitionName: "site-header" }}>
      <div className="wrap site-bar">
        <button type="button" className="-ml-2.5 grid size-11 place-items-center lg:hidden" aria-label={t.open} onClick={() => dialog.current?.showModal()}>
          <svg viewBox="0 0 24 24" className="size-7" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 8.5h18M3 15.5h12" />
          </svg>
        </button>
        <Link href={localePath(lang, "/")} aria-label={`${site.name}, ${t.home}`} className="text-[1.3125rem] max-lg:justify-self-center lg:mr-auto">
          <Logo />
        </Link>
        <nav aria-label={t.main} className="hidden items-center gap-7 lg:flex xl:gap-9">
          {menu.map((m) => (
            <Link key={m.id} href={m.href} className="nav-link" aria-current={m.id === active ? "true" : undefined}>
              {m.name}
            </Link>
          ))}
        </nav>
        {phone && (
          <a href={phoneLink(phone)} className="hidden min-h-11 items-center font-[680] whitespace-nowrap xl:inline-flex">
            {formatPhone(phone)}
          </a>
        )}
        <div className="flex items-center gap-1 max-lg:justify-self-end">
          <LanguageMenu lang={lang} label={t.language} />
          <ThemeToggle label={t.theme} className="max-lg:hidden" />
          {!phone && (
            <Link href={contact} className="btn ml-1.5 min-h-11 px-5 max-lg:hidden" data-look="fill">
              {start}
            </Link>
          )}
        </div>
      </div>

      <dialog ref={dialog} className="menu" data-ground="green" aria-label={t.menu} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="flex min-h-full flex-col">
          <div className="wrap site-bar">
            <button type="button" className="-ml-2.5 grid size-11 place-items-center" aria-label={t.close} onClick={close}>
              <svg viewBox="0 0 24 24" className="size-7" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
            <span className="justify-self-center text-[1.3125rem]">
              <Logo />
            </span>
          </div>
          <nav aria-label={t.menu} className="wrap mt-4">
            <ul className="divide-y divide-black/20 border-y border-black/20">
              {menu.map((m) => (
                <li key={m.id}>
                  <Link href={m.href} onClick={close} className="flex items-center justify-between py-3.5 text-[2rem] leading-tight font-[680] tracking-[-0.035em]">
                    {m.name}
                    <ArrowRight className="size-6" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="wrap mt-auto grid gap-4 pt-8 pb-6">
            {phone && (
              <a href={phoneLink(phone)} className="inline-flex min-h-11 items-center gap-2.5 text-xl font-[680]">
                <Phone className="size-5" />
                {formatPhone(phone)}
              </a>
            )}
            <Link href={contact} onClick={close} className="btn w-full" data-look="fill" data-large>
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
