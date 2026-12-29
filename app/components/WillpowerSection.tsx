"use client";

import Image from "next/image";
import { useDict } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import SectionHeading from "./SectionHeading";
import PhotoSlot from "./PhotoSlot";
import { ONBOARD_URL } from "../lib/onboard";
import Cta from "./Cta";

// Photo paths; a slot without one shows its name and size
const PHOTOS: { hungry?: string; full?: string } = {
  hungry: "/images/hormon-section/hf-hungry.webp",
  full: "/images/hormon-section/hf-full.webp",
};

// The doctors shown beside "we’re with you"
const FACES = ["/images/doc-do.png", "/images/doc-gp.png", "/images/doc-jm.png"];

export default function WillpowerSection() {
  const t = useDict();
  const w = t.willpower;
  // The server sends the toggle-on state, so it is what shows without JavaScript
  const [on, setOn] = useState(true);
  const signalsRef = useRef<HTMLDivElement>(null);
  const cancelDemo = useRef<() => void>(undefined);

  useEffect(() => {
    const signals = signalsRef.current;
    if (!signals || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    // The first time the signal cards are seen: off, then on once
    const io = new IntersectionObserver(
      ([entry]) => {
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
    { key: "hungry", title: w.hungry, label: w.hungerSignal, level: on ? 18 : 90, ends: [w.quiet, w.loud], status: on ? w.quiet : w.loud, means: on ? w.hungerQuiet : w.hungerLoud, photo: PHOTOS.hungry, alt: w.altHungry },
    { key: "full", title: w.full, label: w.fullSignal, level: on ? 90 : 18, ends: [w.faint, w.strong], status: on ? w.strong : w.faint, means: on ? w.fullStrong : w.fullFaint, photo: PHOTOS.full, alt: w.altFull },
  ];

  return (
    <section className="hl" id="willpower">
      <div className="wrap">
        <div className="hl-grid">
          <div className="hl-intro">
            <SectionHeading align="left" title={w.title} accent={w.accent} />
            <p className="hl-sub" data-reveal>{w.sub}</p>

            <div className="hl-cell hl-a-care" data-reveal>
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

            <p className="hl-us" data-reveal>
              <span className="hl-faces" aria-hidden="true">
                {FACES.map((src) => (
                  <Image key={src} src={src} alt="" width={44} height={44} />
                ))}
              </span>
              {w.withUs}
            </p>

            <div className="hl-foot" data-reveal>
              <Cta href={ONBOARD_URL} meter>
                {t.common.seeIfEligible}
              </Cta>
            </div>
          </div>

          {cards.map((card, n) => (
            <div data-reveal className={`hl-cell hl-a-${card.key}`} key={card.key} ref={n === 0 ? signalsRef : undefined}>
              <article className={`hl-card hl-signal ${card.key}`}>
                <PhotoSlot name={`hf-${card.key}`} size="900 x 1000" src={card.photo} alt={card.alt} sizes="(max-width: 1100px) 50vw, 260px" />
                <span className="hl-chip">{card.label}</span>
                <div className="hl-body">
                  <h3>{card.title}</h3>
                  <b aria-live="polite">{card.status}</b>
                  <p className="hl-means">
                    <span key={card.means}>{card.means}</span>
                  </p>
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
      </div>
    </section>
  );
}
