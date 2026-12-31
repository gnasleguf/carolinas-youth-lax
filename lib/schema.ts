import type { Club, FlatEvent } from "./data";
import { slugify } from "./data";

export function siteOrganizationId(site: string) {
  return `${site}/#organization`;
}

export function sitePublisherRef(site: string) {
  return { "@id": siteOrganizationId(site) };
}

/** Site-wide Organization node for Carolinas Lax. Not used as publisher/organizer of club SportsOrganization or SportsEvent nodes. */
export function siteOrganizationJsonLd(site: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": siteOrganizationId(site),
    name: "Carolinas Lax",
    url: site,
    description: "Youth lacrosse tryouts, registration deadlines, clubs, and Instagram watchlist for South Carolina and North Carolina.",
    areaServed: [
      { "@type": "AdministrativeArea", name: "South Carolina" },
      { "@type": "AdministrativeArea", name: "North Carolina" },
    ],
    knowsAbout: ["youth lacrosse", "lacrosse tryouts", "rec lacrosse leagues"],
    publishingPrinciples: `${site}/about#methodology`,
  };
}

export function siteWebsiteJsonLd(site: string, dateModified?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Carolinas Lax",
    url: site,
    description: "Youth lacrosse tryouts, registration deadlines, clubs, and Instagram watchlist for South Carolina and North Carolina.",
    publisher: sitePublisherRef(site),
    ...(dateModified ? { dateModified } : {}),
  };
}

export function collectionPageJsonLd(site: string, url: string, name: string, description: string, dateModified: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url,
    description,
    dateModified,
    isPartOf: { "@type": "WebSite", name: "Carolinas Lax", url: site },
    publisher: sitePublisherRef(site),
  };
}

export function aboutPageJsonLd(site: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name,
    url: `${site}/about`,
    description,
    mainEntity: sitePublisherRef(site),
  };
}
import {
  datePart,
  daysBetween,
  easternDateTime,
  extractDatedDates,
  isIsoDateOrDateTime,
  isNonEventReferenceDate,
  isSeasonClosingDate,
  isWindowEndDate,
  todayInEastern,
  type FoundDate,
} from "./dates";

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

export function orgListJsonLd(list: Club[], site: string, name = "Youth lacrosse clubs in South Carolina and North Carolina", dateModified?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    ...(dateModified ? { dateModified } : {}),
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: orgJsonLd(c, site) })),
  };
}

interface TimeRange {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}

interface DateRange {
  start: string;
  end: string;
}

interface EventSchedule {
  dates: string[];
  sessionDates: string[];
  sessionRanges: DateRange[];
  range: DateRange | null;
  series: boolean;
  endDateOnly: string | null;
}

const STREET_RE =
  /\b(\d{1,6}\s+(?:[NSEW]\.?\s+)?[A-Za-z0-9.'’-]+(?:\s+[A-Za-z0-9.'’-]+){0,6}\s+(?:St|Street|Rd|Road|Ave|Avenue|Blvd|Boulevard|Dr|Drive|Ln|Lane|Way|Ct|Court|Pkwy|Parkway|Cir|Circle|Hwy|Highway|Pl|Place|Ter|Terrace)\.?(?:\s+[NSEW]\.?)?)\b/i;

const TIME_RANGE_RE =
  /\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?\s*[-–]\s*(?:(noon|Noon)|(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?)\b/g;

function present(value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text || text === "None") return null;
  return text;
}

export function eventDatesFromText(dates: string | null): FoundDate[] {
  return extractDatedDates(dates).filter((f) => f.iso >= "2026-06-01" && !isNonEventReferenceDate(dates || "", f));
}

function textBetween(text: string, a: FoundDate, b: FoundDate): string {
  return text.slice(Math.min(a.pos, b.pos), Math.max(a.pos, b.pos));
}

function isRangeConnector(between: string): boolean {
  return /(?:through|thru|\bto\b|[-–—])/.test(between) && !/,/.test(between);
}

