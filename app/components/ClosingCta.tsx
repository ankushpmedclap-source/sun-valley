"use client";

import Image from "next/image";
import { useDict } from "./DictProvider";
import { ONBOARD_URL } from "../lib/onboard";

// Swap this file for the final background photo (at least 2400px wide, calm sky in the upper half).
const BACKGROUND = "/images/cta-bg.svg";

export default function ClosingCta() {
  const t = useDict();

  return (
    <section className="cta" id="next-step" aria-labelledby="next-step-title">
      <Image className="cta-bg" src={BACKGROUND} alt="" fill sizes="100vw" />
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
    </section>
  );
}
