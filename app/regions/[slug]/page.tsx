import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Directory from "@/components/Directory";
import ClosingSoon from "@/components/ClosingSoon";
import FaqList from "@/components/FaqList";
import SubmitForm from "@/components/SubmitForm";
import SponsorSection from "@/components/SponsorSection";
import JsonLd from "@/components/JsonLd";
import { REGIONS, allEvents, clubsInRegion, closingSoon, directoryLastModified, getSiteUrl, regionBySlug, sortEvents, watchCards } from "@/lib/data";
import { todayInEastern } from "@/lib/dates";
import { faqJsonLd, regionFaqs } from "@/lib/faq";
import { collectionPageJsonLd, eventListJsonLd, orgListJsonLd } from "@/lib/schema";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = regionBySlug(slug);
  if (!r) return {};
  const n = clubsInRegion(r.name).length;
  const title = `Youth Lacrosse in ${r.name}: 2027 Tryouts, Deadlines & Clubs`;
  const description = `${n} youth lacrosse ${n === 1 ? "program" : "programs"} in ${r.name} (${r.places}). 2027 tryouts, registration deadlines, rec leagues, and Instagram accounts for parents.`;
  return {
    title,
    description,
    alternates: { canonical: `/regions/${r.slug}` },
    openGraph: { title, description, url: `/regions/${r.slug}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function RegionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const region = regionBySlug(slug);
  if (!region) notFound();
  const today = todayInEastern();
  const rc = clubsInRegion(region.name);
  const events = sortEvents(allEvents(today).filter((e) => e.region === region.name), today);
  const watch = watchCards().filter((w) => w.region === region.name);
  const closing = closingSoon(today, 90, 30).filter((c) => c.region === region.name);
  const faqs = regionFaqs(region);
  const site = getSiteUrl();
  const ig = rc.filter((c) => c.instagramHandle).length;
  const dateModified = directoryLastModified();
  const regionUrl = `${site}/regions/${region.slug}`;
  const regionDescription = `${rc.length} youth lacrosse ${rc.length === 1 ? "program" : "programs"} in ${region.name} (${region.places}). 2027 tryouts, registration deadlines, rec leagues, and Instagram accounts for parents.`;

  return (
    <>
      <JsonLd data={collectionPageJsonLd(site, regionUrl, `Youth Lacrosse in ${region.name}`, regionDescription, dateModified)} />
      <JsonLd data={orgListJsonLd(rc, site, `Youth lacrosse clubs in ${region.name}`, dateModified)} />
      {events.length > 0 && <JsonLd data={eventListJsonLd(events, site, `2026–2027 youth lacrosse events in ${region.name}`)} />}
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Carolinas Lax", item: site },
          { "@type": "ListItem", position: 2, name: region.name, item: `${site}/regions/${region.slug}` },
        ],
      }} />

      <section className="hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Carolinas Lax</Link> <span aria-hidden="true">/</span> <span>{region.name}</span></nav>
          <p className="eyebrow">{region.state === "SC" ? "South Carolina" : region.state === "NC" ? "North Carolina" : "South Carolina & North Carolina"}</p>
          <h1>Youth lacrosse in {region.name}</h1>
          <p className="lede">
            {rc.length} verified {rc.length === 1 ? "program" : "programs"} around {region.places}: {events.length} announced 2026–2027 {events.length === 1 ? "event" : "events"} and {ig} Instagram {ig === 1 ? "account" : "accounts"} on the watchlist.
          </p>
          <p className="tryouts-all-link">
            <Link href="/tryouts">See all upcoming SC &amp; NC tryouts</Link>
          </p>
        </div>
      </section>

      <ClosingSoon items={closing} />

      <div className="container">
        <Directory clubs={rc} events={events} watch={watch} today={today} lockedRegion={region.name} />
        <FaqList faqs={faqs} title={`${region.shortName} youth lacrosse FAQ`} />

        <section className="section">
          <h2>Other regions</h2>
          <div className="region-grid">
            {REGIONS.filter((r) => r.slug !== region.slug).map((r) => (
              <Link key={r.slug} href={`/regions/${r.slug}`} className="region-tile"><strong>{r.name}</strong></Link>
            ))}
          </div>
        </section>

        <SubmitForm />
        <SponsorSection stripeUrl={process.env.NEXT_PUBLIC_STRIPE_SPONSOR_URL || null} />
      </div>
    </>
  );
}
