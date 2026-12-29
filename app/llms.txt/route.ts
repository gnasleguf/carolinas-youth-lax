import { REGIONS, clubs, clubsInRegion, allEvents, getSiteUrl, stats } from "@/lib/data";

export const dynamic = "force-dynamic";

export function GET() {
  const site = getSiteUrl();
  const events = allEvents();
  const lines: string[] = [];
  lines.push("# Carolinas Lax", "");
  lines.push("> Carolinas Lax is a directory of youth lacrosse clubs, rec leagues, tryouts, and registration deadlines across South Carolina and North Carolina. It tracks " + stats.clubs + " verified programs (" + stats.sc + " in SC, " + stats.nc + " in NC) across " + stats.regions + " regions, " + stats.instagram + " verified Instagram accounts, and " + stats.events + " announced 2026–2027 events.", "");
  lines.push("Dates are reproduced as published by each club. When a club has only a seasonal or typical window, it is labeled \"Watch / Expected Window\" and no date is inferred. Always confirm details with the club.", "");
  lines.push("## Main pages", "");
  lines.push(`- [Home: deadlines, tryouts, clubs, FAQ](${site}/)`);
  lines.push(`- [About & methodology](${site}/about)`);
  lines.push(`- [Sitemap](${site}/sitemap.xml)`, "");
  lines.push("## Regions", "");
  for (const r of REGIONS) {
    const rc = clubsInRegion(r.name);
    lines.push(`- [${r.name}](${site}/regions/${r.slug}) — ${rc.length} ${rc.length === 1 ? "program" : "programs"}; ${r.places}`);
  }
  lines.push("");
  for (const r of REGIONS) {
    const rc = clubsInRegion(r.name);
    lines.push(`## ${r.name}`, "", `Regional page: ${site}/regions/${r.slug}`, "");
    for (const c of rc) {
      const links = [c.websiteUrl ? `website: ${c.websiteUrl}` : null, c.instagramHandle ? `Instagram: ${c.instagramHandle}` : null, c.linktreeUrl ? `Linktree: ${c.linktreeUrl}` : null].filter(Boolean).join("; ");
      lines.push(`- **${c.name}** — ${c.city}, ${c.state}; ${c.gender}; ${c.programType}; ages: ${c.ageGroups}${links ? "; " + links : ""}`);
      lines.push(`  - Typical timing: ${c.typicalCadence}`);
      for (const e of c.active2027Events) {
        lines.push(`  - Event: ${e.name}. Dates: ${e.dates}.${e.deadline && e.deadline !== "None" ? " Registration: " + e.deadline + "." : ""}${e.venue && e.venue !== "None" ? " Venue: " + e.venue + "." : ""}${e.registrationUrl ? " Link: " + e.registrationUrl : ""}`);
      }
      if (c.active2027Events.length === 0) lines.push("  - 2027 status: Watch / Expected Window (no dated 2027 announcement verified).");
    }
    lines.push("");
  }
  lines.push("## Announced 2026–2027 events (summary)", "");
  for (const e of events) lines.push(`- ${e.state} · ${e.region} · ${e.clubName}: ${e.name} — ${e.dates}`);
  lines.push("", "## Publisher", "", "Carolinas Lax is operated by Birdsong Holdings LLC.", "");
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
