"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Club, FlatEvent, WatchCard } from "@/lib/data";
import { REGIONS, slugify } from "@/lib/data";

type Tab = "deadlines" | "clubs";

function fmt(iso: string) {
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
function days(from: string, to: string) {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);
}
function clean(v: string | null | undefined) {
  return v && v !== "None" ? v : null;
}
function norm(s: string) {
  return s.toLowerCase().replace(/^@/, "");
}

function IgBadge({ handle, url }: { handle: string | null; url: string | null }) {
  if (!handle) return null;
  return (
    <a className="badge ig" href={url || `https://www.instagram.com/${handle.replace(/^@/, "")}/`} target="_blank" rel="noopener noreferrer">
      <span aria-hidden="true">◎</span> {handle}
    </a>
  );
}

export function EventCard({ e, today }: { e: FlatEvent; today: string }) {
  const deadline = clean(e.deadline);
  const venue = clean(e.venue);
  const reg = clean(e.registrationUrl);
  const src = clean(e.sourceUrl);
  const upcoming = e.nextDate;
  const past = e.hasExplicitYear && !upcoming;
  return (
    <article className="card event-card" data-track-card id={`event-${e.id}`}>
      <div className="card-top">
        <span className={`badge kind kind-${e.kind.split(" ")[0].toLowerCase()}`}>{e.kind}</span>
        {upcoming ? (
          <span className="badge date">{fmt(upcoming)}{days(today, upcoming) <= 21 ? ` · ${days(today, upcoming) === 0 ? "today" : days(today, upcoming) + "d"}` : ""}</span>
        ) : past ? (
          <span className="badge muted-badge">Dated listing</span>
        ) : (
          <span className="badge watch-badge">Watch / Expected Window</span>
        )}
      </div>
      <h3>{e.name}</h3>
      <p className="club-line">
        <Link href={`/clubs/${e.clubSlug}`}>{e.clubName}</Link> · {e.city}
      </p>
      <dl className="facts">
        <div><dt>When</dt><dd>{e.dates}</dd></div>
        {deadline && <div><dt>Registration</dt><dd>{deadline}</dd></div>}
        {venue && <div><dt>Where</dt><dd>{venue}</dd></div>}
      </dl>
      <div className="card-links">
        {reg && <a className="btn btn-small" href={reg} target="_blank" rel="noopener noreferrer">Register / details</a>}
        {src && src !== reg && <a className="textlink" href={src} target="_blank" rel="noopener noreferrer">Source</a>}
        <IgBadge handle={e.instagramHandle} url={e.instagramUrl} />
        <Link className="textlink" href={`/regions/${e.regionSlug}`}>{e.region}</Link>
      </div>
    </article>
  );
}

export function WatchCardView({ w }: { w: WatchCard }) {
  return (
    <article className={`card watch-card${w.featured ? " featured" : ""}`} data-track-card id={`watch-${w.clubSlug}`}>
      <div className="card-top">
        <span className="badge watch-badge">Watch / Expected Window</span>
        {w.featured && <span className="badge featured-badge">Islanders LC</span>}
      </div>
      <h3><Link href={`/clubs/${w.clubSlug}`}>{w.clubName}</Link></h3>
      <p className="club-line">{w.city} · {w.gender} · {w.programType}</p>
      <p className="ages">{w.ageGroups}</p>
      <p className="cadence"><strong>Typical timing:</strong> {w.typicalCadence}</p>
      <p className="fine">No dated 2027 announcement verified yet. Follow the club for the official date.</p>
      <div className="card-links">
        <IgBadge handle={w.instagramHandle} url={w.instagramUrl} />
        {w.websiteUrl && <a className="textlink" href={w.websiteUrl} target="_blank" rel="noopener noreferrer">Website</a>}
        {w.linktreeUrl && <a className="textlink" href={w.linktreeUrl} target="_blank" rel="noopener noreferrer">Linktree</a>}
        <Link className="textlink" href={`/regions/${w.regionSlug}`}>{w.region}</Link>
      </div>
    </article>
  );
}

