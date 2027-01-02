import { allEvents, type EventKind, type FlatEvent, type KeyDate } from "./data";
import { daysBetween, formatIso, todayInEastern } from "./dates";
import { parseEventOffer } from "./schema";

export interface TryoutDeadlineItem {
  eventId: string;
  eventName: string;
  clubName: string;
  clubSlug: string;
  city: string;
  region: string;
  regionSlug: string;
  iso: string;
  label: string;
  daysAway: number;
}

export interface TryoutRow {
  event: FlatEvent;
  sortDate: string;
  monthKey: string;
  monthLabel: string;
  eventDates: KeyDate[];
  deadlines: KeyDate[];
  fee: string | null;
}

const MONTH_LABEL = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function present(value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text || text === "None") return null;
  return text;
}

export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function monthLabel(isoDate: string): string {
  const d = new Date(`${isoDate.slice(0, 7)}-01T12:00:00Z`);
  return MONTH_LABEL.format(d);
}

/** Known fee from published event text. Returns null when no price is stated. */
export function eventFeeLabel(event: FlatEvent, today = todayInEastern()): string | null {
  const offer = parseEventOffer(event, today);
  if (!offer) return null;
  if (offer.price === "0") return "Free";
  return `$${offer.price}`;
}

export function upcomingKeyDates(event: FlatEvent, today: string, kind: KeyDate["kind"]): KeyDate[] {
  return event.keyDates.filter((k) => k.kind === kind && k.iso >= today);
}

/** Registration and early-bird deadlines in the next `horizonDays` days, soonest first. */
export function closingThisWeek(today = todayInEastern(), horizonDays = 7): TryoutDeadlineItem[] {
  const items: TryoutDeadlineItem[] = [];
  for (const event of allEvents(today)) {
    for (const deadline of upcomingKeyDates(event, today, "deadline")) {
      const daysAway = daysBetween(today, deadline.iso);
      if (daysAway > horizonDays) continue;
      items.push({
        eventId: event.id,
        eventName: event.name,
        clubName: event.clubName,
        clubSlug: event.clubSlug,
        city: event.city,
        region: event.region,
        regionSlug: event.regionSlug,
        iso: deadline.iso,
        label: deadline.label,
        daysAway,
      });
    }
  }
  return items.sort((a, b) => a.iso.localeCompare(b.iso) || a.clubName.localeCompare(b.clubName) || a.eventName.localeCompare(b.eventName));
}

function toTryoutRow(event: FlatEvent, today: string): TryoutRow | null {
  if (!event.nextDate) return null;
  return {
    event,
    sortDate: event.nextDate,
    monthKey: monthKey(event.nextDate),
    monthLabel: monthLabel(event.nextDate),
    eventDates: upcomingKeyDates(event, today, "event"),
    deadlines: upcomingKeyDates(event, today, "deadline"),
    fee: eventFeeLabel(event, today),
  };
}

/** Upcoming dated listings, soonest next milestone first. Past dated events are omitted. */
export function upcomingTryoutRows(today = todayInEastern()): TryoutRow[] {
  return allEvents(today)
    .map((event) => toTryoutRow(event, today))
    .filter((row): row is TryoutRow => row !== null)
    .sort(
      (a, b) =>
        a.sortDate.localeCompare(b.sortDate) ||
        a.event.clubName.localeCompare(b.event.clubName) ||
        a.event.name.localeCompare(b.event.name),
    );
}

export function groupTryoutRowsByMonth(rows: TryoutRow[]): { key: string; label: string; rows: TryoutRow[] }[] {
  const groups: { key: string; label: string; rows: TryoutRow[] }[] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last && last.key === row.monthKey) last.rows.push(row);
    else groups.push({ key: row.monthKey, label: row.monthLabel, rows: [row] });
  }
  return groups;
}

/** Listings with no extractable calendar year, including seasonal windows. */
export function undatedTryoutEvents(today = todayInEastern()): FlatEvent[] {
  return allEvents(today)
    .filter((event) => !event.hasExplicitYear)
    .sort((a, b) => a.region.localeCompare(b.region) || a.clubName.localeCompare(b.clubName) || a.name.localeCompare(b.name));
}

export function formatDateList(dates: KeyDate[]): string {
  return dates.map((d) => formatIso(d.iso)).join(" · ");
}

export function eventTypeLabel(kind: EventKind): string {
  return kind;
}

export function publishedDatesText(event: FlatEvent): string | null {
  return present(event.dates);
}
