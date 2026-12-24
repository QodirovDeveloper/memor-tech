import { coverOf } from "@/data/projects/pictures";
import type { ProjectFile } from "@/data/projects/types";
import type { MemberFile } from "@/data/team";
import type { TestimonialFile } from "@/data/testimonials";

/** The lists of the admin panel */
export interface Lists {
  projects: ProjectFile;
  team: MemberFile;
  testimonials: TestimonialFile;
}
export type Kind = keyof Lists;
export type Entry = Lists[Kind];

export const idOf = (e: Entry) => ("slug" in e ? e.slug : e.id);

const need = (parts: Record<string, unknown>) => Object.keys(parts).filter((name) => !parts[name]);

/** What is still empty but has to be there before an entry goes on the site, by the names of the fields */
export const missing: { [K in Kind]: (e: Lists[K]) => string[] } = {
  projects: ({ name, pictures, text: { uz } }) => need({ Nomi: name, Turkumi: uz.category, "Bir gapda": uz.summary, "Muqova rasmi": coverOf(pictures).length }),
  team: ({ name, text: { uz } }) => need({ "Ism va familiya": name, Lavozimi: uz.role }),
  testimonials: ({ name, agreed, text: { uz } }) => need({ Ism: name, Fikr: uz.quote, "Mijozning roziligi": agreed }),
};
