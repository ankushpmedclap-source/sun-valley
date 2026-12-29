"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useDict, fill } from "./DictProvider";
import Cta from "./Cta";

const BLOG_URL = "/blog/";

// This project has no blog data, so the articles live here. The first one is the large card.
// Titles, summaries and dates are as published on the blog; category and alt text are in blog.cards.<id>.
const ARTICLES = [
  {
    id: "glp1",
    title: "What are GLP-1 Medications and How Do They Support Weight Loss?",
    summary: "See how GLP-1 medications affect hunger, fullness, digestion, and blood sugar to support weight loss alongside healthy habits.",
    date: "2026-09-29",
    href: "/blog/glp-1/how-glp-1-works-for-weight-loss/",
    cover: "/images/blog/glp-1-medications.webp",
    position: "42% 60%",
  },
  {
    id: "semaglutide",
    title: "How Semaglutide Works for Weight Loss: Benefits, Dosage, Side Effects & More",
    date: "2026-10-15",
    href: "/blog/semaglutide/semaglutide-for-weight-loss/",
    cover: "/images/blog/semaglutide.webp",
    position: "50% 50%",
  },
  {
    id: "tirzepatide",
    title: "Tirzepatide Dosing Guide: Vial Sizes, Weekly Doses, Titration & How to Measure Your Dose",
    date: "2026-10-26",
    href: "/blog/tirzepatide/tirzepatide-dosing-guide/",
    cover: "/images/blog/tirzepatide-dosing.webp",
    position: "70% 45%",
  },
  {
    id: "bariatric",
    title: "How GLP-1s Help Manage Weight Regain After Bariatric Surgery",
    date: "2026-12-23",
    href: "/blog/glp-1/how-glp-1s-help-manage-weight-regain-after-bariatric-surgery/",
    cover: "/images/blog/glp-1-bariatric.webp",
    position: "8% 50%",
  },
  {
    id: "semaDosing",
    title: "Semaglutide Dosing Guide: Vial Sizes, Weekly Doses, Titration & How to Measure Your Dose",
    date: "2026-10-26",
    href: "/blog/semaglutide/semaglutide-dosing-guide/",
    cover: "/images/blog/semaglutide-dosing.webp",
    position: "50% 50%",
  },
  {
    id: "safety",
    title: "Why Does Pregnancy Disqualify You From GLP-1 Weight Loss?",
    date: "2026-12-21",
    href: "/blog/glp-1/why-does-pregnancy-disqualify-you-from-glp-1-weight-loss/",
    cover: "/images/blog/glp-1-pregnancy.webp",
    position: "50% 50%",
  },
] as const;

type Article = (typeof ARTICLES)[number];

// The medicine rows beside the main story (the main story already covers weight loss). Add an article to ARTICLES, then list its id here.
const CATEGORIES: { key: "weight" | "sema" | "tirz"; ids: Article["id"][] }[] = [
  { key: "sema", ids: ["semaglutide", "semaDosing"] },
  { key: "tirz", ids: ["tirzepatide"] },
];
// How long each article stays before the row moves on
const AUTO_MS = 3000;

// Keeps "GLP-1" from breaking across two lines
const keepTogether = (text: string) =>
  text.split("GLP-1").flatMap((part, i) =>
    i === 0 ? [part] : [<span key={i} className="nowrap">GLP-1</span>, part],
  );

function ArticleDate({ date }: { date: string }) {
  const t = useDict().blog;
  return (
    <time className="post-date" dateTime={date}>
      {new Date(date).toLocaleDateString(t.locale, { dateStyle: "long", timeZone: "UTC" })}
    </time>
  );
}

// The main story: its picture fills the card and the title sits on it
function LeadCard({ article }: { article: (typeof ARTICLES)[0] }) {
  const t = useDict().blog;
  const copy = t.cards[article.id];

  return (
    <a href={article.href} className="lead">
      <span className="lead-pic">
        <Image
          src={article.cover}
          alt={copy.alt}
          fill
          sizes="(max-width: 900px) 100vw, 840px"
          loading="lazy"
          style={{ objectFit: "cover", objectPosition: article.position }}
        />
      </span>
      <span className="lead-text">
        <span className="cat cat-weight">{copy.topic}</span>
        <h3 lang="en">{keepTogether(article.title)}</h3>
        <span className="lead-meta">
          <ArticleDate date={article.date} />
        </span>
      </span>
    </a>
  );
}

// One category: its articles sit side by side, move on by themselves and can be swiped
function CategoryRow({ category, order }: { category: (typeof CATEGORIES)[number]; order: number }) {
  const t = useDict().blog;
  const name = t.categories[category.key];
  const list = category.ids.map((id) => ARTICLES.find((article) => article.id === id)!);
  const count = list.length;
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((i + count) % count) * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.6 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  // waits while someone points at it or is on one of its controls
  useEffect(() => {
    if (count < 2 || !visible || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the rows start a second apart, so they never all change together
    const wait = started.current ? AUTO_MS : AUTO_MS + order * 1000;
    const timer = window.setTimeout(() => {
      started.current = true;
      go(index + 1);
    }, wait);
    return () => window.clearTimeout(timer);
  });

  return (
    <div
      className="bcat"
      ref={box}
      role="group"
      aria-label={name}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {/* the name stays put while its stories move under it */}
      <span className={`cat cat-${category.key}`}>{name}</span>
      <div
        className="bcat-track"
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {list.map((article) => (
          <a key={article.id} href={article.href} className="bcat-slide">
            <span className="post-text">
              <h3 lang="en">{keepTogether(article.title)}</h3>
              <ArticleDate date={article.date} />
            </span>
            <span className="post-photo">
              <Image
                src={article.cover}
                alt={t.cards[article.id].alt}
                fill
                sizes="140px"
                loading="lazy"
                style={{ objectFit: "cover", objectPosition: article.position }}
              />
            </span>
          </a>
        ))}
      </div>
      {count > 1 && (
        <div className="bcat-dots">
          {list.map((article, i) => (
            <button
              key={article.id}
              type="button"
              className={i === index ? "on" : undefined}
              aria-current={i === index ? "true" : undefined}
              aria-label={fill(t.show, { n: i + 1, total: count, name })}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BlogSection() {
  const t = useDict().blog;

  return (
    <section className="blog" id="blog">
      <div className="wrap">
        <div className="blog-head">
          <header className="sh" data-reveal="group">
            <h2 className="sec-title">
              {t.title} <span>{t.accent}</span>
            </h2>
            <p className="sh-sub">{t.sub}</p>
          </header>
          {/* The blog is served outside this app, so this is a full page load */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <Cta href={BLOG_URL} data-reveal>
            {t.all}
          </Cta>
        </div>
        <div className="blog-grid" data-reveal="group">
          <LeadCard article={ARTICLES[0]} />
          <div className="blog-cats">
            {CATEGORIES.map((category, i) => (
              <CategoryRow key={category.key} category={category} order={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
