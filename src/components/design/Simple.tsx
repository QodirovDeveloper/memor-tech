import Image from "next/image";
import { markPaths } from "@/components/brand/Logo";
import { ArrowDown, ArrowOut, ArrowRight, Mail, Phone, Telegram } from "@/components/ui/icons";
import { telegramUrl } from "@/data/site";
import { say } from "@/design/data";
import type { ItemOf, MarkItem } from "@/design/types";
import { formatPhone, phoneLink } from "@/lib/contact";
import { Go } from "./Go";
import { textAt, type Look } from "./look";

export function TextView({ item: i, look }: { item: ItemOf<"text">; look: Look }) {
  const Tag = i.tag;
  return (
    <Tag id={i.tag === "p" ? undefined : i.id} className="txt" data-size={i.size} data-tone={i.tone} data-align={i.align} data-bold={i.bold ? "" : undefined} data-caps={i.caps ? "" : undefined} {...textAt(look, "text")}>
      {say(i.text, look.data.lang)}
    </Tag>
  );
}

const icons = { out: ArrowOut, right: ArrowRight, down: ArrowDown, phone: Phone };

export function ButtonView({ item: i, look }: { item: ItemOf<"button">; look: Look }) {
  const Icon = i.icon === "none" ? undefined : icons[i.icon];
  return (
    <Go look={look} href={i.href} className="btn" data-look={i.look} data-large={i.large ? "" : undefined} data-icon={Icon ? "" : undefined}>
      <span {...textAt(look, "text")}>{say(i.text, look.data.lang)}</span>
      {Icon && (
        <span className="btn-icon">
          <Icon className="size-4.5" />
        </span>
      )}
    </Go>
  );
}

export function PictureView({ item: i, look }: { item: ItemOf<"image">; look: Look }) {
  const phone = i.phone ? Math.ceil((i.phone.w / 8) * 100) : 100;
  return (
    <span className="pic" data-shape={i.shape} data-grey={i.grey ? "" : undefined}>
      {i.src && <Image src={i.src} alt={say(i.alt, look.data.lang) ?? ""} fill sizes={`(max-width: 1023px) ${phone}vw, ${Math.ceil((i.at.w / 24) * 94)}vw`} quality={85} draggable={false} />}
    </span>
  );
}

export function MarkView({ look }: { look: MarkItem["look"] }) {
  return (
    <span className="mark" data-look={look} aria-hidden>
      <svg viewBox="356 338 728 653">
        {markPaths.map((d, i) => (
          <path key={d} d={d} className={i ? "mark-t" : "mark-m"} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </span>
  );
}

export const TotalView = ({ value, label }: { value: number; label: string }) => (
  <p className="total">
    <b>{value}</b> <span>{label}</span>
  </p>
);

/** Every way to reach the team, from the contacts in the panel */
export function LinksView({ item: i, look }: { item: ItemOf<"links">; look: Look }) {
  const { phone, telegram, email } = look.data.contacts;
  const list = [
    phone && { href: phoneLink(phone), text: formatPhone(phone), Icon: Phone },
    telegram && { href: telegramUrl(telegram), text: `@${telegram}`, Icon: Telegram },
    email && { href: `mailto:${email}`, text: email, Icon: Mail },
  ].filter((l) => !!l);
  return (
    <ul className="links" data-align={i.align}>
      {list.map(({ href, text, Icon }) => (
        <li key={href}>
          <Go look={look} href={href} className="links-item">
            <Icon className="size-5 text-(--accent)" />
            {text}
          </Go>
        </li>
      ))}
    </ul>
  );
}
