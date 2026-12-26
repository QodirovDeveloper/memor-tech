import type { Localized } from "@/i18n/config";

/* The choices of a project. Their names are in src/i18n. */
export const filters = ["web", "mobile", "saas"] as const;
export const statuses = ["live", "delivered", "development"] as const;
export const industries = ["health", "retail", "education", "construction", "finance", "logistics", "food", "travel", "realty", "production", "services", "productivity"] as const;
export const layers = ["interface", "mobile", "backend", "media", "documents", "quality", "delivery"] as const;
export const grounds = ["night", "stone", "fog", "green"] as const;

export type Filter = (typeof filters)[number];
export type Status = (typeof statuses)[number];
export type Industry = (typeof industries)[number];
export type Layer = (typeof layers)[number];
export type Ground = (typeof grounds)[number];
export type Device = "desktop" | "phone";

/**
 * A picture in public/work/<slug>/, without the extension. One uploaded in the admin panel has its whole
 * address instead: /media/work/<name>.
 */
export interface Picture<F extends string = string> {
  file: F;
  device: Device;
  /** On the card and at the top of the case study: one desktop screen, one or two phones, or both */
  cover?: boolean;
  /** Among the screens of the case study. Two phones in a row are shown side by side. */
  page?: boolean;
}

export interface Result {
  value: string;
  text: string;
}

/** Everything that is translated. Keep it short: a title and a line are enough. */
export interface ProjectText<F extends string = string> {
  category: string;
  /** One sentence, up to ten words */
  summary: string;
  client: string;
  problem: { title: string; points: string[] };
  solution: { title: string; steps: { title: string; text: string }[] };
  did: string[];
  /** A few words for every picture */
  screens: Record<F, string>;
  /** Only what can be checked: no invented business figures. The first one is the strongest. */
  results: Result[];
}

export interface ProjectFile<F extends string = string> {
  slug: string;
  name: string;
  /** Not on the site: only the admin panel shows it */
  hidden?: boolean;
  /** When it was last saved in the admin panel */
  updated?: string;
  /** Takes part in the showreel at the top of the home page */
  reel?: boolean;
  /** Its first result is one of the numbers on the home page */
  fact?: boolean;
  filters: Filter[];
  platforms: string[];
  /** The few technologies named on the card */
  tech: string[];
  year: string;
  status: Status;
  industry: Industry;
  links: { live?: string; code?: string };
  /** Behind the screens of the cover: the colour of the brand, #123f6d. Without one: see colors.ts. */
  color?: string;
  /** What stood behind the screens before projects had colours */
  ground: Ground;
  pictures: Picture<F>[];
  stack: { layer: Layer; items: string[] }[];
  text: Localized<ProjectText<NoInfer<F>>>;
}

/** Checks that every picture has its words in every language. */
export const defineProject = <const F extends string>(project: ProjectFile<F>) => project as unknown as ProjectFile;

/** A picture with its words in the visitor's language */
export interface Screen {
  file: string;
  device: Device;
  text: string;
}

/** A project in one language, the way the pages use it. */
export interface Project extends Omit<ProjectFile, "hidden" | "updated" | "color" | "ground" | "pictures" | "text">, Omit<ProjectText, "screens"> {
  cover: { color: string; screens: Screen[] };
  gallery: Screen[];
}
