"use client";

import type { MouseEvent } from "react";
import { useDict, useLocale } from "./DictProvider";

const OPTIONS = [
  { lang: "en", label: "EN", name: "English", href: "/" },
  { lang: "es", label: "ES", name: "Español", href: "/es" },
] as const;

export default function LangToggle() {
  const t = useDict();
  const current = useLocale();

  // Land on the section the visitor is reading, not back at the top
  const keepPlace = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const section = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
      .filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 3)
      .pop();
    if (!section) return;
    e.preventDefault();
    window.location.assign(`${href}#${section.id}`);
  };

  return (
    <div className="lang" role="group" aria-label={t.nav.language}>
      {OPTIONS.map((o) => (
        <a
          key={o.lang}
          href={o.href}
          hrefLang={o.lang}
          lang={o.lang}
          title={o.name}
          aria-current={o.lang === current ? "true" : undefined}
          onClick={(e) => (o.lang === current ? e.preventDefault() : keepPlace(e, o.href))}
        >
          {o.label}
        </a>
      ))}
    </div>
  );
}
