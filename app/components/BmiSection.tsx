"use client";

import { useDict, fill } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";
import Gauge from "./Gauge";
import { useTween } from "./useTween";
import { ONBOARD_URL } from "../lib/onboard";

// Video for the middle card
const VIDEO = "/videos/bmi-card.mp4";

// Average loss in the STEP 1 trial (FDA-approved semaglutide 2.4 mg, 68 weeks, with diet and exercise)
const AVG_LOSS = 0.15;
const MIN_BMI = 27;

// Page that explains the calculator. Change this to your BMI calculator page.
const BMI_GUIDE_URL = "/bmi-calculator";

// Approximate shape of that trial's curve: share of starting weight lost by each month
const POINTS = [
  { month: 0, share: 0 },
  { month: 3, share: 0.06 },
  { month: 6, share: 0.11 },
  { month: 12, share: 0.145 },
  { month: 16, share: AVG_LOSS },
];

const px = (month: number) => 14 + (month / 16) * 292;
const py = (share: number) => 22 + (share / AVG_LOSS) * 84;

// Smooth line through the points
const LINE = POINTS.slice(1).reduce((d, p, i) => {
  const q = POINTS[i];
  const mid = (px(q.month) + px(p.month)) / 2;
  return `${d} C${mid} ${py(q.share)} ${mid} ${py(p.share)} ${px(p.month)} ${py(p.share)}`;
}, `M${px(0)} ${py(0)}`);

const ZONES = [
  { from: 15, to: 18.5, color: "#9CC3D5" },
  { from: 18.5, to: 25, color: "#52b788" },
  { from: 25, to: 30, color: "#f4a261" },
  { from: 30, to: 45, color: "#e76f51" },
];

const angle = (bmi: number) => ((Math.min(45, Math.max(15, bmi)) - 15) / 30) * 180;

// Silent looping video. It stays on its first frame for visitors who ask for reduced motion.
function CardVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <div className="bmi-photo" aria-hidden="true" data-reveal="group">
      <video ref={video} src={VIDEO} muted loop playsInline preload="metadata" />
    </div>
  );
}

