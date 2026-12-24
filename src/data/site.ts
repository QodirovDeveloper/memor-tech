/** NEXT_PUBLIC_SITE_URL, or the domain that the project has on Vercel. Only the server knows the second one. */
const address = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://memortech.uz");

/** Company name and address. The texts of the site are in src/i18n. */
export const site = {
  name: "MemorTech",
  /** Used for canonical links, the sitemap and share cards. */
  url: address.replace(/\/$/, ""),
} as const;

/** Sections in the menu, in this order. Their names are in src/i18n. */
export const nav = ["work", "services", "team", "about", "contact"] as const;

export interface Contacts {
  email: string;
  /** Username without @ */
  telegram: string;
  github: string;
  linkedin: string;
}

/** The contacts the site starts with. From the first save in the admin panel on: storage/contacts.json */
export const contacts: Contacts = {
  email: "khasanboy.dev@gmail.com",
  telegram: "xasanboy_dev",
  github: "https://github.com/QodirovDeveloper",
  linkedin: "https://www.linkedin.com/in/xasanboy-qodirov",
};

export const telegramUrl = (username: string) => `https://t.me/${username}`;

/** Profiles in the menu and in the footer, without the empty ones */
export const socials = (c: Contacts) =>
  [
    { label: "Telegram", href: c.telegram && telegramUrl(c.telegram) },
    { label: "GitHub", href: c.github },
    { label: "LinkedIn", href: c.linkedin },
  ].filter((s) => s.href);
