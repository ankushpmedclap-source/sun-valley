"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ONBOARD_URL } from "../lib/onboard";

const BULBS = ["#F4A97A", "#FBF8F4", "#E8783C", "#F8E6D8", "#F8E6D8", "#FFFFFF"];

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

// Fireworks: [x, y, radius, colour, delay]
const BURSTS = [
  [128, 92, 78, "#F4A97A", "0s"],
  [62, 214, 54, "#FBF8F4", "0.9s"],
  [188, 232, 46, "#E8783C", "1.7s"],
] as const;

const HANGING = [
  { kind: "clock", left: "3.6%", length: "46px", delay: "0s", edge: true },
  { kind: "star", left: "8%", length: "34px", delay: "0.4s", edge: true },
  { kind: "bauble", left: "12.4%", length: "56px", delay: "0.8s", color: "#F4A97A" },
  { kind: "star", left: "17%", length: "24px", delay: "1.15s" },
  { kind: "bauble", left: "21.5%", length: "40px", delay: "0.25s", color: "#F8E6D8", inward: true },
  { kind: "bauble", left: "75%", length: "32px", delay: "0.55s", color: "#F8E6D8", inward: true },
  { kind: "bauble", left: "79.2%", length: "50px", delay: "0.95s", color: "#F4A97A" },
  { kind: "star", left: "83.4%", length: "26px", delay: "1.3s" },
  { kind: "clock", left: "88%", length: "42px", delay: "0.15s", edge: true },
  { kind: "star", left: "93.2%", length: "60px", delay: "0.7s", edge: true },
] as const;

// A clock a minute before midnight
function ClockSvg({ size, className }: { size: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="#E8783C" />
      <circle cx="60" cy="60" r="45" fill="#FBF8F4" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="58.5" y="19" width="3" height={i % 3 ? 5 : 10} rx="1.5" fill="#10261E" transform={`rotate(${i * 30} 60 60)`} />
      ))}
      <path d="M60 60V34" stroke="#10261E" strokeWidth="6" strokeLinecap="round" />
      <path d="M60 60L56 25" stroke="#10261E" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="60" r="5" fill="#E8783C" />
    </svg>
  );
}

function StarSvg() {
  return (
    <svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true">
      <path
        d="M18 2l4.2 9.4 10.3.8-7.8 6.6 2.4 10L18 24.2 8.9 28.8l2.4-10L3.5 12.2l10.3-.8z"
        fill="#F4A97A"
      />
      <path
        d="M18 7l2.6 5.8 6.4.5-4.8 4.1 1.5 6.2L18 20.4l-5.7 3.2 1.5-6.2-4.8-4.1 6.4-.5z"
        fill="#F8E6D8"
      />
    </svg>
  );
}

function FireworksSvg({ width }: { width: number }) {
  return (
    <svg viewBox="0 0 260 350" width={width} aria-hidden="true">
      {BURSTS.map(([x, y, r, colour, delay]) => (
        <g key={delay}>
          <path d={`M${x} 350 Q${x - 8} ${(350 + y) / 2} ${x} ${y}`} fill="none" stroke={colour} strokeOpacity=".3" strokeWidth="1.5" strokeDasharray="2 7" />
          <g className="burst" style={{ "--d": delay, transformOrigin: `${x}px ${y}px` } as CSSProperties}>
            {Array.from({ length: 16 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 22.5} ${x} ${y})`}>
                <path d={`M${x} ${y - r * 0.38}V${y - r * (i % 2 ? 0.72 : 0.9)}`} stroke={colour} strokeWidth="2.6" strokeLinecap="round" />
                <circle cx={x} cy={y - r * (i % 2 ? 0.86 : 1.06)} r="2.6" fill={colour} />
              </g>
            ))}
          </g>
        </g>
      ))}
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
        cx.save();
        cx.translate(f.x, f.y);
        cx.rotate(f.w);
        cx.fillStyle = f.r > 2 ? "#F4A97A" : f.r > 1.3 ? "#F8E6D8" : "#FFFFFF";
        cx.fillRect(-f.r, -f.r * 1.8, f.r * 1.6, f.r * 3.6);
        cx.restore();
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
      aria-label="New Year offer"
    >
      <canvas
        className="xm-snow"
        id="xmSnow"
        ref={snowRef}
        aria-hidden="true"
      />
      <div className="xm-deco" id="xmDeco" aria-hidden="true">
        <div className="xm-tree tl">
          <FireworksSvg width={250} />
        </div>
        <div className="xm-tree tr">
          <FireworksSvg width={200} />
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
                  "--c": "color" in item ? item.color : "#F4A97A",
                } as CSSProperties
              }
            >
              <i className="string" />
              {item.kind === "clock" && <ClockSvg size={34} />}
              {item.kind === "star" && <StarSvg />}
              {item.kind === "bauble" && <i className="ball" />}
            </span>
          ))}
        </div>
        <span className="xm-flake f1">
          ✦
        </span>
        <span className="xm-flake f2">
          ✦
        </span>
        <span className="xm-flake f3">
          ✦
        </span>
        <span className="xm-flake f4">
          ✦
        </span>
      </div>

      <div className="xm-lights" aria-hidden="true">
        <svg viewBox="0 0 100 10" preserveAspectRatio="none">
          <path
            d="M0 1 Q50 9 100 1"
            fill="none"
            stroke="rgba(248,230,216,.35)"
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
          <span className="xm-tag">✦ New Year offer · Limited time</span>
          <h2 className="sec-title">
            This New Year,
            <span>give yourself a head start.</span>
          </h2>
          <p className="xm-sub">
            New Year pricing on doctor-led GLP-1 care, ends Dec 25.
          </p>
        </div>

        <div className="xm-grid rv">
          <article className="xm-card">
            <div className="xm-art">
              <ClockSvg size={120} className="xm-orn" />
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
                    <stop offset="0" stopColor="#F8E6D8" />
                    <stop offset=".5" stopColor="#E8783C" />
                    <stop offset="1" stopColor="#9A4A1E" />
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
                <circle cx="60" cy="78" r="7" fill="#10261E" />
                <path d="M57 82 h6 l-1.5 12 h-3z" fill="#10261E" />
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
