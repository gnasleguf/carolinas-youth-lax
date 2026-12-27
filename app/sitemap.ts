import type { MetadataRoute } from "next";
import { REGIONS, getSiteUrl } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  const now = new Date();
  return [
    { url: `${site}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...REGIONS.map((r) => ({ url: `${site}/regions/${r.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${site}/llms.txt`, lastModified: now, changeFrequency: "weekly", priority: 0.3 },
  ];
}
