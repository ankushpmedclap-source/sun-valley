"use client";

import { useDict, fill } from "./DictProvider";
import { useRef } from "react";
import type { CSSProperties } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { PRICES } from "../lib/pricing";

// Names are in plans.soon, in the same order
const COMING_SOON = [
  "hair-loss.avif",
  "Sexual health.avif",
  "Menopause and hormones.avif",
  "Thyroid refills.avif",
  "Nausea relief.avif",
  "Joint and muscle pain.avif",
];

// cards arrive one after another; those further along the row arrive as you reach them
const after = (i: number) => ({ "--reveal-delay": `${Math.min(i, 3) * 140}ms` }) as CSSProperties;

export default function TreatmentPanel() {
  const t = useDict();
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 312, behavior: "smooth" });
  };

  return (
    <section className="panel" id="plans">
      <div className="panel-photo" />

      <div className="panel-head">
        <h2 className="cover" data-reveal="group">
          <span>
            {t.plans.start} <br />{t.plans.low}
          </span>{" "}
          <span>
            {t.plans.go} <br />{t.plans.steady}
          </span>
        </h2>
        <img
          className="pgirl"
          data-reveal="group"
          src="/images/panel-girl.png"
          alt=""
          aria-hidden="true"
        />
        <div className="ptext">
          <p className="panel-sub" data-reveal>
            {t.plans.sub}
          </p>
          <div className="panel-ctas" data-reveal style={{ "--reveal-delay": "150ms" } as CSSProperties}>
            <a href={ONBOARD_URL} className="btn btn-ink">
              {t.common.getStarted}
            </a>
            <a href={ONBOARD_URL} className="btn btn-white">
              {t.plans.isRight}
            </a>
          </div>
        </div>
      </div>

      <div className="rail-wrap">
        <div className="rail-head" data-reveal>
          <p>
            {t.plans.railTitle} <span className="cnt">2</span>
          </p>
          <span className="rh-sub">
            {t.plans.railSub}
          </span>
          <div className="arrows">
            <button
              type="button"
              aria-label={t.plans.previous}
              onClick={() => scrollRail(-1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={t.plans.next}
              onClick={() => scrollRail(1)}
            >
              →
            </button>
          </div>
        </div>

        <div className="rail" id="rail" ref={railRef}>
          <article className="card" data-reveal style={after(0)}>
            <div className="card-tags">
              <span className="tag">Rx</span>
              <span className="tag o">{t.plans.popular}</span>
            </div>
            <div
              className="ph fill"
              style={
                {
                  position: "relative",
                  "--img": "url('/images/vial-semaglutide.png')",
                } as CSSProperties
              }
            >
              <span className="seal">
                {t.plans.seal1}
                <br />
                {t.plans.seal2}
              </span>
            </div>
            <div className="card-row">
              <div>
                <h3>
                  <em>01</em>Semaglutide
                </h3>
                <div className="sub">{t.plans.semaSub}</div>
              </div>
              <div className="price">
                {t.plans.from}<b>{fill(t.plans.perMonth, { price: `$${PRICES.Semaglutide[6]}` })}</b>
                <small>{t.plans.term}</small>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>{t.plans.ladder}</span>
            </div>
            <div className="card-btns">
              <a href={ONBOARD_URL} className="btn btn-white">
                {t.common.getStarted}
              </a>
              <a href="#" className="btn btn-line">
                {t.plans.learnMore}
              </a>
            </div>
          </article>

          <article className="card" data-reveal style={after(1)}>
            <div className="card-tags">
              <span className="tag">Rx</span>
              <span className="tag o">{t.plans.new}</span>
            </div>
            <div
              className="ph fill"
              style={
                {
                  position: "relative",
                  "--img": "url('/images/vial-tirzepatide.png')",
                } as CSSProperties
              }
            >
              <span className="seal">
                {t.plans.seal1}
                <br />
                {t.plans.seal2}
              </span>
            </div>
            <div className="card-row">
              <div>
                <h3>
                  <em>02</em>Tirzepatide
                </h3>
                <div className="sub">{t.plans.tirzSub}</div>
              </div>
              <div className="price">
                {t.plans.from}<b>{fill(t.plans.perMonth, { price: `$${PRICES.Tirzepatide[6]}` })}</b>
                <small>{t.plans.term}</small>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>{t.plans.ladder}</span>
            </div>
            <div className="card-btns">
              <a href={ONBOARD_URL} className="btn btn-white">
                {t.common.getStarted}
              </a>
              <a href="#" className="btn btn-line">
                {t.plans.learnMore}
              </a>
            </div>
          </article>

          {COMING_SOON.map((img, i) => (
            <article className="card soon" key={img} data-reveal style={after(i + 2)}>
              <div className="ph soon-art">
                <img src={`/images/coming soon/${img}`} alt="" loading="lazy" />
                <span className="soon-label">{t.plans.comingSoon}</span>
              </div>
              <h3>{t.plans.soon[i]}</h3>
            </article>
          ))}
        </div>
      </div>

      <p className="panel-foot" data-reveal>
        {t.plans.foot}
      </p>
    </section>
  );
}
