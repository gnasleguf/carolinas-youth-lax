import { formatIso } from "@/lib/dates";
import type { ClosingItem } from "@/lib/data";

export default function ClosingSoon({ items }: { items: ClosingItem[] }) {
  if (!items.length) return null;
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="container">
        <div className="closing-head">
          <h2 id="closing-title">Closing soon</h2>
          <p>Upcoming deadlines and tryout dates with a published year, soonest first.</p>
        </div>
        <ul className="closing-strip">
          {items.map((c) => (
            <li key={c.eventId + c.iso} className="closing-item" data-track-card>
              <a href={`#event-${c.eventId}`}>
                <span className="closing-date">{formatIso(c.iso)}</span>
                <span className="closing-days">{c.daysAway === 0 ? "Today" : c.daysAway === 1 ? "Tomorrow" : `in ${c.daysAway} days`}</span>
                <span className="closing-club">{c.clubName}</span>
                <span className="closing-event">{c.eventName}</span>
                <span className="closing-label">{c.label}</span>
                {c.note && <span className="closing-note">{c.note}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
