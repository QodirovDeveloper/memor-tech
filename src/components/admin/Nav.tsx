"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ArrowOut } from "@/components/ui/icons";
import { At, Inbox, Layout, Leave, People, Quote, Screens } from "./icons";

const tabs = [
  { href: "/admin", name: "Dizayn", Icon: Layout },
  { href: "/admin/inquiries", name: "Soʻrovlar", Icon: Inbox },
  { href: "/admin/projects", name: "Loyihalar", Icon: Screens },
  { href: "/admin/team", name: "Jamoa", Icon: People },
  { href: "/admin/testimonials", name: "Fikrlar", Icon: Quote },
  { href: "/admin/contacts", name: "Aloqa", Icon: At },
];

/**
 * A dark column on computers. On phones it is a bar at the top, with the tabs at the bottom of the screen. Beside
 * the constructor (`slim`) it takes as little room as it can.
 */
export function Nav({ fresh, slim }: { fresh: number; slim?: boolean }) {
  const path = usePathname();
  return (
    <header data-ground="night" data-slim={slim || undefined} className="nav flex items-center justify-between bg-night px-5 text-white max-lg:h-14 lg:sticky lg:top-0 lg:h-svh lg:flex-col lg:items-stretch lg:justify-start lg:px-6 lg:py-7">
      <Link href="/admin" aria-label="MemorTech, boshqaruv paneli" className="nav-logo flex min-h-11 items-center text-[1.1875rem] lg:text-[1.3125rem]">
        <Logo />
      </Link>
      <nav aria-label="Boʻlimlar" className="tabs max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:border-t max-lg:border-seam max-lg:bg-night lg:mt-12">
        <ul className="grid max-lg:grid-cols-6">
          {tabs.map(({ href, name, Icon }) => {
            const here = href === "/admin" ? path === href : path.startsWith(href);
            const count = href === "/admin/inquiries" ? fresh : 0;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={here ? "page" : undefined}
                  className="tab flex items-center max-lg:h-16 max-lg:flex-col max-lg:justify-center max-lg:gap-1 max-lg:text-[0.75rem] max-lg:tracking-normal lg:min-h-12 lg:gap-3.5 lg:font-[520]"
                >
                  <span className="relative">
                    <Icon className="size-6" />
                    {count > 0 && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full border-2 border-night bg-green lg:hidden" />}
                  </span>
                  {name}
                  {count > 0 && (
                    <span className="nav-count ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-green px-1.5 text-[0.875rem] font-[640] text-black tabular-nums max-lg:sr-only">
                      {count}
                      <span className="sr-only"> ta yangi</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="nav-end flex items-center max-lg:-mr-2.5 lg:mt-auto lg:-mx-2.5 lg:justify-between lg:border-t lg:border-seam lg:pt-3">
        <a href="/" target="_blank" className="inline-flex min-h-11 items-center gap-1.5 px-2.5 text-mist transition-colors hover:text-white">
          Sayt
          <ArrowOut />
        </a>
        <div className="flex">
          <ThemeToggle label="Rangni almashtirish" className="text-mist transition-colors hover:text-white" />
          <form action={logout}>
            <button type="submit" aria-label="Chiqish" className="grid size-11 place-items-center text-mist transition-colors hover:text-white">
              <Leave className="size-5.5" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
