"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { useDict } from "./DictProvider";
import LangToggle from "./LangToggle";
import { ONBOARD_URL } from "../lib/onboard";
// The big name is drawn letter by letter, so each one can drop in on its own
const NAME = [..."Ongo"];

export default function Footer() {
  const t = useDict();
  const markRef = useRef<HTMLDivElement>(null);

  // The letters drop in once. They are visible without JavaScript; this only hides them
  // while the name is still below the screen.
  useEffect(() => {
    const mark = markRef.current;
    if (!mark || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    if (mark.getBoundingClientRect().top < window.innerHeight) return;
    mark.classList.add("wait");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        mark.classList.remove("wait");
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(mark);
    return () => {
      observer.disconnect();
      mark.classList.remove("wait");
    };
  }, []);

  return (
    <footer className="ft">
      <div className="wrap">
      <div className="ft-top" data-reveal="group">
        <div className="ft-brand">
          <a href="#" className="logo" aria-label={t.common.homeLabel}>
            <img
              src="/images/ongo-main-logo.svg"
              alt="Ongo Weight Loss"
              width={112}
              height={64}
            />
          </a>
          <p>
            {t.footer.about}
          </p>
          <div className="ft-contact">
            <a href="mailto:info@ongoweightloss.com">info@ongoweightloss.com</a>
            <a href="tel:+18886555267">+1 (888) 655-5267</a>
            <span>8 The Green, Ste A, Dover, DE 19901</span>
          </div>
          <div className="soc">
            <a
              href="https://www.facebook.com/ongoweightlossusa"
              aria-label="Facebook"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.4.2-.5.5-.5z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/ongoweightloss.usa"
              aria-label="Instagram"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com/@ongoweightlossusa"
              aria-label="YouTube"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M22 8.2a3 3 0 00-2-2C18.2 5.7 12 5.7 12 5.7s-6.2 0-8 .5a3 3 0 00-2 2A31 31 0 002 12a31 31 0 00.2 3.8 3 3 0 002 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a3 3 0 002-2A31 31 0 0022 12a31 31 0 00-.2-3.8zM10 15V9l5.2 3z" />
              </svg>
            </a>
          </div>
        </div>
        <div className="ft-col">
          <h3>{t.footer.forYou}</h3>
          <a href="#how">{t.footer.how}</a>
          <a href={ONBOARD_URL}>{t.footer.eligible}</a>
          <a href="#doctors">{t.footer.doctors}</a>
          <a href="#plans">{t.footer.pricing}</a>
          <a href="#">{t.footer.locations}</a>
          <a href="#">{t.footer.blog}</a>
        </div>
        <div className="ft-col">
          <h3>{t.footer.company}</h3>
          <a href="#">{t.footer.aboutOngo}</a>
          <a href="#">{t.footer.editorialTeam}</a>
          <a href="#">{t.footer.editorialPolicy}</a>
          <a href="#">{t.footer.quality}</a>
          <a href="#">{t.footer.contact}</a>
        </div>
        <div className="ft-col">
          <h3>{t.footer.legalHeading}</h3>
          <a href="#">{t.footer.terms}</a>
          <a href="#">{t.footer.privacy}</a>
          <a href="#">{t.footer.refund}</a>
          <a href="#">{t.footer.consent}</a>
        </div>
      </div>
      <div className="ft-row">
        <span>© 2026 Ongo Weight Loss, LLC</span>
        <a
          className="legit"
          href="https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F"
          target="_blank"
          rel="noopener"
        >
          <i>✓</i>{t.footer.legit}
        </a>
        <LangToggle />
      </div>
      <p className="ft-legal">{t.footer.legal}</p>
      </div>
      <div className="ft-mark" ref={markRef} aria-hidden="true">
        <svg viewBox="0 0 1000 400" focusable="false">
          {NAME.map((letter, at) => (
            /* the same full word every time, with one letter showing, so the spacing never shifts */
            <text
              className="ft-letter"
              style={{ "--i": at } as CSSProperties}
              key={letter + at}
              x="0"
              y="305"
              textLength="990"
              lengthAdjust="spacingAndGlyphs"
            >
              {NAME.map((char, i) => (
                <tspan key={i} visibility={i === at ? "visible" : "hidden"}>
                  {char}
                </tspan>
              ))}
            </text>
          ))}
        </svg>
      </div>
    </footer>
  );
}
