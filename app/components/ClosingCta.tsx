"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useDict } from "./DictProvider";
import { ONBOARD_URL } from "../lib/onboard";
import Cta from "./Cta";

// Background video: plays only while on screen; the poster shows for visitors who ask for less motion
function CtaVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    watch.observe(el.closest("section") ?? el);
    return () => watch.disconnect();
  }, []);
  return (
    <video ref={video} className="cta-bg" src="/videos/cta-banner-video.mp4" poster="/videos/cta-banner-video-poster.jpg" muted loop playsInline preload="none" aria-hidden="true" />
  );
}

export default function ClosingCta() {
  const t = useDict();
  const c = t.cta;
  return (
    <section className="cta" id="next-step" aria-labelledby="next-step-title">
      <div className="cta-photo">
        <div className="cta-fix">
          <CtaVideo />
        </div>
      </div>
      <div className="wrap cta-in">
        <div className="cta-text" data-reveal="group">
          <p className="cta-label">{c.label}</p>
          <h2 className="sec-title" id="next-step-title">
            {c.title} <span>{c.accent}</span>
          </h2>
          <p className="cta-sub">{c.text}</p>
          <Cta href={ONBOARD_URL} meter className="cta-go">
            {t.common.seeIfEligible}
          </Cta>
        </div>
        <div className="cta-check" data-reveal>
          <QuickCheck />
        </div>
      </div>
    </section>
  );
}

const FACES = ["/images/doc-do.png", "/images/doc-gp.png", "/images/doc-jm.png"];

// line icons for the last question: video, phone, either
const WAYS = [
  "M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM16 10l5-3v10l-5-3",
  "M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z",
  "M4 12l5 5L20 6",
];

// The picture on an answer: growing bars for amounts and ages, a symbol for the kind of visit
function AnswerIcon({ step, n }: { step: number; n: number }) {
  if (step === 2 || (step === 0 && n === 3)) {
    return (
      <svg viewBox="0 0 24 24">
        <path d={step === 2 ? WAYS[n] : "M9 9a3 3 0 1 1 4.500 2.600C12.500 12.200 12 13 12 14M12 18.500v.010"} />
      </svg>
    );
  }
  return (
    <span className="qc-levels">
      {[0, 1, 2, 3].map((bar) => (
        <i key={bar} className={bar <= n ? "on" : undefined} />
      ))}
    </span>
  );
}

// A three-tap preview of the assessment. Nothing is saved or sent: it only shows what to expect.
function QuickCheck() {
  const t = useDict();
  const q = t.cta.quiz;
  const [answers, setAnswers] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);
  const timer = useRef(0);
  const at = answers.length;
  const done = at === q.steps.length;

  // keep keyboard and screen reader users on the new question
  useEffect(() => {
    if (touched.current) title.current?.focus({ preventScroll: true });
  }, [at]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (next: string[]) => {
    window.clearTimeout(timer.current);
    touched.current = true;
    setPicked(null);
    setAnswers(next);
  };

  // the chosen answer lights up for a moment before the next question
  const pick = (option: string) => {
    if (picked) return;
    setPicked(option);
    timer.current = window.setTimeout(() => go([...answers, option]), 380);
  };

  return (
    <div className="qc">
      <div className="qc-card">
        <div className="qc-head">
          <div className="qc-who">
            <span className="qc-faces" aria-hidden="true">
              {FACES.map((src) => (
                <Image key={src} src={src} alt="" width={40} height={40} />
              ))}
            </span>
            <span className="qc-time">{q.time}</span>
          </div>
          <b>{q.name}</b>
          <ol className="qc-steps" aria-label={done ? q.ready : q.count.replace("{n}", String(at + 1)).replace("{total}", String(q.steps.length))}>
            {q.steps.map((s, i) => (
              <li key={s.q} className={i < at ? "full" : i === at ? "now" : undefined} aria-hidden="true">
                <span>{i < at ? "✓" : i + 1}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="qc-body" key={at}>
          <h3 ref={title} tabIndex={-1}>
            {done ? q.doneTitle : q.steps[at].q}
          </h3>
          {done ? (
            <>
              <ul className="qc-summary">
                {answers.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p>{q.doneText}</p>
              <Cta href={ONBOARD_URL} meter>
                {t.common.seeIfEligible}
              </Cta>
            </>
          ) : (
            <>
              {at === 0 && <p className="qc-hint">{q.hint}</p>}
              <div data-interest data-delay="3000" className="qc-options">
                {q.steps[at].options.map((option, n) => (
                  <button type="button" key={option} className={picked === option ? "picked" : undefined} onClick={() => pick(option)}>
                    <span className="qc-icon" aria-hidden="true">
                      <AnswerIcon step={at} n={n} />
                    </span>
                    {option}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="qc-foot">
          <small>{q.privacy}</small>
          {at > 0 && (
            <button type="button" onClick={() => go(done ? [] : answers.slice(0, -1))}>
              {done ? q.restart : q.back}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
