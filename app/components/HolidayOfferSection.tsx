"use client";

import { useEffect, useRef, useState } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { OFFER_END_MS, offerDate } from "../lib/offer";
import { createPopperFx, type Side } from "./popperFx";
import Cta from "./Cta";

const CODE = "GLP40";
const UNITS = ["Days", "Hours", "Mins", "Secs"];
const SIDES: Side[] = ["l", "r"];

const endShort = offerDate({ month: "short", day: "numeric" });
const endDay = offerDate({ month: "short", day: "numeric", year: "numeric" });
const endTime = offerDate({ hour: "numeric", minute: "2-digit" });

export default function HolidayOfferSection() {
  const secRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const codeRef = useRef<HTMLElement>(null);
  const fxRef = useRef<ReturnType<typeof createPopperFx> | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [left, setLeft] = useState<number | null>(null);
  const [copyStatus, setCopyStatus] = useState<"Copy" | "Copied" | "Selected">("Copy");
  const [termsOpen, setTermsOpen] = useState(false);
  const ended = left === 0;

  // Countdown to the fixed end date; it never restarts
  useEffect(() => {
    const tick = () => {
      const seconds = Math.max(0, Math.floor((OFFER_END_MS - Date.now()) / 1000));
      setLeft(seconds);
      if (!seconds) clearInterval(timer);
    };
    const timer = setInterval(tick, 1000);
    tick();
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    if (!sec || !back || !front) return;
    const fx = createPopperFx(sec, back, front);
    fxRef.current = fx;

    // Fade the content up the first time it is seen, only if it is still below the screen
    let reveal: IntersectionObserver | undefined;
    if (sec.getBoundingClientRect().top > window.innerHeight) {
      sec.classList.add("armed");
      reveal = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          sec.classList.remove("armed");
          reveal?.disconnect();
        },
        { threshold: 0.15 },
      );
      reveal.observe(sec);
    }

    return () => {
      fx.destroy();
      reveal?.disconnect();
      sec.classList.remove("armed");
      clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setCopyStatus("Copied");
    } catch {
      // No clipboard access: select the code so it can be copied by hand
      if (codeRef.current) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyStatus("Selected");
    }
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyStatus("Copy"), 1800);
  };

  const count =
    left === null ? null : [left / 86400, (left / 3600) % 24, (left / 60) % 60, left % 60].map(Math.floor);

  return (
    <section className="ny" id="holiday" ref={secRef} aria-labelledby="nyTitle">
      {/* Layers, back to front: tube, canvas, tube with the mouth cut out, content, canvas */}
      {SIDES.map((s) => (
        <div key={s} className={`ny-pop ${s}`} data-side={s} aria-hidden="true">
          <i className="ny-tube" />
        </div>
      ))}
      <canvas className="ny-fx" ref={backRef} aria-hidden="true" />
      {SIDES.map((s) => (
        <div key={s} className={`ny-pop front ${s}`} data-side={s}>
          <button
            type="button"
            className="ny-tube"
            aria-label={`Fire the ${s === "l" ? "left" : "right"} party popper`}
            onClick={() => fxRef.current?.fire(s, true)}
          />
        </div>
      ))}

      <p className="ny-eyebrow ny-up">New Year offer · Limited time</p>
      <h2 className="ny-title ny-up" id="nyTitle">Happy New Year</h2>
      <div className="ny-num ny-up" role="img" aria-label="2027" />
      <h3 className="ny-head ny-up">
        This New Year, <span>give yourself a head start.</span>
      </h3>
      <p className="ny-sub ny-up">New Year pricing on doctor-led GLP-1 care, ends {endShort}.</p>

      <div className="ny-ticket ny-up">
        <div className="ny-stub a">
          <p>Save up to</p>
          <p className="ny-big">
            15%<span>off</span>
          </p>
          <p className="ny-note">on self-pay plans</p>
        </div>
        <div className="ny-stub b">
          <p>Get an extra</p>
          <p className="ny-big">
            $40<span>off</span>
          </p>
          <div className="ny-code">
            <p>
              <small>Use code</small>
              <strong ref={codeRef}>{CODE}</strong>
            </p>
            <button type="button" onClick={handleCopy} disabled={ended} aria-label={`Copy code ${CODE}`}>
              {copyStatus}
            </button>
          </div>
          <span className="ny-sr" role="status">
            {copyStatus === "Copy" ? "" : `${copyStatus} ${CODE}`}
          </span>
        </div>
        <div className="ny-stub c">
          <p>Lock your price</p>
          <p className="ny-big word">Locked in</p>
          <p className="ny-note">Your plan price stays the same while your membership stays active.</p>
        </div>
      </div>

      <div className="ny-terms ny-up">
        <button type="button" aria-expanded={termsOpen} aria-controls="nyTerms" onClick={() => setTermsOpen((o) => !o)}>
          Terms {termsOpen ? "−" : "+"}
        </button>
        <p id="nyTerms" hidden={!termsOpen}>
          15% off applies to self-pay plans purchased by {endDay}. $40 off with code GLP40 applies to your first order
          only and cannot be combined with other offers unless stated. Price lock applies to your current plan and dose
          tier for as long as your membership remains active without a gap; changing plans or cancelling ends the lock.
          Prescription only after evaluation by a licensed provider and not guaranteed. Compounded medications are not
          FDA-approved. Ongo may change or end offers at any time.
        </p>
      </div>

      <div className="ny-row ny-up">
        <div className="ny-count" role="timer" aria-live="off">
          {UNITS.map((unit, i) => (
            <div key={unit}>
              <b>{count ? String(count[i]).padStart(2, "0") : "--"}</b>
              {unit}
            </div>
          ))}
        </div>
        {ended ? (
          <Cta type="button" className="ny-cta" disabled>
            Claim my offer
          </Cta>
        ) : (
          <Cta meter className="ny-cta" href={ONBOARD_URL}>
            Claim my offer
          </Cta>
        )}
      </div>
      <p className="ny-end ny-up" aria-live="polite">
        {ended ? "This offer has ended." : `Offer ends ${endDay}, ${endTime} ET.`}
      </p>

      <canvas className="ny-fx top" ref={frontRef} aria-hidden="true" />
    </section>
  );
}
