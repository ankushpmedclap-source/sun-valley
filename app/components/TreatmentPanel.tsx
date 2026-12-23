"use client";

import { useRef } from "react";
import type { CSSProperties } from "react";
import { ONBOARD_URL } from "../lib/onboard";

const COMING_SOON = [
  { name: "Hair loss", img: "hair-loss.avif" },
  { name: "Sexual health", img: "Sexual health.avif" },
  { name: "Menopause and hormones", img: "Menopause and hormones.avif" },
  { name: "Thyroid refills", img: "Thyroid refills.avif" },
  { name: "Nausea relief", img: "Nausea relief.avif" },
  { name: "Joint and muscle pain", img: "Joint and muscle pain.avif" },
];

export default function TreatmentPanel() {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 312, behavior: "smooth" });
  };

  return (
    <section className="panel" id="plans">
      <div className="panel-photo">
        <div
          className="ph"
          style={{ "--img": "url('/images/panel-bg.jpg')" } as CSSProperties}
        />
      </div>

      <div className="panel-head">
        <h2 className="cover rv">
          <span>
            Start <br />low.
          </span>{" "}
          <span>
            Go <br />steady.
          </span>
        </h2>
        <img
          className="pgirl"
          src="/images/panel-girl.png"
          alt=""
          aria-hidden="true"
        />
        <div className="ptext">
          <p className="panel-sub rv">
            Your doctor starts you on a low dose and adjusts it as your body
            responds.
          </p>
          <div className="panel-ctas rv">
            <a href={ONBOARD_URL} className="btn btn-ink">
              Get started <span className="arr">→</span>
            </a>
            <a href={ONBOARD_URL} className="btn btn-white">
              Is this right for me?
            </a>
          </div>
        </div>
      </div>

      <div className="rail-wrap">
        <div className="rail-head">
          <p>
            Doctor-prescribed GLP‑1 plans <span className="cnt">2</span>
          </p>
          <span className="rh-sub">
            Compounded options, prescribed only if you&apos;re eligible. More
            treatments are coming soon.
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
            <div
              className="ph fill"
              style={
                {
                  position: "relative",
                  "--img": "url('/images/vial-semaglutide.png')",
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
              <a href={ONBOARD_URL} className="btn btn-white">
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
              <a href={ONBOARD_URL} className="btn btn-white">
                Get started
              </a>
              <a href="#" className="btn btn-line">
                Learn more
              </a>
            </div>
          </article>

          {COMING_SOON.map((item) => (
            <article className="card soon" key={item.name}>
              <div className="ph soon-art">
                <img src={`/images/coming soon/${item.img}`} alt="" loading="lazy" />
                <span className="soon-label">Coming soon</span>
              </div>
              <h3>{item.name}</h3>
            </article>
          ))}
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
