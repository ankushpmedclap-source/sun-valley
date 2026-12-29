"use client";

import { useDict, fill } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import GoalOptions from "./GoalOptions";
import { ONBOARD_URL } from "../lib/onboard";
import { FROM_PRICE, FROM_PRICE_TOTAL } from "../lib/pricing";
import Cta from "./Cta";

export default function HeroSection() {
  const t = useDict();
  const { title, phrases, questions } = t.hero;
  const rotRef = useRef<HTMLSpanElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const [selectedGoal, setSelectedGoal] = useState("20–50 lbs");
  const [typedQuestion, setTypedQuestion] = useState(questions[0]);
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
      h.setAttribute("aria-label", `${title} ${b.textContent}`);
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
  }, [title]);

  // Eligibility typing preview
  useEffect(() => {
    let qi = 0;
    let iv: ReturnType<typeof setInterval> | null = null;
    let nextTimeout: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    const typeQuestion = () => {
      if (cancelled) return;
      const text = questions[qi];
      let i = 0;
      setTypedQuestion("");
      setProgressPct(((qi + 1) / questions.length) * 100);

      iv = setInterval(() => {
        i += 1;
        setTypedQuestion(text.slice(0, i));
        if (i >= text.length) {
          if (iv) clearInterval(iv);
          nextTimeout = setTimeout(() => {
            qi = (qi + 1) % questions.length;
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
  }, [questions]);

  return (
    <section className="intro">
      <div className="wrap">
        <div className="intro-top">
          <h1 ref={h1Ref} aria-label={`${title} ${phrases[0]}`}>
            <span className="line">
              <span>{title}</span>
            </span>{" "}
            <span className="line">
              <span>
                <span className="rot" ref={rotRef} aria-hidden="true">
                  {phrases.map((phrase, idx) => (
                    <i key={phrase} className={idx === 0 ? "on" : undefined}>
                      {phrase}
                    </i>
                  ))}
                </span>
              </span>
            </span>
          </h1>
          <p className="intro-note">
            {t.hero.note1}
            <br />
            {t.hero.note2}
          </p>
        </div>

        <div className="bento">
          <a href={ONBOARD_URL} className="tile t-main">
            <div
              className="ph"
              style={
                {
                  // supplied AI-edited photo of models, not patients; the PARAGON logos need that brand's permission
                  "--img": "url('/images/hero/duo-beige.webp')",
                } as CSSProperties
              }
            />
            <h2>
              {t.hero.start1}
              <br />
              {t.hero.start2}
              <span className="t-line">{t.hero.mainLine}</span>
            </h2>
            <p className="hero-price">
              <span>{t.hero.priceFrom}</span>
              <strong>
                {FROM_PRICE}
                <em>{t.hero.priceUnit}</em>
              </strong>
              <small>{fill(t.hero.priceTerm, { total: FROM_PRICE_TOTAL })}</small>
            </p>
          </a>

          <a href="#doctors" className="tile t-doc">
            <div
              className="ph hd"
              style={
                {
                  "--img": "url('/images/hero/telehealth-home.webp')",
                } as CSSProperties
              }
            />
            <h2>
              {t.hero.doctors1}
              <br />
              {t.hero.doctors2}
            </h2>
          </a>

          <a
            href={ONBOARD_URL}
            className="t-stat t-check"
            aria-label={t.hero.checkLabel}
          >
            <span className="chk-img" />
            <div className="stat-top">
              <span className="pulse" />
              <span>{t.hero.checkStatus}</span>
            </div>
            <h3 className="chk-h">{t.hero.goodFit}</h3>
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
              <span>{t.hero.duration}</span>
            </div>
          </a>
        </div>

        <form
          className="goal"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <span className="goal-q">{t.hero.goalQuestion}</span>
          <GoalOptions className="goal-opts" value={selectedGoal} onChange={setSelectedGoal} />
          <Cta href={ONBOARD_URL} meter className="goal-go">
            {t.hero.checkEligibility}
          </Cta>
        </form>
      </div>
    </section>
  );
}