export function parseEventSchedule(dates: string | null): EventSchedule {
  const found = eventDatesFromText(dates);
  const text = dates || "";
  const rangePairs: DateRange[] = [];
  for (let i = 0; i < found.length - 1; i++) {
    const between = textBetween(text, found[i], found[i + 1]);
    if (isRangeConnector(between) && found[i].iso !== found[i + 1].iso) {
      rangePairs.push({ start: found[i].iso, end: found[i + 1].iso });
    }
  }
  const sessionRanges = rangePairs.filter((r) => daysBetween(r.start, r.end) >= 1);
  if (sessionRanges.length >= 2) {
    return {
      dates: found.map((f) => f.iso),
      sessionDates: sessionRanges.map((r) => r.start),
      sessionRanges,
      range: null,
      series: true,
      endDateOnly: null,
    };
  }
  const windowEndDates = found.filter((f) => isWindowEndDate(text, f));
  const closingDates = found.filter((f) => isSeasonClosingDate(text, f) && !isWindowEndDate(text, f));
  const startDates = found.filter((f) => !isWindowEndDate(text, f) && !isSeasonClosingDate(text, f));
  if (!startDates.length && windowEndDates.length) {
    return {
      dates: [],
      sessionDates: [],
      sessionRanges: [],
      range: null,
      series: false,
      endDateOnly: windowEndDates[windowEndDates.length - 1].iso,
    };
  }
  if (startDates.length === 1 && (closingDates.length || windowEndDates.length) && !sessionRanges.length) {
    const end = (closingDates.at(-1) || windowEndDates.at(-1))!.iso;
    return {
      dates: [startDates[0].iso, end],
      sessionDates: [],
      sessionRanges: [],
      range: { start: startDates[0].iso, end },
      series: false,
      endDateOnly: null,
    };
  }
  const range = sessionRanges[0] ?? null;
  const sessionDates = range ? found.filter((f) => f.iso !== range.start && f.iso !== range.end).map((f) => f.iso) : found.map((f) => f.iso);
  const series = !range && found.length >= 2;
  return {
    dates: found.map((f) => f.iso),
    sessionDates: series ? found.map((f) => f.iso) : sessionDates,
    sessionRanges: [],
    range,
    series,
    endDateOnly: null,
  };
}

function upcomingOrFallback(dates: string[], today: string): string[] {
  const upcoming = dates.filter((d) => d >= today);
  if (upcoming.length) return upcoming;
  return dates.length ? [dates[dates.length - 1]] : [];
}

function to24Hour(hour: number, minute: number, meridiem: string | null, fallback: string | null): { hour: number; minute: number } | null {
  const mer = (meridiem || fallback || "").toUpperCase();
  if (!mer || hour < 1 || hour > 12 || minute > 59) return null;
  let h = hour % 12;
  if (mer === "PM") h += 12;
  return { hour: h, minute };
}

function parseTimeRanges(text: string): TimeRange[] {
  const out: TimeRange[] = [];
  const re = new RegExp(TIME_RANGE_RE.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const startMer = m[3] || null;
    const endIsNoon = Boolean(m[4]);
    const endMer = endIsNoon ? "PM" : m[7] || null;
    let start = to24Hour(Number(m[1]), m[2] ? Number(m[2]) : 0, startMer, startMer || endMer);
    const end = endIsNoon ? { hour: 12, minute: 0 } : to24Hour(Number(m[5]), m[6] ? Number(m[6]) : 0, endMer, endMer || startMer);
    if (!start || !end) continue;
    // "11:00-1:00 PM" inherits PM, then rolls the start back to morning.
    if (!startMer && (endMer || "").toUpperCase() === "PM" && start.hour > end.hour) {
      start = { hour: start.hour - 12, minute: start.minute };
    }
    if (start.hour * 60 + start.minute >= end.hour * 60 + end.minute) continue;
    out.push({ startHour: start.hour, startMinute: start.minute, endHour: end.hour, endMinute: end.minute });
  }
  return out;
}

function rangeContains(outer: TimeRange, inner: TimeRange): boolean {
  const o0 = outer.startHour * 60 + outer.startMinute;
  const o1 = outer.endHour * 60 + outer.endMinute;
  const i0 = inner.startHour * 60 + inner.startMinute;
  const i1 = inner.endHour * 60 + inner.endMinute;
  return i0 >= o0 && i1 <= o1;
}

