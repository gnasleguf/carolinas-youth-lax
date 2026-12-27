"use client";
import { useState } from "react";
import { REGIONS } from "@/lib/data";

export default function SubmitForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setStatus("loading");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "listing",
          role: fd.get("role"),
          clubName: fd.get("clubName"),
          eventName: fd.get("eventName"),
          state: fd.get("state"),
          region: fd.get("region"),
          city: fd.get("city"),
          dates: fd.get("dates"),
          instagramHandle: fd.get("instagramHandle"),
          url: fd.get("url"),
          contactEmail: fd.get("contactEmail"),
          details: fd.get("details"),
          company: fd.get("company"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send. Please try again.");
      setStatus("done");
      setMsg(data.message || "Thanks! Your submission was received.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Could not send.");
    }
  }

  return (
    <section className="section" id="submit" aria-labelledby="submit-title">
      <h2 id="submit-title">Coaches &amp; parents: submit an event or club</h2>
      <p className="muted">Know a tryout, registration deadline, or club we&apos;re missing? Send it over. We verify against the club&apos;s own site or Instagram before listing.</p>
      {status === "done" ? (
        <div className="confirm" role="status">
          <p>✓ {msg}</p>
          <button className="btn" onClick={() => setStatus("idle")}>Submit another</button>
        </div>
      ) : (
        <form className="submit-form" onSubmit={submit}>
          <label>I am a
            <select name="role" defaultValue="Parent">
              <option>Parent</option>
              <option>Coach</option>
              <option>Club director</option>
              <option>Other</option>
            </select>
          </label>
          <label>Club / program name *<input name="clubName" required maxLength={160} /></label>
          <label>Event name (optional)<input name="eventName" maxLength={200} placeholder="e.g. Summer 2027 tryouts" /></label>
          <label>State
            <select name="state" defaultValue="">
              <option value="">Select…</option>
              <option value="SC">South Carolina</option>
              <option value="NC">North Carolina</option>
            </select>
          </label>
          <label>Region
            <select name="region" defaultValue="">
              <option value="">Select…</option>
              {REGIONS.map((r) => <option key={r.slug} value={r.name}>{r.name}</option>)}
            </select>
          </label>
          <label>City<input name="city" maxLength={120} /></label>
          <label>Dates / deadline (as announced)<input name="dates" maxLength={300} placeholder="e.g. Saturday, January 9, 2027" /></label>
          <label>Instagram handle (optional)<input name="instagramHandle" maxLength={60} placeholder="@clubhandle" /></label>
          <label>Link (website, registration, or post)<input name="url" type="url" maxLength={400} placeholder="https://" /></label>
          <label>Your email *<input name="contactEmail" type="email" required maxLength={200} /></label>
          <label className="full">Details<textarea name="details" rows={3} maxLength={2000} /></label>
          <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="full">
            <button className="btn btn-primary" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send submission"}</button>
            {status === "error" && <p className="nl-error" role="alert">{msg}</p>}
          </div>
        </form>
      )}
    </section>
  );
}
