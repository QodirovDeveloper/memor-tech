import type { CSSProperties } from "react";
import { Scene } from "@/components/stage/Scene";
import type { Project } from "@/data/projects/types";

interface Props {
  slug: string;
  cover: Project["cover"];
  sizes: { desktop: string; phone: string };
  className?: string;
}

/** A project's picture: its real screens on its own colour */
export const Cover = ({ slug, cover, sizes, className = "" }: Props) => (
  <div className={`cover ${className}`} style={{ "--own": cover.color } as CSSProperties}>
    <Scene slug={slug} screens={cover.screens} sizes={sizes} />
  </div>
);
