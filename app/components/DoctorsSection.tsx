"use client";

import { useDict, fill } from "./DictProvider";
import { useRef, useState, useEffect } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import SectionHeading from "./SectionHeading";
import { ONBOARD_URL } from "../lib/onboard";
import Cta from "./Cta";

// city (where the doctor is based) and states (where licensed) are copied from each doctor's page at
// Page with all the doctors
const TEAM_URL = "https://ongoweightloss.com/medical-team/";

// ongoweightloss.com/medical-team/ (checked 24 Dec 2026; schools checked 28 Dec 2026). Keep them in step with that site.
const DOCTORS = [
  { name: "David Okonkwo", slug: "dr-david-okonkwo", title: "MD, MBA", years: "15", img: "/images/doc-do.png", city: "Missouri", states: "AR,CA,DE,IA,LA,MD,MA,MI,MN,MO,MT,NV,NJ,NY,NC,OH,OK,PA,TX,VA,WV".split(","), schools: ["American University of Antigua College of Medicine", "University at Buffalo"] },
  { name: "Zachary B. Kramer", slug: "dr-zachary-kramer", title: "MD", years: "15", img: "/images/doc-zk.png", city: "Missouri", states: "AR,CA,DE,IA,LA,MD,MA,MI,MN,MO,MT,NV,NJ,NY,NC,OH,OK,PA,TX,VA,WV".split(","), schools: ["Medical College of Georgia", "University of Florida College of Medicine"] },
  { name: "Gaurav K. Patel", slug: "dr-gaurav-patel", title: "MD", years: "7", img: "/images/doc-gp.png", city: "New York", states: "AL,AK,AZ,AR,CA,CO,CT,DE,DC,FL,GA,HI,ID,IL,IN,IA,KS,KY,LA,ME,MD,MI,MN,MS,MO,MT,NE,NV,NH,NJ,NM,NC,ND,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VT,VA,WV,WI,WY".split(","), schools: ["Windsor University School of Medicine", "Illinois Institute of Technology"] },
  { name: "Johnathan Chance Miller", slug: "dr-johnathan-miller", title: "MD", years: "8", img: "/images/doc-jm.png", city: "Missouri", states: "AL,AZ,AR,CA,CO,CT,DC,FL,GA,IL,IN,IA,KY,LA,MD,MA,MI,MN,MS,MO,MT,NJ,NM,NY,NC,OH,OK,PA,TN,TX,UT,VA,WA,WV,WI".split(","), schools: ["Columbia University Vagelos College of Physicians and Surgeons", "Washington University in St. Louis"] },
  { name: "Benjamin H. Krasne", slug: "dr-benjamin-krasne", title: "MD", years: "10", img: "/images/doc-bk.png", city: "Florida", states: "CO,FL,GA,IL,LA,MO,NY,NC,OH,OK,PA,VA".split(","), schools: ["University of Miami Miller School of Medicine", "University of Florida"] },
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

// A state box that can be typed in. Arrow keys move through the list and Enter picks.
function StatePicker({ value, onPick }: { value: string; onPick: (code: string) => void }) {
  const t = useDict();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const chosen = STATES.find(([code]) => code === value)?.[1] ?? "";

  // names that start with what was typed come first; a two-letter code works too
  const q = query.trim().toLowerCase();
  const found = STATES.filter(([code, name]) => !q || name.toLowerCase().includes(q) || code.toLowerCase() === q).sort(
    (a, b) => Number(!a[1].toLowerCase().startsWith(q)) - Number(!b[1].toLowerCase().startsWith(q)),
  );

  const show = () => {
    if (open) return;
    setQuery("");
    setAt(0);
    setOpen(true);
  };
  const pick = (code: string) => {
    onPick(code);
    setOpen(false);
  };
  const move = (to: number) => {
    setAt(to);
    listRef.current?.children[to]?.scrollIntoView({ block: "nearest" });
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      if (found.length) move((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      // a real click, so the rest of the page hears that a state was picked
      (listRef.current?.children[at] as HTMLElement | undefined)?.click();
    } else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="dr-pick">
      <input
        id="dr-state"
        role="combobox"
        aria-expanded={open}
        aria-controls="dr-states"
        aria-autocomplete="list"
        aria-activedescendant={open && found[at] ? `dr-st-${found[at][0]}` : undefined}
        autoComplete="off"
        placeholder={t.doctors.chooseState}
        value={open ? query : chosen}
        onFocus={show}
        onClick={show}
        onBlur={() => setOpen(false)}
        onKeyDown={onKey}
        onChange={(e) => {
          setQuery(e.target.value);
          setAt(0);
          setOpen(true);
        }}
      />
      {open && (
        // data-interest: picking a state is what invites the visitor to start
        <ul id="dr-states" role="listbox" ref={listRef} data-interest data-delay="3000" onMouseDown={(e) => e.preventDefault()}>
          {found.map(([code, name], i) => (
            <li key={code} id={`dr-st-${code}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => pick(code)}>
              {name} <span>{code}</span>
            </li>
          ))}
          {!found.length && (
            <li className="none" role="presentation">
              {t.doctors.noState}
            </li>
          )}
        </ul>
      )}
    </div>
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

  // on narrow screens, keep the chosen doctor in view inside the strip
  useEffect(() => {
    const tab = tabRefs.current[active];
    const strip = tab?.parentElement;
    if (!tab || !strip) return;
    const t = tab.getBoundingClientRect();
    const s = strip.getBoundingClientRect();
    strip.scrollBy({ left: t.left + t.width / 2 - s.left - s.width / 2, behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }, [active]);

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
          <div className="dr-info" data-reveal="group" id="dr-panel" role="tabpanel" aria-live="polite">
            <div className="dr-in" key={doc.name}>
              <h3>Dr. {doc.name}</h3>
              <p className="dr-role">
                {doc.title} · {list[active].specialty}
              </p>
              <p className="dr-plain">{list[active].plain}</p>
              <ul className="dr-meta">
                <li>{fill(t.doctors.experience, { years: doc.years })}</li>
                <li>{doc.city}</li>
              </ul>
              <div className="dr-edu">
                <h4>{t.doctors.education}</h4>
                <ul>
                  {doc.schools.map((school) => (
                    <li key={school}>
                      <span aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 9l10-5 10 5-10 5z" />
                          <path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" />
                        </svg>
                      </span>
                      {school}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="dr-team">
                <Cta href={TEAM_URL}>{t.doctors.meetTeam}</Cta>
                <Cta variant="secondary" href={`${TEAM_URL}${doc.slug}/`}>
                  {fill(t.doctors.meetDoctor, { name: lastName(doc.name) })}
                </Cta>
              </div>
            </div>
          </div>

          <div className="dr-photo" data-reveal="group">
            {/* DC is in the lists but is not a state */}
            <p className="dr-tag" key={doc.name}>
              <b>{doc.states.filter((code) => code !== "DC").length}</b> {t.doctors.statStates}
            </p>
            {DOCTORS.map((d, i) => (
              <img
                key={d.name}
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
            <div className="dr-find" data-reveal="group">
              <p className="dr-live">
                <i aria-hidden="true" />
                {t.common.videoAllStates}
              </p>
              <label htmlFor="dr-state">{fill(t.doctors.canSee, { name: lastName(doc.name) })}</label>
              <StatePicker value={state} onPick={setState} />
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
                      <button key={d.name} type="button" onClick={() => setActive(d.i)}>
                        Dr. {lastName(d.name)}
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

              <Cta href={ONBOARD_URL} className="dr-go">
                {t.doctors.book}
              </Cta>
              <a href={PHONE.href} className="dr-call">
                {fill(t.doctors.call, { phone: PHONE.text })}
              </a>
            </div>
          </div>
        </div>

        <div className="dr-strip" data-reveal="group">
          <div className="dr-tabs" role="tablist" aria-label={t.doctors.choose}>
            {DOCTORS.map((d, i) => (
              <button
                key={d.name}
                style={{ "--i": i } as CSSProperties}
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
