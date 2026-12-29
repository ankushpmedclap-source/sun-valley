"use client";

import { useDict } from "./DictProvider";
import { useCallback, useEffect, useRef, useState } from "react";
import NavLinks from "./NavLinks";
import LangToggle from "./LangToggle";
import SidebarMenu from "./SidebarMenu";
import { ONBOARD_URL } from "../lib/onboard";
import Cta from "./Cta";

const MENU_ID = "site-menu";
// Sidebar menu is hidden for now; set to true to bring back the Menu button
const SHOW_MENU = false;

export default function Navbar() {
  const t = useDict();
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  // The header is stuck once the bar above it has scrolled away
  const [stuck, setStuck] = useState(false);
  const announceRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const check = () => setStuck(window.scrollY >= (announceRef.current?.offsetHeight ?? 0));
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <>
      <div className="announce" ref={announceRef}>
        <div className="wrap">
          <p><span className="ac-dot" aria-hidden="true" />{t.announce.text}</p>
          <ul className="announce-contact">
            <li>
              <a href="tel:+18886555267">
                <span className="ac-ico" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
                  </svg>
                </span>
                <span className="ac-text">
                  <span className="ac-label">{t.announce.call}</span> <b>+1 (888) 655-5267</b>
                </span>
              </a>
            </li>
            <li>
              <a href="mailto:info@ongoweightloss.com">
                <span className="ac-ico" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </span>
                <span className="ac-text">
                  <span className="ac-label">{t.announce.email}</span> <b>info@ongoweightloss.com</b>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <nav>
        <div className="wrap">
          <a href="#" className="logo" aria-label={t.common.homeLabel}>
            <img
              src="/images/ongo-main-logo.svg"
              alt="Ongo Weight Loss"
              width={112}
              height={64}
            />
          </a>
          <NavLinks />
          <div className="nav-r">
            <a className={stuck ? "nav-call on" : "nav-call"} href="tel:+18886555267" aria-label={`${t.announce.call} +1 (888) 655-5267`} title="+1 (888) 655-5267">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
              </svg>
            </a>
            <LangToggle />
            {/* Swap these hrefs for the real login and signup routes once they exist */}
            <Cta href="#" variant="secondary">
              {t.common.logIn}
            </Cta>
            <Cta href={ONBOARD_URL} meter>
              {t.common.getStarted}
            </Cta>
            {SHOW_MENU && (
              <button
                type="button"
                className="burger"
                ref={burgerRef}
                aria-label="Menu"
                aria-expanded={open}
                aria-controls={MENU_ID}
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
              >
                <span className="burger-t">Menu</span>
                <span className="burger-i" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {SHOW_MENU && (
        <SidebarMenu id={MENU_ID} open={open} onClose={close} returnFocusRef={burgerRef} />
      )}
    </>
  );
}
