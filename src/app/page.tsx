"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import regions from "../regions.json";
import {
  places,
  projects,
  format,
  value,
  states,
  tabs,
  measures,
  initial,
  headline,
  ranks,
  parse,
  replace,
  type View,
} from "../atlas";
import Search from "./Search";

const codes = [...states, "US"];
const shapes = Object.entries(regions).map(([k, s]) => {
  const [x, y, ...points] = s.split(" ").map(Number);
  return { k, x: x / 16.71, y: y / 9.41, points: points.join(" ") };
});
function MapPanel({ view, go }: { view: View; go: (next: View) => void }) {
  const { a, b, story } = view;
  const active = shapes.filter((p) => [a, b].includes(p.k));
  const first = active[0];
  function selector(k: string, left: boolean) {
    return (
      <select
        aria-label={left ? "First place" : "Second place"}
        value={k}
        onChange={(e) => go(replace(view, e.target.value, left))}
      >
        {codes.map((code) => (
          <option key={code} value={code}>
            {places[code].name}
          </option>
        ))}
      </select>
    );
  }
  return (
    <section>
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
      <div id="map">
        <Image
          src="/frosted.png"
          alt="Frosted United States map"
          unoptimized
          priority
          width={1671}
          height={941}
        />
        <svg id="hit" viewBox="0 0 1671 941" aria-hidden="true">
          {shapes.map((p) => (
            <polygon
              key={p.k}
              data-state={p.k}
              points={p.points}
              onClick={() => go(replace(view, p.k))}
            >
              <title>{places[p.k].name}</title>
            </polygon>
          ))}
        </svg>
        {active.map((p, i) => {
          const near =
            i > 0 &&
            Math.abs(p.x - first.x) < 10 &&
            Math.abs(p.y - first.y) < 12;
          return (
            <span
              key={p.k}
              className="pin"
              style={{
                background: p.k === a ? "#154da9" : "#006f68",
                left: p.x + "%",
                top: p.y - (near ? 13 : 0) + "%",
              }}
            >
              {p.k}
            </span>
          );
        })}
      </div>
      <p className="caption">
        Switch states above. Map colors are illustrative.
      </p>
      <small>What’s changing on the ground</small>
      <div className="stories">
        {[a, b].map((k) => {
          const p = projects[k];
          if (!p)
            return (
              <div key={k} className="story">
                <button
                  className="line"
                  onClick={() =>
                    go({ ...view, tab: "Trends", id: "jobs", story: "" })
                  }
                >
                  <span>
                    <small>{places[k].name} · Payroll trend</small>
                    {format("jobs", value(k, "jobs"))} over the year to Oct 2026
                    →
                  </span>
                </button>
              </div>
            );
          return (
            <div key={k} className="story">
              <button
                className="line"
                aria-expanded={story === k}
                onClick={() => go({ ...view, story: story === k ? "" : k })}
              >
                <Image
                  alt=""
                  unoptimized
                  src={"/" + k + ".jpg"}
                  width={83}
                  height={75}
                />
                <span>
                  <small>{p.city}</small>
                  {p.name} {story === k ? "−" : "↗"}
                </span>
              </button>
              {story === k && (
                <div>
                  <p>
                    <strong>{p.q}</strong> {p.body}
                  </p>
                  {p.events.map(([date, t, url]) => (
                    <a key={date} href={url} target="_blank" rel="noreferrer">
                      {date} · {t} ↗
                    </a>
                  ))}
                  <p>{p.note}</p>
                  <p>Illustration · Reviewed {p.reviewed}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Comparison({ view, go }: { view: View; go: (next: View) => void }) {
  const { a, b, id, tab } = view,
    m = measures[id];
  const [ascending, setAscending] = useState(false);
  const sorted = ranks(id);
  const source = m.source + " · " + m.year + " · " + m.note;
  function select(t: string, row: string) {
    go({ ...view, tab: t, id: row, story: "" });
  }
  function cell(k: string, row: string) {
    const x = value(k, row);
    const scale = Math.max(
      ...[a, b].map((c) => Math.abs(value(c, row)) || 0),
      0.0001,
    );
    const diverging = tab === "Trends";
    const width = (Math.abs(x) / scale) * (diverging ? 50 : 100);
    return (
      <b>
        {format(row, x)}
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
        <h2>{headline(a, b, id)}</h2>
        <p>
          {id === "rent" ? (
            <>
              The median renter spends {format("burden", value(a, "burden"))} of
              income on rent in {places[a].name} and{" "}
              {format("burden", value(b, "burden"))} in {places[b].name}.
            </>
          ) : (
            source
          )}
        </p>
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
            ? "Bars extend left for declines and right for gains."
            : "Each row compares the two places on its own scale."}
      </p>
      <details key={id}>
        <summary>Rank all 50 states and DC by {m.label.toLowerCase()}</summary>
        <p>
          Ranks use displayed estimates. Equal values share a rank. Small
          differences may reflect sampling error.
        </p>
        <button onClick={() => setAscending(!ascending)}>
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
          .filter((k) => !Number.isFinite(value(k, id)))
          .map((k) => (
            <p key={k}>{places[k].name} unavailable</p>
          ))}
      </details>
      <details>
        <summary>Sources & definitions</summary>
        <p>
          <a href={m.url} target="_blank" rel="noreferrer">
            {source} ↗
          </a>
        </p>
        {m.source === "ACS" && (
          <p>
            2024 American Community Survey one-year estimates.{" "}
            {Number.isFinite(value(a, id + "Error")) ? (
              <>
                {[a, b]
                  .map(
                    (k) =>
                      k + " ±" + value(k, id + "Error").toLocaleString("en-US"),
                  )
                  .join(" · ")}{" "}
                in the units above. We flag overlapping 90% margins of error as
                inconclusive.
              </>
            ) : (
              "Calculated from published counts. Sampling uncertainty applies."
            )}
          </p>
        )}
        {id === "rent" && (
          <a href={measures.burden.url}>Rent share · ACS B25071 ↗</a>
        )}
        <p>
          December 2026 edition. Each measure uses the same period for both
          places. US values come from national releases.
        </p>
      </details>
    </aside>
  );
}

export default function Atlas() {
  const [view, setView] = useState(initial);
  useEffect(() => {
    function restore() {
      setView(parse(location.hash));
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  useEffect(() => {
    if (view.story)
      document
        .querySelector(".story [aria-expanded=true]")
        ?.closest(".story")
        ?.scrollIntoView({ block: "nearest" });
  }, [view.story]);
  function go(next: View) {
    const { a, b, tab, id, story } = next;
    location.hash = ["2026-12", a, b, tab, id, ...(story ? [story] : [])].join(
      "/",
    );
    setView(next);
  }
  return (
    <>
      <header>
        <svg width="30" height="32" viewBox="0 0 30 32" aria-hidden="true">
          <path fill="#103f91" d="M0 22L15 14L30 22L15 30Z" />
          <path fill="#2781e1" d="M0 16L15 8L30 16L15 24Z" />
          <path fill="#38c8c5" d="M0 10L15 2L30 10L15 18Z" />
        </svg>
        Econ Atlas<span>Compare states</span>
        <Search view={view} go={go} />
        <button onClick={() => go(initial)}>Reset comparison ↺</button>
      </header>
      <main>
        <MapPanel view={view} go={go} />
        <Comparison view={view} go={go} />
      </main>
    </>
  );
}
