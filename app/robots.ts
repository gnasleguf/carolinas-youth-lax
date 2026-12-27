import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/data";

export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
      { userAgent: ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Claude-Web", "Google-Extended", "Bingbot", "Applebot-Extended"], allow: ["/", "/llms.txt"], disallow: ["/api/"] },
    ],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
