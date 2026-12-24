"use client";

import { useDict, fill } from "./DictProvider";
import { PRICES } from "../lib/pricing";
import { useEffect, useRef, useState } from "react";

// Swap these hrefs for real routes once the pages exist.
const MEDICATIONS = [
  { name: "Semaglutide" as const, img: "/images/vial-semaglutide.png", href: "#plans" },
  { name: "Tirzepatide" as const, img: "/images/vial-tirzepatide.png", href: "#plans" },
];

const LINKS = [
  { key: "about", href: "#doctors" },
  { key: "how", href: "#how" },
  { key: "pricing", href: "#plans" },
] as const;

export default function NavLinks() {
  const t = useDict();
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pointer = useRef("");

  // Close on Esc or a click/tap outside the dropdown
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (itemRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <ul className="nav-links">
      <li
        ref={itemRef}
        className={`nav-dd${open ? " open" : ""}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <button
          type="button"
          ref={toggleRef}
          className="nav-link"
          aria-expanded={open}
          aria-controls="nav-weight-loss"
          onPointerDown={(e) => {
            pointer.current = e.pointerType;
          }}
          // A mouse has already opened it on hover, so its click must not close it
          onClick={(e) => setOpen((o) => (e.detail > 0 && pointer.current === "mouse" ? true : !o))}
        >
          {t.nav.weightLoss}
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="nav-drop" id="nav-weight-loss">
          <ul>
            {MEDICATIONS.map((m) => (
              <li key={m.name}>
                <a href={m.href} onClick={() => setOpen(false)}>
                  <img src={m.img} alt="" />
                  <span>
                    <b>{m.name}</b>
                    <small>{fill(t.common.fromPerMonth, { price: `$${PRICES[m.name][6]}` })}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </li>
      {LINKS.map((l) => (
        <li key={l.key}>
          <a href={l.href} className="nav-link">
            {t.nav[l.key]}
          </a>
        </li>
      ))}
    </ul>
  );
}
