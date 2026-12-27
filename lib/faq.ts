import { clubs, clubsInRegion, allEvents, REGIONS, type RegionInfo, stats } from "./data";

export interface Faq { q: string; a: string }

function list(names: string[]) {
  if (names.length <= 1) return names.join("");
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

function clubSummary(regionName: string) {
  return clubsInRegion(regionName).map((c) => `${c.name} (${c.city}; ${c.gender}; ${c.programType})`);
}

function datedLines(regionName: string) {
  return allEvents()
    .filter((e) => e.region === regionName)
    .map((e) => {
      const dl = e.deadline && e.deadline !== "None" ? ` Deadline/registration notes: ${e.deadline}.` : "";
      return `${e.clubName} — ${e.name}: ${e.dates}.${dl}`;
    });
}

export function regionFaqs(region: RegionInfo): Faq[] {
  const rc = clubsInRegion(region.name);
  const ig = rc.filter((c) => c.instagramHandle);
  const lines = datedLines(region.name);
  const where = region.name.startsWith("Statewide") ? `across ${region.places}` : `in ${region.shortName} (${region.places})`;
  const faqs: Faq[] = [
    {
      q: `Where can kids play youth lacrosse ${where}?`,
      a: rc.length
        ? `Carolinas Youth Lax tracks ${rc.length} youth lacrosse ${rc.length === 1 ? "program" : "programs"} in the ${region.name} region: ${list(clubSummary(region.name))}.`
        : `No programs are listed for this region yet.`,
    },
    {
      q: `What 2027 lacrosse tryouts, registration deadlines, and seasons are announced for ${region.shortName}?`,
      a: lines.length
        ? `Verified 2026–2027 listings for ${region.name}: ${lines.join(" ")}`
        : `No dated 2027 tryouts or registration deadlines have been verified for ${region.name} yet. Check each club's website or Instagram for announcements; typical timing is noted on each club card.`,
    },
    {
      q: `Which ${region.shortName} lacrosse clubs post announcements on Instagram?`,
      a: ig.length
        ? `${ig.length} of the ${rc.length} tracked ${region.name} programs have a verified Instagram account: ${list(ig.map((c) => `${c.name} (${c.instagramHandle})`))}.`
        : `None of the tracked ${region.name} programs has a verified Instagram account; use the club websites linked on this page.`,
    },
  ];
  const watch = rc.filter((c) => c.active2027Events.length === 0);
  if (watch.length) {
    faqs.push({
      q: `Which ${region.shortName} clubs have not announced 2027 dates yet?`,
      a: `${list(watch.map((c) => c.name))} ${watch.length === 1 ? "has" : "have"} no verified dated 2027 listing yet. Typical timing: ${watch.map((c) => `${c.name}: ${c.typicalCadence}`).join(" ")}`,
    });
  }
  return faqs;
}

export function homeFaqs(): Faq[] {
  const chs = REGIONS.find((r) => r.slug === "charleston-lowcountry")!;
  const clt = clubsInRegion("Charlotte / Lake Norman");
  const rdu = clubsInRegion("Raleigh-Durham / Triangle");
  const ev = allEvents();
  const tryouts = (region: string) => ev.filter((e) => e.region === region && /tryout/i.test(e.name));
  const fmt = (e: (typeof ev)[number]) => `${e.clubName} — ${e.name}: ${e.dates}${e.deadline && e.deadline !== "None" ? ` (${e.deadline})` : ""}`;
  const summerCadence = (list2: typeof clubs) =>
    list2.filter((c) => /summer/i.test(c.typicalCadence) && c.active2027Events.every((e) => !/tryout/i.test(e.name))).map((c) => `${c.name}: ${c.typicalCadence}`);
  const loco = ev.filter((e) => /LoCo Lax/i.test(e.clubName + e.name) && /January 2, 2027/.test(e.deadline || ""));
  const islanders = clubs.find((c) => c.name === "Islanders Lacrosse Club");
  return [
    {
      q: "Where can kids play youth lacrosse in Charleston, SC?",
      a: `Tracked Charleston / Lowcountry programs include ${list(clubSummary(chs.name))}.`,
    },
    {
      q: "When are 2027 summer lacrosse tryouts in Charleston?",
      a: [
        ...tryouts(chs.name).map(fmt),
        islanders ? `Islanders Lacrosse Club (James Island): ${islanders.typicalCadence}` : "",
      ].filter(Boolean).join(" ") || "No dated 2027 tryouts are verified yet.",
    },
    {
      q: "When are 2027 summer lacrosse tryouts in Charlotte and Raleigh?",
      a: [
        ...tryouts("Charlotte / Lake Norman").map(fmt),
        ...tryouts("Raleigh-Durham / Triangle").map(fmt),
        ...summerCadence(clt),
        ...summerCadence(rdu),
        "Where a club has not published a 2027 date, Carolinas Youth Lax lists it as a watch item rather than guessing a date.",
      ].join(" "),
    },
    {
      q: "When does LoCo Lax (formerly CYLL) spring registration close?",
      a: loco.length
        ? loco.map((e) => `${e.name}: ${e.deadline}.`).join(" ")
        : "See the LoCo Lax listing for current registration details.",
    },
    {
      q: "How many youth lacrosse clubs does Carolinas Youth Lax track?",
      a: `${stats.clubs} verified clubs, rec leagues, and youth programs (${stats.sc} in South Carolina and ${stats.nc} in North Carolina) across ${stats.regions} regions, with ${stats.instagram} verified Instagram accounts and ${stats.events} dated or announced 2026–2027 events.`,
    },
    {
      q: "How do I add a club, tryout, or deadline?",
      a: "Coaches and parents can use the submission form on this site to send a club, event, deadline, and optional Instagram handle. Submissions are reviewed against the club's own website or Instagram before being listed.",
    },
  ];
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
