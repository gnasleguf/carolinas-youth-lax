import clubsJson from "@/data/clubs.json";
import { extractDatedDates, todayInEastern, daysBetween, isNonEventReferenceDate, isWindowEndDate } from "./dates";

export interface ClubEvent {
  name: string;
  dates: string | null;
  deadline: string | null;
  venue: string | null;
  registrationUrl: string | null;
  sourceUrl: string | null;
}
export interface Club {
  name: string;
  state: "SC" | "NC";
  region: string;
  city: string;
  gender: string;
  ageGroups: string | null;
  programType: string;
  websiteUrl: string | null;
  instagramHandle: string | null;
  instagramUrl: string | null;
  linktreeUrl: string | null;
  typicalCadence: string;
  active2027Events: ClubEvent[];
  /** ISO date (YYYY-MM-DD) when this club's listing was last checked against its sources. */
  lastVerified?: string | null;
}

/** Default verification date used when a club record in data/clubs.json has no lastVerified. */
export const DEFAULT_LAST_VERIFIED = "2026-12-28";

export interface RegionInfo {
  name: string;
  slug: string;
  state: "SC" | "NC" | "SC & NC";
  shortName: string;
  places: string;
}

export const REGIONS: RegionInfo[] = [
  { name: "Charleston / Lowcountry", slug: "charleston-lowcountry", state: "SC", shortName: "Charleston", places: "Charleston, James Island, Daniel Island, Mount Pleasant, Goose Creek and North Charleston" },
  { name: "Hilton Head / Bluffton", slug: "hilton-head-bluffton", state: "SC", shortName: "Hilton Head & Bluffton", places: "Hilton Head Island, Bluffton and Beaufort County" },
  { name: "Columbia / Midlands", slug: "columbia-midlands", state: "SC", shortName: "Columbia", places: "Columbia, Lexington, Irmo and Chapin" },
  { name: "Greenville / Upstate", slug: "greenville-upstate", state: "SC", shortName: "Greenville & Upstate", places: "Greenville, Spartanburg, Anderson and Roebuck" },
  { name: "Myrtle Beach / Grand Strand", slug: "myrtle-beach-grand-strand", state: "SC", shortName: "Myrtle Beach", places: "Myrtle Beach and the Grand Strand" },
  { name: "Statewide SC", slug: "statewide-sc", state: "SC", shortName: "Statewide SC", places: "South Carolina statewide leagues" },
  { name: "Charlotte / Lake Norman", slug: "charlotte-lake-norman", state: "SC & NC", shortName: "Charlotte & Lake Norman", places: "Charlotte, Lake Norman, Huntersville, Cornelius, Mooresville, Fort Mill, Rock Hill and Indian Land" },
  { name: "Raleigh-Durham / Triangle", slug: "raleigh-durham-triangle", state: "NC", shortName: "Raleigh-Durham", places: "Raleigh, Durham, Chapel Hill, Cary, Apex and Wake Forest" },
  { name: "Greensboro-Winston / Triad", slug: "greensboro-winston-triad", state: "NC", shortName: "Greensboro & Triad", places: "Greensboro, Winston-Salem, High Point and Kernersville" },
  { name: "Wilmington / Coastal NC", slug: "wilmington-coastal-nc", state: "NC", shortName: "Wilmington & Coastal NC", places: "Wilmington, Hampstead, New Bern, Havelock, Jacksonville, Cape Carteret, Greenville and Wrightsville Beach" },
  { name: "Asheville / Western NC", slug: "asheville-western-nc", state: "NC", shortName: "Asheville", places: "Asheville and Western North Carolina" },
  { name: "Fayetteville / Sandhills", slug: "fayetteville-sandhills", state: "NC", shortName: "Sandhills", places: "Southern Pines, Fayetteville and the Sandhills" },
  { name: "Statewide NC", slug: "statewide-nc", state: "NC", shortName: "Statewide NC", places: "North Carolina statewide leagues" },
];

function normalizeClub(raw: Club): Club {
  const verified = raw.lastVerified?.trim();
  return { ...raw, lastVerified: verified || DEFAULT_LAST_VERIFIED };
}

export const clubs: Club[] = (clubsJson as Club[]).map(normalizeClub);

export function clubLastVerified(club: Club): string {
  return club.lastVerified?.trim() || DEFAULT_LAST_VERIFIED;
}

