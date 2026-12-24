"use client";

import { useDict } from "./DictProvider";
import type { ReactNode } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

// Both cycles are shown together, so they can be compared step by step
const MODES = ["without", "with"] as const;

// How hunger rises and falls: sharp peaks without care, gentle waves with it.
// A drawing to compare the two, not patient data.
const WAVES = {
  without: "M0 78C18 78 28 12 52 12S84 80 108 80S136 12 160 12S192 80 216 80S244 12 268 12S302 70 320 76",
  with: "M0 68C24 68 34 48 58 48S92 68 116 68S146 48 170 48S204 68 228 68S258 48 282 48S308 60 320 62",
};

const icon = (path: ReactNode) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {path}
  </svg>
);

const ICONS = [
  icon(<path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2M18 22V2c-2.500 1.500-3.500 4.500-3.500 8v4H18" />),
  icon(<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />),
  icon(<path d="M6 2h12M6 22h12M7 2v4l5 6 5-6V2M7 22v-4l5-6 5 6v4" />),
  icon(<path d="M12 22c4 0 7-2.700 7-6.500 0-3-2-5.500-3.500-7-.300 2-1.500 3-2.500 3 .500-4-1.500-7.500-4-9.500.300 4-4 6.500-4 12C5 19.300 8 22 12 22z" />),
];

export default function WillpowerSection() {
  const t = useDict();

  return (
    <section className="hm" id="willpower">
      <div className="wrap">
        <SectionHeading title={t.willpower.title} accent={t.willpower.accent} sub={t.willpower.sub} />

        <div className="hm-grid rv">
          {MODES.map((mode) => {
            const cycle = t.willpower[mode];
            return (
              <article className={`hm-card ${mode}`} key={mode}>
                <header>
                  <h3>{cycle.tab}</h3>
                  <p>{cycle.center}</p>
                </header>

                <figure className="hm-chart">
                  <figcaption>
                    <span>{t.willpower.hunger}</span>
                    <b>{cycle.note}</b>
                  </figcaption>
                  <svg viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id={`hm-fill-${mode}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="currentColor" stopOpacity=".32" />
                        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path className="hm-area" d={`${WAVES[mode]}V96H0Z`} fill={`url(#hm-fill-${mode})`} />
                    <path className="hm-line" d={WAVES[mode]} vectorEffect="non-scaling-stroke" />
                  </svg>
                </figure>

                <ol>
                  {cycle.steps.map((s, i) => (
                    <li key={s.title}>
                      <span className="hm-ico">{ICONS[i]}</span>
                      <div>
                        <strong>
                          {i + 1}. {s.title}
                        </strong>
                        <p>{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="hm-repeat">
                  <span aria-hidden="true">↻</span> {t.willpower.repeat}
                </p>
              </article>
            );
          })}
          <span className="hm-arrow" aria-hidden="true">→</span>
        </div>

        <div className="hm-foot">
          <a href={ONBOARD_URL} className="btn btn-white">
            {t.common.seeIfEligible} <span aria-hidden="true">→</span>
          </a>
          <p className="hm-fine">{t.willpower.fine}</p>
        </div>
      </div>
    </section>
  );
}
