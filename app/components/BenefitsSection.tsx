"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useDict, fill } from "./DictProvider";
import SectionHeading from "./SectionHeading";
import Gauge from "./Gauge";
import { useCarouselPeek } from "./useCarouselPeek";
import { ONBOARD_URL } from "../lib/onboard";
import { FROM_PRICE, FROM_PRICE_TOTAL } from "../lib/pricing";
import Cta from "./Cta";

// One entry per card. The words are in benefits.cards.<id> in the dictionaries.
const CARDS = [
  { id: "hunger", variant: "visual", tone: "peach", visual: "dial" },
  // `position` is the focal point: it keeps faces in view at both card widths
  { id: "dose", variant: "photo", src: "/images/hero/telehealth.webp", position: "74% 50%", sizes: "750px" },
  { id: "checkins", variant: "visual", tone: "white", visual: "chat" },
  { id: "insurance", variant: "photo", src: "/images/faq-banner.avif", position: "50% 56%", sizes: "(max-width: 860px) 100vw, 616px" },
  { id: "online", variant: "visual", tone: "green", visual: "phone" },
  { id: "cancel", variant: "photo", src: "/images/hero-check.jpg", position: "50% 68%", sizes: "(max-width: 860px) 100vw, 616px" },
] as const;

type Card = (typeof CARDS)[number];

const COUNT = CARDS.length;
// Keep in step with .bnf in globals.css
const ACTIVE = 616;
const IDLE = 296;
const GAP = 16;
// How long each card stays before the row moves on by itself
const AUTO_MS = 3500;

// Quieter to louder, in the site's own colours
const DIAL = [
  { from: 1, to: 59, color: "var(--color-primary-mid)" },
  { from: 61, to: 119, color: "var(--color-warm-soft)" },
  { from: 121, to: 179, color: "var(--color-accent)" },
];

