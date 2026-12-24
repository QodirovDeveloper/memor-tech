import Link from "next/link";
import type { ComponentProps } from "react";

/** green is the one thing to do; solid and line take their colours from the ground (system.css). */
const tones = {
  green: "bg-green text-black hover:bg-green-bright",
  solid: "bg-(--fill) text-(--on-fill) hover:bg-(--fill-hover) hover:text-black",
  line: "border border-current hover:border-(--fill) hover:bg-(--fill) hover:text-(--on-fill)",
} as const;

const sizes = { md: "min-h-13 px-6 text-[1.0625rem]", sm: "min-h-11 px-5 text-base" } as const;

const base = "inline-flex items-center justify-center gap-2.5 rounded-[3px] font-[580] tracking-[-0.02em] transition-colors duration-300";

type Tone = keyof typeof tones;

export const buttonClass = (tone: Tone, extra = "", size: keyof typeof sizes = "md") => `${base} ${sizes[size]} ${tones[tone]} ${extra}`;

export function ButtonLink({ tone = "green", className = "", ...rest }: Omit<ComponentProps<typeof Link>, "className"> & { tone?: Tone; className?: string }) {
  return <Link {...rest} className={buttonClass(tone, className)} />;
}
