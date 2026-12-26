import type { Ground, ProjectFile } from "./types";

/** What stands behind the screens of a project: the colour of its own brand, made dark enough for white text. */
const own: Record<string, string> = {
  "dr-nazirjonov": "#123f6d",
  "korea-cosmetics": "#a63457",
  myschool: "#8f1820",
  "headway-classroom": "#1d3b52",
  "time-management": "#0b7a1e",
  smeta: "#2b4c9b",
};

const byGround: Record<Ground, string> = { night: "#1b231d", stone: "#3c4840", fog: "#2f3b34", green: "#0b7a1e" };

/** Colours that are offered in the panel. Any other one can be chosen as well. */
export const palette = ["#1b231d", "#0b7a1e", "#123f6d", "#2b4c9b", "#1d3b52", "#5b3a86", "#a63457", "#8f1820", "#8a5a12"];

export const colorOf = ({ slug, color, ground }: Pick<ProjectFile, "slug" | "color" | "ground">) => color ?? own[slug] ?? byGround[ground];
