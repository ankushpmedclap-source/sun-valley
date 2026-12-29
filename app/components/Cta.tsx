import type { ComponentPropsWithRef } from "react";
import GaugeIcon from "./GaugeIcon";

// One component for every call-to-action on the site. It only adds the classes;
// hover, focus, press and meter styles all live in one block in globals.css.
const LOOK = {
  primary: "btn-ink", // solid black
  secondary: "btn-outline", // outlined, on light backgrounds
  light: "btn-white", // solid white, on the coloured treatment cards
  line: "btn-line", // outlined, on dark backgrounds
} as const;

type Own = {
  variant?: keyof typeof LOOK;
  /** a primary (solid black) button whose colour comes from its section, as on the treatment cards */
  solid?: boolean;
  /** adds the dial at the end of the button */
  meter?: boolean;
  /** keep only the given className, for a button that has its own shape (side menu) */
  bare?: boolean;
};

type Props = Own &
  (({ href: string } & ComponentPropsWithRef<"a">) | ({ href?: undefined } & ComponentPropsWithRef<"button">));

export default function Cta({ variant = "primary", solid, meter, bare, className, children, ...rest }: Props) {
  const classes = [!bare && `btn ${LOOK[variant]}`, "cta-btn", meter && "gauge-btn", className]
    .filter(Boolean)
    .join(" ");
  const shared = { className: classes, "data-cta": variant === "primary" || solid ? "primary" : "secondary" };
  const content = (
    <>
      {children}
      {meter && <GaugeIcon />}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <a {...(rest as ComponentPropsWithRef<"a">)} {...shared}>
        {content}
      </a>
    );
  }
  return (
    <button {...(rest as ComponentPropsWithRef<"button">)} {...shared}>
      {content}
    </button>
  );
}
