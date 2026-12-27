import type { Faq } from "@/lib/faq";

export default function FaqList({ faqs, title }: { faqs: Faq[]; title: string }) {
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">{title}</h2>
      <div className="faq-list">
        {faqs.map((f) => (
          <details key={f.q} className="faq-item" open>
            <summary><h3>{f.q}</h3></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
