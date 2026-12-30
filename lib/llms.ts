import {
  REGIONS,
  allEvents,
  clubsInRegion,
  directoryLastModified,
  getSiteUrl,
  slugify,
  stats,
  type FlatEvent,
} from "./data";
import { daysBetween, formatVerifiedDate, todayInEastern } from "./dates";

function present(value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text || text === "None") return null;
  return text;
}

/** Event start dates and registration deadlines already extracted from published club text. */
export function eventCitationDates(event: FlatEvent): string[] {
  return event.keyDates.map((k) => k.iso);
}

/** Earliest published start date or registration deadline, whichever comes first. */
export function eventSortDate(event: FlatEvent, today = todayInEastern()): string | null {
  const dates = [...eventCitationDates(event)].sort();
  if (!dates.length) return null;
  return dates.find((iso) => iso >= today) ?? dates[0];
}

export function eventHasCitationDate(event: FlatEvent): boolean {
  return eventCitationDates(event).length > 0;
}

export function eventFallsWithinDays(event: FlatEvent, today: string, horizonDays: number): boolean {
  return eventCitationDates(event).some((iso) => iso >= today && daysBetween(today, iso) <= horizonDays);
}

/** Dated events soonest-first; undated or window-only events last in their original relative order. */
export function sortEventsForLlms(events: FlatEvent[], today = todayInEastern()): FlatEvent[] {
  const upcoming: { event: FlatEvent; index: number; sortDate: string }[] = [];
  const past: { event: FlatEvent; index: number; sortDate: string }[] = [];
  const undated: FlatEvent[] = [];
  events.forEach((event, index) => {
    const sortDate = eventSortDate(event, today);
    if (!sortDate) undated.push(event);
    else if (sortDate >= today) upcoming.push({ event, index, sortDate });
    else past.push({ event, index, sortDate });
  });
  upcoming.sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.index - b.index);
  past.sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.index - b.index);
  return [...upcoming.map((d) => d.event), ...past.map((d) => d.event), ...undated];
}

function eventSourceUrl(event: FlatEvent): string | null {
  return present(event.registrationUrl) || present(event.sourceUrl);
}

function eventSummaryLine(event: FlatEvent, site: string): string {
  const clubPage = `${site}/clubs/${event.clubSlug}`;
  const source = eventSourceUrl(event);
  const links = [`[Club page](${clubPage})`, source ? `[Source](${source})` : null].filter(Boolean).join(" · ");
  return `- ${event.state} · ${event.region} · ${event.clubName}: ${event.name} — ${event.dates} ${links}`;
}

export function buildLlmsTxt(today = todayInEastern()): string {
  const site = getSiteUrl();
  const events = allEvents(today);
  const sortedEvents = sortEventsForLlms(events, today);
  const next30 = sortedEvents.filter((e) => eventFallsWithinDays(e, today, 30));
  const lastUpdated = formatVerifiedDate(directoryLastModified());
  const lines: string[] = [];

  lines.push("# Carolinas Lax", "");
  lines.push(
    "> Carolinas Lax is a directory of youth lacrosse clubs, rec leagues, tryouts, and registration deadlines across South Carolina and North Carolina. It tracks " +
      stats.clubs +
      " verified programs (" +
      stats.sc +
      " in SC, " +
      stats.nc +
      " in NC) across " +
      stats.regions +
      " regions, " +
      stats.instagram +
      " verified Instagram accounts, and " +
      stats.events +
      " announced 2026–2027 events.",
    "",
  );
  lines.push(`Last updated: ${lastUpdated}`, "");
  lines.push(
    'Dates are reproduced as published by each club. When a club has only a seasonal or typical window, it is labeled "Watch / Expected Window" and no date is inferred. Always confirm details with the club.',
    "",
  );
  lines.push("## Main pages", "");
  lines.push(`- [Home: deadlines, tryouts, clubs, FAQ](${site}/)`);
  lines.push(`- [Tryouts & Deadlines](${site}/tryouts)`);
  lines.push(`- [About & methodology](${site}/about)`);
  lines.push(`- [Sitemap](${site}/sitemap.xml)`, "");
  lines.push("## Regions", "");
  for (const r of REGIONS) {
    const rc = clubsInRegion(r.name);
    lines.push(`- [${r.name}](${site}/regions/${r.slug}) — ${rc.length} ${rc.length === 1 ? "program" : "programs"}; ${r.places}`);
  }
  lines.push("");
  for (const r of REGIONS) {
    const rc = clubsInRegion(r.name);
    lines.push(`## ${r.name}`, "", `Regional page: ${site}/regions/${r.slug}`, "");
    for (const c of rc) {
      const clubPage = `${site}/clubs/${slugify(c.name)}`;
      const links = [
        `club page: ${clubPage}`,
        c.websiteUrl ? `website: ${c.websiteUrl}` : null,
        c.instagramHandle ? `Instagram: ${c.instagramHandle}` : null,
        c.linktreeUrl ? `Linktree: ${c.linktreeUrl}` : null,
      ]
        .filter(Boolean)
        .join("; ");
      lines.push(`- **${c.name}** — ${c.city}, ${c.state}; ${c.gender}; ${c.programType}; ages: ${c.ageGroups}; ${links}`);
      lines.push(`  - Typical timing: ${c.typicalCadence}`);
      for (const e of c.active2027Events) {
        lines.push(
          `  - Event: ${e.name}. Dates: ${e.dates}.${e.deadline && e.deadline !== "None" ? " Registration: " + e.deadline + "." : ""}${e.venue && e.venue !== "None" ? " Venue: " + e.venue + "." : ""}${e.registrationUrl ? " Link: " + e.registrationUrl : ""}`,
        );
      }
      if (c.active2027Events.length === 0) lines.push("  - 2027 status: Watch / Expected Window (no dated 2027 announcement verified).");
    }
    lines.push("");
  }

  lines.push("## Next 30 days", "");
  if (next30.length) {
    for (const e of next30) lines.push(eventSummaryLine(e, site));
  } else {
    lines.push("No announced events have a published start date or registration deadline in the next 30 days.");
  }
  lines.push("");

  lines.push("## Announced 2026–2027 events (summary)", "");
  for (const e of sortedEvents) lines.push(eventSummaryLine(e, site));
  lines.push("", "## Publisher", "", "Carolinas Lax is operated by Birdsong Holdings LLC.", "");
  return lines.join("\n");
}
