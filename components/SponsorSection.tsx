"use client";
import { useState } from "react";

export default function SponsorSection({ stripeUrl }: { stripeUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("loading");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "sponsorship",
          clubName: fd.get("org"),
          contactEmail: fd.get("email"),
          details: fd.get("details"),
          website: fd.get("website"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send. Please try again.");
      setStatus("done");
      setMsg(data.message || "Thanks — we'll follow up about sponsorship.");
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Could not send.");
    }
  }

  return (
    <section className="section sponsor" id="sponsor" aria-labelledby="sponsor-title">
      <div className="sponsor-card">
        <p className="eyebrow">Sponsorship</p>
        <h2 id="sponsor-title">Sponsor Carolinas Youth Lax</h2>
        <p>
          Reach lacrosse families across South Carolina and North Carolina while they plan tryouts, seasons, and camps.
          Local clubs, camps, trainers, and gear shops can sponsor a featured placement — clearly labeled as sponsored — in the deadline alert and directory.
        </p>
        <ul className="sponsor-perks">
          <li>Featured club, camp, or clinic placement</li>
          <li>Sponsor mention in the weekly deadline alert</li>
          <li>Regional targeting (for example Charleston, Charlotte, or the Triangle)</li>
        </ul>
        {stripeUrl ? (
          <a className="btn btn-accent" href={stripeUrl} target="_blank" rel="noopener noreferrer sponsored">Become a sponsor</a>
        ) : (
          <button className="btn btn-accent" onClick={() => setOpen(true)}>Ask about sponsorship</button>
        )}
        <p className="fine">Sponsored by local partners. Carolinas Youth Lax is operated by Birdsong Holdings LLC. Listings are never paid to change dates or facts.</p>
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sponsor-modal-title" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
            <h2 id="sponsor-modal-title">Sponsorship inquiry</h2>
            {status === "done" ? (
              <p className="nl-done" role="status">✓ {msg}</p>
            ) : (
              <>
                <p>Featured placement puts your club, camp, training, or gear shop in front of parents browsing deadlines for your region. Online checkout is coming soon; send a note and we&apos;ll reply with options.</p>
                <form className="stack" onSubmit={submit}>
                  <label>Organization<input name="org" required maxLength={160} /></label>
                  <label>Email<input name="email" type="email" required maxLength={200} /></label>
                  <label>Website (optional)<input name="website" type="url" maxLength={300} /></label>
                  <label>What would you like to promote?<textarea name="details" rows={3} maxLength={2000} /></label>
                  <button className="btn btn-accent" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send inquiry"}</button>
                  {status === "error" && <p className="nl-error" role="alert">{msg}</p>}
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
