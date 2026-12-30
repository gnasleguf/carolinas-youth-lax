import { homeOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "Carolinas Lax — 2027 SC & NC youth lacrosse tryouts and registration deadlines";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  const home = homeOgContent();
  return ogImageResponse({
    ...home,
    kicker: "Upcoming dated listings",
    title: "Tryouts & Deadlines",
    place: "South Carolina & North Carolina",
  });
}
