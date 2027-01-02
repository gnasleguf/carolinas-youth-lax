import { todayInEastern } from "@/lib/dates";
import { homeOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "Carolinas Lax — SC & NC youth lacrosse tryouts, deadlines, and clubs";
export const size = ogSize;
export const contentType = ogContentType;
/** Hourly ISR so the next dated event on the card follows America/New_York. */
export const revalidate = 3600;

export default function Image() {
  return ogImageResponse(homeOgContent(todayInEastern()));
}
