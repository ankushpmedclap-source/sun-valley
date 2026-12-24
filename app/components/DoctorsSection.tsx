"use client";

import { useDict, fill } from "./DictProvider";
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";

// city, states and npiSince are from the public NPI registry (checked Dec 2026). The registry is
// self-reported, so confirm licences with each state board before relying on it.
const DOCTORS = [
  { name: "David Okonkwo", title: "MD, MBA", years: "15", npi: "1457796062", img: "/images/doc-do.png", npiSince: "2013", city: "Bellevue, WA", states: ["WA", "WI"] },
  { name: "Zachary B. Kramer", title: "MD", years: "15", npi: "1891015152", img: "/images/doc-zk.png", npiSince: "2010", city: "Brockton, MA", states: ["MA"] },
  { name: "Gaurav K. Patel", title: "MD", years: "7", npi: "1023571379", img: "/images/doc-gp.png", npiSince: "2019", city: "Rawlins, WY", states: ["AZ", "LA", "MN", "MO", "WA", "WI", "WY"] },
  { name: "Johnathan Chance Miller", title: "MD", years: "8", npi: "1235623372", img: "/images/doc-jm.png", npiSince: "2018", city: "Saint Louis, MO", states: ["MO"] },
  { name: "Benjamin H. Krasne", title: "MD", years: "10", npi: "1306189832", img: "/images/doc-bk.png", npiSince: "2013", city: "Miami, FL", states: ["FL"] },
];

const COUNT = DOCTORS.length;

// Same number as the header and footer
const PHONE = { href: "tel:+18886555267", text: "(888) 655-5267" };

const STATES = `AL:Alabama,AK:Alaska,AZ:Arizona,AR:Arkansas,CA:California,CO:Colorado,CT:Connecticut,DE:Delaware,DC:District of Columbia,FL:Florida,GA:Georgia,HI:Hawaii,ID:Idaho,IL:Illinois,IN:Indiana,IA:Iowa,KS:Kansas,KY:Kentucky,LA:Louisiana,ME:Maine,MD:Maryland,MA:Massachusetts,MI:Michigan,MN:Minnesota,MS:Mississippi,MO:Missouri,MT:Montana,NE:Nebraska,NV:Nevada,NH:New Hampshire,NJ:New Jersey,NM:New Mexico,NY:New York,NC:North Carolina,ND:North Dakota,OH:Ohio,OK:Oklahoma,OR:Oregon,PA:Pennsylvania,RI:Rhode Island,SC:South Carolina,SD:South Dakota,TN:Tennessee,TX:Texas,UT:Utah,VT:Vermont,VA:Virginia,WA:Washington,WV:West Virginia,WI:Wisconsin,WY:Wyoming`
  .split(",")
  .map((entry) => entry.split(":") as [code: string, name: string]);

const lastName = (name: string) => name.split(" ").pop() as string;

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M20 12H4M10 6l-6 6 6 6" : "M4 12h16M14 6l6 6-6 6"} />
    </svg>
  );
}

export default function DoctorsSection() {
  const t = useDict();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const doc = DOCTORS[active];
  const list = t.doctors.list;
  const [state, setState] = useState("");
  const stateName = STATES.find(([code]) => code === state)?.[1] ?? "";
  const matches = DOCTORS.map((d, i) => ({ ...d, i })).filter((d) => d.states.includes(state));
  const seesState = doc.states.includes(state);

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
    <section className="dr" id="doctors" aria-label={t.doctors.label}>
      <div className="wrap">
        <SectionHeading title={t.doctors.title} accent={t.doctors.accent} />
      </div>

      <div className="dr-stage">
        <div className="wrap dr-grid">
          <div className="dr-info" id="dr-panel" role="tabpanel" aria-live="polite">
            <div className="dr-in" key={doc.npi}>
              <h3>Dr. {doc.name}</h3>
              <p className="dr-role">
                {doc.title} · {list[active].specialty}
              </p>
              <p className="dr-plain">{list[active].plain}</p>
              <ul className="dr-meta">
                <li>{fill(t.doctors.experience, { years: doc.years })}</li>
                <li>{doc.city}</li>
              </ul>
              <a
                className="dr-verify"
                href={`https://npiregistry.cms.hhs.gov/provider-view/${doc.npi}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={fill(t.doctors.npiLabel, { npi: doc.npi })}
              >
                {t.doctors.verify} ↗
              </a>
            </div>
          </div>

          <div className="dr-photo">
            {DOCTORS.map((d, i) => (
              <img
                key={d.npi}
                src={d.img}
                alt={i === active ? fill(t.doctors.portrait, { name: d.name }) : ""}
                className={i === active ? "on" : undefined}
                loading="lazy"
                draggable={false}
              />
            ))}
            <button type="button" className="dr-arrow prev" aria-label={t.doctors.previous} onClick={() => go(-1)}>
              <Arrow back />
            </button>
            <button type="button" className="dr-arrow next" aria-label={t.doctors.next} onClick={() => go(1)}>
              <Arrow />
            </button>
          </div>

          <div className="dr-book">
            <div className="dr-find">
              <label htmlFor="dr-state">{fill(t.doctors.canSee, { name: lastName(doc.name) })}</label>
              <select id="dr-state" data-interest data-delay="3000" value={state} onChange={(e) => setState(e.target.value)}>
                <option value="">{t.doctors.chooseState}</option>
                {STATES.map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
              <div role="status">
                {state && seesState && (
                  <p className="dr-answer yes">
                    <b aria-hidden="true">✓</b>
                    {fill(t.doctors.yes, { name: lastName(doc.name), state: stateName })}
                  </p>
                )}
                {state && !seesState && matches.length > 0 && (
                  <div className="dr-answer other">
                    <p>{fill(t.doctors.otherDoctors, { name: lastName(doc.name), state: stateName })}</p>
                    {matches.map((d) => (
                      <button key={d.npi} type="button" onClick={() => setActive(d.i)}>
                        Dr. {lastName(d.name)} →
                      </button>
                    ))}
                  </div>
                )}
                {state && matches.length === 0 && (
                  <p className="dr-answer other">
                    {fill(t.doctors.noneListed, { state: stateName })} <a href={PHONE.href}>{PHONE.text}</a>
                  </p>
                )}
              </div>

              <a href={ONBOARD_URL} className="btn btn-ink dr-go">
                {t.doctors.book} <span aria-hidden="true">→</span>
              </a>
              <a href={PHONE.href} className="dr-call">
                {fill(t.doctors.call, { phone: PHONE.text })}
              </a>
            </div>
          </div>
        </div>

        <div className="dr-strip">
          <div className="dr-tabs" role="tablist" aria-label={t.doctors.choose}>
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
                {d.states.includes(state) && (
                  <span className="dr-match" title={stateName}>
                    <span aria-hidden="true">✓</span>
                    <span className="sr">{stateName}</span>
                  </span>
                )}
                <span className="dr-who">
                  <b>Dr. {lastName(d.name)}</b>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
