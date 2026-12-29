"use client";

import { useDict, fill } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { OFFER_END_MS, offerDate } from "../lib/offer";
import { FROM_PRICE } from "../lib/pricing";
import { GOALS } from "./GoalOptions";
import Cta from "./Cta";

const AVATARS = ["/images/doc-do.png", "/images/doc-zk.png", "/images/doc-gp.png"];

// How long the visitor must pause after using a field before the popup opens
const PAUSE_MS = 1200;

// Opens once per visit, after someone uses a field marked data-interest, any dropdown, radio or slider,
// or a link that has no page yet (href="#"). Links to the portal go straight there.
const DEAD_LINK = 'a[href="#"]:not(.logo):not(.sb-logo)';
const INTEREST = `[data-interest],select,textarea,input[type="radio"],input[type="checkbox"],input[type="range"],${DEAD_LINK}`;
export default function OnboardPopup() {
  const t = useDict();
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
      setInfo({ goal: field?.dataset.goal, offer: Date.now() < OFFER_END_MS });
      ref.current?.showModal();
    };

    // Each new use restarts the wait, so nobody is interrupted while still adjusting
    const onUse = (e: Event) => {
      const used = (e.target as Element).closest<HTMLElement>(INTEREST);
      // a link with nowhere to go should not throw the page back to the top
      const dead = used?.matches(DEAD_LINK);
      if (dead) e.preventDefault();
      // A dropdown counts once a value is picked, so the popup never closes its open list
      if (used?.tagName === "SELECT" && e.type !== "input") return;
      clearTimeout(timer);
      // Clicking anything else (a CTA, a menu) cancels a pending popup
      if (!used || shown) return;
      field = used;
      // data-delay gives the visitor longer to read what the field just showed
      timer = setTimeout(open, dead ? 150 : Number(used.dataset.delay) || PAUSE_MS);
    };
    // Hold the popup back while a slider is being dragged
    const onDown = () => clearTimeout(timer);
    const onUp = (e: Event) => {
      if ((e.target as Element).closest(INTEREST)) onUse(e);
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
        <button type="button" className="bmi-x" aria-label={t.common.close} onClick={close}>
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
              <b>{t.popup.licensedDoctors}</b>
              <small>
                <i aria-hidden="true" />
                {t.common.videoAllStates}
              </small>
            </span>
          </div>
        </div>

        <div className="ob-body">
          <span className="hx-pill">{fill(t.popup.plansFrom, { price: FROM_PRICE })}</span>
          <h2 className="sec-title" id="ob-title">
            {t.popup.title} <span>{t.popup.accent}</span>
          </h2>
          {info.goal && info.goal !== "Not sure" && (
            <p className="ob-goal">
              {t.popup.yourGoal} <b>{fill(t.popup.lose, { goal: t.goals.options[GOALS.indexOf(info.goal)] })}</b>. {t.popup.goalNote}
            </p>
          )}

          <ol className="ob-steps">
            {t.how.steps.map((s, i) => (
              <li key={i} className={i === 0 ? "on" : undefined}>
                <b>{i + 1}</b>
                <span>
                  <strong>
                    {s.title}
                    {i === 0 && <em>{t.popup.startHere}</em>}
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
                <b>{t.popup.offer}</b> {t.popup.offerCode} <code>GLP40</code>. {fill(t.popup.offerEnds, { date: offerDate({ month: t.popup.offerMonth as "short" | "long", day: "numeric" }, t.popup.offerLocale) })}
              </span>
            </p>
          )}

          <Cta href={ONBOARD_URL} className="ob-go">
            {t.popup.startAssessment}
          </Cta>
          <p className="ob-fine">
            {t.popup.fine}
          </p>
        </div>
      </div>
    </dialog>
  );
}
