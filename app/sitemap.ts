import type { MetadataRoute } from "next";
import { REGIONS, clubs, getSiteUrl, slugify } from "@/lib/data";

/** Hourly ISR so lastModified is not frozen at the last deployment. */
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  const now = new Date();
  return [
    { url: `${site}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site}/tryouts`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...REGIONS.map((r) => ({ url: `${site}/regions/${r.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...clubs.map((c) => ({ url: `${site}/clubs/${slugify(c.name)}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${site}/llms.txt`, lastModified: now, changeFrequency: "weekly", priority: 0.3 },
  ];
}