/** Newest per-club verified date used for club-page dateModified and directory freshness. */
export function directoryLastModified(): string {
  return clubs.map(clubLastVerified).sort().at(-1) || DEFAULT_LAST_VERIFIED;
}

export function regionBySlug(slug: string) {
  return REGIONS.find((r) => r.slug === slug);
}
export function regionSlug(name: string) {
  return REGIONS.find((r) => r.name === name)?.slug ?? "";
}
export function clubsInRegion(name: string) {
  return clubs.filter((c) => c.region === name);
}
export function clubBySlug(slug: string) {
  return clubs.find((c) => slugify(c.name) === slug);
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export type EventKind = "Tryout" | "Registration deadline" | "Early bird / discount" | "Clinic / camp" | "League / season" | "Program";

export interface KeyDate {
  iso: string;
  label: string;
  kind: "deadline" | "event";
}

export interface FlatEvent extends ClubEvent {
  id: string;
  clubName: string;
  clubSlug: string;
  state: "SC" | "NC";
  region: string;
  regionSlug: string;
  city: string;
  gender: string;
  programType: string;
  instagramHandle: string | null;
  instagramUrl: string | null;
  kind: EventKind;
  keyDates: KeyDate[];
  /** Next dated milestone on/after today, if the source states a year. */
  nextDate: string | null;
  hasExplicitYear: boolean;
}

export interface WatchCard {
  id: string;
  clubName: string;
  clubSlug: string;
  state: "SC" | "NC";
  region: string;
  regionSlug: string;
  city: string;
  gender: string;
  programType: string;
  ageGroups: string | null;
  instagramHandle: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  linktreeUrl: string | null;
  typicalCadence: string;
  featured: boolean;
}

const CLOSE_WORDS = /(close|closes|closing|through|until|by|deadline|ends|end of)/i;
const OPEN_WORDS = /(open|opened|opens|began|begins|start|starts|announced)/i;

function deadlineKeyDates(deadline: string | null): KeyDate[] {
  if (!deadline || deadline === "None") return [];
  const found = extractDatedDates(deadline);
  const out: KeyDate[] = [];
  for (const f of found) {
    // Look at the words right before this date (within ~45 chars) to tell opens from closes.
    const before = deadline.slice(Math.max(0, f.index - 45), f.index);
    const segment = before.split(/;|\./).pop() || before;
    const afterDate = deadline.slice(f.pos, f.pos + 40).replace(/^\d{1,2}(?:st|nd|rd|th)?(?:\/\d{1,2}\/\d{2,4})?/, "");
    const rangeStart = /^\s*[-–]\s*(?:[A-Z][a-z]+\.?\s+)?\d/.test(afterDate) && !/^(closes|through|until|by)/i.test(segment.trim().split(/\s+/).pop() || "");
    const isEarly = /early|discount|returning/i.test(segment) || /early bird|discount/i.test(deadline.slice(Math.max(0, f.index - 60), f.index + 10));
    const closes = CLOSE_WORDS.test(segment);
    const opens = OPEN_WORDS.test(segment) && !closes;
    if (opens) continue;
    // Range "Nov 30, 2026 - Jan 14, 2027": the first date is the opening.
    if (rangeStart && !closes) continue;
    // A date that is the start of a registration window with no closing language and is followed by a dash was handled; otherwise keep if closing language or it is the last date.
    if (!closes && found.length > 1 && found.indexOf(f) === 0 && /registration/i.test(deadline)) continue;
    out.push({ iso: f.iso, label: isEarly ? "Early bird / discount ends" : "Registration deadline", kind: "deadline" });
  }
  return out;
}

function eventKeyDates(dates: string | null, name: string): KeyDate[] {
  const found = extractDatedDates(dates);
  const tryout = /tryout/i.test(name);
  return found
    .filter((f) => !isNonEventReferenceDate(dates || "", f))
    .filter((f) => !isWindowEndDate(dates || "", f))
    .filter((f) => f.iso >= "2026-06-01")
    .map((f) => ({ iso: f.iso, label: tryout ? "Tryout date" : "Event date", kind: "event" as const }));
}

function classify(name: string, deadlineKeys: KeyDate[]): EventKind {
  if (/tryout/i.test(name)) return "Tryout";
  if (/clinic|camp|academy|training|sixes/i.test(name)) return "Clinic / camp";
  if (deadlineKeys.some((k) => k.label.startsWith("Registration"))) return "Registration deadline";
  if (deadlineKeys.length) return "Early bird / discount";
  if (/league|season|rec/i.test(name)) return "League / season";
  return "Program";
}

export function allEvents(today = todayInEastern()): FlatEvent[] {
  const out: FlatEvent[] = [];
  for (const c of clubs) {
    c.active2027Events.forEach((e, i) => {
      const dk = deadlineKeyDates(e.deadline);
      const ek = eventKeyDates(e.dates, e.name);
      const keyDates = [...dk, ...ek].sort((a, b) => a.iso.localeCompare(b.iso));
      const upcoming = keyDates.filter((k) => k.iso >= today);
      out.push({
        ...e,
        id: `${slugify(c.name)}-${i}`,
        clubName: c.name,
        clubSlug: slugify(c.name),
        state: c.state,
        region: c.region,
        regionSlug: regionSlug(c.region),
        city: c.city,
        gender: c.gender,
        programType: c.programType,
        instagramHandle: c.instagramHandle,
        instagramUrl: c.instagramUrl,
        kind: classify(e.name, dk),
        keyDates,
        nextDate: upcoming.length ? upcoming[0].iso : null,
        hasExplicitYear: keyDates.length > 0,
      });
    });
  }
  return out;
}

export function watchCards(): WatchCard[] {
  return clubs
    .filter((c) => c.active2027Events.length === 0)
    .map((c) => ({
      id: `watch-${slugify(c.name)}`,
      clubName: c.name,
      clubSlug: slugify(c.name),
      state: c.state,
      region: c.region,
      regionSlug: regionSlug(c.region),
      city: c.city,
      gender: c.gender,
      programType: c.programType,
      ageGroups: c.ageGroups,
      instagramHandle: c.instagramHandle,
      instagramUrl: c.instagramUrl,
      websiteUrl: c.websiteUrl,
      linktreeUrl: c.linktreeUrl,
      typicalCadence: c.typicalCadence,
      featured: /Islanders Lacrosse Club/i.test(c.name),
    }))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.region.localeCompare(b.region) || a.clubName.localeCompare(b.clubName));
}

