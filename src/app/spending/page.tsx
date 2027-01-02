"use client";

import {
  type CSSProperties,
  startTransition,
  Suspense,
  useEffect,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { link, places, placeView, review, states } from "../../atlas";
import {
  federalLabels,
  historyRows,
  milestones,
  share,
  stateLabels,
} from "../../spending";
import census from "../../../data/spending/states.json";
import "./spending.css";

const palette = [
  "#286855",
  "#254880",
  "#117b99",
  "#68b7be",
  "#db9536",
  "#936040",
  "#bc4643",
  "#939fb1",
];
const edition = "2027-01-01";
const omb =
  "https://www.whitehouse.gov/omb/information-resources/budget/historical-tables/";
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});
const byState: Record<string, number[]> = census.states;
const last = historyRows.length - 1;

// Both SVG axes use percentages so CSS can swap them without changing the data.
function yearPosition(index: number) {
  return (100 * index) / last;
}

function coordinates(index: number, center = 0): CSSProperties {
  return {
    "--time": yearPosition(index) + "%",
    "--share": center + "%",
  } as CSSProperties;
}

function boundary(i: number, k: number) {
  const { amounts, total } = historyRows[i];
  return (100 * amounts.slice(0, k).reduce((a, b) => a + b, 0)) / total;
}
const segments: number[][] = [[]];
historyRows.forEach(({ amounts }, i) => {
  if (amounts.some((a) => a < 0)) segments.push([]);
  else segments[segments.length - 1].push(i);
});
const bands = federalLabels.map((_, k) =>
  segments
    .filter((segment) => segment.length)
    .map((segment) => {
      const points = (edge: number) =>
        segment.map((i) => boundary(i, edge) + "," + yearPosition(i));
      return "M" + [...points(k), ...points(k + 1).reverse()].join(" ") + "Z";
    })
    .join(" "),
);

// Leave enough rows below each anchor for rotated labels on the shortest chart.
const bandNames = [
  { k: 0, at: 1954, clearance: 3, name: "Defense" },
  { k: 1, at: 1982, clearance: 11, name: "Social Security" },
  { k: 2, at: 2012, clearance: 8, name: "Medicare" },
  { k: 6, at: 1995, clearance: 7, name: "Interest" },
];

