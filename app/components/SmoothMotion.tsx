"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Smooth scrolling, and scroll reveals for anything marked data-reveal.
// The animation itself is in the MOTION block at the end of globals.css.
export default function SmoothMotion() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085, // lower is softer
      anchors: true,
      allowNestedScroll: true,
      // popups and the side menu scroll natively, and the page behind them stays still
      prevent: () => !!document.querySelector("dialog[open], .sb.open"),
    });

    // Only what is still below the screen is hidden, so nothing flashes,
    // and the page stays readable without JavaScript
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("wait");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    for (const el of document.querySelectorAll("[data-reveal]")) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.classList.add("wait");
      io.observe(el);
    }

    return () => {
      io.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
