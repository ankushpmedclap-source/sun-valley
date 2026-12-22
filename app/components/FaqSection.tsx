import SectionHeading from "./SectionHeading";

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

          <div
            className="faq-photo rv"
            role="img"
            aria-label="A woman enjoying an active, healthy day"
          />
        </div>
      </div>
    </section>
  );
}
