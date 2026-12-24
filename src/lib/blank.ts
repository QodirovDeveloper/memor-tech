import type { ProjectFile, ProjectText } from "@/data/projects/types";
import type { MemberFile } from "@/data/team";
import type { TestimonialFile } from "@/data/testimonials";
import type { Localized } from "@/i18n/config";

/** Empty entries of the admin panel. They stay off the site until somebody publishes them. */
const inAll = <T,>(make: () => T): Localized<T> => ({ uz: make(), ru: make(), en: make() });

const words = (): ProjectText => ({ category: "", summary: "", client: "", problem: { title: "", points: [] }, solution: { title: "", steps: [] }, did: [], screens: {}, results: [] });

export const blankProject = (): ProjectFile => ({
  slug: "",
  name: "",
  hidden: true,
  filters: ["web"],
  platforms: [],
  tech: [],
  year: String(new Date().getFullYear()),
  status: "live",
  industry: "services",
  links: {},
  ground: "stone",
  pictures: [],
  stack: [],
  text: inAll(words),
});

export const blankMember = (): MemberFile => ({ id: "", name: "", hidden: true, tech: [], links: {}, text: inAll(() => ({ role: "", bio: "" })) });

export const blankTestimonial = (): TestimonialFile => ({ id: "", name: "", hidden: true, text: inAll(() => ({ quote: "", position: "" })) });
