"use client";

import { useDict, fill } from "./DictProvider";
import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, RefObject } from "react";
import { ONBOARD_URL } from "../lib/onboard";
import { PRICES } from "../lib/pricing";
import Cta from "./Cta";

const LINKS = [
  { n: "01", href: "#how" },
  { n: "02", href: "#plans" },
  { n: "03", href: "#doctors" },
  { n: "04", href: "#stories" },
  { n: "05", href: "#faq" },
];

const MEDS = [
  { name: "Semaglutide" as const, img: "/images/semaglutide-matte-vial-2000.webp" },
  { name: "Tirzepatide" as const, img: "/images/tirzepatide-matte-vial-2000.webp" },
];

const AVATARS = ["/images/doc-do.png", "/images/doc-zk.png", "/images/doc-gp.png"];

const FOCUSABLE =
  'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

interface Props {
  id: string;
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}

export default function SidebarMenu({ id, open, onClose, returnFocusRef }: Props) {
  const t = useDict();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Lock body scroll (without a layout jump), Esc to close, focus management
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const body = document.body;
      const prevOverflow = body.style.overflow;
      const prevPad = body.style.paddingRight;
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      body.style.overflow = "hidden";
      if (sbw > 0) body.style.paddingRight = `${sbw}px`;

      const onKey = (e: globalThis.KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      document.addEventListener("keydown", onKey);
      const raf = requestAnimationFrame(() => closeRef.current?.focus());

      return () => {
        document.removeEventListener("keydown", onKey);
        cancelAnimationFrame(raf);
        body.style.overflow = prevOverflow;
        body.style.paddingRight = prevPad;
      };
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      returnFocusRef.current?.focus();
    }
  }, [open, onClose, returnFocusRef]);

  // Keep Tab inside the drawer while open
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !drawerRef.current) return;
    const items = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    } else if (!drawerRef.current.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  };

  // Close, then smooth-scroll to the section (after the scroll lock is released)
  const onLinkClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const href = e.currentTarget.getAttribute("href") || "";
      onClose();
      if (href.startsWith("#") && href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          e.stopPropagation(); // this handler does the scrolling, not the link
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
              history.replaceState(null, "", href);
            })
          );
        }
      }
    },
    [onClose]
  );

  return (
    <>
      <div
        className={`sb-backdrop${open ? " open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        id={id}
        ref={drawerRef}
        className={`sb${open ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.sidebar.label}
        aria-hidden={!open}
        inert={!open}
        onKeyDown={onKeyDown}
      >
        <div className="sb-head">
          <a href="#" className="sb-logo" aria-label={t.common.homeLabel} onClick={onClose}>
            <img src="/images/ongo-main-logo.svg" alt="Ongo Weight Loss" width={96} height={55} />
          </a>
          <button
            type="button"
            className="sb-close"
            ref={closeRef}
            onClick={onClose}
            aria-label={t.sidebar.closeMenu}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <ul className="sb-nav">
          {LINKS.map((l, i) => (
            <li key={l.href} className="sb-item" style={{ "--i": i } as CSSProperties}>
              <a href={l.href} onClick={onLinkClick}>
                <span className="sb-n">{l.n}</span>
                <span className="sb-label">{t.sidebar.links[i]}</span>
                <span className="sb-arr" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3.5 10.5l7-7M4.5 3.5h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="sb-meds">
          {MEDS.map((m) => (
            <a key={m.name} href="#plans" className="sb-med" onClick={onLinkClick}>
              <img src={m.img} alt="" />
              <span>
                <b>{m.name}</b>
                <small>{fill(t.common.fromPerMonth, { price: `$${PRICES[m.name][6]}` })}</small>
              </span>
            </a>
          ))}
        </div>

        <a href="#doctors" className="sb-doc" onClick={onLinkClick}>
          <span className="sb-avs" aria-hidden="true">
            {AVATARS.map((a) => (
              <img key={a} src={a} alt="" />
            ))}
          </span>
          <span className="sb-doc-t">
            <b>{t.sidebar.talk}</b>
            <small>
              <i aria-hidden="true" />
              {t.common.videoAllStates}
            </small>
          </span>
          <span className="sb-go" aria-hidden="true">→</span>
        </a>

        <div className="sb-bottom">
          <div className="sb-btns">
            <a href="#" className="sb-login" onClick={onClose}>{t.common.logIn}</a>
            <Cta href={ONBOARD_URL} bare className="sb-elig" onClick={onClose}>
              {t.common.seeIfEligible}
            </Cta>
          </div>
          <p className="sb-contact">
            <a href="tel:+18886555267">(888) 655-5267</a>
            <span aria-hidden="true"> · </span>
            <a href="mailto:info@ongoweightloss.com">info@ongoweightloss.com</a>
          </p>
          <p className="sb-fine">
            {t.sidebar.fine}
          </p>
        </div>
      </div>
    </>
  );
}
