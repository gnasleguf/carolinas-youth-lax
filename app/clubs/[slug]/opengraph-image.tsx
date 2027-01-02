import { clubs, slugify } from "@/lib/data";
import { todayInEastern } from "@/lib/dates";
import { clubOgContent, ogContentType, ogImageResponse, ogSize } from "@/lib/og-card";

export const alt = "Carolinas Lax club listing";
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;
/** Hourly ISR so the next dated event on the card follows America/New_York. */
export const revalidate = 3600;

export function generateStaticParams() {
  return clubs.map((c) => ({ slug: slugify(c.name) }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = clubOgContent(slug, todayInEastern()) ?? {
    kicker: "Carolinas Lax",
    title: "Youth lacrosse club",
    place: "South Carolina & North Carolina",
    nextEventName: null,
    nextEventDate: null,
    nextEventKind: null,
  };
  return ogImageResponse(content);
}