export function ClubCard({ c }: { c: Club }) {
  return (
    <article className="card club-card" data-track-card id={`club-${slugify(c.name)}`}>
      <div className="card-top">
        <span className={`badge state state-${c.state.toLowerCase()}`}>{c.state}</span>
        <span className="badge">{c.programType}</span>
        <span className="badge">{c.gender}</span>
      </div>
      <h3><Link href={`/clubs/${slugify(c.name)}`}>{c.name}</Link></h3>
      <p className="club-line">{c.city}</p>
      <p className="ages"><strong>Ages:</strong> {c.ageGroups}</p>
      <p className="cadence"><strong>Typical timing:</strong> {c.typicalCadence}</p>
      {c.active2027Events.length > 0 && (
        <ul className="mini-events">
          {c.active2027Events.map((e) => (
            <li key={e.name}><strong>{e.name}</strong> — {e.dates}{clean(e.deadline) ? ` · ${e.deadline}` : ""}</li>
          ))}
        </ul>
      )}
      <div className="card-links">
        <IgBadge handle={c.instagramHandle} url={c.instagramUrl} />
        {c.websiteUrl && <a className="textlink" href={c.websiteUrl} target="_blank" rel="noopener noreferrer">Website</a>}
        {c.linktreeUrl && <a className="textlink" href={c.linktreeUrl} target="_blank" rel="noopener noreferrer">Linktree</a>}
        <Link className="textlink" href={`/regions/${REGIONS.find((r) => r.name === c.region)?.slug ?? ""}`}>{c.region}</Link>
      </div>
    </article>
  );
}

