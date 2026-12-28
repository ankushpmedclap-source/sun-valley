"use client";

import { useDict, fill } from "./DictProvider";
import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";

// `bg` is the "after" photo. Set `before` to the same patient's earlier photo,
// e.g. "url('/images/stories/name-before.jpg') center/cover no-repeat".
const REVIEWS: { bg: string; before?: string }[] = [
  {
    bg: "url('/images/hero-check.jpg') 60% 40%/cover no-repeat,linear-gradient(150deg,var(--color-accent-soft),#E9C3A6)",
  },
  {
    bg: "url('/images/hero-main.jpg') center 30%/cover no-repeat,linear-gradient(150deg,var(--color-primary-soft),var(--color-primary-light))",
  },
  {
    bg: "url('/images/panel-girl.png') center 15%/cover no-repeat,linear-gradient(150deg,#F3EEE7,#D9C7B2)",
  },
  {
    bg: "url('/images/hero-check.jpg') 60% 40%/cover no-repeat,linear-gradient(150deg,var(--color-accent-soft),var(--color-warm-soft))",
  },
  {
    bg: "url('/images/hero-main.jpg') center 30%/cover no-repeat,linear-gradient(150deg,var(--color-primary-soft),var(--color-primary-light))",
  },
  {
    bg: "url('/images/panel-girl.png') center 15%/cover no-repeat,linear-gradient(150deg,#F6EDE3,#E2CDB6)",
  },
];

export default function ReviewsSection() {
  const t = useDict();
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
      <SectionHeading title={t.reviews.title} accent={t.reviews.accent} />
      <div
        className="rvw-stage"
        data-reveal="group"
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
              <span className="rc-sample">{t.reviews.sample}</span>
              <h3>{t.reviews.headline}</h3>
              <blockquote>{t.reviews.quote}</blockquote>
              <div className="rc-who">
                <span>{t.reviews.name}</span>
                <span>{t.reviews.verified}</span>
              </div>
            </div>
            <div className="rc-img">
              <div
                className="rc-shot rc-before"
                style={r.before ? { background: r.before } : undefined}
              >
                <span className="rc-tag">{t.reviews.before}</span>
                {!r.before && <span className="rc-empty">{t.reviews.addBefore}</span>}
              </div>
              <div className="rc-shot" style={{ background: r.bg }}>
                <span className="rc-tag">{t.reviews.after}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div
        className="rvw-dots"
        id="rvwDots"
        role="tablist"
        aria-label={t.reviews.choose}
      >
        {REVIEWS.map((_, k) => (
          <button
            key={k === cur ? `dot-${k}-${dotKey}` : k}
            type="button"
            aria-label={fill(t.reviews.dot, { n: k + 1 })}
            aria-selected={k === cur}
            className={k === cur ? "on" : undefined}
            onClick={() => go(k)}
          />
        ))}
      </div>
      <p className="rvw-note" data-reveal>
        {t.reviews.note}
      </p>
    </section>
  );
}
