"use client";

import Image from "next/image";
import { useDict } from "./DictProvider";

const LEGITSCRIPT = "https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F";

// Deliberately no cards: two facts and three badges in one open line
export default function TrustBar() {
  const t = useDict();
  const { online, states, pharmacy, hipaa } = t.trust;

  // The first number in a label is shown large, with the rest of its words underneath
  const facts = [online, states].map(({ label, sublabel }) => {
    const [, before = "", number = label, after = ""] = label.match(/^(.*?)(\d[\d.,]*%?)(.*)$/) ?? [];
    return { number, words: `${before} ${after}`.trim(), note: sublabel };
  });

  return (
    <section className="trust" aria-label={t.trust.label}>
      <ul className="wrap tr-facts rv">
        {facts.map((f) => (
          <li key={f.number}>
            <strong>{f.number}</strong>
            <span>{f.words}</span>
            <small>{f.note}</small>
          </li>
        ))}
        <li>
          <a href={LEGITSCRIPT} target="_blank" rel="noopener noreferrer">
            <Image src="/images/badges/legitscript.png" alt={t.footer.legit} width={82} height={88} />
            <span className="tr-check">{t.footer.legit.split("·").pop()?.trim()} ↗</span>
          </a>
        </li>
        <li>
          <Image src="/images/badges/pharmacy-503a.png" alt={pharmacy.label} width={89} height={88} />
          <small>{pharmacy.label}</small>
        </li>
        <li>
          <Image src="/images/badges/hipaa.png" alt={hipaa.label} width={130} height={68} className="tr-hipaa" />
          <small>{hipaa.sublabel}</small>
        </li>
      </ul>
    </section>
  );
}
