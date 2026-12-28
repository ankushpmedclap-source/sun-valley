// Half-circle dial, shared by the BMI calculator and the Benefits carousel.
// Angles are in degrees: 0 is the left end, 180 the right end.

const point = (deg: number) => {
  const a = Math.PI - (deg * Math.PI) / 180;
  return `${(110 + 90 * Math.cos(a)).toFixed(2)} ${(110 - 90 * Math.sin(a)).toFixed(2)}`;
};

export default function Gauge({
  segments,
  needle,
}: {
  segments: { from: number; to: number; color: string }[];
  needle: number;
}) {
  return (
    <svg viewBox="0 0 220 125" fill="none" aria-hidden="true">
      {segments.map((s) => (
        <path key={s.from} d={`M ${point(s.from)} A 90 90 0 0 1 ${point(s.to)}`} stroke={s.color} strokeWidth="16" pathLength={1} />
      ))}
      <g className="bmi-needle" style={{ transform: `rotate(${needle}deg)` }}>
        <path d="M110 106 L40 110 L110 114 Z" fill="#141414" />
      </g>
      <circle cx="110" cy="110" r="8" fill="#141414" />
    </svg>
  );
}
