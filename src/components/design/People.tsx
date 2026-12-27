import Image from "next/image";
import type { CSSProperties } from "react";
import { NoPortrait } from "@/components/team/NoPortrait";
import { ArrowOut } from "@/components/ui/icons";
import type { Member } from "@/data/team";
import type { ItemOf } from "@/design/types";
import { Go } from "./Go";
import type { Look } from "./look";

export function People({ item: i, look }: { item: ItemOf<"team">; look: Look }) {
  const Title = `h${look.level ?? 3}` as const;
  const share = Math.ceil(((i.at.w / 24) * 94) / i.columns);
  return (
    <ul className="people" data-cols={i.columns} style={{ "--cols": i.columns } as CSSProperties}>
      {look.data.team.map((m) => (
        <li key={m.id} className="member" data-part={look.edit ? m.id : undefined}>
          <div data-shape={i.shape} data-photo>
            <Portrait member={m} note={look.data.t.team.portrait} sizes={`(max-width: 639px) ${i.columns > 1 ? 46 : 92}vw, (max-width: 1023px) 46vw, ${share}vw`} />
          </div>
          <Title className="card-title mt-5">{m.name}</Title>
          <p className="mt-0.5 font-[560] text-(--accent)">{m.role}</p>
          <p className="mt-2.5 max-w-[28em]">{m.bio}</p>
          <p className="type-note mt-2.5 text-(--quiet)">{m.tech.join(", ")}</p>
          <Profiles member={m} look={look} />
        </li>
      ))}
    </ul>
  );
}

function Portrait({ member: m, note, sizes }: { member: Member; note: string; sizes: string }) {
  if (m.photo)
    return (
      <div className="portrait">
        <Image src={m.photo} alt={m.name} fill sizes={sizes} quality={85} draggable={false} />
      </div>
    );
  return <NoPortrait note={note} />;
}

function Profiles({ member: m, look }: { member: Member; look: Look }) {
  const names = { github: "GitHub", linkedin: "LinkedIn", telegram: "Telegram", site: look.data.t.team.site };
  const links = (["github", "linkedin", "telegram", "site"] as const).flatMap((k) => (m.links[k] ? [{ label: names[k], href: m.links[k] }] : []));
  if (links.length === 0) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-x-5">
      {links.map((l) => (
        <li key={l.label}>
          <Go look={look} href={l.href} aria-label={`${m.name}, ${l.label}`} className="link inline-flex min-h-11 items-center gap-1.5 font-[580]">
            {l.label}
            <ArrowOut className="opacity-60" />
          </Go>
        </li>
      ))}
    </ul>
  );
}
