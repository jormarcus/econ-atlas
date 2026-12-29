import { axisLimit, formatRealGrowth } from "../state-gdp";

export default function GDPHistory({
  heading: Heading,
  years,
  rates,
  selected,
}: {
  heading: "h2" | "h3";
  years: readonly number[];
  rates: readonly number[];
  selected?: number;
}) {
  return (
    <div className="gdp-growth-history">
      <div>
        <Heading>Real GDP growth over time</Heading>
        <p>Each bar compares the third quarter with the same quarter a year earlier.</p>
      </div>
      <div>
        <div className="gdp-growth-row gdp-growth-axis" aria-hidden="true">
          <div><span>−{axisLimit}%</span><span>0%</span><span>+{axisLimit}%</span></div>
        </div>
        <ul className="gdp-growth-list" aria-label="Change in real GDP by year" role="list">
          {years.map((year, index) => {
            const rate = rates[index];
            return (
              <li
                className="gdp-growth-row"
                id={"gdp-year-" + year}
                aria-current={selected === year ? true : undefined}
                tabIndex={selected === year ? -1 : undefined}
                key={year}
              >
                <span>Q3 {year}</span>
                <span className="gdp-growth-track" aria-hidden="true">
                  <span
                    className={rate < 0 ? "gdp-growth-loss" : "gdp-growth-gain"}
                    style={{ width: `${50 * Math.abs(rate) / axisLimit}%` }}
                  />
                </span>
                <strong>{formatRealGrowth(rate)}</strong>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
