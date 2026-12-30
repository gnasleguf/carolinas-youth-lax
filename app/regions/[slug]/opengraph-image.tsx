import { REGIONS } from "@/lib/data";
import { ogContentType, ogImageResponse, ogSize, regionOgContent } from "@/lib/og-card";

export const alt = "Carolinas Lax regional youth lacrosse listing";
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = regionOgContent(slug) ?? {
    kicker: "Carolinas Lax",
    title: "Youth lacrosse region",
    place: "South Carolina & North Carolina",
    nextEventName: null,
    nextEventDate: null,
    nextEventKind: null,
  };
  return ogImageResponse(content);
}