function Explorer() {
  const params = useSearchParams();
  const code = params.get("place") ?? "US";
  const federal = code === "US";
  const labels = federal ? federalLabels : stateLabels;
  const category = params.get("category");
  const chosen = category === null ? -1 : labels.indexOf(category);
  const requested = params.get("year");
  const index =
    requested === null
      ? last
      : historyRows.findIndex((r) => String(r.year) === requested);
  const [playback, setPlayback] = useState<"still" | "playing" | "paused">(
    "still",
  );
  const playing = playback === "playing";
  const revealing = playback !== "still";
  const i = index;
  function url(place: string, year: number, focus: number) {
    const query = new URLSearchParams({ edition, place, year: String(year) });
    if (focus >= 0) query.set("category", labels[focus]);
    return "/spending?" + query;
  }
  function select(year: number, focus = chosen, place = code) {
    setPlayback("still");
    window.history.pushState(null, "", url(place, year, focus));
  }
  useEffect(() => {
    const stop = () => setPlayback("still");
    window.addEventListener("popstate", stop);
    return () => window.removeEventListener("popstate", stop);
  }, []);
  useEffect(() => {
    if (!playing || !federal || index < 0) return;
    // The URL may still show the final year while a replay starts.
    if (index === last) return;
    const timer = setTimeout(() => {
      const next = new URL(window.location.href);
      next.searchParams.set("year", String(historyRows[index + 1].year));
      window.history.replaceState(null, "", next);
      if (index + 1 === last) setPlayback("still");
    }, 330);
    return () => clearTimeout(timer);
  }, [playing, federal, index]);
  if (
    (params.has("edition") && params.get("edition") !== edition) ||
    (!federal && !Object.hasOwn(byState, code)) ||
    (category !== null && chosen < 0) ||
    (federal
      ? index < 0
      : requested !== null && requested !== String(census.year))
  ) {
    return (
      <main className="budget">
        <h1>Spending detail unavailable</h1>
        <p>
          {code === "DC"
            ? "DC combines state and local responsibilities and is outside this state series."
            : "This place, edition, year or category is unavailable."}
        </p>
        <a href="/spending">Open current federal spending</a>
      </main>
    );
  }
  const { year, total, amounts, offset } = federal
    ? historyRows[i]
    : {
        year: census.year,
        total: byState[code][0],
        amounts: byState[code].slice(1),
        offset: 0,
      };
  const focus = chosen < 0 ? amounts.indexOf(Math.max(...amounts)) : chosen;
  const reading = share(amounts[focus], total);
  const unit = federal ? 1000000 : 1000;
  const name = federal ? "Federal" : places[code].name + " state";
  const opacity = (k: number) => (chosen < 0 || chosen === k ? 1 : 0.23);
  return (
    <main className="budget">
      <div className="budget-top">
        <a href={"/" + link(placeView(code, review))}>
          ← Econ Atlas · {federal ? "US overview" : places[code].name}
        </a>
        <select
          aria-label="Government"
          value={code}
          onChange={(e) =>
            select(
              e.target.value === "US" ? historyRows[last].year : census.year,
              -1,
              e.target.value,
            )
          }
        >
          <option value="US">Federal government</option>
          {states
            .filter((s) => s !== "DC")
            .map((s) => (
              <option key={s} value={s}>
                {places[s].name}
              </option>
            ))}
        </select>
      </div>
      <h1>{name} spending</h1>
      <p>
        {federal
          ? "Taxes, borrowing and other income fund federal spending."
          : "Federal grants help fund state spending. This includes state aid to local governments and excludes local governments’ own spending."}{" "}
        Each dollar shows how the government spent its money overall. We can’t
        trace your individual tax payment.
      </p>
      <div className="budget-sheet">
        {federal && (
          <section>
            <div className="budget-controls">
              <button
                onClick={() => {
                  if (playing) {
                    setPlayback("paused");
                    return;
                  }
                  const start = index === last ? 0 : index;
                  startTransition(() => {
                    window.history.pushState(
                      null,
                      "",
                      url(code, historyRows[start].year, chosen),
                    );
                    setPlayback("playing");
                  });
                }}
              >
                {playing ? "Ⅱ Pause" : index === last ? "▶ Play" : "▶ Resume"}
              </button>
              <input
                type="range"
                aria-label="Fiscal year"
                min={historyRows[0].year}
                max={historyRows[last].year}
                value={year}
                onChange={(e) => select(Number(e.target.value))}
              />
              <strong>{year}</strong>
            </div>
            <div className="budget-reading">
              <i style={{ background: palette[focus] }} />
              <select
                aria-label="Follow a spending category"
                value={chosen}
                onChange={(e) => select(year, Number(e.target.value))}
              >
                <option value={-1}>
                  Largest · {labels[amounts.indexOf(Math.max(...amounts))]}
                </option>
                {labels.map((label, k) => (
                  <option key={label} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <strong>
                {reading}% · {reading}¢ per $1
              </strong>
            </div>
            <div className="timeline">
              <div className="plot">
                <div className="spending-scale">
                  {[0, 25, 50, 75, 100].map((n) => (
                    <span key={n}>{n}%</span>
                  ))}
                </div>
                <div
                  className="river"
                  key={playing ? "playing" : "still"}
                  data-playing={playing}
                  role="img"
                  aria-label="Federal spending shares by fiscal year, 1940 through 2025. Select a year above for amounts."
                >
                  <div
                    className="reveal"
                    style={coordinates(revealing ? i : last)}
                  >
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                      <g>
                        {bands.map((points, k) => (
                          <path
                            key={k}
                            d={points}
                            fill={palette[k]}
                            opacity={opacity(k)}
                            stroke="white"
                            strokeWidth=".17"
                          />
                        ))}
                      </g>
                    </svg>
                    {bandNames.map(({ k, at, clearance, name }) => {
                      if (revealing && year < at + clearance) return null;
                      if (chosen >= 0 && chosen !== k) return null;
                      const j = at - historyRows[0].year;
                      return (
                        <strong
                          key={k}
                          className={`band-name band-${k}`}
                          style={coordinates(
                            j,
                            (boundary(j, k) + boundary(j, k + 1)) / 2,
                          )}
                        >
                          {name}
                        </strong>
                      );
                    })}
                  </div>
                  {historyRows.map(({ year: y }, j) =>
                    (y % 10 === 0 || j === last) && Math.abs(i - j) > 4 ? (
                      <span key={j} style={coordinates(j)}>
                        {y}
                      </span>
                    ) : null,
                  )}
                  <b style={coordinates(i)}>
                    <em>{year}</em>
                  </b>
                </div>
              </div>
              <div
                className="timeline-notes"
                aria-label="Spending milestones"
                role="group"
              >
                {milestones.map((m) => (
                  <button
                    key={m.year}
                    style={{
                      ...coordinates(m.year - historyRows[0].year),
                      visibility:
                        revealing && year < m.year ? "hidden" : "visible",
                    }}
                    aria-current={year === m.year ? "true" : undefined}
                    onClick={() => select(m.year, m.category)}
                  >
                    <strong>{m.year}</strong> {m.text}
                  </button>
                ))}
              </div>
            </div>
            <p className="budget-note">
              The gap marks{" "}
              <button onClick={() => select(1944, 5)}>
                negative net veterans spending in 1944
              </button>
              .
            </p>
          </section>
        )}
        <section>
          <div className="budget-year">
            Fiscal year {year} ·{" "}
            {federal ? "Net outlays" : "General expenditure"}
          </div>
          <div className="budget-total" title={money.format(total * unit)}>
            {compact.format(total * unit)}{" "}
            <a href={federal ? omb : census.source}>
              {federal ? "OMB · Tables 3.1 and 1.1" : "US Census Bureau"} ↗
            </a>
          </div>
          {amounts.some((a) => a < 0) ? (
            <p>
              The chart skips this year because net spending in one category was
              negative. See the signed amounts below.
            </p>
          ) : (
            <div className="dollar">
              {amounts.map((a, k) => (
                <span
                  key={k}
                  style={{
                    width: (100 * a) / total + "%",
                    background: palette[k],
                    opacity: opacity(k),
                  }}
                />
              ))}
            </div>
          )}
          <table>
            <caption>Where each dollar went</caption>
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Per $1</th>
                <th>Spent</th>
              </tr>
            </thead>
            <tbody>
              {amounts.map((a, k) => (
                <tr key={k}>
                  <th scope="row">
                    <button
                      aria-pressed={chosen === k}
                      onClick={() => select(year, chosen === k ? -1 : k)}
                    >
                      <i style={{ background: palette[k] }} />
                      {labels[k]}
                    </button>
                  </th>
                  <td>{share(a, total)}¢</td>
                  <td>{compact.format(a * unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="budget-note">
            Select a purpose to highlight it. Rounded amounts may not add to $1.
          </p>
          <details>
            <summary>Exact amounts and sources</summary>
            {labels.map((label, k) => (
              <p key={label}>
                {label} · {money.format(amounts[k] * unit)}
              </p>
            ))}
            <strong>Total · {money.format(total * unit)}</strong>
            <p>
              {federal
                ? `Other includes education, training, social services, physical resources and remaining functions, including undistributed offsetting receipts of ${money.format(offset * unit)}. These receipts reduce outlays. Health includes more than Medicaid. The 1976 transition quarter is excluded when the fiscal year moved from July to October. OMB FY 2027 budget, April 2026. Actuals only.`
                : "Other includes police, natural resources, parks, administration, debt interest and unallocated or remaining general spending. State and federal figures overlap because of grants. Do not add them together. DC combines state and local responsibilities and is excluded."}
            </p>
            Edition {edition}
          </details>
        </section>
      </div>
    </main>
  );
}

export default function Spending() {
  return (
    <Suspense fallback={<p>Loading spending history…</p>}>
      <Explorer />
    </Suspense>
  );
}
