"use client";
import { useId, useState } from "react";

export const SUBSCRIBED_KEY = "cyl_newsletter_subscribed";

export function markSubscribed() {
  try { localStorage.setItem(SUBSCRIBED_KEY, "1"); } catch {}
  window.dispatchEvent(new Event("cyl-subscribed"));
}

export default function NewsletterForm({ compact = false, source = "header", onDone }: { compact?: boolean; source?: string; onDone?: () => void }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      markSubscribed();
      setStatus("done");
      setMsg(data.message || "You're on the list. Watch for the weekly deadline alert.");
      onDone?.();
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "done") {
    return <p className="nl-done" role="status">✓ {msg}</p>;
  }

  return (
    <form className={compact ? "nl-form compact" : "nl-form"} onSubmit={submit}>
      {!compact && <label htmlFor={id} className="nl-label">Weekly Carolinas Lax Deadline Alert</label>}
      <div className="nl-row">
        <input
          id={id}
          type="email"
          required
          inputMode="email"
          autoComplete="email"
          placeholder="Parent email"
          aria-label="Email for the Weekly Carolinas Lax Deadline Alert"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" disabled={status === "loading"}>{status === "loading" ? "…" : "Sign up"}</button>
      </div>
      {status === "error" && <p className="nl-error" role="alert">{msg}</p>}
    </form>
  );
}
