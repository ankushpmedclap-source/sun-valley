import { useEffect, useRef, useState } from "react";

// Glides the shown number to `target`. While `run` is false it waits at zero,
// so the first run counts up from nothing.
export function useTween(target: number, run: boolean) {
  const [value, setValue] = useState(target);
  const at = useRef(target);
  const counting = useRef(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    const from = at.current;
    const ms = still ? 0 : counting.current ? 1600 : 350;
    let start: number | undefined;
    let raf = requestAnimationFrame(function step(now) {
      if (!run) {
        counting.current = true;
        at.current = 0;
        setValue(0);
        return;
      }
      start ??= now;
      const p = ms ? Math.min(1, (now - start) / ms) : 1;
      at.current = from + (target - from) * (1 - (1 - p) ** 3);
      setValue(at.current);
      if (p < 1) raf = requestAnimationFrame(step);
      else counting.current = false;
    });
    return () => cancelAnimationFrame(raf);
  }, [target, run]);

  return value;
}