export default function BmiSection() {
  const t = useDict();
  const [height, setHeight] = useState(66);
  const [weight, setWeight] = useState(200);
  const [at, setAt] = useState(POINTS.length - 1);

  const bmi = (703 * weight) / (height * height);
  const zones = ZONES.map((z, i) => ({ ...z, ...t.bmi.zones[i] }));
  const zone = zones.find((z) => bmi < z.to) ?? zones[zones.length - 1];
  const eligible = bmi >= MIN_BMI;
  const point = POINTS[at];
  const loss = Math.round(weight * point.share);
  const bmiThen = (703 * (weight - loss)) / (height * height);
  const percent = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;
  const popup = useRef<HTMLDialogElement>(null);
  const close = () => popup.current?.close();

  // the numbers count up the first time the cards are seen, and glide when they change
  const grid = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    if (!grid.current || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (entry.isIntersecting) io.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(grid.current);
    return () => io.disconnect();
  }, []);
  const shownBmi = useTween(bmi, seen);
  const shownLoss = useTween(loss, seen);

  const gauge = (
    <div className="bmi-gauge">
      <Gauge
        segments={ZONES.map((z) => ({ from: angle(z.from + 0.3), to: angle(z.to - 0.3), color: z.color }))}
        needle={angle(bmi)}
      />
      <output aria-live="polite">
        <b aria-hidden="true">{shownBmi.toFixed(1)}</b>
        <em className="ny-sr">{bmi.toFixed(1)}</em>
        <span style={{ background: zone.color }}>{zone.label}</span>
      </output>
    </div>
  );

  const estimate = eligible ? (
    <>
      <div className="bmi-head" aria-live="polite">
        <small>{fill(t.bmi.estimated, { month: point.month })}</small>
        <p className="bmi-num">
          −{Math.round(shownLoss)}
          <span>lbs*</span>
        </p>
      </div>
  
      <div className="bmi-chart">
        <svg viewBox="0 0 320 124" fill="none" aria-hidden="true">
          {[0, 0.05, 0.1, 0.15].map((g) => (
            <path key={g} className="grid" d={`M14 ${py(g)}H306`} />
          ))}
          <path className="area" d={`${LINE} V118 H14Z`} />
          <path className="line" d={LINE} pathLength={1} />
          <path className="mark" d={`M${px(point.month)} ${py(point.share)}V118`} />
          {POINTS.map((p, i) => (
            <circle key={p.month} className={i === at ? "on" : undefined} cx={px(p.month)} cy={py(p.share)} r={i === at ? 7 : 4} />
          ))}
        </svg>
        <div className="bmi-months" role="group" aria-label={t.bmi.chooseTime} data-interest>
          {POINTS.slice(1).map((p, i) => (
            <button key={p.month} type="button" aria-pressed={at === i + 1} onClick={() => setAt(i + 1)}>
              {p.month} {t.bmi.monthShort}
            </button>
          ))}
        </div>
      </div>
  
      <dl className="bmi-compare">
        <div>
          <dt>{t.bmi.weight}</dt>
          <dd>
            <s>{weight}</s> → <b>{weight - loss} lbs</b>
          </dd>
        </div>
        <div>
          <dt>{t.bmi.bmi}</dt>
          <dd>
            <s>{bmi.toFixed(1)}</s> → <b>{bmiThen.toFixed(1)}</b>
          </dd>
        </div>
      </dl>
    </>
  ) : (
    <p className="bmi-none">
      {fill(t.bmi.none, { min: MIN_BMI })}
    </p>
  );

  return (
    <section className="bmi" id="bmi">
      <div className="wrap">
        <SectionHeading title={t.bmi.title} accent={t.bmi.accent} />

        <div className="bmi-grid" ref={grid}>
          <div className="bmi-card" data-reveal="group">
            {/* The guide page does not exist yet; app/[lang] makes the linter think it does */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href={BMI_GUIDE_URL} className="bmi-info" aria-label={t.bmi.howLabel}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
              <span>{t.bmi.how}</span>
            </a>
            {gauge}

            <label className="bmi-range" data-interest>
              <span>
                {t.bmi.height}
                <b>
                  {Math.floor(height / 12)}′ {height % 12}″
                </b>
              </span>
              <input type="range" min={54} max={84} value={height} style={{ "--p": percent(height, 54, 84) } as React.CSSProperties} onChange={(e) => setHeight(+e.target.value)} />
            </label>
            <label className="bmi-range" data-interest>
              <span>
                {t.bmi.weight}<b>{weight} lbs</b>
              </span>
              <input type="range" min={100} max={400} value={weight} style={{ "--p": percent(weight, 100, 400) } as React.CSSProperties} onChange={(e) => setWeight(+e.target.value)} />
            </label>
            <button type="button" className="btn btn-outline bmi-see" onClick={() => popup.current?.showModal()}>
              {t.bmi.seeResult}
            </button>
          </div>

          <CardVideo />

          <div className="bmi-card bmi-result" data-reveal="group">
            {estimate}
            <a href={ONBOARD_URL} className="btn btn-ink">
              {t.bmi.checkMine}
            </a>
          </div>
        </div>

        <p className="bmi-fine" data-reveal>
          {t.bmi.fine}
        </p>
      </div>

      <dialog ref={popup} className="bmi-pop" aria-label={t.bmi.yourResult} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="bmi-pop-in">
          <button type="button" className="bmi-x" aria-label={t.common.close} onClick={close}>
            ✕
          </button>

          <div className="bmi-pop-col">
            <h3>{t.bmi.yourResult}</h3>
            {gauge}
            <ul className="bmi-zones">
              {zones.map((z) => (
                <li key={z.from} className={z.from === zone.from ? "on" : undefined}>
                  <i style={{ background: z.color }} />
                  {z.label}
                  <span>{z.range}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bmi-pop-col">{estimate}</div>

          <div className="bmi-pop-foot">
            <a href={ONBOARD_URL} className="btn btn-ink" onClick={close}>
              {t.bmi.checkMine}
            </a>
            <p>
              {eligible && `${t.bmi.popFine} `}
              {t.bmi.popWarning}
            </p>
          </div>
        </div>
      </dialog>
    </section>
  );
}
