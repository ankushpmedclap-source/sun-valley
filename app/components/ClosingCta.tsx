"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useDict } from "./DictProvider";
import { ONBOARD_URL } from "../lib/onboard";

export default function ClosingCta() {
  const t = useDict();
  const ref = useRef<HTMLElement>(null);

  // The entrance plays once. Everything is visible without JavaScript; this only hides the
  // section's parts while it is still below the screen.
  useEffect(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    section.classList.add("wait");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        section.classList.remove("wait");
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      section.classList.remove("wait");
    };
  }, []);

  return (
    <section className="cta" id="next-step" ref={ref} aria-labelledby="next-step-title">
      <div className="wrap cta-text">
        <p className="cta-label">{t.cta.label}</p>
        <h2 className="sec-title" id="next-step-title">
          {t.cta.title} <span>{t.cta.accent}</span>
        </h2>
        <p className="cta-sub">{t.cta.text}</p>
        <a href={ONBOARD_URL} className="btn btn-ink">
          {t.common.seeIfEligible} <span aria-hidden="true">→</span>
        </a>
      </div>

      <div className="cta-stage">
        <span className="cta-ring cta-ring-out" aria-hidden="true" />
        <span className="cta-ring cta-ring-in" aria-hidden="true" />
        <span className="cta-arch" aria-hidden="true" />
        <div className="cta-team">
          <Image
            src="/images/doctors-group.webp"
            alt={t.cta.alt}
            width={1672}
            height={941}
            sizes="(min-width: 1440px) 920px, calc(45vw + 268px)"
            loading="lazy"
          />
        </div>
      </div>
      <span className="cta-fade" aria-hidden="true" />
    </section>
  );
}
