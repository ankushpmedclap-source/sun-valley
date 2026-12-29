"use client";

import Image from "next/image";
import { useDict } from "./DictProvider";
import { useEffect, useRef, useState } from "react";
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

// Graph lines in a 200 x 72 box. `mix` runs from 0 (the problem) to 1 (the solution).
const blend = (from: number, to: number, mix: number) => from + (to - from) * mix;

// Three hunger peaks: morning, noon, night
const hungerLine = (mix: number) => {
  const p = blend(8, 46, mix);
  return `M0 62 C16 62 17 ${p} 33 ${p} C49 ${p} 50 62 67 62 C83 62 84 ${p} 100 ${p} C116 ${p} 117 62 133 62 C149 62 150 ${p} 167 ${p} C183 ${p} 184 62 200 62`;
};

// Fullness after a meal: a quick drop, or staying high for longer
const PROBLEM_FALL = [26, 14, 40, 60, 90, 62, 130, 64, 170, 64, 200, 64];
const SOLUTION_FALL = [50, 10, 90, 12, 125, 22, 155, 31, 178, 40, 200, 44];
const fullnessLine = (mix: number) => {
  const [a, b, c, d, e, f, g, h, i, j, k, l] = PROBLEM_FALL.map((n, x) => blend(n, SOLUTION_FALL[x], mix));
  return `M0 10 C${a} ${b} ${c} ${d} ${e} ${f} C${g} ${h} ${i} ${j} ${k} ${l}`;
};

// Eases `mix` to its new value in 0.6s, or at once for reduced motion
function useMorph(target: number) {
  const [value, setValue] = useState(target);
  const at = useRef(target);

  useEffect(() => {
    const ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;
    const from = at.current;
    let start: number | undefined;
    let raf = requestAnimationFrame(function step(now) {
      start ??= now;
      const p = ms ? Math.min(1, (now - start) / ms) : 1;
      at.current = from + (target - from) * (1 - (1 - p) ** 3);
      setValue(at.current);
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return value;
}

export default function WillpowerSection() {
  const t = useDict();
  const w = t.willpower;
  // false shows the problem, true the solution
  const [on, setOn] = useState(false);
  const mix = useMorph(on ? 1 : 0);

  const cards = [
    { key: "hungry", label: w.hungerSignal, words: [w.loud, w.quiet], means: [w.hungerLoud, w.hungerQuiet], line: hungerLine, graph: [w.hungerGraphProblem, w.hungerGraphSolution], hint: w.hungerHint, axis: [w.morning, w.noon, w.night], photo: PHOTOS.hungry, alt: w.altHungry },
    { key: "full", label: w.fullSignal, words: [w.faint, w.strong], means: [w.fullFaint, w.fullStrong], line: fullnessLine, graph: [w.fullGraphProblem, w.fullGraphSolution], hint: w.fullHint, axis: [w.afterMeal, w.hoursLater], photo: PHOTOS.full, alt: w.altFull },
  ];
  const state = on ? 1 : 0;

  return (
    <section className="hl" id="willpower">
      <div className="wrap">
        <div className="hl-grid">
          <div className="hl-intro">
            <SectionHeading align="left" title={w.title} accent={w.accent} />
            <p className="hl-sub" data-reveal>{w.sub}</p>

            <div className="hl-cell hl-a-care" data-reveal>
              <article className="hl-card hl-care">
                <div className="medseg" role="group" aria-label={w.toggleLabel}>
                  <span className="pill" aria-hidden="true" />
                  {[false, true].map((care) => (
                    <button
                      type="button"
                      key={String(care)}
                      className={on === care ? "on" : undefined}
                      aria-pressed={on === care}
                      onClick={() => setOn(care)}
                    >
                      {care ? w.solution : w.problem}
                    </button>
                  ))}
                </div>
                {/* cause and effect in three steps; both lists share one space, so the card keeps the longer one's height */}
                <div className="hl-explain" aria-live="polite">
                  {[w.stepsProblem, w.stepsSolution].map((steps, i) => (
                    <ol key={i} className={i === (on ? 1 : 0) ? "show" : undefined}>
                      {steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  ))}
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

          {cards.map((card) => (
            <div data-reveal className={`hl-cell hl-a-${card.key}`} key={card.key}>
              <article className={`hl-card hl-signal ${card.key}`}>
                <PhotoSlot name={`hf-${card.key}`} size="900 x 1000" src={card.photo} alt={card.alt} sizes="(max-width: 1100px) 50vw, 260px" />
                <div className="hl-body">
                  <h3>{card.label}</h3>
                  <b aria-live="polite">{card.words[state]}</b>
                  {/* both sentences share one space, so nothing below moves */}
                  <p className="hl-means">
                    {card.means.map((text, i) => (
                      <span key={text} className={i === state ? "show" : undefined}>{text}</span>
                    ))}
                  </p>
                  <p className="hl-hint">{card.hint}</p>
                  <svg className="hl-graph" viewBox="0 0 200 72" preserveAspectRatio="none" role="img">
                    <title>{card.graph[state]}</title>
                    <path className="area" d={`${card.line(mix)} V68 H0 Z`} />
                    <path className="base" d="M0 68 H200" />
                    <path className={on ? "was show" : "was"} d={card.line(0)} />
                    <path className="line" d={card.line(mix)} />
                  </svg>
                  <p className="hl-ends" aria-hidden="true">
                    {card.axis.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </p>
                </div>
              </article>
            </div>
          ))}

          {/* both captions share one space, so the page does not jump */}
          <p className="hl-fine">
            <span className={on ? undefined : "show"}>{w.fine}</span>
            <span className={on ? "show" : undefined}>{w.dotted} {w.fine}</span>
          </p>

        </div>
      </div>
    </section>
  );
}
