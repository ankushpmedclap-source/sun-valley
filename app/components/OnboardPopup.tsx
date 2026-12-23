"use client";

import { useEffect, useRef, useState } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { STEPS } from "./HowItWorksSection";

const AVATARS = ["/images/doc-do.png", "/images/doc-zk.png", "/images/doc-gp.png"];

// Same end date as the holiday offer section
const OFFER_END = new Date("2026-12-26T04:59:00Z").getTime();

// How long the visitor must pause after using a field before the popup opens
const PAUSE_MS = 1200;

// Opens once per visit, after someone uses a field marked data-interest. CTAs go straight to the portal.
export default function OnboardPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<{ goal?: string; offer?: boolean }>({});
  const close = () => ref.current?.close();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let field: HTMLElement | null = null;
    let shown = false;

    const open = () => {
      // Never stack on top of another popup, such as the BMI result
      if (document.querySelector("dialog[open]")) return;
      shown = true;
      setInfo({ goal: field?.dataset.goal, offer: Date.now() < OFFER_END });
      ref.current?.showModal();
    };

    // Each new use restarts the wait, so nobody is interrupted while still adjusting
    const onUse = (e: Event) => {
      clearTimeout(timer);
      const used = (e.target as Element).closest<HTMLElement>("[data-interest]");
      // Clicking anything else (a CTA, a menu) cancels a pending popup
      if (!used || shown) return;
      field = used;
      timer = setTimeout(open, PAUSE_MS);
    };
    // Hold the popup back while a slider is being dragged
    const onDown = () => clearTimeout(timer);
    const onUp = (e: Event) => {
      if ((e.target as Element).closest("[data-interest]")) onUse(e);
    };

    document.addEventListener("click", onUse);
    document.addEventListener("input", onUse);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onUse);
      document.removeEventListener("input", onUse);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="bmi-pop ob-pop"
      aria-labelledby="ob-title"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="ob-in">
        <button type="button" className="bmi-x" aria-label="Close" onClick={close}>
          ✕
        </button>

        <div className="ob-visual">
          <img src="/images/hero-main-model.png" alt="" />
          <div className="sb-doc">
            <span className="sb-avs" aria-hidden="true">
              {AVATARS.map((a) => (
                <img key={a} src={a} alt="" />
              ))}
            </span>
            <span className="sb-doc-t">
              <b>Licensed doctors</b>
              <small>
                <i aria-hidden="true" />
                Video visits in all 50 states
              </small>
            </span>
          </div>
        </div>

        <div className="ob-body">
          <span className="hx-pill">Plans from $179/mo</span>
          <h2 className="sec-title" id="ob-title">
            Your fresh start <span>is a few minutes away.</span>
          </h2>
          {info.goal && info.goal !== "Not sure" && (
            <p className="ob-goal">
              Your goal: <b>lose {info.goal}</b>. A doctor will help you plan for it.
            </p>
          )}

          <ol className="ob-steps">
            {STEPS.map((s, i) => (
              <li key={s.num} className={i === 0 ? "on" : undefined}>
                <b>{s.num}</b>
                <span>
                  <strong>
                    {s.title}
                    {i === 0 && <em>You start here</em>}
                  </strong>
                  <small>{s.desc}</small>
                </span>
              </li>
            ))}
          </ol>

          {info.offer && (
            <p className="ob-offer">
              <span aria-hidden="true">🎁</span>
              <span>
                <b>$40 off your first order</b> with code <code>GLP40</code>. Ends Dec 25.
              </span>
            </p>
          )}

          <a href={ONBOARD_URL} className="btn btn-ink ob-go">
            Start my assessment <span aria-hidden="true">→</span>
          </a>
          <p className="ob-fine">
            Prescription only after a licensed provider&apos;s evaluation. Compounded medications are not
            FDA-approved.
          </p>
        </div>
      </div>
    </dialog>
  );
}
