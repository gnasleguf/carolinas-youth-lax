import { allEvents, clubs, getSiteUrl } from "../lib/data";
import { todayInEastern } from "../lib/dates";
import { eventJsonLdNodes, sportsEventDateIssues } from "../lib/schema";

const today = todayInEastern();
const site = getSiteUrl();
const events = allEvents(today);
const issues: string[] = [];

if (clubs.length !== 66) {
  issues.push(`Expected 66 clubs, found ${clubs.length}`);
}

let sportsEventCount = 0;
for (const event of events) {
  const nodes = eventJsonLdNodes(event, site, today);
  sportsEventCount += nodes.length;
  issues.push(...sportsEventDateIssues(event, site, today));
  for (const node of nodes) {
    if (node["@type"] !== "SportsEvent") {
      issues.push(`${event.clubName} / ${event.name}: JSON-LD @type is not SportsEvent`);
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

if (issues.length) {
  console.error(`SportsEvent schema check failed (${issues.length}):`);
  for (const issue of issues) console.error(`- ${issue}`);
  process.exit(1);
}

console.log(`SportsEvent schema check passed for ${clubs.length} clubs, ${events.length} listings, ${sportsEventCount} SportsEvent nodes (today ${today} America/New_York).`);
