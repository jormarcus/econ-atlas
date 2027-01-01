"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import regions from "../regions.json";
import {
  places,
  projectFor,
  projectsInEdition,
  format,
  value,
  states,
  catalog,
  opening,
  review,
  placeView,
  compare,
  laborSources,
  overlap,
  headline,
  ranks,
  parse,
  link,
  unavailableEdition,
  alternative,
  replace,
  mapLayers,
  supportsMapLayers,
  type Project,
  type View,
} from "../atlas";
import { Directory, GDPMapSummary, Labor, Legend, mapLayer } from "./Labor";
import { Measures, Households } from "./Measures";
import type { Leaders } from "../industries";
import National from "./National";
import Search from "./Search";
import StateOutput from "./StateOutput";
import { gdpSectors, gdpYears, isHistoricalGDPYear } from "../state-gdp";

const ProfileContext = dynamic(() => import("./ProfileContext"));
const codes = [...states, "US"];
const shapes = Object.entries(regions).map(([k, s]) => {
  const [x, y, ...points] = s.split(" ").map(Number);
  return { k, x: x / 16.71, y: y / 9.41, points: points.join(" ") };
});
function ExternalArrow() {
  return (
    <svg
      aria-hidden="true"
      className="external-arrow"
      width="0.85em"
      height="0.85em"
      viewBox="0 0 16 16"
    >
      <path
        d="M3 13 13 3M4 3h9v9"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}

function insideBadge(pin: Element, x: number, y: number) {
  const { left, right, top, bottom } = pin.getBoundingClientRect();
  const dx = Math.min(x - left, right - x);
  const dy = Math.min(y - top, bottom - y);
  if (dx < 0 || dy < 0) return false;

  // CSS scales the uniform corner radius down for short or narrow badges.
  const radius = Math.min(
    parseFloat(getComputedStyle(pin).borderTopLeftRadius),
    (right - left) / 2,
    (bottom - top) / 2,
  );
  return (
    Math.hypot(Math.max(0, radius - dx), Math.max(0, radius - dy)) <= radius
  );
}

export function MapPanel({
  view,
  go,
}: {
  view: View;
  go: (next: View) => void;
}) {
  const mapPress = useRef<{
    pointerId: number;
    blocked: boolean;
    state?: string;
  } | null>(null);
  const { a, b } = view;
  const layer = mapLayer(view);
  const mapTitle = layer.housingMeasure === "rent" ? "What do renters pay each month?"
    : layer.housingMeasure === "burden" ? "Where does rent take more of household income?"
    : layer.unemployment ? "Where is unemployment higher?"
    : layer.sector ? "What share of GDP comes from each industry?"
    : layer.gdp ? "Where did real GDP grow?" : "Where did jobs grow?";
  const mapDescription = layer.housingMeasure === "rent" ? "Median gross rent, including tenant-paid utilities."
    : layer.housingMeasure === "burden" ? "Median share of income that cash renters spend on rent and utilities."
    : layer.unemployment ? "Share of the civilian labor force that was unemployed."
    : layer.sector || layer.gdp ? "Select a state or DC to see its GDP and industries."
    : "Select a state or DC to explore its profile.";
  function pick(code: string) {
    go(view.single ? layer.destination(code) : replace(view, code));
  }
  const active = shapes
    .filter((p) => [a, b].includes(p.k))
    .sort((x, y) => x.y - y.y);
  const [north, south] = active;
  const close =
    south && Math.abs(north.x - south.x) < 11 && south.y - north.y < 16;

  function selector(k: string, left: boolean) {
    return (
      <select
        aria-label={left ? "First place" : "Second place"}
        className={places[k].name.length > 10 ? "long" : ""}
        value={k}
        onChange={(e) => go(replace(view, e.target.value, left))}
      >
        {codes.map((code) => (
          <option key={code} value={code}>
            {code === "DC" ? "Washington, DC" : places[code].name}
          </option>
        ))}
      </select>
    );
  }
  return (
    <section>
      {view.single ? (
        <div className={supportsMapLayers(view) ? "map-heading map-heading-controls" : "map-heading"}>
          <div>
            <h2>{mapTitle}</h2>
            <p>{mapDescription}</p>
          </div>
          {supportsMapLayers(view) && (
            <div className="map-controls">
              <label className="map-layer-label">
                Color map by
                <select
                  id="map-layer"
                  value={view.map ?? "jobs"}
                  onChange={(event) => {
                    const map = mapLayers.find((key) => key === event.target.value);
                    go({ ...view, map, gdpYear: undefined, sector: undefined });
                  }}
                >
                  <option value="jobs">Job growth</option>
                  <option value="unemployment">Unemployment rate</option>
                  <option value="gdp">GDP growth</option>
                  <option value="industry">Industry share</option>
                  <option value="rent">Monthly rent</option>
                  <option value="burden">Rent burden</option>
                </select>
              </label>
              {layer.gdp && (
                <label className="map-layer-label">
                  GDP year
                  <select
                    id="map-year"
                    value={layer.year}
                    onChange={(event) => {
                      const year = Number(event.target.value);
                      go({ ...view, gdpYear: isHistoricalGDPYear(year) ? year : undefined });
                    }}
                  >
                    {[...gdpYears].reverse().map((year) => <option key={year} value={year}>Q3 {year}</option>)}
                  </select>
                </label>
              )}
              {layer.sector && (
                <label className="map-layer-label map-sector-label">
                  Industry
                  <select
                    id="map-sector"
                    value={layer.sector}
                    onChange={(event) => {
                      const sector = gdpSectors.find(([code]) => code === event.target.value)?.[0];
                      if (sector) go({ ...view, sector });
                    }}
                  >
                    {[...gdpSectors].sort((a, b) => a[1].localeCompare(b[1])).map(([code, name]) => (
                      <option key={code} value={code}>{name}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <small>Life across America</small>
          <div className="pair">
            {selector(a, true)}
            <button
              aria-label="Swap places"
              onClick={() => go({ ...view, a: b, b: a })}
            >
              ⇄
            </button>
            {selector(b, false)}
          </div>
          <p>Pick a state on the map to compare it with {places[a].name}.</p>
        </>
      )}
      {layer.gdp && <GDPMapSummary layer={layer} />}
      <div
        id="map"
        onPointerDownCapture={({
          currentTarget,
          pointerId,
          pointerType,
          clientX,
          clientY,
        }) => {
          const pins = currentTarget.querySelectorAll(".pin");
          const blocked = Array.from(pins).some((pin) =>
            insideBadge(pin, clientX, clientY),
          );
          // Touch targeting can move both the event target and the eventual click.
          const hit =
            !blocked && pointerType === "touch"
              ? document.elementFromPoint(clientX, clientY)
              : null;
          let state: string | undefined;
          if (hit instanceof SVGPolygonElement && currentTarget.contains(hit)) {
            state = hit.dataset.state;
            // A dot can extend over a neighboring polygon. Use its own state
            // even when the browser adjusts the touch to a different target.
            const { left, top, width, height } =
              currentTarget.getBoundingClientRect();
            const dot = active.find((pin) => {
              const dx = clientX - (left + (width * pin.x) / 100);
              const dy = clientY - (top + (height * pin.y) / 100 + 2);
              return Math.hypot(dx, dy) <= 4;
            });
            if (dot) state = dot.k;
          }
          mapPress.current = { pointerId, blocked, state };
        }}
        onPointerCancelCapture={({ pointerId }) => {
          if (mapPress.current?.pointerId === pointerId)
            mapPress.current = null;
        }}
      >
        <Image
          src="/frosted.png"
          alt="Frosted United States map"
          unoptimized
          priority
          width={1671}
          height={941}
        />
        <svg id="hit" viewBox="0 0 1671 941" aria-hidden="true">
          {view.single && (
            <defs>
              <pattern
                id="missing"
                width="12"
                height="12"
                patternUnits="userSpaceOnUse"
              >
                <rect width="12" height="12" fill="white" />
                <path d="M0 0L12 12" stroke="#425a71" strokeWidth="5" />
              </pattern>
            </defs>
          )}
          {shapes.map((p) => (
            <polygon
              key={p.k}
              data-state={p.k}
              points={p.points}
              fill={
                view.single ? layer.fill(layer.rateFor(p.k)) : undefined
              }
              onClick={({ detail, nativeEvent }) => {
                const press = mapPress.current;
                mapPress.current = null;
                if (
                  detail &&
                  "pointerId" in nativeEvent &&
                  press &&
                  press.pointerId === nativeEvent.pointerId
                ) {
                  if (press.blocked) return;
                  if (press.state) return pick(press.state);
                }
                pick(p.k);
              }}
            >
              <title>
                {places[p.k].name +
                  (view.single ? " · " + layer.reading(p.k) : "")}
              </title>
            </polygon>
          ))}
        </svg>
        {active.map((p, i) => {
          return (
            <span
              key={p.k}
              className={close && i === 0 ? "pin raised" : "pin"}
              data-state={p.k}
              style={{
                background: p.k === a ? "#154da9" : "#006f68",
                left: p.x + "%",
                top: p.y + "%",
              }}
            >
              {p.k}
            </span>
          );
        })}
      </div>
      {view.single ? (
        <Legend view={view} />
      ) : (
        <>
          <p className="caption">
            Switch states above. Map colors are illustrative.
          </p>
          <Stories view={view} go={go} />
        </>
      )}
    </section>
  );
}

function Stories({ view, go }: { view: View; go: (v: View) => void }) {
  const { a, b, story, edition } = view;
  const profile = a === "US" || b === "US";
  const national = view.single && a === "US";
  const expandedCoverage = national && edition === review;
  const available = projectsInEdition(edition).map(([id, project]) => ({ id, code: project.state, project }));
  const cards = national ? available : (view.single ? [a] : [a, b]).flatMap<{
    id: string;
    code: string;
    project?: Project;
  }>((code) => {
    const matches = available.filter((card) => card.code === code);
    if (matches.length || view.single || profile) return matches;
    return [{ id: "payroll-" + code, code }];
  });
  const collectionClass = expandedCoverage
    ? " story-collection"
    : view.single && !national
      ? " state-stories"
      : !view.single && cards.length > 2 ? " comparison-stories" : "";
  return (
    cards.length > 0 && (
      <>
        {expandedCoverage ? <h2>Selected initiatives</h2> : <small>Selected stories</small>}
        <div className={"stories" + collectionClass}>
          {cards.map(({ id, code, project: p }) => {
            if (!p)
              return (
                <div key={id} className="story">
                  <button
                    className="line"
                    onClick={() =>
                      go({ ...view, tab: "Trends", id: "jobs", story: "" })
                    }
                  >
                    <span>
                      <small>{places[code].name} · Payroll trend</small>
                      {format(
                        "jobs",
                        value(code, "jobs", edition),
                        false,
                        edition,
                      )}{" "}
                      over the year to{" "}
                      {edition === review
                        ? "Nov 2026 (preliminary)"
                        : "Oct 2026"}{" "}
                      →
                    </span>
                  </button>
                </div>
              );
            return (
              <div key={id} className="story">
                <button
                  id={"story-" + id}
                  className="line"
                  aria-expanded={story === id}
                  aria-controls={story === id ? "timeline-" + id : undefined}
                  onClick={() => go({ ...view, story: story === id ? "" : id })}
                >
                  {p.image && <Image alt="" unoptimized src={p.image} width={83} height={75} />}
                  <span>
                    <small>{p.city}{p.status && " · " + p.status}</small>
                    {p.name} {story === id ? "−" : <ExternalArrow />}
                  </span>
                </button>
                {story === id && (
                  <div id={"timeline-" + id}>
                    <p>
                      <strong>{p.q}</strong> {p.body}
                    </p>
                    {p.events.map(([date, t, url]) => (
                      <a key={date} href={url} target="_blank" rel="noreferrer">
                        {date} · {t} <ExternalArrow />
                      </a>
                    ))}
                    <p>{p.note}</p>
                    <button
                      className="action"
                      onClick={() => go({ ...view, story: "" })}
                    >
                      Close timeline
                    </button>
                    {view.single && edition === review && a !== code && (
                      <a className="project-profile" href={link(placeView(code, edition))}>
                        Open {places[code].name} profile →
                      </a>
                    )}
                    {(!view.single || edition !== review) && (
                      <button
                        className="action"
                        onClick={() =>
                          go({ ...opening(edition), a: code, b: "US", id: "income" })
                        }
                      >
                        Explore {places[code].name} vs the US →
                      </button>
                    )}
                    <p>{p.image && "Illustration · "}Reviewed <time dateTime={p.reviewed}>{p.reviewed}</time></p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </>
    )
  );
}

function Comparison({ view, go }: { view: View; go: (next: View) => void }) {
  const { a, b, id, tab, edition } = view;
  const { measures, tabs } = catalog(edition);
  const labor = laborSources(id, edition);
  const m = measures[id];
  const profile = a === "US" ? b : b === "US" ? a : "";
  const ascending = view.ranking === "low";
  const fallback = alternative(view);
  const showBurden = [a, b].every((k) =>
    Number.isFinite(value(k, "burden", edition)),
  );
  const missingMargin = [a, b].some(
    (k) => !Number.isFinite(value(k, id + "Error", edition)),
  );
  const sorted = ranks(id, edition);
  const source = m.source + " · " + m.year + " · " + m.note;
  const trendsNote = edition === review
    ? "Unemployment rate bars show November levels. Change bars extend left for declines and right for gains."
    : "Bars extend left for declines and right for gains.";
  const display = (k: string, row: string) =>
    format(row, value(k, row, edition), false, edition);
  function select(t: string, row: string) {
    go({ ...opening(edition), a, b, tab: t, id: row, story: "" });
  }
  function cell(k: string, row: string) {
    const x = value(k, row, edition);
    const scale = Math.max(
      ...[a, b].map((c) => Math.abs(value(c, row, edition)) || 0),
      0.0001,
    );
    const diverging = tab === "Trends" && row !== "unemploymentCurrent";
    const width = (Math.abs(x) / scale) * (diverging ? 50 : 100);
    return (
      <b>
        {format(row, x, false, edition)}
        {Number.isFinite(x) && (
          <span className={diverging ? "axis" : "bar"}>
            <i
              style={{
                width: width + "%",
                marginLeft: diverging
                  ? (x < 0 ? 50 - width : 50) + "%"
                  : "auto",
              }}
            />
          </span>
        )}
      </b>
    );
  }
  return (
    <aside>
      <nav aria-label="Topics">
        {Object.keys(tabs).map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            className={t === tab ? "on" : ""}
            onClick={() => select(t, t === "Overview" ? "rent" : tabs[t][0])}
          >
            {t}
          </button>
        ))}
      </nav>
      <div id="lead" aria-live="polite">
        {edition !== review && <small>Earlier December 2026 edition</small>}
        <h2>{headline(a, b, id, edition)}</h2>
        <p>
          {id === "rent" && showBurden ? (
            <>
              In {m.year}, the median renter spent {display(a, "burden")} of
              income on rent in {places[a].name} and {display(b, "burden")} in{" "}
              {places[b].name}.
              {edition === review &&
                overlap(a, b, "burden", edition) &&
                " The rent share estimates overlap within their margins of error."}
            </>
          ) : (
            source
          )}
        </p>
        {fallback && (
          <button className="action" onClick={() => select(tab, fallback)}>
            Compare {measures[fallback].label.toLowerCase()} instead →
          </button>
        )}
      </div>
      <div className="row head">
        <span>Choose a measure ↓</span>
        <b>{a}</b>
        <b>{b}</b>
      </div>
      {tabs[tab].map((row) => (
        <button
          key={row}
          className={"row " + (row === id ? "chosen" : "")}
          aria-pressed={row === id}
          onClick={() => select(tab, row)}
        >
          <span>
            {measures[row].label} <sub>{measures[row].year}</sub>
          </span>
          {cell(a, row)}
          {cell(b, row)}
        </button>
      ))}
      <p id="note">
        {id === "rent"
          ? source
          : tab === "Trends"
            ? trendsNote
            : "Each row compares the two places on its own scale."}
      </p>
      {profile && tab !== "Trends" && (
        <button
          className="action profile"
          onClick={() => select("Trends", "jobs")}
        >
          Payroll jobs · {measures.jobs.year}
          {edition === review && " (preliminary)"}
          <br />
          {places[profile].name} {display(profile, "jobs")} · US{" "}
          {display("US", "jobs")} →
        </button>
      )}
      {profile && edition === review && (
        <ProfileContext
          key={profile}
          code={profile}
          expanded={!!view.industry}
          toggle={() => go({ ...view, industry: !view.industry })}
        />
      )}
      <details open={!!view.ranking}>
        <summary
          id="rank-summary"
          onClick={(e) => {
            e.preventDefault();
            go({ ...view, ranking: view.ranking ? undefined : "high" });
          }}
        >
          Rank all 50 states and DC by {m.label.toLowerCase()}
        </summary>
        <p>
          Ranks use displayed estimates. Equal values share a rank. Small
          differences may reflect sampling error.
        </p>
        <button
          onClick={() => go({ ...view, ranking: ascending ? "high" : "low" })}
        >
          {ascending ? "Lowest first ↑" : "Highest first ↓"}
        </button>
        <div id="board">
          {(ascending ? sorted.reverse() : sorted).map(
            ({ k, rank, amount }) => (
              <button
                key={k}
                className={k === a || k === b ? "chosen" : ""}
                onClick={() => go(replace(view, k))}
              >
                <span>{amount}</span>
                {rank}. {places[k].name}
              </button>
            ),
          )}
        </div>
        {states
          .filter((k) => !Number.isFinite(value(k, id, edition)))
          .map((k) => (
            <p key={k}>{places[k].name} unavailable</p>
          ))}
        <button
          className="action"
          onClick={() =>
            id === "rent"
              ? select("Housing", "burden")
              : select("Overview", "rent")
          }
        >
          {id === "rent"
            ? "How much income goes to rent?"
            : "How do monthly rents compare?"}{" "}
          →
        </button>
      </details>
      <details open={!!view.sources}>
        <summary
          onClick={(e) => {
            e.preventDefault();
            go({ ...view, sources: !view.sources });
          }}
        >
          Sources & definitions
        </summary>
        <p>
          {labor ? (
            source
          ) : (
            <a href={m.url} target="_blank" rel="noreferrer">
              {source} <ExternalArrow />
            </a>
          )}
        </p>
        {labor && (
          <p>
            <a href={m.url} target="_blank" rel="noreferrer">
              {labor.local} <ExternalArrow />
            </a>
            {" · "}
            <a href={labor.url} target="_blank" rel="noreferrer">
              {labor.national} <ExternalArrow />
            </a>
            <br />
            <a href="/data/labor/2026-12-28.json" download>
              Download November 2026 BLS tables (JSON)
            </a>
          </p>
        )}
        {m.source === "ACS" && (
          <p>
            {m.year} American Community Survey one-year estimates.{" "}
            {edition === review && (id === "degree" || id === "owners") ? (
              "Econ Atlas calculates these shares from counts without derived margins of error."
            ) : !missingMargin ? (
              <>
                {[a, b]
                  .map(
                    (k) =>
                      k +
                      " ±" +
                      value(k, id + "Error", edition).toLocaleString("en-US"),
                  )
                  .join(" · ")}{" "}
                in the units above. We flag overlapping 90% margins of error as
                inconclusive.
              </>
            ) : (
              "Margins unavailable for this comparison. Sampling uncertainty applies."
            )}
          </p>
        )}
        {id === "rent" && (
          <a href={measures.burden.url}>
            Rent share · ACS B25071 <ExternalArrow />
          </a>
        )}
        <p>
          {edition === review ? "December 2026" : "Earlier December 2026"}{" "}
          edition. Each measure uses the same period for both places. US values
          come from national releases.
        </p>
      </details>
    </aside>
  );
}

function focusDetail(id: string, block: ScrollLogicalPosition) {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block });
}

export default function Atlas({ leaders }: { leaders: Leaders }) {
  const [view, setView] = useState(() => placeView());
  const fromMeasures = useRef(false);
  const previousDestination = useRef<Pick<View, "map" | "output" | "sector"> & { measureMap?: View["map"] }>({});
  const openedStory = useRef<{ id: string; state: string; origin: string; fromNational: boolean } | null>(null);
  const [unavailable, setUnavailable] = useState("");
  const storyOrigin = [
    view.edition, view.single, view.a, view.b, view.tab, view.id,
    view.indicator, view.output, view.sectors, view.ranking, view.map, view.sector, view.gdpYear,
  ].join("/");
  const storyState = projectFor(view.story, view.edition)?.state;
  const housingDetail = view.tab === "Housing" && (view.id === "rent" || view.id === "burden") ? view.id : undefined;
  const measureMap = view.single && view.edition === review && view.a !== "US"
    ? view.id === "unemploymentCurrent" ? "unemployment" : housingDetail
    : undefined;
  useEffect(() => {
    function restore() {
      const next = parse(location.hash);
      const activeId = document.activeElement?.id;
      if (supportsMapLayers(next) && (
        (next.map !== "gdp" && activeId === "map-year") || (next.map !== "industry" && activeId === "map-sector")
      )) {
        document.getElementById("map-layer")?.focus({ preventScroll: true });
      }
      setUnavailable(unavailableEdition(location.hash));
      setView(next);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  useEffect(() => {
    const keepDetail = fromMeasures.current;
    fromMeasures.current = false;
    const previous = previousDestination.current;
    previousDestination.current = { map: view.map, output: view.output, sector: view.sector, measureMap };
    const enteredMapLayer = view.map && previous.map !== view.map;
    const returnedToIndustryMap = enteredMapLayer && view.map === "industry"
      && previous.output && previous.sector === view.sector;
    const previousStory = openedStory.current;
    openedStory.current = storyState
      ? { id: view.story, state: storyState, origin: storyOrigin, fromNational: view.single === true && view.a === "US" }
      : null;
    const activeId = document.activeElement?.id;
    if (unavailable || activeId === "map-layer" || activeId === "map-year" || activeId === "map-sector") return;
    if (enteredMapLayer && view.map === previous.measureMap) {
      focusDetail("map-layer", "nearest");
    } else if (returnedToIndustryMap) {
      focusDetail("map-sector", "nearest");
    } else if (view.story) {
      focusDetail("story-" + view.story, "nearest");
    } else if (previousStory?.origin === storyOrigin) {
      focusDetail("story-" + previousStory.id, "nearest");
    } else if (view.single && !view.output && !measureMap && previousStory?.fromNational && previousStory.state === view.a) {
      focusDetail("place-heading", "start");
    } else if (view.single && view.ranking) {
      const board = document.getElementById("board");
      board?.querySelector("button")?.focus({ preventScroll: true });
      board?.scrollIntoView({ block: "start" });
    } else if (view.indicator) {
      focusDetail(view.indicator, "center");
    } else if (view.output && view.sector) {
      focusDetail("state-output-sector", "center");
    } else if (view.sectors || activeId === "state-gdp-sectors") {
      focusDetail("state-gdp-sectors", "nearest");
    } else if (view.output) {
      if (view.gdpYear) focusDetail("gdp-year-" + view.gdpYear, "center");
      else focusDetail("state-output", "start");
    } else if (measureMap) {
      focusDetail("selected-measure", "start");
    } else if (enteredMapLayer) {
      focusDetail(view.map === "industry" ? "map-sector" : view.gdpYear ? "map-year" : "map-layer", "nearest");
    } else if (view.single && (keepDetail || view.id !== "jobs"))
      document
        .querySelector(".sheet:not(.household)")
        ?.scrollIntoView({ block: "start" });
    else if (view.ranking)
      document
        .querySelector("#rank-summary")
        ?.scrollIntoView({ block: "nearest" });
    else if (view.single) window.scrollTo(0, 0);
  }, [view.a, view.single, view.indicator, view.map, view.sector, view.gdpYear, view.output, view.sectors, view.id, view.story, view.ranking, measureMap, storyOrigin, storyState, unavailable]);
  function go(next: View) {
    if (view.single && !next.single) window.scrollTo(0, 0);
    location.hash = link(next);
    setUnavailable("");
    setView(next);
  }
  function searchGo(next: View) {
    if (supportsMapLayers(next) && view.map) next = { ...next, map: view.map, gdpYear: view.gdpYear, sector: view.sector };
    if (!next.story) openedStory.current = null;
    go(next);
    if (next.story) {
      if (next.story === view.story && next.a === view.a) {
        focusDetail("story-" + next.story, "nearest");
      }
      return;
    }
    if (next.ranking) return;
    // An already selected detail may not trigger the hash navigation effect.
    if (next.output && view.output && next.a === view.a) {
      focusDetail("state-output", "start");
    } else if (next.indicator && next.indicator === view.indicator) {
      focusDetail(next.indicator, "center");
    }
  }
  const peerSelector = (
    <select
      className="compare"
      aria-label="Compare with another place"
      value=""
      onChange={(e) => go(compare(view, e.target.value))}
    >
      <option value="" disabled>
        Compare
      </option>
      {codes
        .filter((k) => k !== view.a)
        .map((k) => (
          <option value={k} key={k}>
            {places[k].name}
          </option>
        ))}
    </select>
  );
  if (unavailable)
    return (
      <main>
        <aside>
          <h2>The {unavailable} edition is unavailable.</h2>
          <p>
            Published estimates may have changed since this link was shared.
          </p>
          <button className="action" onClick={() => go(view)}>
            Open {places[view.a].name}
            {!view.single && " vs " + places[view.b].name} ·{" "}
            {catalog(view.edition).measures[view.id].label} in the December 2026
            edition →
          </button>
        </aside>
      </main>
    );
  return (
    <>
      <header>
        <svg width="30" height="32" viewBox="0 0 30 32" aria-hidden="true">
          <path fill="#103f91" d="M0 22L15 14L30 22L15 30Z" />
          <path fill="#2781e1" d="M0 16L15 8L30 16L15 24Z" />
          <path fill="#38c8c5" d="M0 10L15 2L30 10L15 18Z" />
        </svg>
        <a className="brand" href={link(placeView("US", view.edition))}>
          Econ Atlas
        </a>
        <span>{view.single ? "December 2026" : "Compare states"}</span>
        <Search key={view.edition} view={view} go={searchGo} />
        {view.single ? (
          peerSelector
        ) : (
          <button onClick={() => go(opening(view.edition))}>
            Reset comparison ↺
          </button>
        )}
      </header>
      {view.single ? (
        <main className="overview">
          {view.edition !== review && (
            <strong>Earlier December 2026 edition</strong>
          )}
          {view.a !== "US" && (
            <a className="home" href={link(placeView("US", view.edition))}>
              ← US overview
            </a>
          )}
          <Labor view={view} />
          {view.edition === review && (
            view.a === "US"
              ? <National selected={view.indicator} map={view.map} gdpYear={view.gdpYear} sector={view.sector} />
              : <StateOutput
                  code={view.a}
                  gdpYear={view.output ? view.gdpYear : undefined}
                  sector={view.output ? view.sector : undefined}
                  sectorsOpen={!!(view.sectors || view.sector)}
                  toggleSectors={() => go({
                    ...view,
                    story: "",
                    output: true,
                    sectors: view.sectors || view.sector ? undefined : true,
                    sector: undefined,
                    ranking: undefined,
                  })}
                />
          )}
          {view.a === "US" ? (
            <div className="explorer">
              <MapPanel view={view} go={go} />
              <Directory view={view} />
            </div>
          ) : (
            <div className="local">
              {view.edition === review && (
                <ProfileContext
                  key={view.a}
                  code={view.a}
                  leaders={leaders}
                  expanded={!!view.industry}
                  toggle={() => go({ ...view, industry: !view.industry })}
                />
              )}
              <div>
                <Households view={view} />
                <Stories view={view} go={go} />
              </div>
            </div>
          )}
          {view.a === "US" && <Stories view={view} go={go} />}
          <Measures
            view={view}
            go={(next) => {
              // Jobs is both the opening and a selectable detail row.
              fromMeasures.current = next.id === "jobs" &&
                (view.id !== next.id || view.ranking !== next.ranking);
              go(next);
            }}
            peerSelector={peerSelector}
          />
        </main>
      ) : (
        <main>
          <MapPanel view={view} go={go} />
          <Comparison view={view} go={go} />
        </main>
      )}
    </>
  );
}
