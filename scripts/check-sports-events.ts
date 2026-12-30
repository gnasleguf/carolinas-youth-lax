import { allEvents, clubs, getSiteUrl } from "../lib/data";
import { todayInEastern } from "../lib/dates";
import { clubEventPageUrl, clubOgImageUrl, clubPageUrl, eventJsonLdNodes, sportsEventDateIssues } from "../lib/schema";

const today = todayInEastern();
const site = getSiteUrl();
const events = allEvents(today);
const issues: string[] = [];

if (clubs.length !== 66) {
  issues.push(`Expected 66 clubs, found ${clubs.length}`);
}
if (events.length !== 54) {
  issues.push(`Expected 54 event listings, found ${events.length}`);
}

let sportsEventCount = 0;
for (const event of events) {
  const nodes = eventJsonLdNodes(event, site, today);
  sportsEventCount += nodes.length;
  issues.push(...sportsEventDateIssues(event, site, today));
  const clubUrl = clubPageUrl(site, event.clubSlug);
  const eventUrl = clubEventPageUrl(site, event);
  const imageUrl = clubOgImageUrl(site, event.clubSlug);
  for (const node of nodes) {
    if (node["@type"] !== "SportsEvent") {
      issues.push(`${event.clubName} / ${event.name}: JSON-LD @type is not SportsEvent`);
    }
    if (node.url !== eventUrl) {
      issues.push(`${event.clubName} / ${event.name}: SportsEvent url was ${node.url}, expected ${eventUrl}`);
    }
    if (node.image !== imageUrl) {
      issues.push(`${event.clubName} / ${event.name}: SportsEvent image was ${node.image}, expected ${imageUrl}`);
    }
    if (node.organizer?.url !== clubUrl) {
      issues.push(`${event.clubName} / ${event.name}: organizer url was ${node.organizer?.url}, expected ${clubUrl}`);
    }
    const registrationUrl = event.registrationUrl && event.registrationUrl !== "None" ? event.registrationUrl : null;
    if (node.offers) {
      if (registrationUrl && node.offers.url !== registrationUrl) {
        issues.push(`${event.clubName} / ${event.name}: offers.url was ${node.offers.url}, expected registration URL ${registrationUrl}`);
      }
    }
    if (registrationUrl && node.url === registrationUrl) {
      issues.push(`${event.clubName} / ${event.name}: SportsEvent url still points at the registration site`);
    }
  }
}

function clubEvents(slug: string) {
  return events.filter((e) => e.clubSlug === slug);
}

const islanders = clubEvents("islanders-lacrosse-club").flatMap((e) => eventJsonLdNodes(e, site, today));
const boys = islanders.find((n) => /Tryouts - Boys/.test(n.name));
const girls = islanders.find((n) => /Tryouts - Girls/.test(n.name));
if (boys?.startDate !== "2027-01-09T09:00:00-05:00" || boys.endDate !== "2027-01-09T12:00:00-05:00") {
  issues.push(`Islanders boys JSON-LD dates were ${boys?.startDate} / ${boys?.endDate}`);
}
if (girls?.startDate !== "2027-01-23T09:00:00-05:00" || girls.endDate !== "2027-01-23T12:00:00-05:00") {
  issues.push(`Islanders girls JSON-LD dates were ${girls?.startDate} / ${girls?.endDate}`);
}
if (girls?.location.address && "streetAddress" in girls.location.address && girls.location.address.streetAddress !== "1929 N Grimball Rd") {
  issues.push(`Islanders streetAddress was ${"streetAddress" in girls.location.address ? girls.location.address.streetAddress : "missing"}`);
}
if (girls?.location.address && "postalCode" in girls.location.address && girls.location.address.postalCode !== "29412") {
  issues.push(`Islanders postalCode was ${"postalCode" in girls.location.address ? girls.location.address.postalCode : "missing"}`);
}
if (boys?.offers?.price !== "50" || boys.offers.validThrough !== "2027-01-01") {
  issues.push(`Islanders boys offer was ${JSON.stringify(boys?.offers)}`);
}
if (girls?.offers?.price !== "50" || girls.offers.validThrough !== "2027-01-08") {
  issues.push(`Islanders girls offer was ${JSON.stringify(girls?.offers)}`);
}

const rivals = clubEvents("carolina-rivals-lacrosse")
  .filter((e) => /Winter Academy/.test(e.name))
  .flatMap((e) => eventJsonLdNodes(e, site, today));
const rivalStarts = rivals.map((n) => n.startDate);
if (!rivalStarts.includes("2027-01-02") || !rivalStarts.includes("2027-01-16")) {
  issues.push(`Carolina Rivals Winter Academy sessions were ${rivalStarts.join(", ") || "none"}`);
}
if (rivalStarts.some((d) => d?.startsWith("2026-12-19"))) {
  issues.push("Carolina Rivals Winter Academy still emits the past December 19, 2026 session");
}

const cylc = clubEvents("carolina-youth-lacrosse-club").flatMap((e) => eventJsonLdNodes(e, site, today));
if (cylc.length !== 1 || cylc[0]?.startDate || cylc[0]?.endDate !== "2027-05-01") {
  issues.push(`CYLC spring JSON-LD dates were ${cylc[0]?.startDate} / ${cylc[0]?.endDate}`);
}
if (cylc[0]?.location.address && "streetAddress" in cylc[0].location.address && cylc[0].location.address.streetAddress !== "3829 Forestville Rd") {
  issues.push(`CYLC streetAddress was ${"streetAddress" in cylc[0].location.address ? cylc[0].location.address.streetAddress : "missing"}`);
}

const cyla = clubEvents("carteret-youth-lacrosse-association-tomahawks").flatMap((e) => eventJsonLdNodes(e, site, today));
if (cyla.length !== 1 || cyla[0]?.startDate !== "2027-02-01" || cyla[0]?.endDate !== "2027-05-08") {
  issues.push(`CYLA spring JSON-LD dates were ${cyla.map((n) => `${n.startDate}/${n.endDate}`).join(", ") || "none"}`);
}

const team91Camps = clubEvents("team-91-charlotte")
  .filter((e) => /Summer Day Camps/.test(e.name))
  .flatMap((e) => eventJsonLdNodes(e, site, today));
const campStarts = team91Camps.map((n) => n.startDate);
const campEnds = team91Camps.map((n) => n.endDate);
if (
  campStarts.join(",") !== "2027-06-14T08:00:00-04:00,2027-06-21T08:00:00-04:00,2027-07-12T08:00:00-04:00" ||
  campEnds.join(",") !== "2027-06-17T12:00:00-04:00,2027-06-24T12:00:00-04:00,2027-07-15T12:00:00-04:00"
) {
  issues.push(`Team 91 summer camp sessions were ${team91Camps.map((n) => `${n.startDate}/${n.endDate}`).join(", ") || "none"}`);
}
if (team91Camps[0]?.offers?.price !== "250") {
  issues.push(`Team 91 summer camp offer was ${JSON.stringify(team91Camps[0]?.offers)}`);
}

if (issues.length) {
  console.error(`SportsEvent schema check failed (${issues.length}):`);
  for (const issue of issues) console.error(`- ${issue}`);
  process.exit(1);
}

console.log(`SportsEvent schema check passed for ${clubs.length} clubs, ${events.length} listings, ${sportsEventCount} SportsEvent nodes (today ${today} America/New_York).`);
