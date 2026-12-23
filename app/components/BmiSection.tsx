"use client";

import { useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

// Transparent cut-out images for the middle card. Add or swap file paths here.
const PHOTOS = ["/images/panel-girl.png", "/images/hero-main-model.png"];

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
  { from: 15, to: 18.5, color: "#9CC3D5", label: "Underweight", range: "Under 18.5" },
  { from: 18.5, to: 25, color: "#6FB58F", label: "Healthy", range: "18.5 – 24.9" },
  { from: 25, to: 30, color: "#F4C16A", label: "Overweight", range: "25 – 29.9" },
  { from: 30, to: 45, color: "#E8783C", label: "Obesity", range: "30 and above" },
];

const angle = (bmi: number) => ((Math.min(45, Math.max(15, bmi)) - 15) / 30) * 180;

function arc(from: number, to: number) {
  const at = (bmi: number) => {
    const a = Math.PI - (angle(bmi) * Math.PI) / 180;
    return `${(110 + 90 * Math.cos(a)).toFixed(2)} ${(110 - 90 * Math.sin(a)).toFixed(2)}`;
  };
  return `M ${at(from)} A 90 90 0 0 1 ${at(to)}`;
}

// Each image slides in from the right and leaves to the left
function SlidingPhotos() {
  const [{ now, prev }, setShown] = useState({ now: 0, prev: -1 });

  useEffect(() => {
    if (PHOTOS.length < 2 || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const t = setInterval(() => setShown((s) => ({ now: (s.now + 1) % PHOTOS.length, prev: s.now })), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="bmi-photo" aria-hidden="true">
      {PHOTOS.map((src, i) => (
        <img key={src} src={src} alt="" loading="lazy" className={i === now ? "on" : i === prev ? "out" : undefined} />
      ))}
    </div>
  );
}

export default function BmiSection() {
  const [height, setHeight] = useState(66);
  const [weight, setWeight] = useState(200);
  const [at, setAt] = useState(POINTS.length - 1);

  const bmi = (703 * weight) / (height * height);
  const zone = ZONES.find((z) => bmi < z.to) ?? ZONES[ZONES.length - 1];
  const eligible = bmi >= MIN_BMI;
  const point = POINTS[at];
  const loss = Math.round(weight * point.share);
  const bmiThen = (703 * (weight - loss)) / (height * height);
  const fill = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;
  const popup = useRef<HTMLDialogElement>(null);
  const close = () => popup.current?.close();

  const gauge = (
    <div className="bmi-gauge">
      <svg viewBox="0 0 220 125" fill="none" aria-hidden="true">
        {ZONES.map((z) => (
          <path key={z.label} d={arc(z.from + 0.3, z.to - 0.3)} stroke={z.color} strokeWidth="16" />
        ))}
        <g className="bmi-needle" style={{ transform: `rotate(${angle(bmi)}deg)` }}>
          <path d="M110 106 L40 110 L110 114 Z" fill="#141414" />
        </g>
        <circle cx="110" cy="110" r="8" fill="#141414" />
      </svg>
      <output aria-live="polite">
        <b>{bmi.toFixed(1)}</b>
        <span style={{ background: zone.color }}>{zone.label}</span>
      </output>
    </div>
  );

  const estimate = eligible ? (
    <>
      <div className="bmi-head" aria-live="polite">
        <small>Estimated change by month {point.month}</small>
        <p className="bmi-num">
          −{loss}
          <span>lbs*</span>
        </p>
      </div>
  
      <div className="bmi-chart">
        <svg viewBox="0 0 320 124" fill="none" aria-hidden="true">
          {[0, 0.05, 0.1, 0.15].map((g) => (
            <path key={g} className="grid" d={`M14 ${py(g)}H306`} />
          ))}
          <path className="area" d={`${LINE} V118 H14Z`} />
          <path className="line" d={LINE} />
          <path className="mark" d={`M${px(point.month)} ${py(point.share)}V118`} />
          {POINTS.map((p, i) => (
            <circle key={p.month} className={i === at ? "on" : undefined} cx={px(p.month)} cy={py(p.share)} r={i === at ? 7 : 4} />
          ))}
        </svg>
        <div className="bmi-months" role="group" aria-label="Choose a time" data-interest>
          {POINTS.slice(1).map((p, i) => (
            <button key={p.month} type="button" aria-pressed={at === i + 1} onClick={() => setAt(i + 1)}>
              {p.month} mo
            </button>
          ))}
        </div>
      </div>
  
      <dl className="bmi-compare">
        <div>
          <dt>Weight</dt>
          <dd>
            <s>{weight}</s> → <b>{weight - loss} lbs</b>
          </dd>
        </div>
        <div>
          <dt>BMI</dt>
          <dd>
            <s>{bmi.toFixed(1)}</s> → <b>{bmiThen.toFixed(1)}</b>
          </dd>
        </div>
      </dl>
    </>
  ) : (
    <p className="bmi-none">
      GLP-1 treatment is usually for a BMI of {MIN_BMI} or higher. A doctor can tell you what suits you.
    </p>
  );

  return (
    <section className="bmi" id="bmi">
      <div className="wrap">
        <SectionHeading title="See what’s possible" accent="for you." />

        <div className="bmi-grid">
          <div className="bmi-card">
            <a href={BMI_GUIDE_URL} className="bmi-info" aria-label="How this BMI calculator works">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
              <span>How it&apos;s calculated</span>
            </a>
            {gauge}

            <label className="bmi-range" data-interest>
              <span>
                Height
                <b>
                  {Math.floor(height / 12)}′ {height % 12}″
                </b>
              </span>
              <input type="range" min={54} max={84} value={height} style={{ "--p": fill(height, 54, 84) } as React.CSSProperties} onChange={(e) => setHeight(+e.target.value)} />
            </label>
            <label className="bmi-range" data-interest>
              <span>
                Weight<b>{weight} lbs</b>
              </span>
              <input type="range" min={100} max={400} value={weight} style={{ "--p": fill(weight, 100, 400) } as React.CSSProperties} onChange={(e) => setWeight(+e.target.value)} />
            </label>
            <button type="button" className="btn btn-outline bmi-see" onClick={() => popup.current?.showModal()}>
              See my result
            </button>
          </div>

          <SlidingPhotos />

          <div className="bmi-card bmi-result">
            {estimate}
            <a href={ONBOARD_URL} className="btn btn-ink">
              Check my eligibility <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <p className="bmi-fine">
          *Illustration, not a promise. Based on an average of about 15% of body weight over 68 weeks in a
          clinical trial of FDA-approved semaglutide 2.4 mg with diet and exercise; earlier months are
          approximate. Lower doses may give
          less. Compounded medications are not FDA-approved and were not studied. Treatment usually needs a
          BMI of 30+, or 27+ with a weight-related condition. A licensed provider decides.
        </p>
      </div>

      <dialog ref={popup} className="bmi-pop" aria-label="Your result" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="bmi-pop-in">
          <button type="button" className="bmi-x" aria-label="Close" onClick={close}>
            ✕
          </button>

          <div className="bmi-pop-col">
            <h3>Your result</h3>
            {gauge}
            <ul className="bmi-zones">
              {ZONES.map((z) => (
                <li key={z.label} className={z === zone ? "on" : undefined}>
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
              Check my eligibility <span aria-hidden="true">→</span>
            </a>
            <p>
              {eligible && "*Illustration, not a promise: about 15% average loss in a 68-week trial of FDA-approved semaglutide 2.4 mg with diet and exercise; earlier months are approximate. "}
              Compounded medications are not FDA-approved. Side effects may include nausea and
              diarrhea. BMI can mislead for muscular people, pregnant people, older adults and some
              ethnic groups. Only a licensed provider can decide if treatment is right for you.
            </p>
          </div>
        </div>
      </dialog>
    </section>
  );
}
