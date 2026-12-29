"use client";

import { useEffect, useId, useRef } from "react";

// Graduations every 15 degrees, longer at every 45.
const TICKS = Array.from({ length: 11 }, (_, i) => -75 + i * 15);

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
  // gradient ids have to be unique per copy, and safe inside url(#...)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bezel = `gauge-bezel-${uid}`;
  const face = `gauge-face-${uid}`;
  const hub = `gauge-hub-${uid}`;
  const glass = `gauge-glass-${uid}`;
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => (ref.current ? watch(ref.current) : undefined), []);

  return (
    <svg ref={ref} className="gauge" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        {/* chrome rim: light, dark and light again, like polished metal */}
        <linearGradient id={bezel} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor="#B9C2BD" />
          <stop offset="0.55" stopColor="#F4F6F5" />
          <stop offset="1" stopColor="#7F8A85" />
        </linearGradient>
        <radialGradient id={face} cx="50%" cy="42%" r="55%">
          <stop offset="0.65" stopColor="#fff" />
          <stop offset="1" stopColor="#DCE3DF" />
        </radialGradient>
        <radialGradient id={hub} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#B8BFBB" />
          <stop offset="0.45" stopColor="#555" />
          <stop offset="1" style={{ stopColor: "var(--color-ink)" }} />
        </radialGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="49.5" fill={`url(#${bezel})`} />
      <circle cx="50" cy="50" r="45.5" fill="#8C958F" />
      <circle cx="50" cy="50" r="44" fill={`url(#${face})`} />
      {/* three solid zones: green, yellow, light yellow */}
      <g fill="none" strokeWidth="13">
        <path d="M16 60A34 34 0 0 1 32.5 30.3" style={{ stroke: "var(--color-primary-dark)" }} />
        <path d="M34.5 29.3A34 34 0 0 1 65.5 29.3" stroke="#FFC94D" />
        <path d="M67.5 30.3A34 34 0 0 1 84 60" stroke="#FFE59A" />
      </g>
      {/* graduations printed across the outer edge of the zones */}
      <g stroke="#fff" strokeLinecap="round">
        {TICKS.map((angle) => (
          <path
            key={angle}
            d={angle % 45 === 0 ? "M50 20.5V28" : "M50 20.5V24.5"}
            strokeWidth={angle % 45 === 0 ? 2.2 : 1.4}
            transform={`rotate(${angle} 50 60)`}
          />
        ))}
      </g>
      {/* weight window under the pivot */}
      <rect x="35" y="71" width="30" height="12" rx="3" fill="#18211D" />
      <text x="50" y="80.3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#E9F5EE" letterSpacing="1">
        LBS
      </text>
      <g style={{ filter: "drop-shadow(0 2px 1.5px rgba(0,0,0,.35))" }}>
        <g className="needle">
          <path d="M46.5 60L49.3 36Q50 34 50.7 36L53.5 60L52 69H48Z" fill="#1d1d1d" />
          <path d="M50 36L50 58" stroke="#E76F51" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <circle cx="50" cy="60" r="7.5" fill={`url(#${hub})`} />
        <circle cx="50" cy="60" r="2.2" fill="#E3E7E4" />
      </g>
      {/* reflection on the glass */}
      <path d="M12 44C16 20 32 9 50 9S84 20 88 44C72 30 28 30 12 44Z" fill={`url(#${glass})`} opacity="0.55" />
      {/* rings that go out once the needle reaches the green side */}
      <circle className="gauge-ring" cx="50" cy="50" r="48" fill="none" stroke="#F5B010" strokeWidth="4" />
    </svg>
  );
}
