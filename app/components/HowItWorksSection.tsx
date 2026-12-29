"use client";

import { useDict } from "./DictProvider";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";
import Cta from "./Cta";

export default function HowItWorksSection() {
  const t = useDict();
  const count = t.how.steps.length;
  const [active, setActive] = useState(0);
  const [animCycle, setAnimCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const rm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!rm && seenRef.current) {
      timerRef.current = setInterval(() => {
        setActive((prev) => (prev + 1) % count);
        setAnimCycle((c) => c + 1);
      }, 4500);
    }
  }, [count]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        seenRef.current = entries[0].isIntersecting;
        if (seenRef.current) {
          setAnimCycle((c) => c + 1);
          startTimer();
        } else {
          if (timerRef.current) clearInterval(timerRef.current);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(stage);
    return () => {
      observer.disconnect();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const handleSelect = (idx: number) => {
    setActive(idx);
    setAnimCycle((c) => c + 1);
    startTimer();
  };

  const handleMouseEnter = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPaused(true);
  };

  const handleMouseLeave = () => {
    setPaused(false);
    startTimer();
  };

  return (
    <section className={`hx${paused ? " paused" : ""}`} id="how">
      <div className="wrap">
        <div className="hx-grid">
          <div className="hx-left">
            <SectionHeading align="left" title={t.how.title} accent={t.how.accent} />
            <ol
              className="hx-steps"
              id="hxSteps"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {t.how.steps.map((step, idx) => (
                <li
                  key={idx}
                  data-reveal
                  style={{ "--reveal-delay": `${250 + idx * 140}ms` } as CSSProperties}
                >
                  <div className={`hx-step${active === idx ? " on" : ""}`}>
                  <button type="button" onClick={() => handleSelect(idx)}>
                    <b>{idx + 1}</b>
                    <span>
                      <strong>{step.title}</strong>
                      <small>{step.desc}</small>
                    </span>
                  </button>
                  <i className="hx-bar">
                    <i key={active === idx ? `bar-${idx}-${animCycle}` : idx} />
                  </i>
                  </div>
                </li>
              ))}
            </ol>
            <div className="hx-cta" data-reveal style={{ "--reveal-delay": "650ms" } as CSSProperties}>
              <Cta href={ONBOARD_URL} meter>
                {t.common.seeIfEligible}
              </Cta>
              {/* the full page lives on the main site, outside this homepage */}
              <Cta href="/how-it-works/" variant="secondary">
                {t.how.more}
              </Cta>
            </div>
          </div>

          <div
            className="hx-stage"
            data-reveal="group"
            id="hxStage"
            ref={stageRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className={`hx-scene${active === 0 ? " on" : ""}`} data-i="0">
              <img
                className="hx-photo"
                src="/images/hiw-1.jpg"
                alt={t.how.alt1}
              />
              <span className="hx-tag t1">⏱ 5–15 min</span>
              <span className="hx-tag t2">✓ {t.how.online}</span>
            </div>
            <div className={`hx-scene${active === 1 ? " on" : ""}`} data-i="1">
              <img
                className="hx-photo"
                src="/images/hiw-2.jpg"
                alt={t.how.alt2}
              />
              <div className="rx hx-rx">
                <b>✓</b>{t.how.prescribed}
              </div>
              <span className="hx-tag t1">{t.how.videoPhone}</span>
            </div>
            <div className={`hx-scene${active === 2 ? " on" : ""}`} data-i="2">
              <img
                className="hx-photo"
                src="/images/hiw-3.jpg"
                alt={t.how.alt3}
              />
              <span className="hx-tag t1">📦 {t.how.ships}</span>
              <span className="hx-tag t2">{t.how.doseReviewed} ✓</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
