import type { Club, FlatEvent } from "./data";
import { slugify } from "./data";

export function orgJsonLd(c: Club, site: string) {
  const sameAs = [c.websiteUrl, c.instagramUrl, c.linktreeUrl].filter(Boolean);
  return {
    "@type": "SportsOrganization",
    "@id": `${site}/clubs/${slugify(c.name)}#organization`,
    name: c.name,
    sport: "Lacrosse",
    ...(c.websiteUrl ? { url: c.websiteUrl } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    address: { "@type": "PostalAddress", addressLocality: c.city, addressRegion: c.state, addressCountry: "US" },
    areaServed: c.region,
  };
}

export function orgListJsonLd(list: Club[], site: string, name = "Youth lacrosse clubs in South Carolina and North Carolina") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: orgJsonLd(c, site) })),
  };
}

export function eventJsonLd(e: FlatEvent, site: string) {
  const start = e.keyDates.find((k) => k.kind === "event")?.iso;
  const url = e.registrationUrl || e.sourceUrl || `${site}/regions/${e.regionSlug}`;
  return {
    "@type": "SportsEvent",
    name: `${e.name} — ${e.clubName}`,
    sport: "Lacrosse",
    description: [e.dates, e.deadline && e.deadline !== "None" ? `Registration: ${e.deadline}` : null].filter(Boolean).join(" "),
    ...(start ? { startDate: start } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url,
    location: {
      "@type": "Place",
      name: e.venue && e.venue !== "None" ? e.venue : e.city,
      address: { "@type": "PostalAddress", addressLocality: e.city, addressRegion: e.state, addressCountry: "US" },
    },
    organizer: { "@type": "SportsOrganization", name: e.clubName, sport: "Lacrosse" },
  };
}

export function eventListJsonLd(list: FlatEvent[], site: string, name = "2026–2027 youth lacrosse tryouts, deadlines, and seasons in the Carolinas") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.map((e, i) => ({ "@type": "ListItem", position: i + 1, item: eventJsonLd(e, site) })),
  };
}
