import Image from "next/image";
import { getDictionary, type Dictionary, type Locale } from "@/i18n";
import type { Member } from "@/data/team";
import { ArrowOut } from "@/components/ui/icons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getTeam } from "@/server/content";
import { PortraitDrawing } from "@/components/team/PortraitDrawing";

type T = Dictionary["team"];

/** Columns for the number of people: 2 to 4 in a row, five or more in a grid of three or four. Two stand apart, so a portrait and its name fit on one screen. */
const columns = (n: number) => {
  if (n === 2) return "sm:grid-cols-2 lg:gap-x-[16.66%]";
  if (n === 3) return "sm:grid-cols-2 md:grid-cols-3";
  return n === 5 || n === 6 || n === 9 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
};

export async function Team({ lang }: { lang: Locale }) {
  const { team: t } = getDictionary(lang);
  const team = await getTeam(lang);
  if (team.length === 0) return null;
  return (
    <section id="team" aria-labelledby="team-title" data-ground="paper" className="section-y">
      <div className="wrap">
        <SectionTitle id="team-title">{t.title}</SectionTitle>
        {team.length === 1 ? (
          <Feature member={team[0]} t={t} />
        ) : (
          <ul className={`mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-x-6 gap-y-14 ${columns(team.length)}`}>
            {team.map((m) => (
              <li key={m.id} className="member">
                <Portrait member={m} t={t} sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 30vw" />
                <h3 className="type-title mt-5">{m.name}</h3>
                <p className="mt-0.5 text-slate">{m.role}</p>
                <p className="mt-3 max-w-[28em]">{m.bio}</p>
                <Details member={m} t={t} className="mt-3" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** One person gets the whole width. */
function Feature({ member: m, t }: { member: Member; t: T }) {
  const [first, ...rest] = m.name.split(" ");
  return (
    <div className="member mt-[clamp(2.25rem,4.5vw,4.5rem)] grid gap-x-6 gap-y-8 md:grid-cols-12">
      <div className="md:col-span-6 lg:col-span-5">
        <Portrait member={m} t={t} sizes="(max-width: 767px) 90vw, 42vw" />
      </div>
      <div className="flex flex-col justify-between gap-10 md:col-span-6 lg:col-start-7">
        <div>
          <h3 className="type-display">
            {first} <br />
            {rest.join(" ")}
          </h3>
          <p className="type-lead mt-3 text-slate">{m.role}</p>
        </div>
        <div>
          <p className="type-headline max-w-[15em]">{m.bio}</p>
          <Details member={m} t={t} className="mt-7" />
        </div>
      </div>
    </div>
  );
}

function Portrait({ member: m, t, sizes }: { member: Member; t: T; sizes: string }) {
  if (m.photo) {
    return (
      <div className="portrait">
        <Image src={m.photo} alt={m.name} fill sizes={sizes} quality={85} />
      </div>
    );
  }
  // No photo yet: a drawing in its place
  return (
    <div className="portrait draft text-black">
      <PortraitDrawing />
      <p className="type-note absolute top-4 left-4">{t.portrait}</p>
    </div>
  );
}

function Details({ member: m, t, className }: { member: Member; t: T; className: string }) {
  const names = { github: "GitHub", linkedin: "LinkedIn", telegram: "Telegram", site: t.site };
  const links = (["github", "linkedin", "telegram", "site"] as const).flatMap((k) => (m.links[k] ? [{ label: names[k], href: m.links[k] }] : []));
  return (
    <div className={className}>
      <p className="text-slate">{m.tech.join(", ")}</p>
      {links.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${m.name}, ${l.label}`} className="link inline-flex min-h-11 items-center gap-1.5 font-[580] text-leaf">
                {l.label}
                <ArrowOut />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
