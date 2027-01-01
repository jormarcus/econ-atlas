import GDPHistory from "./GDPHistory";
import { places } from "../atlas";
import {
  formatGDPShare, formatRealGrowth, gdpHistory, gdpIndustryBreakdowns, gdpSectorNames,
  gdpYears, release, sectorCount, stateGDP, type GDPSector, type IndustryShare,
} from "../state-gdp";

const decimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const published = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
}).format(new Date(release.published));

function economySize(millions: number) {
  return millions >= 1_000_000
    ? `$${decimal.format(millions / 1_000_000)} trillion`
    : `$${decimal.format(millions / 1_000)} billion`;
}

function IndustryShares({ industries, label, selected }: { industries: IndustryShare[]; label: string; selected?: string }) {
  return (
    <ol aria-label={label} role="list">
      {industries.map(({ name, share }) => (
        <li key={name} {...(selected === name && { id: "state-output-sector", tabIndex: -1 })}>
          <div><span>{name}</span><strong>{formatGDPShare(share)}</strong></div>
          <span className="output-bar" aria-hidden="true">
            <span style={{ width: `${Math.max(0, Math.min(share, 100))}%` }} />
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function StateOutput({
  code,
  gdpYear,
  sector,
  sectorsOpen,
  toggleSectors,
}: {
  code: string;
  gdpYear?: number;
  sector?: GDPSector;
  sectorsOpen?: boolean;
  toggleSectors: () => void;
}) {
  const stats = stateGDP[code];
  const rates = gdpHistory[code];
  const breakdown = gdpIndustryBreakdowns[code];
  const selected = sector ? gdpSectorNames[sector] : undefined;
  return (
    <section className="state-output" aria-labelledby="state-output">
      <h2 id="state-output" tabIndex={-1}>Economic output in {places[code].name}</h2>
      {stats ? (
        <div className="state-output-grid">
          <dl className="gdp-figures">
            <div>
              <dt>Real GDP growth</dt>
              <dd><strong>{formatRealGrowth(stats.realGrowth)}</strong></dd>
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
              <IndustryShares industries={stats.industries} label="Largest disclosed GDP shares" selected={selected} />
            ) : <p>Industry shares are unavailable for this quarter.</p>}
            {stats.withheld > 0 && <p>BEA withheld {stats.withheld} of {sectorCount} industry figures.</p>}
          </div>
        </div>
      ) : <p>GDP figures are unavailable for this place.</p>}
      {stats && breakdown && (
        <details className="output-industries industry-breakdown" key={code} open={sectorsOpen}>
          <summary id="state-gdp-sectors" onClick={(event) => {
            event.preventDefault();
            toggleSectors();
          }}>
            {sectorsOpen ? "Hide" : "See"} the other {sectorCount - stats.industries.length} sectors
          </summary>
          <p>Share of current-dollar GDP in {release.quarter}. These shares measure output by industry.</p>
          {breakdown.industries.length > 0 && <IndustryShares industries={breakdown.industries} label="Additional published GDP shares" selected={selected} />}
          {breakdown.withheld.length > 0 && (
            <div className="withheld-industries">
              <h3>Figures withheld by BEA</h3>
              <ul>{breakdown.withheld.map((name) => (
                <li key={name} {...(selected === name && { id: "state-output-sector", tabIndex: -1 })}>
                  {name}{selected === name && " · Withheld by BEA"}
                </li>
              ))}</ul>
            </div>
          )}
        </details>
      )}
      {stats && rates && <GDPHistory heading="h3" years={gdpYears} rates={rates} selected={gdpYear} />}
      <details>
        <summary>Source and methods · BEA, <time dateTime={release.published}>{published}</time></summary>
        <p>GDP measures the value created by producers in a place. Real growth compares the same quarter a year apart. The annual rate expresses the quarter’s economic size at a yearly pace.</p>
        <p>Industry shares divide current-dollar value added by total GDP. Employment shares below count private jobs. BEA may revise these estimates.</p>
        <p><a href={release.url}>BEA release</a> · <a href={release.archive}>Quarterly data (SQGDP1 and SQGDP2)</a></p>
      </details>
    </section>
  );
}
