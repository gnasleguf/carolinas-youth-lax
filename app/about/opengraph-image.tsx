import { todayInEastern } from "@/lib/dates";
import { homeOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "About Carolinas Lax — directory methodology for SC & NC youth lacrosse";
export const size = ogSize;
export const contentType = ogContentType;
/** Hourly ISR so the next dated event on the card follows America/New_York. */
export const revalidate = 3600;

export default function Image() {
  const home = homeOgContent(todayInEastern());
  return ogImageResponse({
    ...home,
    kicker: "Directory methodology",
    title: "About & methodology",
    place: "South Carolina & North Carolina",
  });
}
