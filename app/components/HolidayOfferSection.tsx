"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ONBOARD_URL } from "../lib/onboard";

const BULBS = ["#E23B3B", "#F2C46A", "#C41E3A", "#FFF6EE", "#FF4D4D", "#E8B35A"];

const LIGHTS = [
  { left: "3.00%", top: "14.0px", d: "0.00s" },
  { left: "7.85%", top: "17.6px", d: "0.37s" },
  { left: "12.70%", top: "20.8px", d: "0.74s" },
  { left: "17.55%", top: "23.6px", d: "1.11s" },
  { left: "22.40%", top: "26.0px", d: "1.48s" },
  { left: "27.25%", top: "28.0px", d: "1.85s" },
  { left: "32.10%", top: "29.6px", d: "0.22s" },
  { left: "36.95%", top: "30.8px", d: "0.59s" },
  { left: "41.80%", top: "31.6px", d: "0.96s" },
  { left: "46.65%", top: "32.0px", d: "1.33s" },
  { left: "51.50%", top: "32.0px", d: "1.70s" },
  { left: "56.35%", top: "31.6px", d: "0.07s" },
  { left: "61.20%", top: "30.8px", d: "0.44s" },
  { left: "66.05%", top: "29.6px", d: "0.81s" },
  { left: "70.90%", top: "28.0px", d: "1.18s" },
  { left: "75.75%", top: "26.0px", d: "1.55s" },
  { left: "80.60%", top: "23.6px", d: "1.92s" },
  { left: "85.45%", top: "20.8px", d: "0.29s" },
  { left: "90.30%", top: "17.6px", d: "0.66s" },
  { left: "95.15%", top: "14.0px", d: "1.03s" },
].map((l, i) => ({ ...l, c: BULBS[i % BULBS.length] }));

const TREE_ORNAMENTS = [
  { d: "0.00s", cx: 118, cy: 100, r: 7, fill: "#D4202A" },
  { d: "0.31s", cx: 148, cy: 128, r: 6, fill: "#F2C46A" },
  { d: "0.62s", cx: 96, cy: 158, r: 7, fill: "#E23B3B" },
  { d: "0.93s", cx: 160, cy: 170, r: 8, fill: "#FFF1D6" },
  { d: "1.24s", cx: 130, cy: 190, r: 6, fill: "#C41E3A" },
  { d: "1.55s", cx: 84, cy: 214, r: 6, fill: "#F2C46A" },
  { d: "1.86s", cx: 178, cy: 222, r: 8, fill: "#B01522" },
  { d: "0.17s", cx: 120, cy: 246, r: 6, fill: "#E23B3B" },
  { d: "0.48s", cx: 150, cy: 262, r: 7, fill: "#F2C46A" },
  { d: "0.79s", cx: 70, cy: 270, r: 8, fill: "#D4202A" },
  { d: "1.10s", cx: 196, cy: 282, r: 6, fill: "#FFF1D6" },
  { d: "1.41s", cx: 108, cy: 290, r: 8, fill: "#C41E3A" },
  { d: "1.72s", cx: 168, cy: 300, r: 6, fill: "#F2C46A" },
];

const HANGING = [
  { kind: "stocking", left: "3.6%", length: "46px", delay: "0s", edge: true },
  { kind: "cane", left: "8%", length: "34px", delay: "0.4s", edge: true },
  { kind: "bauble", left: "12.4%", length: "56px", delay: "0.8s", color: "#D4202A" },
  { kind: "star", left: "17%", length: "24px", delay: "1.15s" },
  { kind: "bell", left: "21.5%", length: "40px", delay: "0.25s", inward: true },
  { kind: "bell", left: "75%", length: "32px", delay: "0.55s", inward: true },
  { kind: "bauble", left: "79.2%", length: "50px", delay: "0.95s", color: "#F2C46A" },
  { kind: "star", left: "83.4%", length: "26px", delay: "1.3s" },
  { kind: "stocking", left: "88%", length: "42px", delay: "0.15s", edge: true },
  { kind: "cane", left: "93.2%", length: "60px", delay: "0.7s", edge: true },
] as const;

