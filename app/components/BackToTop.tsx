"use client";

import { useEffect, useState } from "react";
import { useDict } from "./DictProvider";

// Appears once the first screen has been scrolled past. A plain link to #top,
// so it works with the smooth scrolling and from the keyboard.
export default function BackToTop() {
  const t = useDict();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const check = () => setShown(window.scrollY > window.innerHeight);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <a href="#top" className={`to-top${shown ? " on" : ""}`} aria-label={t.common.backToTop}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </a>
  );
}
