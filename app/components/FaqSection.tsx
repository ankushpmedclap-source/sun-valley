"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useDict } from "./DictProvider";
import SectionHeading from "./SectionHeading";
import Cta from "./Cta";

export default function FaqSection() {
  const t = useDict();
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);

  // a keyword opens its question, closes the rest and brings it into view
  const show = (at: number) => {
    const all = list.current?.querySelectorAll("details");
    all?.forEach((item, i) => (item.open = i === at));
    all?.[at]?.querySelector("summary")?.focus();
  };
  return (
    <section className="faqs" id="faq">
      <div className="wrap">
        <div className="faq-grid">
          <div className="">
            <SectionHeading align="left" title={t.faq.title} accent={t.faq.accent} />
            <div className="faq-keys" role="group" aria-label={t.faq.topics} data-reveal>
              {t.faq.items.map((item, i) => (
                <button key={item.key} type="button" aria-pressed={open === i} onClick={() => show(i)}>
                  {item.key}
                </button>
              ))}
            </div>
            <div className="acc" ref={list}>
              {t.faq.items.map((item, i) => (
                <details
                  key={item.q}
                  open={i === 0}
                  onToggle={(e) => {
                    const now = e.currentTarget.open;
                    setOpen((was) => (now ? i : was === i ? -1 : was));
                  }}
                  data-reveal style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}>
                  <summary>
                    {item.q}
                    <i />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <Cta href="#" variant="secondary" className="faq-more" data-reveal>
              {t.faq.seeAll}
            </Cta>
          </div>

          <div
            className="faq-photo"
            data-reveal="group"
            role="img"
            aria-label={t.faq.photoLabel}
          />
        </div>
      </div>
    </section>
  );
}