function StockingSvg() {
  return (
    <svg viewBox="0 0 44 56" width="32" height="40" aria-hidden="true">
      <path d="M18 1h6" fill="none" stroke="#E8C07A" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="9" y="4" width="22" height="11" rx="2" fill="#FFF8F3" />
      <path d="M13 6v7M17 6v7M21 6v7M25 6v7" stroke="#E6D4C8" strokeWidth="1" />
      <path
        fill="#D4202A"
        d="M11 14h18v20c1 1 3 2 6 3.5 5 2.5 8 5.5 8 9.5 0 4-4 6-9 5-4-1-6-3-8-6-1-2-2.5-3-4.5-3H14c-3 0-5-2-5-5.5V14z"
      />
      <path fill="#9E1520" d="M11 31c2 0 4 2 5 5-3 2-7 2-9 0-1-2-1-4 0-5 1.2 0 2.5 0 4 0z" />
      <ellipse cx="32" cy="47" rx="8.5" ry="5" fill="#9E1520" />
      <path d="M15 18v12" stroke="#fff" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CaneSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 28 50" width="22" height="38" aria-hidden="true">
      <defs>
        <pattern
          id={id}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-42)"
        >
          <rect width="7" height="7" fill="#fff" />
          <rect width="3.5" height="7" fill="#D4202A" />
        </pattern>
      </defs>
      <path
        d="M18 12C18 5 8 5 8 13V44"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BellSvg() {
  return (
    <svg viewBox="0 0 36 40" width="26" height="29" aria-hidden="true">
      <rect x="16" y="0" width="4" height="6" rx="1" fill="#E8C07A" />
      <path d="M18 5C10 5 6 13 6 20L4 26h28l-2-6C30 13 26 5 18 5z" fill="#F2C46A" />
      <path d="M12 12c1-4 4-6 6-6" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" />
      <rect x="3" y="25" width="30" height="4" rx="2" fill="#E8B35A" />
      <circle cx="18" cy="33" r="3" fill="#D4202A" />
    </svg>
  );
}

function StarSvg() {
  return (
    <svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
      <path
        d="M18 2l4.2 9.4 10.3.8-7.8 6.6 2.4 10L18 24.2 8.9 28.8l2.4-10L3.5 12.2l10.3-.8z"
        fill="#D4202A"
      />
      <path
        d="M18 7l2.6 5.8 6.4.5-4.8 4.1 1.5 6.2L18 20.4l-5.7 3.2 1.5-6.2-4.8-4.1 6.4-.5z"
        fill="#F6D78A"
      />
    </svg>
  );
}

function HolidayTreeSvg({
  idPrefix,
  width,
}: {
  idPrefix: string;
  width: number;
}) {
  return (
    <svg viewBox="0 0 260 350" width={width} aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}g`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#3E8A66" />
          <stop offset=".55" stopColor="#1F5E46" />
          <stop offset="1" stopColor="#123F2F" />
        </linearGradient>
        <linearGradient id={`${idPrefix}st`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF3C4" />
          <stop offset="1" stopColor="#E8B35A" />
        </linearGradient>
        <radialGradient id={`${idPrefix}glow`}>
          <stop offset="0" stopColor="#FFE7AE" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFE7AE" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${idPrefix}cane`}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-40)"
        >
          <rect width="6" height="6" fill="#fff" />
          <rect width="3" height="6" fill="#D4202A" />
        </pattern>
      </defs>
      <rect x="118" y="300" width="24" height="34" rx="4" fill="#5A3A24" />
      <path
        d="M130 40 Q109.0 75.0 70 110 Q130 128 190 110 Q151.0 75.0 130 40Z"
        fill={`url(#${idPrefix}g)`}
      />
      <path
        d="M70 110 Q130 128 190 110"
        stroke="#0B2A1F"
        strokeOpacity=".35"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M130 85 Q100.25 125.0 45 165 Q130 183 215 165 Q159.75 125.0 130 85Z"
        fill={`url(#${idPrefix}g)`}
      />
      <path
        d="M45 165 Q130 183 215 165"
        stroke="#0B2A1F"
        strokeOpacity=".35"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M130 140 Q93.25 182.5 25 225 Q130 243 235 225 Q166.75 182.5 130 140Z"
        fill={`url(#${idPrefix}g)`}
      />
      <path
        d="M25 225 Q130 243 235 225"
        stroke="#0B2A1F"
        strokeOpacity=".35"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M130 200 Q86.25 245.0 5 290 Q130 308 255 290 Q173.75 245.0 130 200Z"
        fill={`url(#${idPrefix}g)`}
      />
      <path
        d="M5 290 Q130 308 255 290"
        stroke="#0B2A1F"
        strokeOpacity=".35"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M85 92 Q130 132 175 98"
        stroke="#F2C46A"
        strokeWidth="2.2"
        fill="none"
        strokeDasharray="1 5"
        strokeLinecap="round"
      />
      <path
        d="M70 150 Q130 192 190 156"
        stroke="#F2C46A"
        strokeWidth="2.2"
        fill="none"
        strokeDasharray="1 5"
        strokeLinecap="round"
      />
      <path
        d="M55 208 Q130 254 205 214"
        stroke="#F2C46A"
        strokeWidth="2.2"
        fill="none"
        strokeDasharray="1 5"
        strokeLinecap="round"
      />
      <path
        d="M40 262 Q130 310 220 268"
        stroke="#F2C46A"
        strokeWidth="2.2"
        fill="none"
        strokeDasharray="1 5"
        strokeLinecap="round"
      />
      {TREE_ORNAMENTS.map((o, idx) => (
        <g key={idx} className="tb" style={{ "--d": o.d } as CSSProperties}>
          <circle cx={o.cx} cy={o.cy} r={o.r} fill={o.fill} />
          <circle
            cx={o.cx - o.r * 0.35}
            cy={o.cy - o.r * 0.35}
            r={o.r * 0.3}
            fill="#fff"
            opacity=".7"
          />
        </g>
      ))}
      <g className="tstar">
        <path
          d="M130 10 l6.5 13.5 15 2 -11 10.5 2.8 14.8 -13.3 -7.2 -13.3 7.2 2.8 -14.8 -11 -10.5 15 -2z"
          fill={`url(#${idPrefix}st)`}
        />
        <circle cx="130" cy="30" r="26" fill={`url(#${idPrefix}glow)`} />
      </g>
      <g transform="translate(16 208)">
        <g className="dangle" style={{ "--d": "0.35s" } as CSSProperties}>
          <line x1="18" y1="0" x2="18" y2="12" stroke="#F2C46A" strokeWidth="1.3" />
          <rect x="7" y="11" width="22" height="10" rx="2" fill="#FFF8F3" />
          <path
            fill="#D4202A"
            d="M9 20h18v17c1 1 3 2 6 3.2 4 2 7 4.5 7 8 0 3.2-3.4 5.2-8 4.2-3-.8-5.2-2.6-7-5-.8-1.4-2-2.4-3.6-2.4H12c-2.6 0-4.2-1.6-4.2-4.6V20z"
          />
          <ellipse cx="30" cy="46" rx="7.5" ry="4.2" fill="#9E1520" />
        </g>
      </g>
      <g transform="translate(188 132)">
        <g className="dangle" style={{ "--d": "0.85s" } as CSSProperties}>
          <line x1="12" y1="0" x2="12" y2="8" stroke="#F2C46A" strokeWidth="1.2" />
          <path
            d="M16 14C16 8 8 8 8 15V40"
            fill="none"
            stroke={`url(#${idPrefix}cane)`}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g transform="translate(150 168)">
        <g className="dangle" style={{ "--d": "0.15s" } as CSSProperties}>
          <line x1="14" y1="0" x2="14" y2="8" stroke="#F2C46A" strokeWidth="1.2" />
          <rect x="12.5" y="6" width="3" height="5" rx="1" fill="#E8C07A" />
          <path d="M14 10C8 10 5 16 5 21L3.5 26h21L23 21C23 16 20 10 14 10z" fill="#F2C46A" />
          <rect x="2" y="25" width="24" height="3.5" rx="1.5" fill="#E8B35A" />
          <circle cx="14" cy="32" r="2.4" fill="#D4202A" />
        </g>
      </g>
      <g transform="translate(42 122)">
        <g className="dangle" style={{ "--d": "1.05s" } as CSSProperties}>
          <line x1="12" y1="0" x2="12" y2="8" stroke="#F2C46A" strokeWidth="1.2" />
          <path
            d="M12 8l2.8 6 6.6.5-5 4.3 1.6 6.4L12 21.6 6 25.2l1.6-6.4-5-4.3 6.6-.5z"
            fill="#D4202A"
          />
        </g>
      </g>
      <g transform="translate(196 228)">
        <g className="dangle" style={{ "--d": "0.5s" } as CSSProperties}>
          <line x1="10" y1="0" x2="10" y2="10" stroke="#F2C46A" strokeWidth="1.2" />
          <path
            d="M14 16C14 11 7 11 7 17V38"
            fill="none"
            stroke={`url(#${idPrefix}cane)`}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g>
        <rect x="30" y="306" width="54" height="40" rx="5" fill="#D4202A" />
        <rect x="52" y="306" width="10" height="40" fill="#F2C46A" />
        <rect x="26" y="298" width="62" height="12" rx="4" fill="#A81822" />
        <path
          d="M57 298 q-14 -16 -20 -4 q6 6 20 4 q14 -16 20 -4 q-6 6 -20 4"
          fill="#F2C46A"
        />
      </g>
      <g>
        <rect x="170" y="316" width="46" height="30" rx="5" fill="#FFF1D6" />
        <rect x="188" y="316" width="9" height="30" fill="#D94A3A" />
        <rect x="166" y="309" width="54" height="10" rx="4" fill="#F3E2C4" />
      </g>
    </svg>
  );
}