/** A single unambiguous event window, including an overall range that later sub-slots sit inside. */
export function parseEventTimeRange(dates: string | null): TimeRange | null {
  if (!dates) return null;
  const ranges = parseTimeRanges(dates);
  const timeish = (dates.match(new RegExp(TIME_RANGE_RE.source, "g")) ?? []).filter((chunk) => /:|AM|PM|noon/i.test(chunk));
  if (!ranges.length) return null;
  // A leftover parsed slot next to an AM/PM-ambiguous range is not a single event window.
  if (timeish.length > ranges.length) return null;
  if (ranges.length === 1) return ranges[0];
  const [first, ...rest] = ranges;
  if (rest.every((r) => rangeContains(first, r))) return first;
  return null;
}

function stamp(isoDate: string, time: TimeRange | null, end: boolean): string {
  if (!time) return isoDate;
  return end ? easternDateTime(isoDate, time.endHour, time.endMinute) : easternDateTime(isoDate, time.startHour, time.startMinute);
}

export function parseVenuePlace(venue: string | null, city: string, state: string) {
  const fallback = {
    "@type": "Place" as const,
    name: present(venue) || city,
    address: { "@type": "PostalAddress" as const, addressLocality: city, addressRegion: state, addressCountry: "US" },
  };
  const raw = present(venue);
  if (!raw) return fallback;

  const zipMatch = raw.match(/\b(\d{5})(?:-\d{4})?\b/);
  const streetMatch = raw.match(STREET_RE);
  if (!zipMatch && !streetMatch) return fallback;

  const stateMatch = raw.match(/,\s*(SC|NC)\b/i);
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  let name = parts[0] || raw;
  if (streetMatch && name.includes(streetMatch[1])) name = city;

  let locality = city;
  let region = state;
  if (stateMatch) {
    region = stateMatch[1].toUpperCase();
    const before = raw.slice(0, stateMatch.index).replace(/,\s*$/, "");
    const locParts = before.split(",").map((p) => p.trim()).filter(Boolean);
    const candidate = locParts[locParts.length - 1];
    if (candidate && !(streetMatch && candidate.includes(streetMatch[1]))) locality = candidate;
  }

  return {
    "@type": "Place" as const,
    name,
    address: {
      "@type": "PostalAddress" as const,
      ...(streetMatch ? { streetAddress: streetMatch[1].replace(/\s+/g, " ").trim() } : {}),
      addressLocality: locality,
      addressRegion: region,
      ...(zipMatch ? { postalCode: zipMatch[1] } : {}),
      addressCountry: "US" as const,
    },
  };
}

interface MoneyHit {
  amount: string;
  before: string;
  after: string;
}

function moneyHits(text: string): MoneyHit[] {
  const hits: MoneyHit[] = [];
  const re = /\$(\d+(?:\.\d{2})?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    hits.push({
      amount: m[1].replace(/\.00$/, ""),
      before: text.slice(Math.max(0, m.index - 22), m.index),
      after: text.slice(m.index + m[0].length, m.index + m[0].length + 22),
    });
  }
  return hits;
}

function isNonPriceFee(hit: MoneyHit): boolean {
  return /discount|late fee|late rate|checkout fee/i.test(hit.before) || /^\s*(?:discount|off\b|late fee|late rate)/i.test(hit.after);
}

function hitLabel(hit: MoneyHit): string {
  return `${hit.before} ${hit.after}`;
}

