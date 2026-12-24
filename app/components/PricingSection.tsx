"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { PRICES } from "../lib/pricing";

const MEDICATIONS = [
  {
    key: "sema",
    label: "Semaglutide",
    med: "Compounded Semaglutide",
    vial: "/images/vial-semaglutide.png",
  },
  {
    key: "tirz",
    label: "Tirzepatide",
    med: "Compounded Tirzepatide",
    vial: "/images/vial-tirzepatide.png",
  },
] as const;

const PLANS = [
  {
    name: "Kickstart",
    len: "1 month",
    months: 1 as const,
    badgeText: "Billed monthly",
    badgeMuted: true,
    bars: 1,
    consultations: "1 virtual doctor consultation",
    featured: false,
  },
  {
    name: "Momentum",
    len: "3 months",
    months: 3 as const,
    badgeText: "Save $30",
    badgeMuted: false,
    bars: 3,
    consultations: "3 virtual doctor consultations",
    featured: true,
  },
  {
    name: "Transform",
    len: "6 months",
    months: 6 as const,
    badgeText: "Save $120",
    badgeMuted: false,
    bars: 6,
    consultations: "6 virtual doctor consultations",
    featured: false,
  },
];

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

export default function PricingSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const segRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const movePill = useCallback((idx: number) => {
    const btn = btnRefs.current[idx];
    const pill = pillRef.current;
    if (btn && pill) {
      pill.style.left = `${btn.offsetLeft}px`;
      pill.style.width = `${btn.offsetWidth}px`;
    }
  }, []);

  useEffect(() => {
    movePill(selectedIdx);
    const onResize = () => movePill(selectedIdx);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [selectedIdx, movePill]);

  const handleSelect = (idx: number) => {
    if (idx === selectedIdx) return;
    setSelectedIdx(idx);
    movePill(idx);
    setSwapping(true);
    setTimeout(() => {
      setDisplayIdx(idx);
      setSwapping(false);
    }, 250);
  };

  const activeMed = MEDICATIONS[displayIdx];

  return (
    <section className="pr" id="pricing">
      <div className="wrap">
        <div className="pr-head rv">
          <h2>
            Self-pay plans.
            <br />
            <span>No insurance needed.</span>
          </h2>
          <div className="pr-side">
            <p>
              One simple monthly price. Doctor care, medication if prescribed
              and ongoing support, all included.
            </p>
            <div
              className="medseg pr-seg"
              id="seg"
              ref={segRef}
              role="tablist"
              aria-label="Choose medication"
            >
              <span className="pill" ref={pillRef} />
              {MEDICATIONS.map((m, idx) => (
                <button
                  key={m.key}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  className={selectedIdx === idx ? "on" : undefined}
                  role="tab"
                  aria-selected={selectedIdx === idx}
                  onClick={() => handleSelect(idx)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pr-grid rv">
          {PLANS.map((plan) => {
            const price = PRICES[activeMed.label][plan.months];
            return (
            <article
              key={plan.name}
              className={`pc${plan.featured ? " pc-feat" : ""}`}
            >
              {plan.featured && (
                <>
                  <span className="pc-badge">Most popular</span>
                  <img
                    className={`pc-vial${swapping ? " swap" : ""}`}
                    src={activeMed.vial}
                    alt=""
                  />
                </>
              )}
              <div className="pc-top">
                <span className="pc-name">{plan.name}</span>
                <span className="pc-len">{plan.len}</span>
              </div>
              <div className="pc-price">
                <span className="cur">$</span>
                <span className="amt">{price}</span>
                <span className="per">/mo</span>
              </div>
              <p className={`pc-med${swapping ? " swap" : ""}`}>
                {activeMed.med}
              </p>
              <p className="pc-tot">
                ${(price * plan.months).toLocaleString("en-US")} total{" "}
                <b className={plan.badgeMuted ? "none" : undefined}>
                  {plan.badgeText}
                </b>
              </p>
              <div className="pc-bars" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <i key={i} className={i < plan.bars ? "on" : undefined} />
                ))}
              </div>
              <ul>
                <li>
                  <i>
                    <CheckIcon />
                  </i>
                  {plan.consultations}
                </li>
                <li>
                  <i>
                    <CheckIcon />
                  </i>
                  Medication, if prescribed
                </li>
                <li>
                  <i>
                    <CheckIcon />
                  </i>
                  Care team check-ins &amp; dose reviews
                </li>
                <li>
                  <i>
                    <CheckIcon />
                  </i>
                  Discreet, tracked delivery
                </li>
              </ul>
              <a
                href={ONBOARD_URL}
                className={`btn ${
                  plan.featured ? "btn-orange" : "btn-ink"
                } pc-cta`}
              >
                Get started <span className="arr">→</span>
              </a>
            </article>
            );
          })}
        </div>

        <div className="pr-foot rv">
          <span className="pr-pay">
            Pay with <b>Visa</b>
            <b>Mastercard</b>
            <b>Apple Pay</b>
            <b>Google Pay</b>
          </span>
          <span className="pr-note">
            No membership fee, cancel anytime. Prices combine medication and
            care and depend on your prescribed treatment, dose and plan.
            Prescription not guaranteed. Compounded medications are not
            FDA-approved. Results vary.
          </span>
        </div>
      </div>
    </section>
  );
}
