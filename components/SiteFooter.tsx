import Link from "next/link";
import { REGIONS } from "@/lib/data";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="footer-title">Carolinas Lax — youth lacrosse tryouts, deadlines &amp; clubs across South Carolina and North Carolina</p>
        <nav className="footer-regions" aria-label="Regions">
          {REGIONS.map((r) => (
            <Link key={r.slug} href={`/regions/${r.slug}`}>{r.name}</Link>
          ))}
        </nav>
        <p className="fine">
          Dates are copied from club websites, registration pages, and public Instagram posts, and shown as published. Where a club has only announced a season or typical timing, it is marked “Watch / Expected Window” rather than given a date. Always confirm with the club before registering.
          {" "}<Link href="/tryouts">Tryouts &amp; Deadlines</Link> · <Link href="/about">About</Link> · <a href="/llms.txt">llms.txt</a> · <a href="/sitemap.xml">Sitemap</a>
        </p>
        <p className="fine">© {new Date().getFullYear()} Carolinas Lax · A Birdsong Holdings LLC project</p>
      </div>
    </footer>
  );
}