function firstDateNear(text: string, lead: RegExp, today: string): string | null {
  const m = lead.exec(text);
  if (!m) return null;
  const slice = text.slice(m.index, m.index + m[0].length + 28);
  const dated = extractDatedDates(slice)[0]?.iso;
  if (dated) return dated;
  const loose = slice.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/i)
    || slice.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?\b/);
  if (!loose) return null;
  if (loose[0].includes("/")) {
    const month = Number(loose[1]);
    const day = Number(loose[2]);
    let year = loose[3] ? Number(loose[3]) : Number(today.slice(0, 4));
    if (year < 100) year += 2000;
    if (!loose[3] && `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` < today.slice(5) && month < 6) year += 1;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  const months: Record<string, number> = { jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12 };
  const month = months[loose[1].toLowerCase()];
  const day = Number(loose[2]);
  if (!month) return null;
  let year = Number(today.slice(0, 4));
  const md = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (md < today.slice(5) && month <= 6) year += 1;
  if (md >= today.slice(5) && month >= 11 && today.slice(5, 7) <= "02") year -= 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function registrationDeadlineIso(e: FlatEvent): string | null {
  const deadlines = e.keyDates.filter((k) => k.kind === "deadline");
  const closing = deadlines.filter((k) => k.label === "Registration deadline");
  return (closing.length ? closing : deadlines).at(-1)?.iso ?? null;
}

export function parseEventOffer(e: FlatEvent, today = todayInEastern()) {
  const deadline = present(e.deadline);
  const dates = present(e.dates);
  const blob = [e.name, dates, deadline].filter(Boolean).join(" ");
  const hits = moneyHits(blob).filter((h) => !isNonPriceFee(h));
  const freeSignal = /\bfree\b/i.test(e.name) || (!!deadline && /^\s*free\b/i.test(deadline));

  let price: string | null = null;
  if (hits.length === 1) price = hits[0].amount;
  else if (hits.length > 1) {
    const regular = hits.find((h) => /regular/i.test(h.before));
    const early = hits.find((h) => /early/i.test(hitLabel(h)));
    const later = hits.find((h) => /\bthen\b|on\/after|beginning|starting|\blate\b/i.test(hitLabel(h)));
    const earlyUntil = firstDateNear(blob, /(early(?:\s*bird)?|early registration).{0,40}?(?:until|through|ended|ends)/i, today) ?? firstDateNear(blob, /(?:until|through|ended|ends)\s+/i, today);
    const lateFrom = firstDateNear(blob, /(?:late|starting|beginning|on\/after|then).{0,24}/i, today);
    if (early && earlyUntil && today <= earlyUntil) price = early.amount;
    else if (later && lateFrom && today >= lateFrom) price = later.amount;
    else if (regular) price = regular.amount;
    else if (early && later && earlyUntil && today > earlyUntil) price = later.amount;
    else if (early && later && !earlyUntil) price = early.amount;
    else price = hits.find((h) => !/early|late|then|on\/after|beginning|starting/i.test(hitLabel(h)))?.amount ?? hits[0].amount;
  } else if (freeSignal) {
    price = "0";
  }

  if (price == null) return null;
  const url = present(e.registrationUrl);
  const validThrough = registrationDeadlineIso(e);
  return {
    "@type": "Offer" as const,
    price,
    priceCurrency: "USD" as const,
    ...(url ? { url } : {}),
    availability: "https://schema.org/InStock",
    ...(validThrough ? { validThrough } : {}),
  };
}

export function clubPageUrl(site: string, slug: string) {
  return `${site}/clubs/${slug}`;
}

export function clubEventPageUrl(site: string, e: Pick<FlatEvent, "clubSlug" | "id">) {
  return `${clubPageUrl(site, e.clubSlug)}#event-${e.id}`;
}

export function clubOgImageUrl(site: string, slug: string) {
  return `${clubPageUrl(site, slug)}/opengraph-image`;
}

function sportsEventNode(e: FlatEvent, site: string, startDate: string | undefined, endDate: string | undefined, today: string) {
  const clubUrl = clubPageUrl(site, e.clubSlug);
  const offer = parseEventOffer(e, today);
  return {
    "@type": "SportsEvent" as const,
    name: `${e.name} — ${e.clubName}`,
    sport: "Lacrosse",
    description: [e.dates, e.deadline && e.deadline !== "None" ? `Registration: ${e.deadline}` : null].filter(Boolean).join(" "),
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: clubEventPageUrl(site, e),
    image: clubOgImageUrl(site, e.clubSlug),
    location: parseVenuePlace(e.venue, e.city, e.state),
    organizer: { "@type": "SportsOrganization", name: e.clubName, sport: "Lacrosse", url: clubUrl },
    ...(offer ? { offers: offer } : {}),
  };
}

export function eventJsonLdNodes(e: FlatEvent, site: string, today = todayInEastern()) {
  const schedule = parseEventSchedule(e.dates);
  const time = parseEventTimeRange(e.dates);

  if (schedule.sessionRanges.length >= 2) {
    const upcoming = schedule.sessionRanges.filter((r) => r.end >= today);
    const sessions = upcoming.length ? upcoming : [schedule.sessionRanges[schedule.sessionRanges.length - 1]];
    return sessions.map((session) => {
      const start = stamp(session.start, time, false);
      const end = stamp(session.end, time, Boolean(time));
      return sportsEventNode(e, site, start, end !== start ? end : undefined, today);
    });
  }

  if (schedule.series && schedule.sessionDates.length >= 2) {
    return upcomingOrFallback(schedule.sessionDates, today).map((iso) =>
      sportsEventNode(e, site, stamp(iso, time, false), time ? stamp(iso, time, true) : undefined, today),
    );
  }

  if (schedule.range) {
    const startDay = upcomingOrFallback(schedule.dates, today)[0] ?? schedule.range.start;
    const endDay = schedule.range.end >= startDay ? schedule.range.end : startDay;
    const start = stamp(startDay, time, false);
    const end = stamp(endDay, time, Boolean(time));
    return [sportsEventNode(e, site, start, end !== start ? end : undefined, today)];
  }

  if (schedule.dates.length) {
    const iso = upcomingOrFallback(schedule.dates, today)[0];
    return [sportsEventNode(e, site, stamp(iso, time, false), time ? stamp(iso, time, true) : undefined, today)];
  }

  if (schedule.endDateOnly) {
    return [sportsEventNode(e, site, undefined, schedule.endDateOnly, today)];
  }

  return [sportsEventNode(e, site, undefined, undefined, today)];
}

export function eventJsonLd(e: FlatEvent, site: string) {
  return eventJsonLdNodes(e, site)[0];
}

export function eventListJsonLd(list: FlatEvent[], site: string, name = "2026–2027 youth lacrosse tryouts, deadlines, and seasons in the Carolinas") {
  const items = list.flatMap((e) => eventJsonLdNodes(e, site));
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
  };
}

