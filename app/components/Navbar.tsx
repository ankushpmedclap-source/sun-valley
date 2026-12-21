"use client";

import { useCallback, useRef, useState } from "react";
import SidebarMenu from "./SidebarMenu";

const MENU_ID = "site-menu";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="announce">
        Doctor visits now available in all 50 states{" "}
        <a href="#">Start now →</a>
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
          <div className="nav-r">
            <a href="#" className="hide-m">
              Log in
            </a>
            <a
              href="#"
              className="btn btn-ink"
              style={{ padding: "10px 16px", fontSize: "13px" }}
            >
              Get started
            </a>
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
