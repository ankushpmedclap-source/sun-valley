"use client";

import Image from "next/image";
import { useDict, fill } from "./DictProvider";
import SectionHeading from "./SectionHeading";

const AUTHOR = "Dr. Benjamin Krasne";
const BLOG_URL = "/blog/";

// This project has no blog data, so the four articles live here. The first one is the featured card.
// Titles stay exactly as published; topic and alt text are in blog.cards.<id> in the dictionaries.
const ARTICLES = [
  {
    id: "glp1",
    title: "What are GLP-1 Medications and How Do They Support Weight Loss?",
    href: "/blog/glp-1/how-glp-1-works-for-weight-loss/",
    cover: "/images/blog/glp-1-medications.webp",
    position: "42% 60%",
  },
  {
    id: "semaglutide",
    title: "How Semaglutide Works for Weight Loss: Benefits, Dosage, Side Effects & More",
    href: "/blog/semaglutide/semaglutide-for-weight-loss/",
    cover: "/images/blog/semaglutide.webp",
    position: "50% 50%",
  },
  {
    id: "safety",
    title: "Why Does Pregnancy Disqualify You From GLP-1 Weight Loss?",
    href: "/blog/glp-1/why-does-pregnancy-disqualify-you-from-glp-1-weight-loss/",
    cover: "/images/blog/glp-1-pregnancy.webp",
    position: "50% 50%",
  },
  {
    id: "tirzepatide",
    title: "Tirzepatide Dosing Guide: Vial Sizes, Weekly Doses, Titration & How to Measure Your Dose",
    href: "/blog/tirzepatide/tirzepatide-dosing-guide/",
    cover: "/images/blog/tirzepatide-dosing.webp",
    position: "70% 45%",
  },
] as const;

// Keeps "GLP-1" from breaking across two lines
const keepTogether = (text: string) =>
  text.split("GLP-1").flatMap((part, i) =>
    i === 0 ? [part] : [<span key={i} className="nowrap">GLP-1</span>, part],
  );

function ArticleCard({
  article,
  variant,
}: {
  article: (typeof ARTICLES)[number];
  variant: "featured" | "compact";
}) {
  const t = useDict().blog;
  const copy = t.cards[article.id];
  const featured = variant === "featured";

  return (
    <a href={article.href} className={`post post-${variant} rv`}>
      <span className="post-photo">
        <Image
          src={article.cover}
          alt={copy.alt}
          fill
          sizes={featured ? "(max-width: 860px) 100vw, 640px" : "(max-width: 860px) 130px, 260px"}
          loading="lazy"
          style={{ objectFit: "cover", objectPosition: article.position }}
        />
        {featured && <span className="hx-tag post-pill">{t.startHere}</span>}
      </span>
      <span className="post-text">
        <span className="post-topic">{copy.topic}</span>
        <h3 lang="en">{keepTogether(article.title)}</h3>
        <span className="post-by">{fill(t.by, { name: AUTHOR })}</span>
      </span>
    </a>
  );
}

export default function BlogSection() {
  const t = useDict().blog;
  const [featured, ...rest] = ARTICLES;

  return (
    <section className="blog" id="blog">
      <div className="wrap">
        <div className="blog-head">
          <SectionHeading align="left" title={t.title} accent={t.accent} />
          {/* The blog is served outside this app, so this is a full page load */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href={BLOG_URL} className="btn btn-outline">
            {t.all} <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="blog-grid">
          <ArticleCard article={featured} variant="featured" />
          <div className="blog-list">
            {rest.map((article) => (
              <ArticleCard key={article.id} article={article} variant="compact" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