/** ItemList of club pages for the /tryouts calendar. Does not embed SportsEvent nodes. */
export function tryoutsItemListJsonLd(list: FlatEvent[], site: string, name = "2027 youth lacrosse tryouts and registration deadlines in SC & NC") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${e.name} — ${e.clubName}`,
      url: clubPageUrl(site, e.clubSlug),
    })),
  };
}

export function tryoutsBreadcrumbJsonLd(site: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: "Tryouts & Deadlines", item: `${site}/tryouts` },
    ],
  };
}

export function sportsEventDateIssues(e: FlatEvent, site: string, today = todayInEastern()): string[] {
  const issues: string[] = [];
  const nodes = eventJsonLdNodes(e, site, today);
  const schedule = parseEventSchedule(e.dates);
  for (const node of nodes) {
    const start = node.startDate;
    const end = node.endDate;
    if (start && !isIsoDateOrDateTime(start)) issues.push(`${e.clubName} / ${e.name}: invalid startDate ${start}`);
    if (end && !isIsoDateOrDateTime(end)) issues.push(`${e.clubName} / ${e.name}: invalid endDate ${end}`);
    if (!start) continue;
    const startDay = datePart(start);
    const laterUpcoming = schedule.dates.filter((d) => d > startDay && d >= today);
    const laterIsOnlyRangeEnd = Boolean(schedule.range && laterUpcoming.every((d) => d === schedule.range?.end) && startDay <= (schedule.range?.end ?? startDay));
    if (startDay < today && laterUpcoming.length && !laterIsOnlyRangeEnd) {
      issues.push(`${e.clubName} / ${e.name}: startDate ${start} is in the past while later event date ${laterUpcoming[0]} exists`);
    }
  }
  return issues;
}
