"use client";
import { useEffect, useState } from "react";
import NewsletterForm, { SUBSCRIBED_KEY } from "./NewsletterForm";

const DISMISS_KEY = "cyl_newsletter_dismissed";
const CLICK_KEY = "cyl_card_clicks";

export default function SecondClickModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onClick(ev: MouseEvent) {
      const target = ev.target as HTMLElement | null;
      const card = target?.closest?.("[data-track-card]");
      if (!card) return;
      try {
        if (localStorage.getItem(SUBSCRIBED_KEY) || localStorage.getItem(DISMISS_KEY)) return;
        const n = Number(sessionStorage.getItem(CLICK_KEY) || "0") + 1;
        sessionStorage.setItem(CLICK_KEY, String(n));
        if (n === 2) setOpen(true);
      } catch {}
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") dismiss(); }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, "1"); } catch {}
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={dismiss}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="nl-modal-title" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close" onClick={dismiss}>×</button>
        <p className="eyebrow">Free weekly email</p>
        <h2 id="nl-modal-title">Don&apos;t miss a tryout or registration deadline</h2>
        <p>Get the Weekly Carolinas Lax Deadline Alert: new 2027 tryout dates, registration closings, and club announcements across SC &amp; NC.</p>
        <NewsletterForm compact source="second-click-modal" />
        <button className="linklike" onClick={dismiss}>No thanks</button>
      </div>
    </div>
  );
}
