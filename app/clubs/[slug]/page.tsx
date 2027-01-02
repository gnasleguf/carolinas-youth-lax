import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/Directory";
import JsonLd from "@/components/JsonLd";
import {
  allEvents,
  clubBySlug,
  clubLastVerified,
  clubs,
  clubsInRegion,
  getSiteUrl,
  regionBySlug,
  regionSlug,
  slugify,
  sortEvents,
  type Club,
  type FlatEvent,
} from "@/lib/data";
import { formatIso, formatVerifiedDate, todayInEastern } from "@/lib/dates";
import { clubFaqJsonLd, clubFaqs } from "@/lib/faq";
import { eventJsonLdNodes, orgJsonLd } from "@/lib/schema";

export const dynamicParams = false;
/** Hourly ISR so countdowns, metadata, and JSON-LD follow America/New_York without a new deploy. */
export const revalidate = 3600;

export function generateStaticParams() {
  return clubs.map((c) => ({ slug: slugify(c.name) }));
}

function locationLabel(club: Club) {
  const city = club.city?.trim();
  return city ? `${city}, ${club.state}` : club.state;
}

function nextClubDate(events: FlatEvent[], today: string) {
  const upcoming = events
    .flatMap((e) =>
      e.keyDates
        .filter((k) => k.iso >= today)
        .map((k) => ({ ...k, eventName: e.name, tryout: /tryout/i.test(e.name) })),
    )
    .sort((a, b) => a.iso.localeCompare(b.iso) || Number(b.kind === "deadline") - Number(a.kind === "deadline"));
  const preferred = upcoming.find((k) => k.kind === "deadline" || k.tryout) ?? upcoming[0];
  return preferred ?? null;
}

