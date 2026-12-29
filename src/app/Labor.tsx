import { useState } from "react";
import {
  catalog,
  laborSources,
  link,
  places,
  placeView,
  review,
  states,
  supportsMapLayers,
  value,
  type View,
} from "../atlas";
import { formatRealGrowth, release, stateGDP } from "../state-gdp";

export function growth(code: string, date: View["edition"]) {
  const rate = value(code, "jobs", date);
  return Number.isFinite(rate)
    ? (rate > 0 ? "+" : "") + rate.toFixed(2) + "%"
    : "Unavailable";
}

export function shade(rate: number, band = 0.6) {
  if (!Number.isFinite(rate)) return "url(#missing)";
  if (!rate) return "#f5f7fb";
  const step = Math.min(2, Math.floor(Math.abs(rate) / band));
  return (
    rate < 0
      ? ["#ffb489", "#ef7740", "#bb4118"]
      : ["#94d8ed", "#388be3", "#124bb3"]
  )[step];
}

export function mapLayer(view: View) {
  const gdp = supportsMapLayers(view) && view.map === "gdp";
  const rateFor = (code: string) => gdp ? stateGDP[code]?.realGrowth ?? NaN : value(code, "jobs", view.edition);
  const jobMeasure = catalog(view.edition).measures.jobs;
  return {
    gdp,
    band: gdp ? 1.5 : 0.6,
    label: gdp ? "Real GDP growth" : "Nonfarm payroll growth",
    period: gdp ? `${release.priorQuarter} – ${release.quarter}` : view.edition === review ? "Nov 2025 – Nov 2026" : "Oct 2025 – Oct 2026",
    source: gdp ? release.url : jobMeasure.url,
    rateFor,
    reading: (code: string) => gdp ? formatRealGrowth(rateFor(code)) : growth(code, view.edition),
    destination: (code: string): View => ({
      ...placeView(code, view.edition),
      ...(gdp && { output: true }),
    }),
  };
}

export function Labor({ view }: { view: View }) {
  const { a, edition } = view;
  const national = a === "US";
  const revised = edition === review;
  const overview = national && revised;
  const name = national ? "the United States" : places[a].name;
  const { measures } = catalog(edition);
  const count = value(a, "count", edition);
  const delta = value(a, "unemployment", edition);
  const rate = (code: string, suffix: string) => {
    const n = value(code, "unemployment" + suffix, edition);
    return Number.isFinite(n) ? n.toFixed(1) + "%" : "unavailable";
  };
  const source = (id: string, code = a) =>
    (code === "US" && laborSources(id, edition)?.url) || measures[id].url;
  return (
    <div className="intro">
      <small>
        {national ? "National overview" : "State profile · " + a} ·{" "}
        {overview ? "December" : revised ? "November" : "October"} 2026
      </small>
      <h1 id="place-heading" tabIndex={-1}>{overview ? "The US economy" : "Work in " + name}</h1>
      <p className="answer">
        {Number.isFinite(count) ? (
          <>
            In {revised ? "November" : "October"} 2026,{" "}
            {national ? "US" : places[a].name} employers had{" "}
            <a href={source("jobs")}>
              {count
                ? Math.abs(count).toLocaleString("en-US") +
                  (count > 0 ? " more" : " fewer")
                : "the same number of"}{" "}
              payroll jobs
            </a>{" "}
            {count ? "than" : "as"} a year earlier <em>(preliminary)</em>.{" "}
          </>
        ) : (
          <>
            Payroll change is unavailable for {name}.{" "}
            <a href={link({ ...view, tab: "Overview", id: "income" })}>
              See household income
            </a>
            .{" "}
          </>
        )}
        {revised &&
          (Number.isFinite(delta) ? (
            <>
              Unemployment{" "}
              {delta
                ? (delta < 0 ? "fell" : "rose") +
                  " from " +
                  rate(a, "Prior") +
                  " to "
                : "held at "}
              <a href={source("unemployment")}>{rate(a, "Current")}</a>
              {!national && <em> (preliminary)</em>} over the same period.
            </>
          ) : (
            <>
              Unemployment change is unavailable for {name}.{" "}
              <a href={link({ ...view, tab: "Overview", id: "income" })}>
                See household income
              </a>
              .
            </>
          ))}
      </p>
      <p className="context">
        Payroll growth <strong>{growth(a, edition)}</strong>
        {!national && (
          <>
            {" "}
            · US growth{" "}
            <a href={source("jobs", "US")}>{growth("US", edition)}</a>
            {revised && (
              <>
                {" "}
                · US unemployment{" "}
                <a href={source("unemployment", "US")}>
                  {rate("US", "Current")}
                </a>
              </>
            )}
          </>
        )}
      </p>
      <p className="method">
        Employers count jobs.{" "}
        {revised && "The household survey counts people. "}BLS · Seasonally
        adjusted
        {revised && (
          <>
            {" "}
            ·{" "}
            <a href="/data/labor/2026-12-28.json" download>
              November tables ↓
            </a>
          </>
        )}
      </p>
    </div>
  );
}

export function matchingStates(filter: string) {
  const term = filter.trim().toLowerCase().replace(/[,.]/g, "");
  const code = term.toUpperCase();
  if (states.includes(code)) return [code];
  return states.filter(
    (k) =>
      places[k].name.toLowerCase().includes(term) ||
      (k === "DC" && "washington dc".includes(term)),
  );
}

export function Directory({ view }: { view: View }) {
  const [filter, setFilter] = useState("");
  const matches = matchingStates(filter);
  const layer = mapLayer(view);
  return (
    <div className="directory">
      <label htmlFor="filter">Find a state or DC</label>
      <input
        id="filter"
        type="search"
        placeholder="Name or abbreviation"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && matches.length === 1)
            location.hash = link(layer.destination(matches[0]));
        }}
      />
      <small>{layer.label} · {layer.period}</small>
      <div className="stateList">
        {matches.map((k) => (
          <a href={link(layer.destination(k))} key={k}>
            <span>{places[k].name}</span>
            <b>{layer.reading(k)}</b> ›
          </a>
        ))}
        {!matches.length && (
          <p role="status">No matches. Try a state name or DC.</p>
        )}
      </div>
    </div>
  );
}

export function Legend({ view }: { view: View }) {
  const layer = mapLayer(view);
  const { band } = layer;
  const cutoff = band.toFixed(1);
  const upper = (2 * band).toFixed(1);
  return (
    <div className="legend">
      <strong>{layer.label} · {layer.period}</strong>
      <div className="scale">
        {[-2, -1, -0.5, 0, 0.5, 1, 2].map((n) => (
          <i key={n} style={{ background: shade(n * band, band) }} />
        ))}
      </div>
      <div className="ticks">
        <span>{layer.gdp && "≤"}−{upper}%</span>
        <span>−{cutoff}%</span>
        <span>0%</span>
        <span>+{cutoff}%</span>
        <span>{layer.gdp && "≥"}+{upper}%</span>
      </div>
      <p>
        <i className="missing" /> Unavailable ·{" "}
        <a href={layer.source}>{layer.gdp ? "BEA state GDP" : "BLS payrolls"}</a> ·{" "}
        {layer.gdp ? "Adjusted for price changes" : "Preliminary"}
      </p>
    </div>
  );
}
