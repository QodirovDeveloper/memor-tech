import Link from "next/link";
import type { ComponentProps } from "react";
import { hrefOn } from "@/design/data";
import type { Look } from "./look";

/** A link to a section, a page or another site. In the constructor it leads nowhere. */
export function Go({ look, href, ...rest }: { look: Look; href: string } & Omit<ComponentProps<"a">, "href">) {
  const to = href === "#contact" && !look.sections.some((s) => s.id === "contact") ? look.form : hrefOn(look.page, look.sections, look.data.lang, href);
  if (look.edit) return <a href={to} {...rest} />;
  if (/^https?:/.test(to)) return <a href={to} target="_blank" rel="noopener noreferrer" {...rest} />;
  return to.startsWith("/") ? <Link href={to} {...rest} /> : <a href={to} {...rest} />;
}
