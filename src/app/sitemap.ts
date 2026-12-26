import type { MetadataRoute } from "next";
import { defaultLocale, localePath, locales } from "@/i18n";
import { screenSrc } from "@/data/projects/pictures";
import { site } from "@/data/site";
import { alternates } from "@/lib/seo";
import { getProjects } from "@/server/content";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    { path: "/", priority: 1, images: undefined },
    { path: "/work", priority: 0.9, images: undefined },
    ...(await getProjects(defaultLocale)).map((p) => ({
      path: `/work/${p.slug}`,
      priority: 0.8,
      images: p.gallery.map((s) => site.url + screenSrc(p.slug, s)),
    })),
  ];
  return pages.flatMap(({ path, ...page }) =>
    locales.map((lang) => ({ url: site.url + localePath(lang, path), ...page, alternates: { languages: alternates(path, site.url) } })),
  );
}
