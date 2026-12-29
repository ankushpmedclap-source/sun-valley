"use client";

import { useEffect, useRef } from "react";

// Touch screens have no hover, so a dial plays once when it is first on screen.
// One observer for all of them, so that only one plays at a time.
const PLAY_MS = 3600; // longest start delay plus the animation itself
let busyUntil = 0;
let observer: IntersectionObserver | null = null;

function watch(dial: SVGSVGElement) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer?.unobserve(target);
        if (Date.now() < busyUntil || !window.matchMedia("(hover: none)").matches) continue;
        busyUntil = Date.now() + PLAY_MS;
        target.parentElement?.setAttribute("data-gauge-play", "");
      }
    },
    { threshold: 0.8 },
  );
  observer.observe(dial);
  return () => observer?.unobserve(dial);
}

// The dial inside a CTA (see Cta.tsx). The needle is moved from CSS.
export default function GaugeIcon() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => (ref.current ? watch(ref.current) : undefined), []);

  return (
    // no face behind it: the dial takes the button's text colour, so it shows on yellow and on green
    <svg ref={ref} className="gauge" viewBox="8 5 84 84" aria-hidden="true" focusable="false">
      {/* three zones, from strong to faint */}
      <g fill="none" stroke="currentColor" strokeWidth="11">
        <path d="M16 60A34 34 0 0 1 32.5 30.3" />
        <path d="M34.5 29.3A34 34 0 0 1 65.5 29.3" opacity="0.55" />
        <path d="M67.5 30.3A34 34 0 0 1 84 60" opacity="0.3" />
      </g>
      <g fill="currentColor">
        <path className="needle" d="M46.5 60L49.3 36Q50 34 50.7 36L53.5 60L52 69H48Z" />
        <circle cx="50" cy="60" r="7.5" />
      </g>
    </svg>
  );
}
