"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const ROTATING_PHRASES = [
  "doctor-led.",
  "personalized.",
  "made simple.",
  "on your terms.",
];

const ELIGIBILITY_QUESTIONS = [
  "What's your goal weight?",
  "Any current medications?",
  "Health conditions to note?",
  "Ready for your doctor visit",
];

const GOAL_OPTIONS = ["10–20 lbs", "20–50 lbs", "50+ lbs", "Not sure"];

export default function HeroSection() {
  const rotRef = useRef<HTMLSpanElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const [selectedGoal, setSelectedGoal] = useState("20–50 lbs");
  const [typedQuestion, setTypedQuestion] = useState(ELIGIBILITY_QUESTIONS[0]);
  const [progressPct, setProgressPct] = useState(25);

  // Hero headline rotator
  useEffect(() => {
    const r = rotRef.current;
    const h = h1Ref.current;
    if (!r || !h) return;
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    const items = Array.from(r.children) as HTMLElement[];
    let k = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const step = () => {
      const a = items[k];
      k = (k + 1) % items.length;
      const b = items[k];
      b.style.transition = "none";
      b.classList.remove("out", "on");
      void b.offsetWidth;
      b.style.transition = "";
      a.classList.remove("on");
      a.classList.add("out");
      b.classList.add("on");
      h.setAttribute("aria-label", `Weight loss, ${b.textContent}`);
    };

    const run = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(step, 1500);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (timer) clearInterval(timer);
      } else {
        run();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    run();

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Eligibility typing preview
  useEffect(() => {
    let qi = 0;
    let iv: ReturnType<typeof setInterval> | null = null;
    let nextTimeout: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const typeQuestion = () => {
      if (cancelled) return;
      const text = ELIGIBILITY_QUESTIONS[qi];
      let i = 0;
      setTypedQuestion("");
      setProgressPct(((qi + 1) / ELIGIBILITY_QUESTIONS.length) * 100);

      iv = setInterval(() => {
        i += 1;
        setTypedQuestion(text.slice(0, i));
        if (i >= text.length) {
          if (iv) clearInterval(iv);
          nextTimeout = setTimeout(() => {
            qi = (qi + 1) % ELIGIBILITY_QUESTIONS.length;
            typeQuestion();
          }, 1600);
        }
      }, 45);
    };

    typeQuestion();

    return () => {
      cancelled = true;
      if (iv) clearInterval(iv);
      if (nextTimeout) clearTimeout(nextTimeout);
    };
  }, []);

  return (
    <section className="intro">
      <div className="wrap">
        <div className="intro-top rv">
          <h1 ref={h1Ref} aria-label="Weight loss, doctor-led.">
            Weight loss,{" "}
            <span className="rot" id="rot" ref={rotRef} aria-hidden="true">
              {ROTATING_PHRASES.map((phrase, idx) => (
                <i key={phrase} className={idx === 0 ? "on" : undefined}>
                  {phrase}
                </i>
              ))}
            </span>
          </h1>
          <p className="intro-note">
            Real physicians. Low-dose GLP-1 plans.
            <br />
            Adjusted every step, 100% online.
          </p>
        </div>

        <div className="bento rv">
          <a href="#" className="tile t-main">
            <div
              className="ph"
              style={
                {
                  "--img": "url('/images/hero/fitness.webp')",
                } as CSSProperties
              }
            />
            <h2>
              Start your
              <br />
              weight loss today
            </h2>
            <span className="btn btn-white">See if I&apos;m eligible →</span>
          </a>

          <a href="#doctors" className="tile t-doc">
            <div
              className="ph hd"
              style={
                {
                  "--img": "url('/images/hero/telehealth.webp')",
                } as CSSProperties
              }
            />
            <h2>
              The doctors
              <br />
              behind your plan
            </h2>
            <span className="t-arrow">↗</span>
          </a>

          <a
            href="#"
            className="t-stat t-check"
            aria-label="Check if you're eligible"
          >
            <span className="chk-img" />
            <div className="stat-top">
              <span className="pulse" />
              <span>Eligibility check · open now</span>
            </div>
            <h3 className="chk-h">Am I a good fit?</h3>
            <div className="qprev">
              <span className="qtxt" id="qtxt">
                {typedQuestion}
              </span>
              <span className="caret" />
            </div>
            <div className="qbar">
              <i style={{ width: `${progressPct}%` }} />
            </div>
            <div className="chk-foot">
              <span>5–15 min · 100% online</span>
              <span className="go">→</span>
            </div>
          </a>
        </div>

        <form
          className="goal rv"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <span className="goal-q">How much would you like to lose?</span>
          <div className="goal-opts" role="radiogroup">
            {GOAL_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`opt${selectedGoal === opt ? " on" : ""}`}
                onClick={() => setSelectedGoal(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
          <a href="#" className="btn btn-orange goal-go">
            Check eligibility →
          </a>
        </form>
      </div>
    </section>
  );
}
