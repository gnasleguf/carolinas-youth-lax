export const MONTHS: Record<string, number> = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4, may: 5, june: 6, jun: 6,
  july: 7, jul: 7, august: 8, aug: 8, september: 9, sep: 9, sept: 9, october: 10, oct: 10, november: 11, nov: 11, december: 12, dec: 12,
};
export interface FoundDate { iso: string; index: number; text: string; pos: number }

const MONTH_RE = "(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\\.?";
const DAY = "(\\d{1,2})(?:st|nd|rd|th)?";
// extra days in a list: ", 13", " & 27", " and January 16" — but not times like "5:30" or "1-2"
const LIST = "((?:\\s*(?:,|&|and|through|-)\\s*(?:" + MONTH_RE + "\\s+)?" + DAY + "(?!\\d|\\s*(?::\\d|\\s*(?:AM|PM|am|pm)\\b)))*)";

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function validYear(y: number) { return y >= 2025 && y <= 2028; }

interface Raw { month: number; day: number; year: number | null; index: number; text: string; pos: number }

/**
 * Extract calendar dates from source text. A year is only used when the text states it:
 * on the date itself, or on a later date in the same list/range ("January 2 and January 16, 2027").
 * Dates with no stated year anywhere in their list are dropped rather than guessed.
 */
export function extractDatedDates(text: string | null | undefined): FoundDate[] {
  if (!text) return [];
  const raw: Raw[] = [];
  const num = /\b(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\b/g;
  let m: RegExpExecArray | null;
  while ((m = num.exec(text))) {
    let y = Number(m[3]); if (y < 100) y += 2000;
    if (validYear(y)) raw.push({ month: Number(m[1]), day: Number(m[2]), year: y, index: m.index, text: m[0], pos: m.index });
  }
  const md = new RegExp("\\b" + MONTH_RE + "\\s+" + DAY + LIST + "(?:,?\\s+(\\d{4})\\b)?(?:\\s*\\((\\d{4})\\b)?", "g");
  while ((m = md.exec(text))) {
    const month = MONTHS[m[1].toLowerCase()];
    const yearStr = m[6] || m[7];
    const year = yearStr && validYear(Number(yearStr)) ? Number(yearStr) : null;
    const firstDayAt = m.index + m[0].indexOf(m[2], m[1].length);
    const group: Raw[] = [{ month, day: Number(m[2]), year: null, index: m.index, text: m[0], pos: firstDayAt }];
    const extra = m[3] || "";
    const itemRe = new RegExp("(?:(,|&|and|through|-)\\s*)?(?:" + MONTH_RE + "\\s+)?" + DAY, "g");
    let it: RegExpExecArray | null;
    let curMonth = month;
    while ((it = itemRe.exec(extra))) {
      if (it[2]) curMonth = MONTHS[it[2].toLowerCase()];
      const extraStart = m.index + m[0].indexOf(extra, m[2].length + m[1].length);
      group.push({ month: curMonth, day: Number(it[3]), year: null, index: m.index, text: m[0], pos: extraStart + it.index + it[0].length - it[3].length });
    }
    if (year) {
      // propagate backwards; a December date followed by a January date with a new year rolls back one year
      let nextYear = year;
      let nextMonth = group[group.length - 1].month;
      for (let i = group.length - 1; i >= 0; i--) {
        if (group[i].month > nextMonth && group[i].month === 12 && nextMonth <= 2) nextYear -= 1;
        group[i].year = nextYear;
        nextMonth = group[i].month;
      }
    }
    raw.push(...group);
  }
  const seen = new Set<string>();
  return raw
    .filter((r) => r.year && r.day >= 1 && r.day <= 31)
    .map((r) => ({ iso: iso(r.year!, r.month, r.day), index: r.index, text: r.text, pos: r.pos }))
    .filter((r) => (seen.has(r.iso) ? false : (seen.add(r.iso), true)))
    .sort((a, b) => a.index - b.index || a.iso.localeCompare(b.iso));
}

export function todayInEastern(): string {
  const override = process.env.CHECK_TODAY?.trim();
  if (override) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(override) || !isIsoDateOrDateTime(override)) {
      throw new Error(`CHECK_TODAY must be a real YYYY-MM-DD date, got ${JSON.stringify(override)}`);
    }
    return override;
  }
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Dates that appear only as a social-post, graphic, or announcement note, not as the event itself. */
export function isNonEventReferenceDate(text: string, found: FoundDate): boolean {
  const around = text.slice(Math.max(0, found.pos - 60), Math.min(text.length, found.pos + Math.max(found.text.length, 24) + 60));
  return /instagram|facebook|tiktok|social media|\bgraphic\b|\bposted\b|announced|announcement/i.test(around);
}

/** A published end-of-window date such as "through May 1, 2027" with no exact start day. */
export function isWindowEndDate(text: string, found: FoundDate): boolean {
  const before = text.slice(Math.max(0, found.index - 24), found.index);
  return /\b(?:through|thru|until|ending)\s+$/i.test(before);
}

/** A later tournament or end-of-season date that is not a separate session start. */
export function isSeasonClosingDate(text: string, found: FoundDate): boolean {
  const before = text.slice(Math.max(0, found.index - 80), found.index);
  return /tournament|end of season|season ends/i.test(before);
}

/** America/New_York UTC offset for a local civil date, e.g. "-05:00" or "-04:00". */
export function easternOffset(isoDate: string, hour = 12, minute = 0): string {
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  for (const offset of ["-05:00", "-04:00"] as const) {
    const instant = new Date(`${isoDate}T${hh}:${mm}:00${offset}`);
    const local = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(instant);
    if (local.startsWith(isoDate) && local.includes(`${hh}:${mm}`)) return offset;
  }
  return "-05:00";
}

export function easternDateTime(isoDate: string, hour: number, minute: number): string {
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${isoDate}T${hh}:${mm}:00${easternOffset(isoDate, hour, minute)}`;
}

export function datePart(isoOrDateTime: string): string {
  return isoOrDateTime.slice(0, 10);
}

export function isIsoDateOrDateTime(value: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  const m = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})([+-]\d{2}:\d{2})$/);
  if (!m) return false;
  if (!isIsoDateOrDateTime(m[1])) return false;
  const hour = Number(m[2]);
  const minute = Number(m[3]);
  const second = Number(m[4]);
  return hour <= 23 && minute <= 59 && second <= 59;
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.UTC(+fromIso.slice(0, 4), +fromIso.slice(5, 7) - 1, +fromIso.slice(8, 10));
  const b = Date.UTC(+toIso.slice(0, 4), +toIso.slice(5, 7) - 1, +toIso.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

export function formatIso(isoDate: string): string {
  const d = new Date(isoDate + "T12:00:00Z");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** Long-form date for "Last verified" copy, e.g. "December 28, 2026". */
export function formatVerifiedDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const d = new Date(isoDate + "T12:00:00Z");
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
