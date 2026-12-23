"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

export interface TrustItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: ReactNode;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    id: "rating",
    label: "4.9/5 Rating",
    sublabel: "Verified patient reviews",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    id: "patients",
    label: "50,000+ Patients Served",
    sublabel: "Across all 50 states",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: "doctors",
    label: "Board-Certified Doctors",
    sublabel: "100% physician-led",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
        <circle cx="20" cy="10" r="2" />
      </svg>
    ),
  },
  {
    id: "hipaa",
    label: "HIPAA Compliant",
    sublabel: "Private & encrypted care",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "pharmacy",
    label: "Licensed U.S. Pharmacy",
    sublabel: "503A compounded fulfillment",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 21h18" />
        <path d="M5 21V7l8-4v18" />
        <path d="M19 21V11l-6-4" />
        <path d="M9 9v.01" />
        <path d="M9 12v.01" />
        <path d="M9 15v.01" />
        <path d="M9 18v.01" />
      </svg>
    ),
  },
];

const SPEED = 40; // pixels per second
const COPIES = 3; // repeats of the list, so the loop has no visible end

export default function TrustBar() {
  const railRef = useRef<HTMLDivElement>(null);

  // Moves on its own, loops in both directions, and can be dragged or swiped
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const still = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    const setWidth = () => rail.scrollWidth / COPIES;
    let pos = setWidth();
    let last = 0;
    let frame = 0;
    let hover = false;
    let drag: number | null = null;
    let holdUntil = 0;
    rail.scrollLeft = pos;

    const tick = (now: number) => {
      const step = last ? Math.min(now - last, 50) : 0;
      last = now;
      const set = setWidth();
      const held = still || hover || drag !== null || now < holdUntil;
      // While held, follow the visitor's own scrolling; otherwise advance
      pos = held ? rail.scrollLeft : pos + (SPEED * step) / 1000;
      const wrapped = set + (((pos - set) % set) + set) % set;
      if (!held || Math.abs(wrapped - pos) > 1) {
        pos = wrapped;
        rail.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const leave = () => {
      hover = false;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = e.clientX;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add("dragging");
    };
    const move = (e: PointerEvent) => {
      if (drag === null) return;
      rail.scrollLeft -= e.clientX - drag;
      drag = e.clientX;
    };
    const up = () => {
      drag = null;
      rail.classList.remove("dragging");
    };
    // Give a swipe time to glide before moving again
    const touch = () => {
      holdUntil = performance.now() + 2000;
    };

    rail.addEventListener("pointerenter", enter);
    rail.addEventListener("pointerleave", leave);
    rail.addEventListener("pointerdown", down);
    rail.addEventListener("pointermove", move);
    rail.addEventListener("pointerup", up);
    rail.addEventListener("pointercancel", up);
    rail.addEventListener("touchstart", touch, { passive: true });
    rail.addEventListener("touchmove", touch, { passive: true });
    rail.addEventListener("touchend", touch);
    return () => {
      cancelAnimationFrame(frame);
      rail.removeEventListener("pointerenter", enter);
      rail.removeEventListener("pointerleave", leave);
      rail.removeEventListener("pointerdown", down);
      rail.removeEventListener("pointermove", move);
      rail.removeEventListener("pointerup", up);
      rail.removeEventListener("pointercancel", up);
      rail.removeEventListener("touchstart", touch);
      rail.removeEventListener("touchmove", touch);
      rail.removeEventListener("touchend", touch);
    };
  }, []);

  return (
    <section className="trust" aria-label="Trust and clinical credentials">
      <div className="wrap">
        <div className="trust-view rv">
          <div className="trust-rail" ref={railRef}>
            {Array.from({ length: COPIES }, (_, copy) => (
              // Screen readers only hear the first copy
              <ul key={copy} className="trust-set" aria-hidden={copy > 0}>
                {TRUST_ITEMS.map((item) => (
                  <li key={item.id} className="trust-item">
                    <span className="trust-ico">{item.icon}</span>
                    <span className="trust-txt">
                      <strong>{item.label}</strong>
                      {item.sublabel && <small>{item.sublabel}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
          <span className="trust-fade l" aria-hidden="true" />
          <span className="trust-fade r" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
