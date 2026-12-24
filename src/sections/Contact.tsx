import { getDictionary, type Locale } from "@/i18n";
import { telegramUrl } from "@/data/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowOut } from "@/components/ui/icons";
import { getContacts } from "@/server/content";

export async function Contact({ lang }: { lang: Locale }) {
  const { contact: t } = getDictionary(lang);
  const { email, telegram } = await getContacts();
  return (
    <section id="contact" aria-labelledby="contact-title" data-ground="night" className="section-y bg-night text-white">
      <div className="wrap">
        <h2 id="contact-title" className="type-hero rise -ml-[0.04em] text-balance">
          {t.title}
        </h2>
        <div className="mt-[clamp(2.25rem,4.5vw,5rem)] grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="type-lead max-w-[20em]">{t.text}</p>
            <ul className="mt-6 space-y-1">
              <li>
                <a href={`mailto:${email}`} className="link type-title inline-flex min-h-11 items-center [overflow-wrap:anywhere]">
                  {email}
                </a>
              </li>
              {telegram && (
                <li>
                  <a href={telegramUrl(telegram)} target="_blank" rel="noopener noreferrer" aria-label={`Telegram @${telegram}`} className="link type-title inline-flex min-h-11 items-center gap-2">
                    @{telegram}
                    <ArrowOut />
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm lang={lang} t={t.form} email={email} telegram={telegram} />
          </div>
        </div>
      </div>
    </section>
  );
}
