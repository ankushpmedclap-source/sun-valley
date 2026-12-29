"use client";

import Image from "next/image";
import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import CountUp from "./CountUp";
import { useDict } from "./DictProvider";
import Cta from "./Cta";

const LEGITSCRIPT = "https://www.legitscript.com/websites/?checker_keywords=https%3A%2F%2Fongoweightloss.com%2F";

// each item arrives a beat after the one before it
const step = (i: number) => ({ "--reveal-delay": `${i * 110}ms`, "--i": i }) as CSSProperties;

type Item = { key: string; mark: ReactNode; title: string; note: string; more: string; link?: { href: string; text: string } };

// One card of five facts. Tapping one opens a plain explanation under the row.
export default function TrustBar() {
  const t = useDict();
  const tr = t.trust;
  const [open, setOpen] = useState<string | null>(null);

  // the number in a label is shown in the circle, the rest of its words as the title
  const fact = (key: "online" | "states", more: string, link?: Item["link"]): Item => {
    const { label, sublabel } = tr[key];
    const [, before = "", number = label, after = ""] = label.match(/^(.*?)(\d[\d.,]*%?)(.*)$/) ?? [];
    return { key, mark: <CountUp value={number} />, title: `${before} ${after}`.trim(), note: sublabel, more, link };
  };

  const items: Item[] = [
    fact("online", tr.more.online),
    fact("states", tr.more.states, { href: "#doctors", text: tr.seeDoctors }),
    {
      key: "legit",
      mark: <Image src="/images/badges/legitscript.png" alt="" width={60} height={64} />,
      title: tr.legit.label,
      note: tr.legit.sublabel,
      more: tr.more.legit,
      link: { href: LEGITSCRIPT, text: tr.verify },
    },
    {
      key: "pharmacy",
      mark: <Image className="round" src="/images/badges/pharmacy-503a.png" alt="" width={72} height={72} />,
      title: tr.pharmacy.label,
      note: tr.pharmacy.sublabel,
      more: tr.more.pharmacy,
    },
    {
      key: "hipaa",
      mark: <Image src="/images/badges/hipaa.png" alt="" width={74} height={39} />,
      title: tr.hipaa.label,
      note: tr.hipaa.sublabel,
      more: tr.more.hipaa,
    },
  ];
  const shown = items.find((item) => item.key === open);

  return (
    <section className="trust" aria-label={tr.label}>
      <div className="wrap">
        <div className="tr-card" data-reveal onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
          <ul className="tr-facts">
            {items.map((item, i) => (
              <li key={item.key} style={step(i)}>
                <button
                  type="button"
                  aria-expanded={open === item.key}
                  aria-controls="tr-more"
                  onClick={() => setOpen(open === item.key ? null : item.key)}
                >
                  <span className="tr-mark">{item.mark}</span>
                  <b>{item.title}</b>
                  <small>{item.note}</small>
                  <span className="tr-plus" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div id="tr-more" aria-live="polite">
            {shown ? (
              <div className="tr-more" key={shown.key}>
                <p>{shown.more}</p>
                {shown.link && (
                  <Cta
                    variant="secondary"
                    href={shown.link.href}
                    {...(shown.link.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
>
                    {shown.link.text}
                  </Cta>
                )}
              </div>
            ) : (
              <p className="tr-hint">{tr.hint}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
