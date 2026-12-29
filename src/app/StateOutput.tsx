import { places } from "../atlas";
import data from "../../data/state-gdp/2026-12-23/summary.json";
import history from "../../data/state-gdp/2026-12-23/growth-history.json";

type StateGDP = (typeof data.places)[keyof typeof data.places];
const records: Partial<Record<string, StateGDP>> = data.places;
const histories: Partial<Record<string, number[]>> = history.places;
const { release, sectorCount } = data;

const decimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const growth = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const published = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
}).format(new Date(release.published));

function economySize(millions: number) {
  return millions >= 1_000_000
    ? `$${decimal.format(millions / 1_000_000)} trillion`
    : `$${decimal.format(millions / 1_000)} billion`;
}

function GrowthHistory({ code }: { code: string }) {
  const rates = histories[code];
  if (!rates) return null;
  const { years, axisLimit } = history;

  return (
    <div className="state-growth-history">
      <div>
        <h3>Real GDP growth over time</h3>
        <p>Each bar compares the third quarter with the same quarter a year earlier.</p>
      </div>
      <div>
        <div className="state-growth-row state-growth-axis" aria-hidden="true">
          <div><span>−{axisLimit}%</span><span>0%</span><span>+{axisLimit}%</span></div>
        </div>
        <ul className="state-growth-list" aria-label="Change in real GDP by year" role="list">
          {years.map((year, index) => {
            const rate = rates[index];
            return (
              <li className="state-growth-row" key={year}>
                <span>Q3 {year}</span>
                <span className="state-growth-track" aria-hidden="true">
                  <span
                    className={rate < 0 ? "state-growth-loss" : "state-growth-gain"}
                    style={{ width: `${50 * Math.abs(rate) / axisLimit}%` }}
                  />
                </span>
                <strong>{growth.format(rate / 100)}</strong>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function StateOutput({ code }: { code: string }) {
  const stats = records[code];
  return (
    <section className="state-output" aria-labelledby="state-output">
      <h2 id="state-output" tabIndex={-1}>Economic output in {places[code].name}</h2>
      {stats ? (
        <div className="state-output-grid">
          <dl className="gdp-figures">
            <div>
              <dt>Real GDP growth</dt>
              <dd><strong>{growth.format(stats.realGrowth / 100)}</strong></dd>
              <dd>{release.priorQuarter} to {release.quarter}, adjusted for price changes</dd>
            </div>
            <div>
              <dt>GDP at current prices</dt>
              <dd><strong>{economySize(stats.nominalMillions)}</strong></dd>
              <dd>{release.quarter}, seasonally adjusted annual rate</dd>
            </div>
          </dl>
          <div className="output-industries">
            <h3>Largest disclosed industries</h3>
            <p>Share of GDP in {release.quarter}</p>
            {stats.industries.length ? (
              <ol role="list">
                {stats.industries.map(({name, share}) => (
                  <li key={name}>
                    <div><span>{name}</span><strong>{decimal.format(share)}%</strong></div>
                    <span className="output-bar" aria-hidden="true">
                      <span style={{ width: `${Math.max(0, Math.min(share, 100))}%` }} />
                    </span>
                  </li>
                ))}
              </ol>
            ) : <p>Industry shares are unavailable for this quarter.</p>}
            {stats.withheld > 0 && <p>BEA withheld {stats.withheld} of {sectorCount} industry figures.</p>}
          </div>
        </div>
      ) : <p>GDP figures are unavailable for this place.</p>}
      {stats && <GrowthHistory code={code} />}
      <details>
        <summary>Source and methods · BEA, <time dateTime={release.published}>{published}</time></summary>
        <p>GDP measures the value created by producers in a place. Real growth compares the same quarter a year apart. The annual rate expresses the quarter’s economic size at a yearly pace.</p>
        <p>Industry shares divide current-dollar value added by total GDP. Employment shares below count private jobs. BEA may revise these estimates.</p>
        <p><a href={release.url}>BEA release</a> · <a href={release.archive}>Quarterly data (SQGDP1 and SQGDP2)</a></p>
      </details>
    </section>
  );
}
