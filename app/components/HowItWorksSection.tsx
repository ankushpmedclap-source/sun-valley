"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

export const STEPS = [
  {
    num: "1",
    title: "Online assessment",
    desc: "A few questions about your health and goals. 5–15 min.",
  },
  {
    num: "2",
    title: "Doctor visit",
    desc: "Video or phone with a board-certified physician.",
  },
  {
    num: "3",
    title: "Ongoing care",
    desc: "Ships in 3–5 days. Check-ins and dose adjustments as you go.",
  },
];

export default function HowItWorksSection() {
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
        setActive((prev) => (prev + 1) % STEPS.length);
        setAnimCycle((c) => c + 1);
      }, 4500);
    }
  }, []);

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
            <SectionHeading align="left" title="Three steps." accent="Zero waiting rooms." />
            <ol
              className="hx-steps"
              id="hxSteps"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {STEPS.map((step, idx) => (
                <li
                  key={step.num}
                  className={`hx-step${active === idx ? " on" : ""}`}
                  data-i={idx}
                >
                  <button type="button" onClick={() => handleSelect(idx)}>
                    <b>{step.num}</b>
                    <span>
                      <strong>{step.title}</strong>
                      <small>{step.desc}</small>
                    </span>
                  </button>
                  <i className="hx-bar">
                    <i key={active === idx ? `bar-${idx}-${animCycle}` : idx} />
                  </i>
                </li>
              ))}
            </ol>
            <a href={ONBOARD_URL} className="btn btn-ink hx-cta rv">
              See if I&apos;m eligible <span className="arr">→</span>
            </a>
          </div>

          <div
            className="hx-stage rv"
            id="hxStage"
            ref={stageRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <span className="hx-blob b1" />
            <span className="hx-blob b2" />
            <div className={`hx-scene${active === 0 ? " on" : ""}`} data-i="0">
              <img
                className="hx-photo"
                src="/images/hiw-1.jpg"
                alt="Patient reviewing her care dashboard on a tablet"
              />
              <span className="hx-tag t1">⏱ 5–15 min</span>
              <span className="hx-tag t2">✓ 100% online</span>
            </div>
            <div className={`hx-scene${active === 1 ? " on" : ""}`} data-i="1">
              <img
                className="hx-photo"
                src="/images/hiw-2.jpg"
                alt="Doctor reviewing a care plan with a patient"
              />
              <div className="rx hx-rx">
                <b>✓</b>Plan prescribed, if eligible
              </div>
              <span className="hx-tag t1">Video or phone</span>
            </div>
            <div className={`hx-scene${active === 2 ? " on" : ""}`} data-i="2">
              <img
                className="hx-photo"
                src="/images/hiw-3.jpg"
                alt="Phone showing daily health tracking"
              />
              <span className="hx-tag t1">📦 Ships in 3–5 days</span>
              <span className="hx-tag t2">Dose reviewed ✓</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
