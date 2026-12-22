import SectionHeading from "./SectionHeading";

// Hunger across one day, with and without care (an illustration, not patient data)
const WITHOUT =
  "M0 118C55 112 90 66 130 56C158 62 162 168 205 176C285 178 345 58 420 40C450 48 452 164 498 172C578 176 638 46 710 30C740 40 744 150 772 160C784 160 792 154 800 146";
const WITH =
  "M0 164C55 162 90 138 130 132C165 138 175 186 225 190C300 190 350 144 420 136C455 142 465 184 518 188C592 188 645 138 710 130C748 136 755 178 800 180";

const MEALS = [
  { name: "Breakfast", time: "8 am", at: 130 },
  { name: "Lunch", time: "1 pm", at: 420 },
  { name: "Dinner", time: "7 pm", at: 710 },
];

export default function WillpowerSection() {
  return (
    <section className="wp" id="willpower">
      <div className="wrap wp-in">
        <SectionHeading
          title="Willpower was never the problem."
          accent="Your hormones were."
          sub="GLP-1 care helps you stay full for longer, so hunger stays quieter."
        />

        <figure className="wp-card rv">
          <figcaption>
            <b>Your hunger through a day</b>
            <span className="wp-key without">Without care</span>
            <span className="wp-key with">With GLP-1 care</span>
          </figcaption>

          <div className="wp-plot">
            <div className="wp-axis" aria-hidden="true">
              <span>Very hungry</span>
              <span>Satisfied</span>
              <span>Full</span>
            </div>

            <div>
              <div className="wp-chart">
                <svg
                  viewBox="0 0 800 220"
                  preserveAspectRatio="none"
                  fill="none"
                  role="img"
                  aria-label="Without care, hunger climbs sharply before each meal. With GLP-1 care, it rises only gently."
                >
                  <defs>
                    <linearGradient id="wpO" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#E8783C" stopOpacity=".2" />
                      <stop offset="1" stopColor="#E8783C" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="wpG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset=".4" stopColor="#3C7A62" stopOpacity=".24" />
                      <stop offset="1" stopColor="#3C7A62" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[30, 110, 190].map((y) => (
                    <path key={y} className="grid" d={`M0 ${y}H800`} />
                  ))}
                  {MEALS.map((m) => (
                    <path key={m.name} className="meal" d={`M${m.at} 0V220`} />
                  ))}
                  <g className="draw">
                    <path d={`${WITHOUT}V220H0Z`} fill="url(#wpO)" />
                    <path d={`${WITH}V220H0Z`} fill="url(#wpG)" />
                    <path className="without" d={WITHOUT} />
                    <path className="with" d={WITH} />
                  </g>
                </svg>
                {/* lunchtime comparison: left = 420 / 800, top = y / 220 */}
                <span className="wp-pin without" style={{ left: "52.5%", top: "18.2%" }}>
                  <em>Intense hunger</em>
                </span>
                <span className="wp-pin with" style={{ left: "52.5%", top: "61.8%" }}>
                  <em>Manageable</em>
                </span>
              </div>

              <div className="wp-meals" aria-hidden="true">
                {MEALS.map((m) => (
                  <span key={m.name} style={{ left: `${m.at / 8}%` }}>
                    <b>{m.name}</b>
                    {m.time}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </figure>

        <a href="#plans" className="btn btn-ink">
          See if I’m eligible <span aria-hidden="true">→</span>
        </a>
        <p className="wp-fine">
          Illustration only. Results vary. Prescription only if eligible. Compounded medications are not
          FDA-approved.
        </p>
      </div>
    </section>
  );
}
