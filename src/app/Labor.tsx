import { useState } from "react";
import nationalHistory from "../../data/national/2026-12-29/gdp-history.json";
import {
  catalog,
  format,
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
import {
  defaultGDPSector, formatGDPShare, formatRealGrowth, gdpHistory, gdpSectorNames, gdpYears,
  industryGDPShare, isHistoricalGDPYear, latestGDPYear, release, stateGDP,
} from "../state-gdp";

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

const industryBands = [
  { start: 0, label: "Under 2%" },
  { start: 2, label: "2–<5%" },
  { start: 5, label: "5–<10%" },
  { start: 10, label: "10–<20%" },
  { start: 20, label: "20% and up" },
];
const burdenBands = [
  { start: 0, label: "Under 26%" },
  { start: 26, label: "26–<28%" },
  { start: 28, label: "28–<30%" },
  { start: 30, label: "30–<32%" },
  { start: 32, label: "32% and up" },
];
const rentBands = [
  { start: 0, label: "Under $1,100" },
  { start: 1100, label: "$1,100–<$1,300" },
  { start: 1300, label: "$1,300–<$1,500" },
  { start: 1500, label: "$1,500–<$1,800" },
  { start: 1800, label: "$1,800 and up" },
];
const unemploymentBands = [
  { start: 0, label: "Under 3%" },
  { start: 3, label: "3–<3.5%" },
  { start: 3.5, label: "3.5–<4%" },
  { start: 4, label: "4–<4.5%" },
  { start: 4.5, label: "4.5% and up" },
];
const bandColors = ["#e0f3f7", "#a0d9eb", "#509cda", "#205db7", "#092c6f"];

export function mapLayer(view: View) {
  const map = supportsMapLayers(view) ? view.map : undefined;
  const gdp = map === "gdp";
  const unemployment = map === "unemployment";
  const housingMeasure = map === "rent" || map === "burden" ? map : undefined;
  const sector = map === "industry" ? view.sector ?? defaultGDPSector : undefined;
  const bands = unemployment ? unemploymentBands : housingMeasure === "rent" ? rentBands
    : housingMeasure === "burden" ? burdenBands : sector ? industryBands : undefined;
  const year = isHistoricalGDPYear(view.gdpYear) ? view.gdpYear : latestGDPYear;
  const yearIndex = gdpYears.indexOf(year);
  const rateFor = (code: string) => {
    if (sector) return industryGDPShare(code, sector) ?? NaN;
    if (housingMeasure) return value(code, housingMeasure, view.edition);
    if (unemployment) return value(code, "unemploymentCurrent", view.edition);
    if (gdp) return gdpHistory[code]?.[yearIndex] ?? NaN;
    return value(code, "jobs", view.edition);
  };
  const { measures } = catalog(view.edition);
  const measure = housingMeasure ? measures[housingMeasure]
    : unemployment ? measures.unemploymentCurrent : undefined;
  const jobMeasure = measures.jobs;
  return {
    gdp,
    unemployment,
    housingMeasure,
    sector,
    bands,
    year,
    fill: (rate: number) => {
      if (!Number.isFinite(rate)) return "url(#missing)";
      if (bands) return bandColors[Math.max(0, bands.findLastIndex(({ start }) => rate >= start))];
      if (!gdp) return shade(rate);
      if (rate <= -6) return "#852f1d";
      if (rate >= 6) return "#092c6f";
      return shade(rate, 1.5);
    },
    label: housingMeasure === "rent" ? "Median monthly rent" : housingMeasure === "burden" ? "Rent share of household income"
      : measure?.label ?? (sector ? gdpSectorNames[sector] : gdp ? "Real GDP growth" : "Nonfarm payroll growth"),
    period: measure?.year ?? (sector ? release.quarter : gdp ? `Q3 ${year - 1} – Q3 ${year}` : view.edition === review ? "Nov 2025 – Nov 2026" : "Oct 2025 – Oct 2026"),
    source: measure?.url ?? (sector || gdp ? release.url : jobMeasure.url),
    rateFor,
    reading: (code: string) => {
      if (sector) return stateGDP[code] ? formatGDPShare(rateFor(code)) : "Unavailable";
      if (housingMeasure) return format(housingMeasure, rateFor(code), false, view.edition);
      if (unemployment) return format("unemploymentCurrent", rateFor(code), false, view.edition);
      return gdp ? formatRealGrowth(rateFor(code)) : growth(code, view.edition);
    },
    destination: (code: string): View => ({
      ...placeView(code, view.edition),
      ...(housingMeasure && { tab: "Housing", id: housingMeasure }),
      ...(unemployment && { id: "unemploymentCurrent" }),
      ...(gdp && { output: true }),
      ...(sector && { output: true, sector }),
      ...(gdp && year !== latestGDPYear && { gdpYear: year }),
    }),
  };
}

const growthOutcomes = new Intl.ListFormat("en-US", { type: "conjunction" });

export function GDPMapSummary({ layer }: { layer: ReturnType<typeof mapLayer> }) {
  const nationalRate = nationalHistory.rates[nationalHistory.years.indexOf(layer.year)];
  const rates = states.map(layer.rateFor).filter(Number.isFinite);
  const grew = rates.filter((rate) => rate > 0).length;
  const declined = rates.filter((rate) => rate < 0).length;
  const flat = rates.length - grew - declined;
  const unavailable = states.length - rates.length;
  const outcomes = [`${grew} grew`, `${declined} declined`];
  if (flat) outcomes.push(`${flat} showed 0.0% growth`);
  if (unavailable) outcomes.push(`${unavailable} had no rate available`);

  return (
    <div className="gdp-map-summary" role="status">
      <p><strong>US real GDP {formatRealGrowth(nationalRate)}</strong> <span>{layer.period}</span></p>
      <p>Across the 50 states and DC, {growthOutcomes.format(outcomes)}.</p>
    </div>
  );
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
      <small>{layer.label} · {layer.sector && "Share of GDP · "}{layer.period}{layer.unemployment && " · Preliminary"}</small>
      <div className="stateList">
        {matches.map((k) => {
          const measure = layer.housingMeasure;
          const margin = measure ? value(k, measure + "Error", view.edition) : NaN;
          const error = measure === "rent" ? format("rent", margin, false, view.edition) : `${margin.toFixed(1)} pp`;
          return (
            <a href={link(layer.destination(k))} key={k}>
              <span>{places[k].name}</span>
              {measure ? (
                <span className="rent-reading">
                  <b>{layer.reading(k)}</b>
                  <span>{Number.isFinite(margin) ? `±${error}` : "Margin unavailable"}</span>
                </span>
              ) : <b>{layer.reading(k)}</b>} ›
            </a>
          );
        })}
        {!matches.length && (
          <p role="status">No matches. Try a state name or DC.</p>
        )}
      </div>
    </div>
  );
}

