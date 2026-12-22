"use client";

import { useState } from "react";
import SectionHeading from "./SectionHeading";
import GoalOptions from "./GoalOptions";

const FAQS = [
  {
    q: "How does Ongo work?",
    a: "Complete a short online assessment, talk to a licensed doctor by video or phone, and if eligible, your medication ships to your door. Your care team checks in as you go.",
    open: true,
  },
  {
    q: "Am I eligible for GLP-1 treatment?",
    a: "Eligibility is decided individually by a licensed provider after reviewing your health history. A prescription is never guaranteed.",
  },
  {
    q: "Do I need insurance?",
    a: "No. Ongo is self-pay, and you'll see your costs before you commit.",
  },
  {
    q: "Are compounded semaglutide and tirzepatide FDA-approved?",
    a: "No. They're prepared by state-licensed 503A pharmacies, are not FDA-approved, and may differ from approved products.",
  },
  {
    q: "Do I need lab work?",
    a: "Your provider may ask for recent labs. We'll guide you on exactly what's needed.",
  },
  {
    q: "How is my medication shipped?",
    a: "From a licensed U.S. pharmacy in discreet, temperature-conscious packaging, with tracking. Most orders arrive within 72 hours of shipment.",
  },
];

export default function FaqSection() {
  const [selectedGoal, setSelectedGoal] = useState("20–50 lbs");

  return (
    <section className="faqs" id="faq">
      <div className="wrap">
        <div className="faq-grid">
          <div className="rv">
            <SectionHeading align="left" title="Questions," accent="answered honestly." />
            <div className="acc">
              {FAQS.map((item) => (
                <details key={item.q} open={item.open}>
                  <summary>
                    {item.q}
                    <i />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <a href="#" className="faq-more">
              See all FAQs →
            </a>
          </div>

          <aside className="cta-card rv">
            <svg className="mini" viewBox="0 0 300 160" aria-hidden="true">
              <path
                d="M20 150 A130 130 0 0 1 280 150"
                fill="none"
                stroke="rgba(255,255,255,.25)"
                strokeWidth="2"
              />
              <path
                d="M20 150 A130 130 0 0 1 230 60"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="230" cy="60" r="12" fill="rgba(255,255,255,.3)" />
              <circle cx="230" cy="60" r="5" fill="#fff" />
            </svg>
            <h3>
              Your journey
              <br />
              starts with you.
            </h3>
            <span className="goal-q">How much would you like to lose?</span>
            <GoalOptions className="opts" value={selectedGoal} onChange={setSelectedGoal} />
            <a href="#" className="btn btn-ink">
              See if I&apos;m eligible →
            </a>
            <div className="cta-trust">
              <span>Licensed providers</span>
              <span>Ships nationwide</span>
              <span>No insurance</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
