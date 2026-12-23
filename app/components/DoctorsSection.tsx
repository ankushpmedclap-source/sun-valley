"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

const DOCTORS = [
  { name: "David Okonkwo", title: "MD, MBA", specialty: "Adult & Pediatric Neurology", short: "Neurology", years: "15", npi: "1457796062", img: "/images/doc-do.png" },
  { name: "Zachary B. Kramer", title: "MD", specialty: "Emergency Medicine", short: "Emergency Medicine", years: "15", npi: "1891015152", img: "/images/doc-zk.png" },
  { name: "Gaurav K. Patel", title: "MD", specialty: "Family Medicine", short: "Family Medicine", years: "7", npi: "1023571379", img: "/images/doc-gp.png" },
  { name: "Johnathan Chance Miller", title: "MD", specialty: "General Practice & Telehealth", short: "General Practice", years: "8", npi: "1235623372", img: "/images/doc-jm.png" },
  { name: "Benjamin H. Krasne", title: "MD", specialty: "Anesthesiology, Weight Management & Metabolic Health", short: "Anesthesiology", years: "10", npi: "1306189832", img: "/images/doc-bk.png" },
];

const COUNT = DOCTORS.length;

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M20 12H4M10 6l-6 6 6 6" : "M4 12h16M14 6l6 6-6 6"} />
    </svg>
  );
}

export default function DoctorsSection() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const doc = DOCTORS[active];

  const go = (dir: number) => setActive((i) => (i + dir + COUNT) % COUNT);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % COUNT;
    else if (e.key === "ArrowLeft") next = (i - 1 + COUNT) % COUNT;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = COUNT - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="dr" id="doctors" aria-label="Meet your doctor">
      <div className="wrap">
        <SectionHeading title="Meet your doctor" accent="before you commit." />
      </div>

      <div className="dr-stage">
        <div className="wrap dr-grid">
          <div className="dr-info" id="dr-panel" role="tabpanel" aria-live="polite">
            <div className="dr-in" key={doc.npi}>
              <h3>Dr. {doc.name}</h3>
              <p className="dr-role">
                {doc.title} · {doc.specialty}
              </p>
              <p className="dr-bio">
                Every plan starts with a real video visit with a licensed physician, who reviews your
                history and, if you’re eligible, sets your starting dose.
              </p>
              <div className="dr-tags">
                <span>{doc.years}+ years experience</span>
                <a
                  href={`https://npiregistry.cms.hhs.gov/provider-view/${doc.npi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`NPI ${doc.npi} on the NPPES registry (opens in a new tab)`}
                >
                  NPI {doc.npi} ↗
                </a>
              </div>
            </div>
            <a href={ONBOARD_URL} className="btn btn-ink dr-cta">
              Book my visit <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="dr-photo">
            {DOCTORS.map((d, i) => (
              <img
                key={d.npi}
                src={d.img}
                alt={i === active ? `Portrait of Dr. ${d.name}` : ""}
                className={i === active ? "on" : undefined}
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
        </div>

        <button type="button" className="dr-arrow prev" aria-label="Previous doctor" onClick={() => go(-1)}>
          <Arrow back />
        </button>
        <button type="button" className="dr-arrow next" aria-label="Next doctor" onClick={() => go(1)}>
          <Arrow />
        </button>

        <div className="dr-strip">
          <div className="dr-tabs" role="tablist" aria-label="Choose a doctor">
            {DOCTORS.map((d, i) => (
              <button
                key={d.npi}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="dr-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className="dr-av">
                  <img src={d.img} alt="" loading="lazy" draggable={false} />
                </span>
                <b>Dr. {d.name.split(" ").pop()}</b>
                <small>{d.short}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
