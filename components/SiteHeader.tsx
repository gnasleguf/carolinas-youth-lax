import Link from "next/link";
import NewsletterForm from "./NewsletterForm";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-grid">
        <div className="header-nl">
          <NewsletterForm source="header" />
        </div>
        <Link href="/" className="brand" aria-label="Carolinas Lax home">
          <span className="brand-mark" aria-hidden="true">🥍</span>
          <span>Carolinas Lax</span>
        </Link>
        <nav className="header-nav" aria-label="Main">
          <Link href="/tryouts">Tryouts &amp; Deadlines</Link>
          <Link href="/#deadlines">Deadlines</Link>
          <Link href="/#clubs">Clubs</Link>
          <Link href="/#regions">Regions</Link>
          <Link href="/#submit">Submit</Link>
          <Link href="/#sponsor">Sponsor</Link>
        </nav>
      </div>
    </header>
  );
}