export function Legend({ view }: { view: View }) {
  const layer = mapLayer(view);
  const housing = layer.housingMeasure;
  if (layer.bands) {
    return (
      <div className="legend band-legend">
        <strong>{layer.label} · {layer.sector && "Share of GDP · "}{layer.period}</strong>
        <ul className="map-bands" role="list">
          {layer.bands.map(({ start, label }) => (
            <li key={label}><i style={{ background: layer.fill(start) }} />{label}</li>
          ))}
        </ul>
        <p><i className="missing" /> {layer.sector ? "Withheld by BEA" : "Unavailable"} ·{" "}
          <a href={layer.source}>{housing === "rent" ? "Census ACS · B25064" : housing === "burden" ? "Census ACS · B25071"
            : layer.unemployment ? "BLS state unemployment" : "BEA state GDP"}</a>
        </p>
        {housing && <p>The list shows 90% margins of error in {housing === "rent" ? "dollars per month" : "percentage points (pp)"}. Estimates can overlap.</p>}
        {layer.unemployment && <>
          <p>Seasonally adjusted. State and DC rates are preliminary.</p>
          <p><strong>US unemployment {layer.reading("US")}</strong> · <a href={laborSources("unemploymentCurrent", view.edition)?.url}>BLS national rate</a></p>
        </>}
      </div>
    );
  }
  const swatches = layer.gdp
    ? [-6, -3, -1.5, -0.75, 0, 0.75, 1.5, 3, 6]
    : [-1.2, -0.6, -0.1, 0, 0.1, 0.6, 1.2];
  const ticks = layer.gdp
    ? ["≤−6%", "−3%", "−1.5%", "0%", "+1.5%", "+3%", "≥+6%"]
    : ["−1.2%", "−0.6%", "0%", "+0.6%", "+1.2%"];
  return (
    <div className="legend">
      <strong>{layer.label} · {layer.period}</strong>
      <div className={layer.gdp ? "scale scale-gdp" : "scale"}>
        {swatches.map((rate) => (
          <i key={rate} style={{ background: layer.fill(rate) }} />
        ))}
      </div>
      <div className={layer.gdp ? "ticks ticks-gdp" : "ticks"}>
        {ticks.map((tick) => <span key={tick}>{tick}</span>)}
      </div>
      <p>
        <i className="missing" /> Unavailable ·{" "}
        <a href={layer.source}>{layer.gdp ? "BEA state GDP" : "BLS payrolls"}</a> ·{" "}
        {layer.gdp ? "Adjusted for price changes" : "Preliminary"}
      </p>
    </div>
  );
}
