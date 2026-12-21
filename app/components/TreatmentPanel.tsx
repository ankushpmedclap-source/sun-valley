"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

const DOSE_STOPS = [
  { t: 0, label: "Start" },
  { t: 0.25, label: "Month 2" },
  { t: 0.5, label: "Month 3" },
  { t: 1, label: "Steady" },
];

function arcPoint(t: number, r: number) {
  const a = Math.PI * (1 - t);
  return {
    x: +(300 + r * Math.cos(a)).toFixed(1),
    y: +(300 - r * Math.sin(a)).toFixed(1),
  };
}

export default function TreatmentPanel() {
  const panelRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    const arc = arcRef.current;
    const mk = markerRef.current;
    if (!panel || !arc || !mk) return;

    const length = arc.getTotalLength();
    const place = (p: number) => {
      const pt = arc.getPointAtLength(length * p);
      mk.setAttribute("transform", `translate(${pt.x},${pt.y})`);
    };
    place(0);

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries[0].isIntersecting) {
          panel.classList.add("go");
          obs.disconnect();
          const t0 = performance.now() + 300;
          const animate = (now: number) => {
            const p = Math.max(0, Math.min((now - t0) / 2200, 1));
            const k = 1 - Math.pow(1 - p, 3);
            place(0.7 * k);
            if (p < 1) {
              rafId = requestAnimationFrame(animate);
            }
          };
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(panel);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 312, behavior: "smooth" });
  };

  return (
    <section className="panel" id="plans" ref={panelRef}>
      <div className="panel-photo">
        <div
          className="ph"
          style={{ "--img": "url('/images/panel-bg.jpg')" } as CSSProperties}
        />
      </div>

      <div className="panel-head">
        <img
          className="pgirl"
          src="/images/panel-girl.png"
          alt=""
          aria-hidden="true"
        />
        <div className="ptext">
          <svg className="dial" viewBox="-30 -36 660 400" aria-hidden="true">
            <path
              d="M40 300 A260 260 0 0 1 560 300"
              fill="none"
              stroke="rgba(255,255,255,.28)"
              strokeWidth="3"
            />
            <path
              ref={arcRef}
              className="dial-arc"
              d="M40 300 A260 260 0 0 1 560 300"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={100}
            />
            {DOSE_STOPS.map((stop) => {
              const inner = arcPoint(stop.t, 252);
              const outer = arcPoint(stop.t, 274);
              const label =
                stop.t === 0 || stop.t === 1
                  ? { x: stop.t === 0 ? 40 : 560, y: 338 }
                  : arcPoint(stop.t, 312);
              return (
                <g key={stop.label}>
                  <line
                    x1={inner.x}
                    y1={inner.y}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="#fff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <text
                    x={label.x}
                    y={label.y}
                    fill="#fff"
                    fontFamily="var(--font), Plus Jakarta Sans, sans-serif"
                    fontSize="13"
                    fontWeight="650"
                    textAnchor="middle"
                    stroke="rgba(90,40,15,.45)"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {stop.label}
                  </text>
                </g>
              );
            })}
            <g id="marker" ref={markerRef}>
              <circle r="18" fill="rgba(255,255,255,.3)" />
              <circle r="7" fill="#fff" />
              <g transform="translate(0,-36)">
                <rect x="-50" y="-15" width="100" height="26" rx="13" fill="#fff" />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill="#6A3014"
                  fontFamily="var(--font), Plus Jakarta Sans, sans-serif"
                  fontSize="12"
                  fontWeight="700"
                >
                  Your dose
                </text>
              </g>
            </g>
          </svg>
          <h2 className="rv">
            Start low.
            <br />
            Go steady.
          </h2>
          <p className="panel-sub rv">
            Your doctor starts you on a low dose and adjusts it as your body
            responds.
          </p>
          <div className="panel-ctas rv">
            <a href="#" className="btn btn-orange">
              Get started <span className="arr">→</span>
            </a>
            <a href="#" className="btn btn-glass">
              Is this right for me?
            </a>
          </div>
        </div>
      </div>

      <div className="rail-wrap">
        <div className="rail-head">
          <p>
            Doctor-prescribed GLP‑1 plans <span className="cnt">4</span>
          </p>
          <span className="rh-sub">
            Compounded options, prescribed only if you&apos;re eligible. Swipe
            to compare.
          </span>
          <div className="arrows">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => scrollRail(-1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => scrollRail(1)}
            >
              →
            </button>
          </div>
        </div>

        <div className="rail" id="rail" ref={railRef}>
          <article className="card">
            <div className="card-tags">
              <span className="tag">Rx</span>
              <span className="tag o">Popular</span>
            </div>
            <div className="ph vid" style={{ position: "relative" }}>
              <video
                src="/images/sema-card.mp4"
                poster="/images/sema-card-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Compounded semaglutide vial"
              />
              <span className="seal">
                503A
                <br />
                PHARMACY
              </span>
            </div>
            <div className="card-row">
              <div>
                <h3>
                  <em>01</em>Semaglutide
                </h3>
                <div className="sub">Compounded · weekly injection</div>
              </div>
              <div className="price">
                From<b>$179/mo</b>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>Starts low → adjusted monthly</span>
            </div>
            <div className="card-btns">
              <a href="#" className="btn btn-white">
                Get started
              </a>
              <a href="#" className="btn btn-line">
                Learn more
              </a>
            </div>
          </article>

          <article className="card">
            <div className="card-tags">
              <span className="tag">Rx</span>
              <span className="tag o">New</span>
            </div>
            <div
              className="ph fill"
              style={
                {
                  position: "relative",
                  "--img": "url('/images/vial-tirzepatide.png')",
                } as CSSProperties
              }
            >
              <span className="seal">
                503A
                <br />
                PHARMACY
              </span>
            </div>
            <div className="card-row">
              <div>
                <h3>
                  <em>02</em>Tirzepatide
                </h3>
                <div className="sub">Compounded · dual GLP-1/GIP</div>
              </div>
              <div className="price">
                From<b>$179/mo</b>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>Starts low → adjusted monthly</span>
            </div>
            <div className="card-btns">
              <a href="#" className="btn btn-white">
                Get started
              </a>
              <a href="#" className="btn btn-line">
                Learn more
              </a>
            </div>
          </article>

          <article className="card">
            <div className="card-tags">
              <span className="tag">Rx</span>
              <span className="tag">Low dose</span>
            </div>
            <div
              className="ph fill"
              style={
                { "--img": "url('/images/lowdose.png')" } as CSSProperties
              }
            />
            <div className="card-row">
              <div>
                <h3>
                  <em>03</em>Low-Dose Start
                </h3>
                <div className="sub">Gradual titration plan</div>
              </div>
              <div className="price">
                From<b>$179/mo</b>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>Starts low → adjusted monthly</span>
            </div>
            <div className="card-btns">
              <a href="#" className="btn btn-white">
                Get started
              </a>
              <a href="#" className="btn btn-line">
                Learn more
              </a>
            </div>
          </article>

          <article className="card">
            <div className="card-tags">
              <span className="tag">Included</span>
            </div>
            <div
              className="ph cimg"
              style={
                { "--img": "url('/images/care-team.png')" } as CSSProperties
              }
            />
            <div className="card-row">
              <div>
                <h3>
                  <em>04</em>Ongo Care
                </h3>
                <div className="sub">Check-ins &amp; dose adjustments</div>
              </div>
              <div className="price">
                With<b>every plan</b>
              </div>
            </div>
            <div className="ladder">
              <i />
              <i />
              <i />
              <i />
              <i />
              <span>Starts low → adjusted monthly</span>
            </div>
            <div className="card-btns">
              <a href="#" className="btn btn-white">
                Get started
              </a>
              <a href="#" className="btn btn-line">
                Learn more
              </a>
            </div>
          </article>
        </div>
      </div>

      <p className="panel-foot">
        Prescription required after evaluation by a licensed provider; not
        guaranteed. Compounded semaglutide and tirzepatide are prepared by
        state-licensed 503A pharmacies and are not FDA-approved. Results vary.
      </p>
    </section>
  );
}