function clubDescription(club: Club, events: FlatEvent[], today: string) {
  const ages = club.ageGroups?.trim() ? ` Ages: ${club.ageGroups}.` : "";
  const next = nextClubDate(events, today);
  if (next) {
    const kind = next.kind === "deadline" ? "registration deadline" : next.tryout ? "tryout" : "event";
    return `${club.name} youth lacrosse in ${locationLabel(club)}.${ages} Next ${kind}: ${formatIso(next.iso)}.`;
  }
  if (events.length > 0) {
    return `${club.name} youth lacrosse in ${locationLabel(club)}.${ages} 2026–2027 dates are posted; confirm the current schedule with the club.`;
  }
  return `${club.name} youth lacrosse in ${locationLabel(club)}.${ages} Watch / Expected Window: no dated 2027 tryout or registration deadline is announced yet.`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const club = clubBySlug(slug);
  if (!club) return {};
  const today = todayInEastern();
  const events = allEvents(today).filter((e) => e.clubSlug === slug);
  const city = club.city?.trim();
  const place = city ? `${city}, ${club.state}` : club.state;
  const title = `${club.name} Youth Lacrosse: 2027 Tryouts, Registration & Schedule (${place})`;
  const description = clubDescription(club, events, today);
  const path = `/clubs/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ClubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const club = clubBySlug(slug);
  if (!club) notFound();

  const today = todayInEastern();
  const rSlug = regionSlug(club.region);
  const region = regionBySlug(rSlug);
  const events = sortEvents(allEvents(today).filter((e) => e.clubSlug === slug), today);
  const others = clubsInRegion(club.region).filter((c) => c.name !== club.name);
  const site = getSiteUrl();
  const clubPath = `${site}/clubs/${slug}`;
  const organizationId = `${clubPath}#organization`;
  const lastVerified = clubLastVerified(club);
  const verifiedLabel = formatVerifiedDate(lastVerified);
  const faqs = clubFaqs(club);
  const registrationUrls = Array.from(
    new Set(club.active2027Events.map((e) => e.registrationUrl).filter((u): u is string => !!u && u !== "None")),
  );

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...orgJsonLd(club, site) }} />
      <JsonLd data={clubFaqJsonLd(faqs, lastVerified, organizationId)} />
      {events.flatMap((e) =>
        eventJsonLdNodes(e, site, today).map((node, i) => (
          <JsonLd key={`${e.id}-${node.startDate ?? "undated"}-${i}`} data={{ "@context": "https://schema.org", ...node }} />
        )),
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Carolinas Lax", item: site },
            { "@type": "ListItem", position: 2, name: club.region, item: `${site}/regions/${rSlug}` },
            { "@type": "ListItem", position: 3, name: club.name, item: clubPath },
          ],
        }}
      />

      <section className="hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Carolinas Lax</Link> <span aria-hidden="true">/</span>{" "}
            {region ? <Link href={`/regions/${region.slug}`}>{region.name}</Link> : <span>{club.region}</span>}{" "}
            <span aria-hidden="true">/</span> <span>{club.name}</span>
          </nav>
          <p className="eyebrow">
            {locationLabel(club)} · {club.region}
          </p>
          <h1>{club.name}</h1>
          <p className="lede">
            {club.programType} · {club.gender} · Ages: {club.ageGroups}
          </p>
          <div className="hero-stats">
            <span>{club.state === "SC" ? "South Carolina" : "North Carolina"}</span>
            <span>{club.programType}</span>
            <span>{club.gender}</span>
            <span>Ages: {club.ageGroups}</span>
          </div>
          <p className="tryouts-all-link">
            <Link href="/tryouts">See all upcoming SC &amp; NC tryouts</Link>
          </p>
        </div>
      </section>

      <div className="container">
        <section className="section faq" aria-labelledby="quick-answers-title">
          <div className="quick-answers-head">
            <h2 id="quick-answers-title">Quick answers</h2>
            <p className="muted">Last verified: {verifiedLabel}</p>
          </div>
          <div className="faq-list">
            {faqs.map((f) => (
              <article key={f.q} className="faq-item">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="club-events-title">
          <h2 id="club-events-title">2026–2027 tryouts, deadlines &amp; schedule</h2>
          {events.length > 0 ? (
            <>
              <p className="muted">Dates are shown exactly as {club.name} published them. Always confirm with the club before registering.</p>
              <div className="grid">
                {events.map((e) => (
                  <EventCard key={e.id} e={e} today={today} />
                ))}
              </div>
            </>
          ) : (
            <div className="watch-notice">
              <p>
                <strong>Watch / Expected Window.</strong> No dated 2027 tryout or registration announcement is verified yet for {club.name}. Typical timing: {club.typicalCadence} Follow the club for the official date — no date is guessed here.
              </p>
            </div>
          )}
        </section>

        <section className="section" aria-labelledby="club-links-title">
          <h2 id="club-links-title">Club links</h2>
          <div className="card-links">
            {club.websiteUrl && (
              <a className="btn btn-small" href={club.websiteUrl} target="_blank" rel="noopener noreferrer">
                Website
              </a>
            )}
            {registrationUrls.map((url) => (
              <a key={url} className="btn btn-small" href={url} target="_blank" rel="noopener noreferrer">
                Registration
              </a>
            ))}
            {club.instagramHandle && (
              <a
                className="badge ig"
                href={club.instagramUrl || `https://www.instagram.com/${club.instagramHandle.replace(/^@/, "")}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span aria-hidden="true">◎</span> {club.instagramHandle}
              </a>
            )}
            {club.linktreeUrl && (
              <a className="textlink" href={club.linktreeUrl} target="_blank" rel="noopener noreferrer">
                Linktree
              </a>
            )}
            {!club.websiteUrl && registrationUrls.length === 0 && !club.instagramHandle && !club.linktreeUrl && (
              <p className="muted">No website, registration page, or Instagram handle is listed yet. Check back as the club publishes 2027 details.</p>
            )}
          </div>
        </section>

        {others.length > 0 && (
          <section className="section" aria-labelledby="same-region-title">
            <h2 id="same-region-title">Other clubs in {club.region}</h2>
            <div className="region-grid">
              {others.map((c) => (
                <Link key={c.name} href={`/clubs/${slugify(c.name)}`} className="region-tile">
                  <strong>{c.name}</strong>
                  <span>
                    {c.city} · {c.programType}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
