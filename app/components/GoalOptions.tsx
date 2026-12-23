// "How much would you like to lose?" chips, used in the hero and the FAQ card.
const GOALS = ["10–20 lbs", "20–50 lbs", "50+ lbs", "Not sure"];

export default function GoalOptions({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (goal: string) => void;
  className: string;
}) {
  return (
    <div className={className} role="radiogroup" aria-label="Weight loss goal" data-interest data-goal={value}>
      {GOALS.map((goal) => (
        <button
          key={goal}
          type="button"
          role="radio"
          aria-checked={value === goal}
          className={`opt${value === goal ? " on" : ""}`}
          onClick={() => onChange(goal)}
        >
          {goal}
        </button>
      ))}
    </div>
  );
}
