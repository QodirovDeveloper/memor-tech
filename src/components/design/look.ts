import type { SiteData } from "@/design/data";
import type { PageId, Section } from "@/design/types";

/** What every element knows about the page it stands on */
export interface Look {
  page: PageId;
  sections: Section[];
  data: SiteData;
  /** Where the form is. Buttons that lead to "#contact" find it even in a section with another name. */
  form: string;
  /** The titles inside a block come right under the title of their section. */
  level?: 2 | 3;
  /**
   * In the constructor. Nothing moves, opens or leads away there, and every text says where it is kept, so it can
   * be written over in its place.
   */
  edit?: boolean;
}

/** Marks a text that is edited in its place: "text", "cards.2.title" */
export const textAt = (look: Look, path: string) => (look.edit ? { "data-path": path } : {});
