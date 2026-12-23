"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

// The hunger cycle, clockwise from the top (an illustration, not patient data)
const CYCLES = {
  without: {
    tab: "Without care",
    center: "The hunger cycle",
    note: "It repeats, again and again",
    steps: [
      { title: "You eat food", text: "A meal fills you up." },
      { title: "Hormones satisfy hunger", text: "Your body signals that you have had enough." },
      { title: "The effect wears off", text: "That full feeling soon fades." },
      { title: "Intense hunger starts", text: "You feel very hungry and reach for food again." },
    ],
  },
  with: {
    tab: "With GLP-1 care",
    center: "A calmer cycle",
    note: "Hunger stays quieter",
    steps: [
      { title: "You eat food", text: "A smaller meal can feel like enough." },
      { title: "Fullness gets support", text: "GLP-1 care works like your body’s “enough” signal." },
      { title: "You stay full longer", text: "Food leaves your stomach more slowly." },
      { title: "Hunger returns gently", text: "It is easier to wait for your next meal." },
    ],
  },
};

type Mode = keyof typeof CYCLES;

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

// Point on the ring, with 0 degrees at the top
const at = (deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(100 + 82 * Math.cos(a)).toFixed(2)} ${(100 + 82 * Math.sin(a)).toFixed(2)}`;
};

const STEP_MS = 1500;

export default function WillpowerSection() {
  const [mode, setMode] = useState<Mode>("without");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const cycle = CYCLES[mode];

  // Walk round the cycle, unless the visitor is reading it
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % 4), STEP_MS);
    return () => clearTimeout(t);
  }, [active, paused, mode]);

  return (
    <section className="wp" id="willpower">
      <div className="wrap wp-in">
        <SectionHeading
          title="Willpower was never the problem."
          accent="Your hormones were."
          sub="Let’s break the cycle."
        />

        {/* rv stays on a wrapper: changing the card's classes would drop the reveal class */}
        <div className="wp-reveal rv">
          <div className={`wp-card ${mode}`}>
            <div className="wp-tabs" role="group" aria-label="Compare the cycle">
              {(Object.keys(CYCLES) as Mode[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => {
                    setMode(key);
                    setActive(0);
                  }}
                >
                  {CYCLES[key].tab}
                </button>
              ))}
            </div>

            <div
              className="wp-loop"
              onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
              onPointerLeave={() => setPaused(false)}
            >
              <div className="wp-ring">
                <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => {
                    const end = i * 90 + 68;
                    return (
                      <g key={i} className={i === active ? "on" : undefined}>
                        <path d={`M${at(i * 90 + 22)} A82 82 0 0 1 ${at(end)}`} />
                        {/* arrow head, turned to follow the ring */}
                        <path d="M-9 -9 L1 0 L-9 9" transform={`translate(${at(end)}) rotate(${end})`} />
                      </g>
                    );
                  })}
                </svg>
                <p>
                  <b>{cycle.center}</b>
                  <small>{cycle.note}</small>
                </p>
              </div>

              <ol className="wp-steps">
                {cycle.steps.map((s, i) => (
                  <li key={s.title}>
                    <button
                      type="button"
                      className={i === active ? "on" : undefined}
                      aria-current={i === active ? "step" : undefined}
                      onClick={() => setActive(i)}
                      onFocus={() => setPaused(true)}
                      onBlur={() => setPaused(false)}
                    >
                      <span className="wp-ico">{ICONS[i]}</span>
                      <span>
                        <strong>
                          <em>{i + 1}.</em> {s.title}
                        </strong>
                        <small>{s.text}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <p className="wp-repeat">
                <span aria-hidden="true">↻</span> Then it starts again
              </p>
            </div>
          </div>
        </div>

        <a href={ONBOARD_URL} className="btn btn-ink">
          See if I’m eligible <span aria-hidden="true">→</span>
        </a>
        <p className="wp-fine">
          Illustration only. Results vary. Prescription only if eligible. Compounded medications are not
          FDA-approved.
        </p>
      </div>
    </section>
  );
}
