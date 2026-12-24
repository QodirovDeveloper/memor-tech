import type { Localized } from "@/i18n/config";

/**
 * Words of real clients, published with their permission. While there are none, the section is not shown at
 * all. They are added in the admin panel and kept in storage/testimonials.json.
 */
export interface TestimonialFile {
  id: string;
  name: string;
  /** Not on the site: only the admin panel shows it */
  hidden?: boolean;
  /** When it was last saved in the admin panel */
  updated?: string;
  /** The client allowed us to publish the words with the name, position and company below */
  agreed?: boolean;
  company?: string;
  /** Slug of the project the client talks about */
  project?: string;
  text: Localized<{ quote: string; position: string }>;
}

export const testimonials: TestimonialFile[] = [];
