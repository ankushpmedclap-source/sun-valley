import { ONBOARD_URL } from "../lib/onboard";
export default function Footer() {
  return (
    <footer>
      <div className="f-top">
        <div className="f-brand">
          <a href="#" className="logo" aria-label="Ongo Weight Loss home">
            <img
              src="/images/ongo-main-logo.svg"
              alt="Ongo Weight Loss"
              width={112}
              height={64}
            />
          </a>
          <p>
            Ongo Weight Loss, LLC connects eligible patients with U.S.-licensed
            doctors and pharmacies for prescription-based GLP-1 weight loss.
          </p>
          <div className="f-contact">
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
        <div className="f-col">
          <h4>For you</h4>
          <a href="#how">How it works</a>
          <a href={ONBOARD_URL}>Am I eligible?</a>
          <a href="#doctors">Our doctors</a>
          <a href="#plans">Pricing</a>
          <a href="#">Locations</a>
          <a href="#">Blog</a>
        </div>
        <div className="f-col">
          <h4>Company</h4>
          <a href="#">About Ongo</a>
          <a href="#">Editorial team</a>
          <a href="#">Editorial policy</a>
          <a href="#">Quality &amp; safety</a>
          <a href="#">Contact us</a>
        </div>
        <div className="f-col">
          <h4>Legal</h4>
          <a href="#">Terms of use</a>
          <a href="#">Privacy policy</a>
          <a href="#">Refund &amp; cancellation</a>
          <a href="#">Telehealth consent</a>
        </div>
      </div>
      <div className="f-band">
        <div className="f-tag">
          Start low. <span>Go steady.</span>
        </div>
        <a
          className="legit"
          href="https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F"
          target="_blank"
          rel="noopener"
        >
          <i>✓</i>LegitScript certified · Verify
        </a>
      </div>
      <div className="f-legal">
        <p>
          Prescription treatments are available only after evaluation by a
          licensed healthcare provider and are not guaranteed. Compounded
          semaglutide and tirzepatide are prepared by state-licensed 503A
          pharmacies, are not FDA-approved, and may differ from approved
          products. Do not use with a personal or family history of medullary
          thyroid carcinoma or MEN 2. Services are available only where the
          treating provider is licensed. Individual results vary. Not for
          emergencies, call 911.
        </p>
        <span>© 2026 Ongo Weight Loss, LLC</span>
      </div>
    </footer>
  );
}