export default function HolidayOfferSection() {
  const secRef = useRef<HTMLElement>(null);
  const snowRef = useRef<HTMLCanvasElement>(null);
  const codeRef = useRef<HTMLElement>(null);
  const [copyStatus, setCopyStatus] = useState<"Copy" | "Copied!" | "Selected">(
    "Copy"
  );

  const [ended, setEnded] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  // Countdown timer (fixed end: Dec 25, 2026 11:59 PM ET; never resets)
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const END = new Date("2026-12-26T04:59:00Z").getTime();
    const els = Array.from(sec.querySelectorAll<HTMLElement>(".xm-d"));
    const rm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    const update = () => {
      const t = Math.max(0, END - Date.now()) / 1000;
      const v: Record<string, number> = {
        d: Math.floor(t / 86400),
        h: Math.floor((t % 86400) / 3600),
        m: Math.floor((t % 3600) / 60),
        s: Math.floor(t % 60),
      };
      els.forEach((e) => {
        const u = e.dataset.u || "s";
        const n = String(v[u]).padStart(2, "0");
        if (e.textContent !== n) {
          e.textContent = n;
          if (!rm) {
            e.classList.remove("tick");
            void e.offsetWidth;
            e.classList.add("tick");
          }
        }
      });
      if (t <= 0) {
        setEnded(true);
        clearInterval(ti);
      }
    };

    const ti = setInterval(update, 1000);
    update();
    return () => clearInterval(ti);
  }, []);

  // Snow canvas + intersection observer
  useEffect(() => {
    const sec = secRef.current;
    const cv = snowRef.current;
    if (!sec || !cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;

    const rm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    let W = 0;
    let H = 0;
    let fl: { x: number; y: number; r: number; s: number; w: number; o: number }[] =
      [];
    let run = false;
    let lt = 0;
    let rafId = 0;

    const draw = (dt: number) => {
      cx.clearRect(0, 0, W, H);
      for (const f of fl) {
        if (dt) {
          f.y += f.s * dt * 0.06;
          f.w += dt * 0.0012;
          f.x += Math.sin(f.w) * 0.25;
          if (f.y > H + 4) {
            f.y = -4;
            f.x = Math.random() * W;
          }
        }
        cx.globalAlpha = f.o;
        cx.beginPath();
        cx.arc(f.x, f.y, f.r, 0, 6.283);
        cx.fillStyle = "#fff";
        cx.fill();
      }
      cx.globalAlpha = 1;
    };

    const size = () => {
      const r = sec.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((W * H) / 9000);
      fl = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 2.2 + 0.6,
        s: Math.random() * 0.5 + 0.25,
        w: Math.random() * Math.PI * 2,
        o: Math.random() * 0.5 + 0.35,
      }));
      if (rm) draw(0);
    };

    const loop = (t: number) => {
      if (!run) return;
      draw(Math.min(50, t - (lt || t)));
      lt = t;
      rafId = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(size);
    ro.observe(sec);
    size();

    const io = new IntersectionObserver(
      (entries) => {
        const v = entries[0].isIntersecting;
        if (v) {
          sec.classList.add("in-view");
          if (!rm && !run) {
            run = true;
            lt = 0;
            rafId = requestAnimationFrame(loop);
          }
        } else {
          run = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(sec);

    return () => {
      run = false;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("GLP40");
      setCopyStatus("Copied!");
    } catch {
      if (codeRef.current) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyStatus("Selected");
    }
    setTimeout(() => {
      setCopyStatus("Copy");
    }, 1800);
  };

  return (
    <section
      className="xm"
      id="holiday"
      ref={secRef}
      aria-label="Holiday offer"
    >
      <canvas
        className="xm-snow"
        id="xmSnow"
        ref={snowRef}
        aria-hidden="true"
      />
      <div className="xm-deco" id="xmDeco" aria-hidden="true">
        <div className="xm-tree tl">
          <HolidayTreeSvg idPrefix="ta" width={250} />
        </div>
        <div className="xm-tree tr">
          <HolidayTreeSvg idPrefix="tb" width={200} />
        </div>
        <div className="xm-hang">
          {HANGING.map((item, idx) => (
            <span
              key={item.kind + item.left}
              className={`hb${"edge" in item && item.edge ? " edge" : ""}${
                "inward" in item && item.inward ? " in" : ""
              }`}
              style={
                {
                  left: item.left,
                  "--L": item.length,
                  "--d": item.delay,
                  "--c": "color" in item ? item.color : "#D4202A",
                } as CSSProperties
              }
            >
              <i className="string" />
              {item.kind === "stocking" && <StockingSvg />}
              {item.kind === "cane" && <CaneSvg id={`hang-cane-${idx}`} />}
              {item.kind === "bell" && <BellSvg />}
              {item.kind === "star" && <StarSvg />}
              {item.kind === "bauble" && <i className="ball" />}
            </span>
          ))}
        </div>
        <span className="xm-flake f1">
          ❄
        </span>
        <span className="xm-flake f2">
          ❄
        </span>
        <span className="xm-flake f3">
          ✦
        </span>
        <span className="xm-flake f4">
          ❄
        </span>
      </div>

      <div className="xm-lights" aria-hidden="true">
        <svg viewBox="0 0 100 10" preserveAspectRatio="none">
          <path
            d="M0 1 Q50 9 100 1"
            fill="none"
            stroke="rgba(255,236,200,.35)"
            strokeWidth=".25"
          />
        </svg>
        {LIGHTS.map((l, idx) => (
          <i
            key={idx}
            style={
              {
                left: l.left,
                top: l.top,
                "--d": l.d,
                "--c": l.c,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="wrap">
        <div className="xm-head rv">
          <span className="xm-tag">✦ Holiday offer · Limited time</span>
          <h2 className="sec-title">
            This Christmas,
            <span>give yourself a head start.</span>
          </h2>
          <p className="xm-sub">
            Holiday pricing on doctor-led GLP-1 care, ends Dec 25.
          </p>
        </div>

        <div className="xm-grid rv">
          <article className="xm-card">
            <div className="xm-art">
              <svg viewBox="0 0 120 120" className="xm-orn" aria-hidden="true">
                <defs>
                  <radialGradient id="og" cx=".35" cy=".3" r=".8">
                    <stop offset="0" stopColor="#FFE4E2" />
                    <stop offset=".38" stopColor="#E23B3B" />
                    <stop offset="1" stopColor="#7A121C" />
                  </radialGradient>
                </defs>
                <line
                  x1="60"
                  y1="0"
                  x2="60"
                  y2="22"
                  stroke="#E8C07A"
                  strokeWidth="1.5"
                />
                <rect x="50" y="18" width="20" height="12" rx="3" fill="#C9A15A" />
                <circle cx="60" cy="72" r="42" fill="url(#og)" />
                <path
                  d="M22 66 Q60 52 98 66"
                  stroke="#fff"
                  strokeOpacity=".45"
                  strokeWidth="3"
                  fill="none"
                />
                <path
                  d="M20 80 Q60 94 100 80"
                  stroke="#8A5514"
                  strokeOpacity=".35"
                  strokeWidth="3"
                  fill="none"
                />
                <ellipse
                  cx="45"
                  cy="55"
                  rx="10"
                  ry="6"
                  fill="#fff"
                  opacity=".55"
                  transform="rotate(-30 45 55)"
                />
              </svg>
            </div>
            <p className="xm-k">Save up to</p>
            <div className="xm-big">
              <b>15%</b>
              <span>off</span>
            </div>
            <p className="xm-s">on self-pay plans</p>
          </article>

          <article className="xm-card xm-mid">
            <p className="xm-k">Get an extra</p>
            <div className="xm-big">
              <b>$40</b>
              <span>off</span>
            </div>
            <div className="xm-ticket">
              <span className="xm-cut" aria-hidden="true">
                ✂
              </span>
              <div className="xm-code">
                <small>Use code</small>
                <strong id="xmCode" ref={codeRef}>
                  GLP40
                </strong>
              </div>
              <button
                type="button"
                className={`xm-copy${copyStatus === "Copied!" ? " ok" : ""}`}
                id="xmCopy"
                aria-label="Copy code GLP40"
                onClick={handleCopy}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15V5a2 2 0 012-2h10" />
                </svg>
                <span>{copyStatus}</span>
              </button>
              <span className="xm-bar" aria-hidden="true" />
            </div>
          </article>

          <article className="xm-card">
            <div className="xm-art">
              <svg viewBox="0 0 120 120" className="xm-lock" aria-hidden="true">
                <defs>
                  <linearGradient id="lg1" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#FFE9A8" />
                    <stop offset=".5" stopColor="#E5B04E" />
                    <stop offset="1" stopColor="#9C6A1E" />
                  </linearGradient>
                  <linearGradient id="lg2" x1="0" x2="1">
                    <stop offset="0" stopColor="#8E979C" />
                    <stop offset=".45" stopColor="#F4F7F8" />
                    <stop offset="1" stopColor="#7C858A" />
                  </linearGradient>
                </defs>
                <path
                  className="xm-shackle"
                  d="M38 58 V40 a22 22 0 0 1 44 0 V58"
                  fill="none"
                  stroke="url(#lg2)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <rect x="26" y="54" width="68" height="56" rx="12" fill="url(#lg1)" />
                <rect
                  x="26"
                  y="54"
                  width="68"
                  height="10"
                  rx="5"
                  fill="#fff"
                  opacity=".25"
                />
                <circle cx="60" cy="78" r="7" fill="#4A3410" />
                <path d="M57 82 h6 l-1.5 12 h-3z" fill="#4A3410" />
              </svg>
            </div>
            <p className="xm-k">Lock your price</p>
            <div className="xm-big xm-word">
              <b>Locked in</b>
            </div>
            <p className="xm-s">
              Your plan price stays the same while your membership stays active.
            </p>
          </article>
        </div>

        <div className="xm-terms rv">
          <button
            type="button"
            className="xm-terms-btn"
            aria-expanded={termsOpen}
            aria-controls="xmTermsText"
            onClick={() => setTermsOpen((o) => !o)}
          >
            Terms
          </button>
          <p id="xmTermsText" className="xm-terms-text" hidden={!termsOpen}>
            15% off applies to self-pay plans purchased by Dec 25, 2026. $40 off
            with code GLP40 applies to your first order only and cannot be
            combined with other offers unless stated. Price lock applies to your
            current plan and dose tier for as long as your membership remains
            active without a gap; changing plans or cancelling ends the lock.
            Prescription only after evaluation by a licensed provider and not
            guaranteed. Compounded medications are not FDA-approved. Ongo may
            change or end offers at any time.
          </p>
        </div>

        <div className="xm-timer rv" id="xmTimer" role="timer" aria-live="off">
          {ended ? (
            <p className="xm-ends xm-over">This offer has ended.</p>
          ) : (
            <p className="xm-ends">Offer ends in</p>
          )}
          <div className="xm-units" hidden={ended}>
            <div>
              <span className="xm-d" data-u="d">
                00
              </span>
              <small>Days</small>
            </div>
            <em>:</em>
            <div>
              <span className="xm-d" data-u="h">
                00
              </span>
              <small>Hours</small>
            </div>
            <em>:</em>
            <div>
              <span className="xm-d" data-u="m">
                00
              </span>
              <small>Mins</small>
            </div>
            <em>:</em>
            <div>
              <span className="xm-d" data-u="s">
                00
              </span>
              <small>Secs</small>
            </div>
          </div>
          {!ended && (
            <>
              <p className="xm-fine">Offer ends Dec 25, 2026, 11:59 PM ET.</p>
              <a href={ONBOARD_URL} className="xm-cta">
                Claim my offer <span className="arr">→</span>
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
