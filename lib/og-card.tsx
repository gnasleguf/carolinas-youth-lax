import { ImageResponse } from "next/og";
import { allEvents, clubBySlug, clubsInRegion, regionBySlug, stats, type FlatEvent } from "./data";
import { formatIso, todayInEastern } from "./dates";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export interface OgCardContent {
  kicker: string;
  title: string;
  place: string;
  nextEventName: string | null;
  nextEventDate: string | null;
  nextEventKind: "event" | "deadline" | null;
}

function nextDatedEvent(events: FlatEvent[], today = todayInEastern()): { name: string; date: string; kind: "event" | "deadline" } | null {
  const eventHits = events.flatMap((e) =>
    e.keyDates.filter((k) => k.kind === "event" && k.iso >= today).map((k) => ({ name: e.name, iso: k.iso, clubName: e.clubName })),
  );
  eventHits.sort((a, b) => a.iso.localeCompare(b.iso) || a.clubName.localeCompare(b.clubName));
  if (eventHits[0]) return { name: eventHits[0].name, date: formatIso(eventHits[0].iso), kind: "event" };

  const deadlineHits = events.flatMap((e) =>
    e.keyDates.filter((k) => k.kind === "deadline" && k.iso >= today).map((k) => ({ name: e.name, iso: k.iso, clubName: e.clubName })),
  );
  deadlineHits.sort((a, b) => a.iso.localeCompare(b.iso) || a.clubName.localeCompare(b.clubName));
  if (deadlineHits[0]) return { name: deadlineHits[0].name, date: formatIso(deadlineHits[0].iso), kind: "deadline" };
  return null;
}

export function homeOgContent(today = todayInEastern()): OgCardContent {
  const next = nextDatedEvent(allEvents(today));
  return {
    kicker: "SC & NC youth lacrosse directory",
    title: "Carolinas Lax",
    place: "South Carolina & North Carolina",
    nextEventName: next?.name ?? null,
    nextEventDate: next?.date ?? null,
    nextEventKind: next?.kind ?? null,
  };
}

export function clubOgContent(slug: string, today = todayInEastern()): OgCardContent | null {
  const club = clubBySlug(slug);
  if (!club) return null;
  const city = club.city?.trim();
  const next = nextDatedEvent(allEvents(today).filter((e) => e.clubSlug === slug), today);
  return {
    kicker: "Youth lacrosse club",
    title: club.name,
    place: city ? `${city}, ${club.state}` : club.state,
    nextEventName: next?.name ?? null,
    nextEventDate: next?.date ?? null,
    nextEventKind: next?.kind ?? null,
  };
}

export function regionOgContent(slug: string, today = todayInEastern()): OgCardContent | null {
  const region = regionBySlug(slug);
  if (!region) return null;
  const next = nextDatedEvent(allEvents(today).filter((e) => e.region === region.name), today);
  const stateLabel = region.state === "SC & NC" ? "South Carolina & North Carolina" : region.state === "SC" ? "South Carolina" : "North Carolina";
  return {
    kicker: "Youth lacrosse region",
    title: region.name,
    place: `${stateLabel} · ${clubsInRegion(region.name).length} programs`,
    nextEventName: next ? `${next.name}` : null,
    nextEventDate: next?.date ?? null,
    nextEventKind: next?.kind ?? null,
  };
}

function titleSize(title: string): number {
  if (title.length > 48) return 44;
  if (title.length > 32) return 52;
  return 60;
}

export function ogImageResponse(content: OgCardContent) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0d3b2e",
          color: "#f7f5ef",
          padding: "56px 64px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, fontWeight: 700, color: "#e2703a" }}>CAROLINAS LAX</div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 22, color: "#d7e6df" }}>{content.kicker}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: titleSize(content.title), fontWeight: 800, lineHeight: 1.15 }}>{content.title}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 28, color: "#d7e6df" }}>{content.place}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", borderTop: "2px solid #176b4d", paddingTop: 22 }}>
          {content.nextEventName && content.nextEventDate ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 18, letterSpacing: 1.5, fontWeight: 700, color: "#e2703a" }}>
                {content.nextEventKind === "deadline" ? "NEXT DEADLINE" : "NEXT DATED EVENT"}
              </div>
              <div style={{ display: "flex", marginTop: 8, fontSize: 28 }}>{content.nextEventName}</div>
              <div style={{ display: "flex", marginTop: 6, fontSize: 24, color: "#d7e6df" }}>{content.nextEventDate}</div>
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 24, color: "#d7e6df" }}>
              Watch / Expected Window — no dated 2027 event announced yet
              {content.title === "Carolinas Lax" ? ` · ${stats.clubs} programs` : ""}
            </div>
          )}
        </div>
      </div>
    ),
    { ...ogSize },
  );
}
