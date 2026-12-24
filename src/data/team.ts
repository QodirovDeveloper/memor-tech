/**
 * The team the site starts with. From the first save in the admin panel on, it is read from storage/team.json.
 *
 * The layout follows the number of people: one is shown as a feature, two to four in a row, more in a grid.
 * Portraits are 4:5 with the eyes in the upper third; the admin panel cuts them that way. The site gives all
 * of them the same grey tone. Without a photo the card shows a drawing in its place.
 */
import type { Localized } from "@/i18n/config";

export interface MemberText {
  role: string;
  /** One sentence */
  bio: string;
}

export interface MemberFile {
  id: string;
  name: string;
  /** Not on the site: only the admin panel shows it */
  hidden?: boolean;
  /** When it was last saved in the admin panel */
  updated?: string;
  tech: string[];
  photo?: string;
  links: { github?: string; linkedin?: string; telegram?: string; site?: string };
  text: Localized<MemberText>;
}

/** A person in one language, the way the pages use it */
export type Member = Pick<MemberFile, "id" | "name" | "tech" | "photo" | "links"> & MemberText;

export const team: MemberFile[] = [
  {
    id: "xasanboy-qodirov",
    name: "Xasanboy Qodirov",
    tech: ["React", "Next.js", "TypeScript", "Node.js", "NestJS", "PostgreSQL"],
    photo: "/team/xasanboy-qodirov.webp",
    links: {
      github: "https://github.com/QodirovDeveloper",
      linkedin: "https://www.linkedin.com/in/xasanboy-qodirov",
      telegram: "https://t.me/xasanboy_dev",
    },
    text: {
      uz: { role: "Full-stack dasturchi", bio: "Interfeysni chizadi va kodini ham oʻzi yozadi." },
      ru: { role: "Full-stack разработчик", bio: "Проектирует интерфейсы и пишет для них код." },
      en: { role: "Full-Stack Engineer", bio: "Designs the interface and writes the code behind it." },
    },
  },
  {
    id: "bahodirbek-qosimov",
    name: "Bahodirbek Qosimov",
    tech: ["Python", "FastAPI", "Django", "aiogram", "PostgreSQL", "Docker"],
    links: {
      github: "https://github.com/bahodirbekqosimov",
      telegram: "https://t.me/bahodirbekqosimov",
      site: "https://bahodirbek.uz",
    },
    text: {
      uz: { role: "Backend dasturchi", bio: "API, baza va tizim xavfsizligiga javob beradi." },
      ru: { role: "Backend-разработчик", bio: "Отвечает за API, базы данных и безопасность." },
      en: { role: "Backend Engineer", bio: "Builds the APIs and databases and keeps them secure." },
    },
  },
];
