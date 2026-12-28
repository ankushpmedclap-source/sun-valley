// Shared section heading: one size, weight and two-tone colour across the homepage.
export default function SectionHeading({
  title,
  accent,
  sub,
  align = "center",
}: {
  title: string;
  accent: string;
  sub?: string;
  align?: "center" | "left";
}) {
  return (
    <header data-reveal="group" className={`sh${align === "center" ? " center" : ""}`}>
      <h2 className="sec-title">
        {title} <span>{accent}</span>
      </h2>
      {sub && <p className="sh-sub">{sub}</p>}
    </header>
  );
}
