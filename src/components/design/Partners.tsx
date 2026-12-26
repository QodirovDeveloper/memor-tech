import type { CSSProperties } from "react";
import type { ItemOf, Partner } from "@/design/types";
import { Go } from "./Go";
import type { Look } from "./look";

/** Logos of companies, all in one colour. One without a logo is written in letters. */
export function Partners({ item: i, look }: { item: ItemOf<"partners">; look: Look }) {
  if (i.partners.length === 0) return look.edit ? <p className="empty">Hamkorlar roʻyxati boʻsh.</p> : null;
  return (
    <ul className="partners" data-look={i.look} data-cols={i.columns} style={{ "--cols": i.columns } as CSSProperties}>
      {i.partners.map((p) => (
        <li key={p.id} className="partner" data-own={p.color ? "" : undefined} data-part={look.edit ? p.id : undefined} style={{ "--own": p.ground ?? "#ffffff" } as CSSProperties}>
          {p.href ? (
            <Go look={look} href={p.href} aria-label={p.name} className="partner-link">
              <Sign partner={p} />
            </Go>
          ) : (
            <Sign partner={p} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** In one colour with the others. Under the pointer it gets its own colours back, on the ground it was made for. */
const Sign = ({ partner: { name, logo, color } }: { partner: Partner }) =>
  logo ? (
    <span role="img" aria-label={name} className="partner-logo" data-color={color ? "" : undefined} style={{ "--logo": `url("${logo}")` } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a few KB, already in its final size */}
      {color && <img src={color} alt="" loading="lazy" draggable={false} />}
    </span>
  ) : (
    <span className="partner-name">{name}</span>
  );
