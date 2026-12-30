import { homeOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "About Carolinas Lax — directory methodology for SC & NC youth lacrosse";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  const home = homeOgContent();
  return ogImageResponse({
    ...home,
    kicker: "Directory methodology",
    title: "About & methodology",
    place: "South Carolina & North Carolina",
  });
}
