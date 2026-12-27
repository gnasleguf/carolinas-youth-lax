import Directory from "@/components/Directory";
import ClosingSoon from "@/components/ClosingSoon";
import FaqList from "@/components/FaqList";
import SubmitForm from "@/components/SubmitForm";
import SponsorSection from "@/components/SponsorSection";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import { allEvents, clubs, closingSoon, sortEvents, stats, watchCards, getSiteUrl, REGIONS } from "@/lib/data";
import { todayInEastern } from "@/lib/dates";
import { faqJsonLd, homeFaqs } from "@/lib/faq";
import { eventListJsonLd, orgListJsonLd } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const today = todayInEastern();
  const events = sortEvents(allEvents(today), today);
  const watch = watchCards();
  const closing = closingSoon(today, 75, 20);
  const faqs = homeFaqs();
  const site = getSiteUrl();

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "Carolinas Lax", url: site, description: "Youth lacrosse tryouts, registration deadlines, clubs, and Instagram watchlist for South Carolina and North Carolina." }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: "Carolinas Lax", url: site, description: "Youth lacrosse tryouts, registration deadlines, clubs, and Instagram watchlist for South Carolina and North Carolina." }} />
      <JsonLd data={orgListJsonLd(clubs, site)} />
      <JsonLd data={eventListJsonLd(events, site)} />
      <JsonLd data={faqJsonLd(faqs)} />

      <section className="hero">
        <div className="container">
          <p className="eyebrow">South Carolina &amp; North Carolina · 2026–2027 season</p>
          <h1>Youth lacrosse tryouts, deadlines &amp; clubs across the Carolinas</h1>
          <p className="lede">
            {stats.clubs} verified clubs and rec leagues across {stats.regions} regions, {stats.events} announced 2026–2027 events, and {stats.instagram} Instagram accounts to watch — including Islanders Lacrosse Club on James Island.
          </p>
          <div className="hero-stats">
            <span><strong>{stats.sc}</strong> SC clubs</span>
            <span><strong>{stats.nc}</strong> NC clubs</span>
            <span><strong>{stats.events}</strong> events</span>
            <span><strong>{stats.instagram}</strong> Instagram feeds</span>
          </div>
        </div>
      </section>

      <ClosingSoon items={closing} />

      <div className="container">
        <Directory clubs={clubs} events={events} watch={watch} today={today} />

        <section className="section" aria-labelledby="regions-title">
          <h2 id="regions-title">Browse by region</h2>
          <div className="region-grid">
            {REGIONS.map((r) => (
              <Link key={r.slug} href={`/regions/${r.slug}`} className="region-tile">
                <strong>{r.name}</strong>
                <span>{clubs.filter((c) => c.region === r.name).length} clubs · {r.state}</span>
              </Link>
            ))}
          </div>
        </section>

        <FaqList faqs={faqs} title="Youth lacrosse questions parents ask" />
        <SubmitForm />
        <SponsorSection stripeUrl={process.env.NEXT_PUBLIC_STRIPE_SPONSOR_URL || null} />
      </div>
    </>
  );
}
