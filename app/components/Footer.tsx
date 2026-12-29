"use client";

import { useDict } from "./DictProvider";
import LangToggle from "./LangToggle";
import Newsletter from "./Newsletter";
import { ONBOARD_URL } from "../lib/onboard";

const LEGITSCRIPT = "https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F";

export default function Footer() {
  const t = useDict();
  const f = t.footer;
  const tr = t.trust;
  // the same facts and seals as the trust bar near the top of the page
  const seals = [
    { key: "legit", img: "/images/badges/legitscript.png", ...tr.legit, href: LEGITSCRIPT },
    { key: "pharmacy", img: "/images/badges/pharmacy-503a.png", ...tr.pharmacy },
    { key: "hipaa", img: "/images/badges/hipaa.png", ...tr.hipaa },
    { key: "states", img: "", ...tr.states },
  ];

  return (
    <footer className="fz">
      <div className="wrap">
        <div className="fz-news">
          <Newsletter />
        </div>

        <ul className="fz-seals">
          {seals.map((seal) => {
            const body = (
              <>
                <span className="fz-seal" aria-hidden="true">
                  {seal.img ? <img src={seal.img} alt="" loading="lazy" /> : "50"}
                </span>
                <span>
                  <b>{seal.label}</b>
                  <small>{seal.sublabel}</small>
                </span>
              </>
            );
            return (
              <li key={seal.key} className={`fz-${seal.key}`}>
                {"href" in seal ? (
                  <a href={seal.href} target="_blank" rel="noopener">
                    {body}
                  </a>
                ) : (
                  <div>{body}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="fz-main">
          <div className="fz-brand">
            <a href="#" className="logo" aria-label={t.common.homeLabel}>
              <img src="/images/ongo-main-logo.svg" alt="Ongo Weight Loss" width={112} height={64} />
            </a>
            <p>{f.about}</p>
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
          <nav>
            <h3>{f.forYou}</h3>
            <a href="#how">{f.how}</a>
            <a href={ONBOARD_URL}>{f.eligible}</a>
            <a href="#doctors">{f.doctors}</a>
            <a href="#plans">{f.pricing}</a>
            <a href="#">{f.locations}</a>
            <a href="#">{f.blog}</a>
          </nav>
          <nav>
            <h3>{f.company}</h3>
            <a href="#">{f.aboutOngo}</a>
            <a href="#">{f.editorialTeam}</a>
            <a href="#">{f.editorialPolicy}</a>
            <a href="#">{f.quality}</a>
            <a href="#">{f.contact}</a>
          </nav>
          <nav>
            <h3>{f.legalHeading}</h3>
            <a href="#">{f.terms}</a>
            <a href="#">{f.privacy}</a>
            <a href="#">{f.refund}</a>
            <a href="#">{f.consent}</a>
          </nav>
          <div className="fz-call">
            <h3>{f.call}</h3>
            <a className="fz-phone" href="tel:+18886555267">
              (888) 655-5267
            </a>
            <a href="mailto:info@ongoweightloss.com">info@ongoweightloss.com</a>
            <span>8 The Green, Ste A, Dover, DE 19901</span>
          </div>
        </div>

        <div className="fz-row">
          <span>© 2026 Ongo Weight Loss, LLC</span>
          <a
            href="https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F"
            target="_blank"
            rel="noopener"
          >
            ✓ {f.legit}
          </a>
          <LangToggle />
        </div>
        <p className="fz-legal">{f.legal}</p>
      </div>
    </footer>
  );
}
