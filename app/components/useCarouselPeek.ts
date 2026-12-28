import { useEffect } from "react";
import type { RefObject } from "react";

// Once per page load: the cards slide a little to the left and back, to show
// that the row scrolls sideways. It only moves the cards visually, so the active
// card, the dots and the scroll position stay exactly as they were.
let played = false;

const SLIDE = 700;
const HOLD = 250;
const RETURN = 800;
const TOTAL = SLIDE + HOLD + RETURN;
const EASE_BACK = 150;

export function useCarouselPeek(viewRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const view = viewRef.current;
    const section = view?.closest("section");
    if (!view || !section || played || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = [...view.querySelectorAll<HTMLElement>(".bc")];
    const easing = getComputedStyle(view).getPropertyValue("--ease").trim();
    let running: Animation[] = [];
    let press: { x: number; y: number } | null = null;
    let timer = 0;
    let visit = 0; // goes up when the row leaves the screen, so an old wait is dropped
    let done = false;

    const inCarousel = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest(".bnf-view, .arrows, .rvw-dots");

    const finish = () => {
      done = true;
      window.clearTimeout(timer);
      io.disconnect();
    };

    // The visitor is using the carousel: give up, easing back if the cards are away
    const stop = () => {
      press = null;
      if (done) return;
      finish();
      if (!running.length) return;
      const from = getComputedStyle(cards[0]).translate.split(" ")[0];
      running.forEach((animation) => animation.cancel());
      running = [];
      if (from === "none" || parseFloat(from) === 0) return;
      // "add" lays this on top of the carousel's own position, so their action still applies
      cards.forEach((card) =>
        card.animate([{ translate: `${from} 0px` }, { translate: "0px 0px" }], { duration: EASE_BACK, easing, composite: "add" }),
      );
    };

    const play = () => {
      if (done || press || !cards[0].classList.contains("on")) return;
      // nothing to show if every card already fits
      if (cards[cards.length - 1].getBoundingClientRect().right <= view.getBoundingClientRect().right + 1) return;
      played = true;
      const distance = window.innerWidth <= 640 ? 64 : window.innerWidth <= 1100 ? 100 : 140;
      const away = `${-distance}px 0px`;
      running = cards.map((card) =>
        card.animate(
          [
            { translate: "0px 0px", easing, offset: 0 },
            { translate: away, offset: SLIDE / TOTAL },
            { translate: away, easing, offset: (SLIDE + HOLD) / TOTAL },
            { translate: "0px 0px", offset: 1 },
          ],
          { duration: TOTAL, composite: "add" },
        ),
      );
      running[0].finished.then(
        () => {
          running = [];
          finish();
        },
        () => {}, // cancelled by the visitor
      );
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        const current = ++visit;
        if (entry.intersectionRatio < 0.6 || running.length) return;
        // next frame, so any scroll reveal in this section has started
        requestAnimationFrame(async () => {
          const reveals = [...section.querySelectorAll("[data-reveal]")].flatMap((el) => el.getAnimations());
          await Promise.allSettled(reveals.map((animation) => animation.finished));
          if (current === visit && !done) timer = window.setTimeout(play, 1800);
        });
      },
      { threshold: [0, 0.6] },
    );
    io.observe(view);

    // A press holds the cards still until we know what it is: a tap, a drag or a page scroll
    const onDown = (e: PointerEvent) => {
      if (!inCarousel(e.target) || done) return;
      if (!view.contains(e.target as Node)) return stop();
      press = { x: e.clientX, y: e.clientY };
      running.forEach((animation) => animation.pause());
    };
    const onMove = (e: PointerEvent) => {
      if (!press) return;
      const dx = Math.abs(e.clientX - press.x);
      if (dx > 8 && dx > Math.abs(e.clientY - press.y)) stop();
    };
    const onUp = () => {
      if (press) stop();
    };
    // The browser took the touch over to scroll the page: carry on
    const onCancel = () => {
      if (!press) return;
      press = null;
      running.forEach((animation) => animation.play());
    };
    const onFocus = (e: FocusEvent) => {
      if (!press && inCarousel(e.target)) stop();
    };
    const onKey = (e: KeyboardEvent) => {
      if (inCarousel(e.target)) stop();
    };
    // Same test as the carousel's own: sideways only, so scrolling the page does not count
    const onWheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (inCarousel(e.target) && dx && (e.shiftKey || Math.abs(dx) > Math.abs(e.deltaY))) stop();
    };

    // "true" runs these before the carousel's own handlers
    section.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onCancel, true);
    section.addEventListener("focusin", onFocus, true);
    section.addEventListener("keydown", onKey, true);
    section.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => {
      finish();
      running.forEach((animation) => animation.cancel());
      section.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onCancel, true);
      section.removeEventListener("focusin", onFocus, true);
      section.removeEventListener("keydown", onKey, true);
      section.removeEventListener("wheel", onWheel, true);
    };
  }, [viewRef]);
}