export default function Directory({
  clubs,
  events,
  watch,
  today,
  lockedRegion,
}: {
  clubs: Club[];
  events: FlatEvent[];
  watch: WatchCard[];
  today: string;
  lockedRegion?: string;
}) {
  const [tab, setTab] = useState<Tab>("deadlines");
  const [state, setState] = useState<"All" | "SC" | "NC">("All");
  const [region, setRegion] = useState<string>(lockedRegion ?? "All");
  const [ptype, setPtype] = useState("All");
  const [gender, setGender] = useState("All");
  const [hasIg, setHasIg] = useState(false);
  const [hasEvent, setHasEvent] = useState(false);
  const [q, setQ] = useState("");

  const ptypes = useMemo(() => Array.from(new Set(clubs.map((c) => c.programType))).sort(), [clubs]);
  const genders = useMemo(() => Array.from(new Set(clubs.map((c) => c.gender))).sort(), [clubs]);
  const clubByName = useMemo(() => new Map(clubs.map((c) => [c.name, c])), [clubs]);

  const query = norm(q.trim());
  const matchesQuery = (...fields: (string | null | undefined)[]) => !query || fields.some((f) => f && norm(f).includes(query));

  const clubPass = (c: { state: string; region: string; programType: string; gender: string; instagramHandle: string | null; city: string }, eventCount: number) =>
    (state === "All" || c.state === state) &&
    (region === "All" || c.region === region) &&
    (ptype === "All" || c.programType === ptype) &&
    (gender === "All" || c.gender === gender) &&
    (!hasIg || !!c.instagramHandle) &&
    (!hasEvent || eventCount > 0);

  const filteredClubs = clubs.filter((c) => clubPass(c, c.active2027Events.length) && matchesQuery(c.name, c.city, c.region, c.instagramHandle));
  const filteredEvents = events.filter((e) => {
    const c = clubByName.get(e.clubName);
    return clubPass({ ...e, instagramHandle: e.instagramHandle }, c?.active2027Events.length ?? 1) && matchesQuery(e.clubName, e.name, e.city, e.region, e.instagramHandle);
  });
  const filteredWatch = watch.filter((w) => {
    const c = clubByName.get(w.clubName);
    return clubPass(w, c?.active2027Events.length ?? 0) && matchesQuery(w.clubName, w.city, w.region, w.instagramHandle);
  });

  const regionCounts = REGIONS.map((r) => ({ ...r, count: clubs.filter((c) => c.region === r.name).length })).filter((r) => r.count > 0 || !lockedRegion);

  function reset() {
    setState("All"); setRegion(lockedRegion ?? "All"); setPtype("All"); setGender("All"); setHasIg(false); setHasEvent(false); setQ("");
  }

  return (
    <section className="section directory" id="directory">
      <div className="tabs" role="tablist" aria-label="Directory views">
        <button role="tab" id="tab-deadlines" aria-selected={tab === "deadlines"} aria-controls="deadlines" className={tab === "deadlines" ? "tab active" : "tab"} onClick={() => setTab("deadlines")}>
          Deadlines &amp; Tryouts <span className="count">{events.length}</span>
        </button>
        <button role="tab" id="tab-clubs" aria-selected={tab === "clubs"} aria-controls="clubs" className={tab === "clubs" ? "tab active" : "tab"} onClick={() => setTab("clubs")}>
          Tracked Clubs &amp; Instagram Watchlist <span className="count">{clubs.length}</span>
        </button>
      </div>

      <div className="filters" role="search">
        <label className="search">
          <span className="sr-only">Search clubs, cities, regions, Instagram handles</span>
          <input type="search" placeholder="Search club, city, region, or @instagram" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="seg" role="group" aria-label="State">
          {(["All", "SC", "NC"] as const).map((s) => (
            <button key={s} className={state === s ? "seg-btn active" : "seg-btn"} aria-pressed={state === s} onClick={() => setState(s)}>{s === "All" ? "All states" : s}</button>
          ))}
        </div>
        {!lockedRegion && (
          <label>Region
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="All">All regions</option>
              {REGIONS.map((r) => <option key={r.slug} value={r.name}>{r.name}</option>)}
            </select>
          </label>
        )}
        <label>Program type
          <select value={ptype} onChange={(e) => setPtype(e.target.value)}>
            <option value="All">All types</option>
            {ptypes.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>Gender
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="All">All</option>
            {genders.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={hasIg} onChange={(e) => setHasIg(e.target.checked)} /> Has Instagram</label>
        <label className="check"><input type="checkbox" checked={hasEvent} onChange={(e) => setHasEvent(e.target.checked)} /> Has 2027 event</label>
        <button className="linklike" onClick={reset}>Reset</button>
      </div>

      {!lockedRegion && (
        <div className="region-chips" id="regions" aria-label="Regions">
          {regionCounts.map((r) => (
            <span key={r.slug} className="chip-wrap">
              <button className={region === r.name ? "chip active" : "chip"} onClick={() => { setRegion(region === r.name ? "All" : r.name); }}>
                {r.name} <span className="count">{r.count}</span>
              </button>
              <Link className="chip-link" href={`/regions/${r.slug}`} aria-label={`${r.name} regional page`}>↗</Link>
            </span>
          ))}
        </div>
      )}

      <div id="deadlines" role="tabpanel" aria-labelledby="tab-deadlines" className={tab !== "deadlines" ? "panel-inactive" : undefined}>
        <h2>Deadlines &amp; Tryouts</h2>
        <p className="muted">{filteredEvents.length} verified 2026–2027 events. Dates are shown exactly as each club published them.</p>
        <div className="grid">
          {filteredEvents.map((e) => <EventCard key={e.id} e={e} today={today} />)}
        </div>
        {filteredEvents.length === 0 && <p className="empty">No events match these filters.</p>}

        <h2 className="subhead">Watch / Expected Window</h2>
        <p className="muted">Clubs with no verified dated 2027 announcement yet. Typical timing is shown from club sources — no dates are guessed.</p>
        <div className="grid">
          {filteredWatch.map((w) => <WatchCardView key={w.id} w={w} />)}
        </div>
      </div>

      <div id="clubs" role="tabpanel" aria-labelledby="tab-clubs" className={tab !== "clubs" ? "panel-inactive" : undefined}>
        <h2>Tracked Clubs &amp; Instagram Watchlist</h2>
        <p className="muted">{filteredClubs.length} of {clubs.length} clubs · {filteredClubs.filter((c) => c.instagramHandle).length} with Instagram</p>
        <div className="grid">
          {filteredClubs.map((c) => <ClubCard key={c.name} c={c} />)}
        </div>
        {filteredClubs.length === 0 && <p className="empty">No clubs match these filters.</p>}
      </div>
    </section>
  );
}
