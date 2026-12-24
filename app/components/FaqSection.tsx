"use client";

import { useDict } from "./DictProvider";
import SectionHeading from "./SectionHeading";

export default function FaqSection() {
  const t = useDict();
  return (
    <section className="faqs" id="faq">
      <div className="wrap">
        <div className="faq-grid">
          <div className="rv">
            <SectionHeading align="left" title={t.faq.title} accent={t.faq.accent} />
            <div className="acc">
              {t.faq.items.map((item, i) => (
                <details key={item.q} open={i === 0}>
                  <summary>
                    {item.q}
                    <i />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <a href="#" className="btn btn-outline faq-more">
              {t.faq.seeAll}
            </a>
          </div>

          <div
            className="faq-photo rv"
            role="img"
            aria-label={t.faq.photoLabel}
          />
        </div>
      </div>
    </section>
  );
}
