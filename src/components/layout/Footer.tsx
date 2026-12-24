import Link from "next/link";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { getServices } from "@/data/services";
import { nav, site, socials } from "@/data/site";
import { Logo } from "@/components/brand/Logo";
import { ArrowOut } from "@/components/ui/icons";
import { getContacts } from "@/server/content";

const item = "inline-flex min-h-9 items-center gap-1.5 text-mist transition-colors hover:text-white";

export async function Footer({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const services = getServices(lang);
  const contacts = await getContacts();
  return (
    <footer data-ground="night" className="bg-night pb-8 text-white">
      <div className="wrap">
        <div className="foot grid grid-cols-2 gap-x-6 gap-y-12 pt-12 md:grid-cols-12 md:pt-16">
          <div className="col-span-2 md:col-span-12 lg:col-span-5">
            <Link href={localePath(lang, "/")} aria-label={`${site.name}, ${t.header.home}`} className="inline-block text-[2.25rem]">
              <Logo />
            </Link>
          </div>
          <nav aria-label={t.footer.company} className="md:col-span-3 lg:col-span-2">
            <h2 className="font-[600]">{t.footer.company}</h2>
            <ul className="mt-3">
              {nav.map((id) => (
                <li key={id}>
                  <Link href={localePath(lang, `/#${id}`)} className={item}>
                    {t.nav[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3 lg:col-span-2">
            <h2 className="font-[600]">{t.nav.contact}</h2>
            <ul className="mt-3">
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
            </ul>
          </div>
          <nav aria-label={t.services.title} className="col-span-2 md:col-span-6 lg:col-span-3">
            <h2 className="font-[600]">{t.services.title}</h2>
            <ul className="mt-3">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={localePath(lang, `/#${s.id}`)} className={item}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="type-note mt-14 flex flex-wrap justify-between gap-x-8 gap-y-2 text-mist">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <p>{t.footer.place}</p>
        </div>
      </div>
    </footer>
  );
}
