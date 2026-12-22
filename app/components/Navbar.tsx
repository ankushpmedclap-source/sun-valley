"use client";

import { useCallback, useRef, useState } from "react";
import NavLinks from "./NavLinks";
import SidebarMenu from "./SidebarMenu";

const MENU_ID = "site-menu";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="announce">
        <div className="wrap">
          <p>Doctor visits now available in all 50 states</p>
          <div className="announce-ctas">
            <a href="mailto:info@ongoweightloss.com" className="btn btn-outline">
              Contact us
            </a>
            <a href="#" className="btn btn-ink">
              Start now <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <nav>
        <div className="wrap">
          <a href="#" className="logo" aria-label="Ongo Weight Loss home">
            <img
              src="/images/ongo-main-logo.svg"
              alt="Ongo Weight Loss"
              width={112}
              height={64}
            />
          </a>
          <NavLinks />
          <div className="nav-r">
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
          </div>
        </div>
      </nav>

      <SidebarMenu id={MENU_ID} open={open} onClose={close} returnFocusRef={burgerRef} />
    </>
  );
}