function Visual({ kind }: { kind: "dial" | "chat" | "phone" }) {
  const t = useDict().benefits;

  if (kind === "dial") {
    return (
      <div className="bmi-gauge bc-dial" role="img" aria-label={t.dialLabel}>
        <Gauge segments={DIAL} needle={28} />
        <p aria-hidden="true">
          <span>{t.quieter}</span>
          <span>{t.louder}</span>
        </p>
      </div>
    );
  }

  if (kind === "chat") {
    return (
      <ul className="bc-chat">
        {t.chat.map((line, i) => (
          // The patient's message is the middle one
          <li key={line} className={i === 1 ? "me" : undefined}>
            {line}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="bc-phone">
      {t.phone.map((row) => (
        <li key={row.step}>
          <span>{row.step}</span>
          <b>{row.status}</b>
        </li>
      ))}
    </ul>
  );
}

function BenefitCard({
  card,
  index,
  active,
  onSelect,
  buttonRef,
}: {
  card: Card;
  index: number;
  active: boolean;
  onSelect: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const t = useDict().benefits;
  const copy = t.cards[card.id];
  // Only the photo cards with a pill have one in the dictionary
  const pill = "pill" in copy ? fill(copy.pill, { price: FROM_PRICE, total: FROM_PRICE_TOTAL }) : null;

  return (
    <article className={`bc bc-${card.variant}${card.variant === "visual" ? ` ${card.tone}` : ""}${active ? " on" : ""}`}>
      {card.variant === "photo" ? (
        <>
          <Image
            src={card.src}
            alt={"alt" in copy ? copy.alt : ""}
            fill
            sizes={card.sizes}
            loading="lazy"
            draggable={false}
            style={{ objectFit: "cover", objectPosition: card.position }}
          />
          <span className="bc-shade" aria-hidden="true" />
        </>
      ) : (
        <div className="bc-art">
          <Visual kind={card.visual} />
        </div>
      )}

      <span className="bc-num" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      {pill && (
        <span className="hx-tag bc-pill" aria-hidden={!active}>
          {pill}
        </span>
      )}

      <div className="bc-text">
        <h3>{copy.title}</h3>
        <p aria-hidden={!active}>{copy.text}</p>
      </div>

      <button
        type="button"
        ref={buttonRef}
        className="bc-hit"
        aria-label={fill(t.show, { n: index + 1, count: COUNT, title: copy.title })}
        aria-current={active ? "true" : undefined}
        onClick={onSelect}
        // Tabbing to a card brings it into view
        onFocus={(e) => e.target.matches(":focus-visible") && onSelect()}
      />
    </article>
  );
}

export default function BenefitsSection() {
  const t = useDict();
  const b = t.benefits;
  const [active, setActive] = useState(0);
  const [offset, setOffset] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState(0);
  useCarouselPeek(viewRef);

  // the row moves on by itself while it is on screen, and waits while someone is using it
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const playing = visible && !hovered && !focused && !drag;

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    io.observe(view);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % COUNT), AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [playing, active]);

  const go = (i: number) => setActive(((i % COUNT) + COUNT) % COUNT);

  // Slide to the active card, but never past the point where the last card meets the right edge
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const place = () => {
      const width = track.clientWidth;
      const phone = window.matchMedia("(max-width:860px)").matches;
      const big = phone ? width : Math.min(ACTIVE, width);
      const small = phone ? width : IDLE;
      const total = big + (COUNT - 1) * (small + GAP);
      setOffset(Math.max(0, Math.min(active * (small + GAP), total - width)));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(track);
    return () => observer.disconnect();
  }, [active]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    if (e.key === "ArrowRight") next = active + 1;
    else if (e.key === "ArrowLeft") next = active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = COUNT - 1;
    else return;
    e.preventDefault();
    next = (next + COUNT) % COUNT;
    go(next);
    if ((e.target as HTMLElement).classList.contains("bc-hit")) {
      buttons.current[next]?.focus({ preventScroll: true });
    }
  };

  // Sideways scrolling: a trackpad swipe, a tilt wheel or Shift + wheel moves one card.
  // A plain wheel still scrolls the page. Added by hand because React's onWheel cannot preventDefault.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    let sum = 0;
    let moved = false;
    let quiet = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (e.ctrlKey || !dx || (!e.shiftKey && Math.abs(dx) <= Math.abs(e.deltaY))) return;
      e.preventDefault();
      // One card per swipe: wait for the wheel to go quiet before moving again
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        sum = 0;
        moved = false;
      }, 200);
      if (moved) return;
      sum += e.deltaMode === 1 ? dx * 40 : dx;
      if (Math.abs(sum) < 40) return;
      moved = true;
      setActive((i) => Math.max(0, Math.min(COUNT - 1, i + Math.sign(sum))));
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      view.removeEventListener("wheel", onWheel);
      window.clearTimeout(quiet);
    };
  }, []);

  // Drag with a finger or the mouse; vertical scrolling is left to the browser (touch-action: pan-y)
  const onPointerDown = (e: PointerEvent) => {
    dragged.current = false;
    start.current = e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (!dragged.current) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.current.y)) return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag(dx);
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    start.current = null;
    setDrag(0);
    // Dragging stops at the first and last card; only the arrows loop
    if (dragged.current && Math.abs(dx) > 40) go(Math.max(0, Math.min(COUNT - 1, active + (dx < 0 ? 1 : -1))));
  };
  const onPointerCancel = () => {
    start.current = null;
    setDrag(0);
  };

  return (
    <section className="bnf" id="benefits" aria-label={b.label}>
      <div
        className={playing ? "wrap" : "wrap held"}
        onKeyDown={onKeyDown}
        // keyboard users are not moved along while they are on a control
        onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <div className="bnf-head">
          <SectionHeading align="left" title={b.title} accent={b.accent} />
        </div>

        {/* one arrow on each side of the cards */}
        <div
          className="bnf-stage"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <div className="arrows" data-reveal>
            <button type="button" aria-label={b.previous} onClick={() => go(active - 1)}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" aria-label={b.next} onClick={() => go(active + 1)}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <div
            className={drag ? "bnf-view dragging" : "bnf-view"}
            ref={viewRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            // A drag that ends on a card must not also count as a click on it
            onClickCapture={(e) => dragged.current && e.detail > 0 && e.stopPropagation()}
            onDragStart={(e) => e.preventDefault()}
          >
            <div className="bnf-track" data-reveal="group" ref={trackRef} style={{ "--x": `${drag - offset}px` } as CSSProperties}>
              {CARDS.map((card, i) => (
                <BenefitCard
                  key={card.id}
                  card={card}
                  index={i}
                  active={i === active}
                  onSelect={() => go(i)}
                  buttonRef={(el) => {
                    buttons.current[i] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bnf-foot" data-reveal>
          <div className="rvw-dots">
            {CARDS.map((card, i) => (
              <button
                key={card.id}
                type="button"
                className={i === active ? "on" : undefined}
                aria-current={i === active ? "true" : undefined}
                aria-label={fill(b.show, { n: i + 1, count: COUNT, title: b.cards[card.id].title })}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <Cta href={ONBOARD_URL} meter>
            {t.common.seeIfEligible}
          </Cta>
        </div>
        <p className="bmi-fine">{b.fine}</p>
      </div>
    </section>
  );
}