export interface ClosingItem {
  eventId: string;
  eventName: string;
  clubName: string;
  region: string;
  regionSlug: string;
  state: string;
  iso: string;
  label: string;
  daysAway: number;
  url: string | null;
  note: string | null;
}

export function closingSoon(today = todayInEastern(), horizonDays = 60, limit = 12): ClosingItem[] {
  const items: ClosingItem[] = [];
  for (const e of allEvents(today)) {
    const upcoming = e.keyDates.filter((k) => k.iso >= today && daysBetween(today, k.iso) <= horizonDays);
    if (!upcoming.length) continue;
    // Prefer a deadline if one is upcoming; otherwise the next event/tryout date.
    const pick = upcoming.find((k) => k.kind === "deadline") ?? upcoming[0];
    const label = pick.kind === "deadline" ? pick.label : /tryout/i.test(e.name) ? "Tryout date" : "Event date";
    items.push({
      eventId: e.id,
      eventName: e.name,
      clubName: e.clubName,
      region: e.region,
      regionSlug: e.regionSlug,
      state: e.state,
      iso: pick.iso,
      label,
      daysAway: daysBetween(today, pick.iso),
      url: e.registrationUrl || e.sourceUrl,
      note: /Mount Pleasant/i.test(e.clubName) ? "From an earlier 2027 info sheet; the current town page does not restate a deadline." : null,
    });
  }
  return items.sort((a, b) => a.iso.localeCompare(b.iso) || a.clubName.localeCompare(b.clubName)).slice(0, limit);
}

export function sortEvents(events: FlatEvent[], today = todayInEastern()): FlatEvent[] {
  const rank = (e: FlatEvent) => (e.nextDate ? 0 : e.hasExplicitYear ? 2 : 1);
  return [...events].sort((a, b) => rank(a) - rank(b) || (a.nextDate || "").localeCompare(b.nextDate || "") || a.region.localeCompare(b.region) || a.clubName.localeCompare(b.clubName));
}

export const stats = {
  clubs: clubs.length,
  sc: clubs.filter((c) => c.state === "SC").length,
  nc: clubs.filter((c) => c.state === "NC").length,
  instagram: clubs.filter((c) => c.instagramHandle).length,
  events: clubs.reduce((n, c) => n + c.active2027Events.length, 0),
  regions: REGIONS.length,
};

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;
  return "https://www.carolinaslax.com";
}
