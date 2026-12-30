import { homeOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "Carolinas Lax — SC & NC youth lacrosse tryouts, deadlines, and clubs";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImageResponse(homeOgContent());
}
