"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const REVIEWS = [
  {
    bg: "url('/images/hero-check.jpg') 60% 40%/cover no-repeat,linear-gradient(150deg,#F8E6D8,#E9C3A6)",
  },
  {
    bg: "url('/images/hero-main.jpg') center 30%/cover no-repeat,linear-gradient(150deg,#E3EFE9,#A9C8B8)",
  },
  {
    bg: "url('/images/panel-girl.png') center 15%/cover no-repeat,linear-gradient(150deg,#F3EEE7,#D9C7B2)",
  },
  {
    bg: "url('/images/hero-check.jpg') 60% 40%/cover no-repeat,linear-gradient(150deg,#FCE9DE,#F4A97A)",
  },
  {
    bg: "url('/images/hero-main.jpg') center 30%/cover no-repeat,linear-gradient(150deg,#E8F0EC,#8FB9A5)",
  },
  {
    bg: "url('/images/panel-girl.png') center 15%/cover no-repeat,linear-gradient(150deg,#F6EDE3,#E2CDB6)",
  },
];

export default function ReviewsSection() {
  const secRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [dotKey, setDotKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const visRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchXRef = useRef(0);

  const n = REVIEWS.length;

  const layout = useCallback(
    (activeIdx: number) => {
      const st = stageRef.current;
      if (!st) return;
      const cards = Array.from(st.querySelectorAll<HTMLElement>(".rc"));
      const W = st.clientWidth;
      const mob = W < 700;
      const big = Math.min(720, W * (mob ? 0.92 : 0.62));
      const bigH = mob ? 600 : 470;
      const s1 = mob ? 0 : 96;
      const s2 = mob ? 0 : 70;
      const gap = 16;

      cards.forEach((c, k) => {
        let d = (((k - activeIdx) % n) + n) % n;
        if (d > n / 2) d -= n;
        const a = Math.abs(d);
        const sg = Math.sign(d);
        let w: number;
        let h: number;
        let x: number;
        let o = 1;

        if (a === 0) {
          w = big;
          h = bigH;
          x = 0;
        } else if (a === 1) {
          w = s1;
          h = 320;
          x = sg * (big / 2 + gap + s1 / 2);
        } else if (a === 2) {
          w = s2;
          h = 200;
          x = sg * (big / 2 + gap + s1 + gap + s2 / 2);
        } else {
          w = s2 * 0.7;
          h = 140;
          x = sg * (big / 2 + gap + s1 + gap + s2 + gap + 30);
          o = 0;
        }

        if (mob && a > 0) {
          o = 0;
          x = sg * W;
        }

        c.style.setProperty("--w", `${w}px`);
        c.style.setProperty("--h", `${h}px`);
        c.style.setProperty("--x", `${x}px`);
        c.style.setProperty("--o", String(o));
        c.classList.toggle("d0", a === 0);
        c.setAttribute("aria-hidden", String(a !== 0));
        c.style.zIndex = String(10 - a);
      });
    },
    [n]
  );

  const play = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const rm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!rm && visRef.current) {
      timerRef.current = setInterval(() => {
        setCur((prev) => (prev + 1) % n);
        setDotKey((k) => k + 1);
      }, 5000);
    }
  }, [n]);

  const go = useCallback(
    (idx: number) => {
      setCur(((idx % n) + n) % n);
      setDotKey((k) => k + 1);
      play();
    },
    [n, play]
  );

  useEffect(() => {
    layout(cur);
  }, [cur, layout]);

  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;

    const ro = new ResizeObserver(() => layout(cur));
    ro.observe(st);

    const io = new IntersectionObserver(
      (entries) => {
        visRef.current = entries[0].isIntersecting;
        if (visRef.current) {
          play();
        } else if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(st);

    const onKeyDown = (e: KeyboardEvent) => {
      if (!visRef.current) return;
      if (e.key === "ArrowRight") go(cur + 1);
      if (e.key === "ArrowLeft") go(cur - 1);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [cur, go, layout, play]);

  return (
    <section
      className={`rvw${paused ? " paused" : ""}`}
      id="stories"
      ref={secRef}
    >
      <div className="rvw-head rv">
        <h2>
          Real patients.
          <br />
          Real stories.
        </h2>
      </div>
      <div
        className="rvw-stage rv"
        id="rvw"
        ref={stageRef}
        onMouseEnter={() => {
          if (timerRef.current) clearInterval(timerRef.current);
          setPaused(true);
        }}
        onMouseLeave={() => {
          setPaused(false);
          play();
        }}
        onTouchStart={(e) => {
          touchXRef.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchXRef.current;
          if (Math.abs(dx) > 40) {
            go(cur + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {REVIEWS.map((r, k) => (
          <article
            key={k}
            className="rc"
            data-i={k}
            onClick={() => {
              if (k !== cur) go(k);
            }}
          >
            <div className="rc-txt">
              <span className="rc-sample">Sample, replace before launch</span>
              <h3>Patient&apos;s headline</h3>
              <blockquote>
                “Paste a real, verified patient review here, in their own
                words.”
              </blockquote>
              <div className="rc-who">
                <span>Patient name</span>
                <span>Verified Ongo patient · City, State</span>
              </div>
            </div>
            <div className="rc-img" style={{ background: r.bg }} />
          </article>
        ))}
      </div>
      <div
        className="rvw-dots"
        id="rvwDots"
        role="tablist"
        aria-label="Choose a review"
      >
        {REVIEWS.map((_, k) => (
          <button
            key={k === cur ? `dot-${k}-${dotKey}` : k}
            type="button"
            aria-label={`Review ${k + 1}`}
            aria-selected={k === cur}
            className={k === cur ? "on" : undefined}
            onClick={() => go(k)}
          />
        ))}
      </div>
      <p className="rvw-note">
        Individual results vary. Reviews shown will be from real Ongo patients;
        any compensated reviews will be disclosed.
      </p>
    </section>
  );
}
