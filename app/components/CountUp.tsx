"use client";

import { useEffect, useRef } from "react";

// Counts from zero to the number in `value` ("100%", "50") when it is first seen.
// The server sends the final value, so it reads correctly without JavaScript.
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    const [, digits, suffix] = value.match(/^(\d+)(\D*)$/) ?? [];
    if (!el || !digits || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    const target = Number(digits);
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // on first load, wait until the hero has finished arriving
        timer = window.setTimeout(() => {
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / 1600);
            el.textContent = `${Math.round(target * (1 - (1 - p) ** 3))}${suffix}`;
            if (p < 1) raf = requestAnimationFrame(step);
          };
          raf = requestAnimationFrame(step);
        }, Math.max(250, 1300 - performance.now()));
      },
      { threshold: 0.6 },
    );
    el.textContent = `0${suffix}`;
    io.observe(el);

    return () => {
      io.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);

  return <strong ref={ref}>{value}</strong>;
}
