import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { directoryLastModified, getSiteUrl } from "@/lib/data";
import { formatIso, formatVerifiedDate, todayInEastern } from "@/lib/dates";
import { collectionPageJsonLd, tryoutsBreadcrumbJsonLd, tryoutsItemListJsonLd } from "@/lib/schema";
import {
  closingThisWeek,
  formatDateList,
  groupTryoutRowsByMonth,
  publishedDatesText,
  undatedTryoutEvents,
  upcomingTryoutRows,
} from "@/lib/tryouts";

const title = "2027 Youth Lacrosse Tryouts & Registration Deadlines in SC & NC | Carolinas Lax";
const description =
  "Upcoming youth lacrosse tryouts, open houses, and registration deadlines published by clubs in South Carolina and North Carolina, sorted by date.";

/** Hourly ISR so upcoming dates and "closing this week" follow America/New_York without a new deploy. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/tryouts" },
  openGraph: { title, description, url: "/tryouts", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

function daysLabel(daysAway: number) {
  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  return `in ${daysAway} days`;
}

export default function TryoutsPage() {
  const today = todayInEastern();
  const site = getSiteUrl();
  const rows = upcomingTryoutRows(today);
  const months = groupTryoutRowsByMonth(rows);
  const closing = closingThisWeek(today, 7);
  const undated = undatedTryoutEvents(today);
  const dateModified = directoryLastModified();
  const pageUrl = `${site}/tryouts`;

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(
          site,
          pageUrl,
          "2027 Youth Lacrosse Tryouts & Registration Deadlines (SC & NC)",
          description,
          dateModified,
        )}
      />
      <JsonLd data={tryoutsItemListJsonLd(rows.map((r) => r.event), site)} />
      <JsonLd data={tryoutsBreadcrumbJsonLd(site)} />

      <section className="hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Carolinas Lax</Link> <span aria-hidden="true">/</span> <span>Tryouts &amp; Deadlines</span>
          </nav>
          <p className="eyebrow">South Carolina &amp; North Carolina · Updated {formatVerifiedDate(today)}</p>
          <h1>2027 Youth Lacrosse Tryouts &amp; Registration Deadlines (SC &amp; NC)</h1>
          <p className="lede">
            Upcoming dated tryouts, open houses, clinics, league starts, and registration deadlines across SC and NC, grouped by month. Dates are copied from each club and drop off after they pass.
          </p>
        </div>
      </section>

      <section className="closing tryouts-closing" aria-labelledby="closing-week-title">
        <div className="container">
          <div className="closing-head">
            <h2 id="closing-week-title">Closing this week</h2>
            <p>Registration deadlines in the next 7 days, as of {formatIso(today)}.</p>
          </div>
          {closing.length > 0 ? (
            <ul className="closing-strip">
              {closing.map((item) => (
                <li key={`${item.eventId}-${item.iso}-${item.label}`} className="closing-item">
                  <Link href={`/clubs/${item.clubSlug}`}>
                    <span className="closing-date">{formatIso(item.iso)}</span>
                    <span className="closing-days">{daysLabel(item.daysAway)}</span>
                    <span className="closing-club">{item.clubName}</span>
                    <span className="closing-event">{item.eventName}</span>
                    <span className="closing-label">{item.label}</span>
                    <span className="closing-note">
                      {item.city} · {item.region}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No published registration deadlines fall in the next 7 days.</p>
          )}
        </div>
      </section>

      <div className="container">
        {months.map((month) => (
          <section key={month.key} className="section tryouts-month" aria-labelledby={`month-${month.key}`}>
            <h2 id={`month-${month.key}`}>{month.label}</h2>
            <ol className="tryouts-list">
              {month.rows.map((row) => {
                const e = row.event;
                return (
                  <li key={e.id} className="tryouts-row">
                    <div className="tryouts-when">
                      {row.deadlines.map((deadline) => (
                        <p key={`${e.id}-${deadline.iso}-${deadline.label}`}>
                          <span className="tryouts-kicker">{deadline.label}</span>
                          <strong>{formatIso(deadline.iso)}</strong>
                        </p>
                      ))}
                      {row.eventDates.length > 0 && (
                        <p>
                          <span className="tryouts-kicker">{/tryout/i.test(e.name) ? "Tryout / event date" : "Event date"}</span>
                          <strong>{formatDateList(row.eventDates)}</strong>
                        </p>
                      )}
                      {row.deadlines.length === 0 && row.eventDates.length === 0 && (
                        <p>
                          <span className="tryouts-kicker">Next dated milestone</span>
                          <strong>{formatIso(row.sortDate)}</strong>
                        </p>
                      )}
                    </div>
                    <div className="tryouts-main">
                      <p className="tryouts-club">
                        <Link href={`/clubs/${e.clubSlug}`}>{e.clubName}</Link>
                      </p>
                      <h3>{e.name}</h3>
                      <p className="tryouts-meta">
                        {e.city}
                        {" · "}
                        <Link href={`/regions/${e.regionSlug}`}>{e.region}</Link>
                        {" · "}
                        <span className="badge kind">{e.kind}</span>
                        {row.fee ? (
                          <>
                            {" · "}
                            <span className="tryouts-fee">Fee: {row.fee}</span>
                          </>
                        ) : null}
                      </p>
                      {publishedDatesText(e) ? <p className="fine">Published dates: {publishedDatesText(e)}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        {months.length === 0 && (
          <section className="section">
            <p className="empty">No upcoming dated tryouts or registration deadlines are listed right now.</p>
          </section>
        )}

        {undated.length > 0 && (
          <section className="section" aria-labelledby="undated-title">
            <h2 id="undated-title">Dates not yet announced</h2>
            <p className="muted">
              These listings are published as a season, month, or window without a calendar day and year we can sort. Open the club page for the source wording.
            </p>
            <ul className="tryouts-undated">
              {undated.map((e) => (
                <li key={e.id}>
                  <Link href={`/clubs/${e.clubSlug}`}>{e.clubName}</Link>
                  {" — "}
                  {e.name}
                  {publishedDatesText(e) ? <span className="muted"> · {publishedDatesText(e)}</span> : null}
                  {" · "}
                  <Link href={`/regions/${e.regionSlug}`}>{e.region}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
