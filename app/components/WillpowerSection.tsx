"use client";

import { useDict } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import SectionHeading from "./SectionHeading";
import PhotoSlot from "./PhotoSlot";
import { ONBOARD_URL } from "../lib/onboard";

// Photo paths; a slot without one shows its name and size
const PHOTOS: { hero?: string; hungry?: string; full?: string } = {
  hero: "/images/hormon-section/hf-hero.webp",
  hungry: "/images/hormon-section/hf-hungry.webp",
  full: "/images/hormon-section/hf-full.webp",
};

export default function WillpowerSection() {
  const t = useDict();
  const w = t.willpower;
  // The server sends the toggle-on state, so it is what shows without JavaScript
  const [on, setOn] = useState(true);
  const [armed, setArmed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const signalsRef = useRef<HTMLDivElement>(null);
  const cancelDemo = useRef<() => void>(undefined);

  useEffect(() => {
    const section = sectionRef.current;
    const signals = signalsRef.current;
    if (!section || !signals || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    // The first time the signal cards are seen: off, then on once
    const io = new IntersectionObserver(
      ([entry]) => {
        // hide cards for the scroll reveal only while the section is still below the screen
        if (section.getBoundingClientRect().top > window.innerHeight) setArmed(true);
        setOn(false);
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setOn(true), 1300);
      },
      { threshold: 0.4 },
    );
    io.observe(signals);
    cancelDemo.current = () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
    return () => cancelDemo.current?.();
  }, []);

  // level is where the dot sits, from the first word (0) to the second (100)
  const cards = [
    { key: "hungry", title: w.hungry, label: w.hungerSignal, level: on ? 18 : 90, ends: [w.quiet, w.loud], status: on ? w.quiet : w.loud, photo: PHOTOS.hungry, alt: w.altHungry },
    { key: "full", title: w.full, label: w.fullSignal, level: on ? 90 : 18, ends: [w.faint, w.strong], status: on ? w.strong : w.faint, photo: PHOTOS.full, alt: w.altFull },
  ];

  return (
    <section className={`hl${armed ? " armed" : ""}`} id="willpower" ref={sectionRef}>
      <div className="wrap">
        <div className="hl-head">
          <SectionHeading align="left" title={w.title} accent={w.accent} />
          <p className="hl-sub rv">{w.sub}</p>
        </div>

        <div className="hl-grid">
          <div className="hl-cell hl-a-hero rv">
            <article className="hl-card hl-hero">
              <PhotoSlot name="hf-hero" size="1800 x 1400" src={PHOTOS.hero} alt={w.altHero} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 100vw, 800px" />
              <div className="hl-hero-text">
                <span>{w.label}</span>
                <h3>
                  {w.message1}
                  <br />
                  {w.message2}
                </h3>
              </div>
            </article>
          </div>

          <div className="hl-cell hl-a-care rv">
            <article className="hl-card hl-care">
              <div className="medseg" role="group" aria-label={w.switch}>
                <span className="pill" aria-hidden="true" />
                {[false, true].map((care) => (
                  <button
                    type="button"
                    key={String(care)}
                    className={on === care ? "on" : undefined}
                    aria-pressed={on === care}
                    onClick={() => {
                      cancelDemo.current?.();
                      setOn(care);
                    }}
                  >
                    {care ? w.switch : w.without}
                  </button>
                ))}
              </div>
              {/* both texts share one space, so the card keeps the longer one's height */}
              <div className="hl-explain" aria-live="polite">
                <p className={on ? "show" : undefined}>{w.on}</p>
                <p className={on ? undefined : "show"}>{w.off}</p>
              </div>
            </article>
          </div>

          {cards.map((card, n) => (
            <div className={`hl-cell hl-a-${card.key} rv`} key={card.key} ref={n === 0 ? signalsRef : undefined}>
              <article className={`hl-card hl-signal ${card.key}`}>
                <PhotoSlot name={`hf-${card.key}`} size="900 x 1000" src={card.photo} alt={card.alt} sizes="(max-width: 1100px) 50vw, 260px" />
                <span className="hl-chip">{card.label}</span>
                <div className="hl-body">
                  <h3>{card.title}</h3>
                  <b aria-live="polite">{card.status}</b>
                  <div className="hl-meter" aria-hidden="true" style={{ "--level": `${card.level}%` } as CSSProperties}>
                    <i />
                  </div>
                  <p className="hl-ends" aria-hidden="true">
                    <span>{card.ends[0]}</span>
                    <span>{card.ends[1]}</span>
                  </p>
                </div>
              </article>
            </div>
          ))}

        </div>

        <div className="hl-foot rv">
          <a href={ONBOARD_URL} className="btn btn-ink">
            {t.common.seeIfEligible} <span aria-hidden="true">→</span>
          </a>
          <p className="hl-fine">{w.fine}</p>
        </div>
      </div>
    </section>
  );
}
