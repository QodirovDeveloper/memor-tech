import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { ArrowOut } from "@/components/ui/icons";
import { site, socials, type Contacts } from "@/data/site";
import type { MenuLink } from "@/design/data";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { formatPhone, phoneLink } from "@/lib/contact";

export interface FooterProps {
  lang: Locale;
  t: Dictionary["footer"];
  home: string;
  menu: MenuLink[];
  services: { id: string; name: string }[];
  contacts: Contacts;
  year: number;
}

const item = "inline-flex min-h-9 items-center gap-1.5 text-(--quiet) transition-colors hover:text-(--on)";

/** The end of every page. The menu and the services in it come from the sections of the home page. */
export function Footer({ lang, t, home, menu, services, contacts, year }: FooterProps) {
  return (
    <footer data-ground="deep" className="sec foot">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-12 lg:col-span-4">
            <Link href={localePath(lang, "/")} aria-label={`${site.name}, ${home}`} className="inline-block text-[2rem]">
              <Logo />
            </Link>
            <p className="mt-3 text-(--quiet)">{t.place}</p>
          </div>
          <Column title={t.company} className="md:col-span-3 lg:col-span-2">
            {menu.map((m) => (
              <li key={m.id}>
                <Link href={m.href} className={item}>
                  {m.name}
                </Link>
              </li>
            ))}
          </Column>
          {services.length > 0 && (
            <Column title={t.services} className="max-md:order-last max-md:col-span-2 md:col-span-5 lg:col-span-3">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={localePath(lang, `/#${s.id}`)} className={item}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </Column>
          )}
          <Column title={t.contact} className="md:col-span-4 lg:col-span-3">
            {contacts.phone && (
              <li>
                <a href={phoneLink(contacts.phone)} className={item}>
                  {formatPhone(contacts.phone)}
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${contacts.email}`} className={item}>
                Email
              </a>
            </li>
            {socials(contacts).map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className={item}>
                  {s.label}
                  <ArrowOut className="opacity-60" />
                </a>
              </li>
            ))}
          </Column>
        </div>
        <p className="type-note mt-10 border-t border-(--hair) pt-6 text-(--quiet)">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}

const Column = ({ title, className, children }: { title: string; className: string; children: ReactNode }) => (
  <div className={className}>
    <h2 className="font-[640]">{title}</h2>
    <ul className="mt-2.5">{children}</ul>
  </div>
);
