import { Fragment } from "react";
import history from "../../data/national/2026-12-29/gdp-history.json";
import data from "../../data/national/2026-12-29/summary.json";
import sources from "../../data/national/2026-12-29/sources.json";
import { indicatorLabels, indicators, link, placeView, type Indicator, type View } from "../atlas";
import GDPHistory from "./GDPHistory";

const { gdp, prices, earnings } = sources;

function Evidence({ id }: { id: Indicator }) {
  const { prior, current } = data[id];
  const source = id === "gdp" ? gdp : id === "cpi" ? prices : earnings;
  return (
    <div className="nationalEvidence" id="evidence">
      {id === "gdp" ? (
        <>
          <p>Real gross domestic product measures US output after adjusting for price changes.
            It rose from {prior} to {current} billion chained dollars between Q3 2025 and Q3 2026.</p>
          <p>At current prices, Q3 2026 GDP was <strong>${data.nominalTrillions} trillion</strong>.
            Both series use seasonally adjusted annual rates and may be revised. Growth compares the same quarter a year apart.</p>
          <a href={gdp.release}>BEA · {gdp.estimate}</a> · {" "}
          <a href={gdp.url}>Quarterly data · {gdp.real.series} (real) and {gdp.nominal.series} (nominal)</a>
        </>
      ) : id === "cpi" ? (
        <>
          <p>The Consumer Price Index for All Urban Consumers (CPI-U) tracks prices of goods and services.
            From November 2025 to November 2026, the all-items US city average rose from {prior} to {current} (1982–84 = 100).
            BLS does not seasonally adjust this series. It generally revises it only for corrections.</p>
          <a href={prices.url}>BLS · CPI Table 1 · {prices.series}</a>
        </>
      ) : (
        <>
          <p>Average hourly earnings for all employees on private nonfarm payrolls rose from ${prior} in November 2025 to ${current} in November 2026,
            seasonally adjusted. November 2026 is preliminary. This average can change with the mix of jobs
            and does not measure purchasing power.</p>
          <a href={earnings.url}>BLS · Employment Situation Table B-3 · {earnings.series}</a>
        </>
      )}
      {" "}· Published <time>{source.published}</time>
      {id === "gdp" && <GDPHistory heading="h2" years={history.years} rates={history.rates} />}
    </div>
  );
}

export default function National({ selected, map, gdpYear, sector }: { selected?: Indicator; map?: View["map"]; gdpYear?: number; sector?: View["sector"] }) {
  return (
    <section className="nationalPanel" aria-label="US changes from a year earlier">
      <div className="indicatorGrid">
        {indicators.map((id) => {
          const active = selected === id;
          return (
            <Fragment key={id}>
            <a id={id} aria-expanded={active}
              aria-controls={active ? "evidence" : undefined}
              href={link({ ...placeView(), map, gdpYear, sector, indicator: active ? undefined : id })}>
              <strong>{indicatorLabels[id]}</strong>
              <b>+{data[id].percent}%</b>
              <span>{id === "gdp" ? "Q3 2025 – Q3 2026" : "Nov 2025 – Nov 2026"}
                {id === "earnings" && " · Preliminary"}</span>
              <span>{active ? "Hide details −" : "Details & source +"}</span>
            </a>
            {active && <Evidence id={id} />}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
