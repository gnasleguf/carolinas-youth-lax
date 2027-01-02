import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { getSiteUrl, stats } from "@/lib/data";
import { aboutPageJsonLd } from "@/lib/schema";

/** Hourly ISR so the shared footer year is not frozen at the last deployment. */
export const revalidate = 3600;

const title = "About Carolinas Lax: How We Track Youth Lacrosse in SC & NC";

function aboutSummary() {
  return `Carolinas Lax is an independent directory of youth lacrosse clubs and rec leagues across South Carolina and North Carolina, covering tryouts, registration deadlines, and clinics. It currently tracks ${stats.clubs} programs (${stats.sc} in South Carolina and ${stats.nc} in North Carolina) across ${stats.regions} regions, including clubs and rec leagues that run through high school.`;
}

export const metadata: Metadata = {
  title: { absolute: title },
  description: aboutSummary(),
  alternates: { canonical: "/about" },
  openGraph: { title, description: aboutSummary(), url: "/about", type: "website" },
  twitter: { card: "summary_large_image", title, description: aboutSummary() },
};

export default function AboutPage() {
  const site = getSiteUrl();
  const summary = aboutSummary();

  return (
    <>
      <JsonLd data={aboutPageJsonLd(site, title, summary)} />

      <section className="hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Carolinas Lax</Link> <span aria-hidden="true">/</span> <span>About</span>
          </nav>
          <p className="eyebrow">South Carolina &amp; North Carolina</p>
          <h1>{title}</h1>
          <p className="lede">{summary}</p>
          <div className="hero-stats">
            <span><strong>{stats.clubs}</strong> clubs</span>
            <span><strong>{stats.sc}</strong> SC clubs</span>
            <span><strong>{stats.nc}</strong> NC clubs</span>
            <span><strong>{stats.regions}</strong> regions</span>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="section about-copy" aria-labelledby="coverage-title">
          <h2 id="coverage-title">What this directory covers</h2>
          <p>
            Carolinas Lax lists youth lacrosse clubs, rec leagues, tryouts, registration deadlines, and clinics for families in South Carolina and North Carolina. Age groups vary by program: some listings are youth rec teams, and others include middle school and high school players.
          </p>
        </section>

        <section className="section about-copy" id="methodology" aria-labelledby="methodology-title">
          <h2 id="methodology-title">Methodology</h2>
          <p>
            Listings come from club websites, registration pages, and public club Instagram posts. Dates are shown as each club published them.
          </p>
          <p>
            When a club has only a seasonal or typical window, the listing is labeled “Watch / Expected Window” and no date is guessed. Club pages show a last-verified date for that program.
          </p>
          <p>
            Parents should confirm details with the club before registering. Schedules, fees, and eligibility can change after a listing is published.
          </p>
        </section>

        <section className="section about-copy" aria-labelledby="corrections-title">
          <h2 id="corrections-title">Corrections</h2>
          <p>
            If a date, club, or link looks wrong, send a correction through the <Link href="/#submit">Submit form</Link> on the home page. Include the club name and a link to the club’s own announcement when you can.
          </p>
        </section>

        <section className="section about-copy" aria-labelledby="independence-title">
          <h2 id="independence-title">Independence</h2>
          <p>
            Carolinas Lax is not affiliated with any club or league. Club names, dates, and links are listed so families can find programs; registration and team decisions stay with each club.
          </p>
        </section>
      </div>
    </>
  );
}
