"use client";

import { useDict } from "./DictProvider";
// "How much would you like to lose?" chips, used in the hero and the FAQ card.
// Stable ids; the visible labels come from goals.options in the same order
export const GOALS = ["10–20 lbs", "20–50 lbs", "50+ lbs", "Not sure"];

export default function GoalOptions({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (goal: string) => void;
  className: string;
}) {
  const t = useDict();
  return (
    <div className={className} role="radiogroup" aria-label={t.goals.label} data-interest data-goal={value}>
      {GOALS.map((goal, i) => (
        <button
          key={goal}
          type="button"
          role="radio"
          aria-checked={value === goal}
          className={`opt${value === goal ? " on" : ""}`}
          onClick={() => onChange(goal)}
        >
          {t.goals.options[i]}
        </button>
      ))}
    </div>
  );
}
