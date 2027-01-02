import { REGIONS } from "@/lib/data";
import { todayInEastern } from "@/lib/dates";
import { ogContentType, ogImageResponse, ogSize, regionOgContent } from "@/lib/og-card";

export const alt = "Carolinas Lax regional youth lacrosse listing";
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;
/** Hourly ISR so the next dated event on the card follows America/New_York. */
export const revalidate = 3600;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = regionOgContent(slug, todayInEastern()) ?? {
    kicker: "Carolinas Lax",
    title: "Youth lacrosse region",
    place: "South Carolina & North Carolina",
    nextEventName: null,
    nextEventDate: null,
    nextEventKind: null,
  };
  return ogImageResponse(content);
}
