import {
  catalog,
  withRanking,
  format,
  laborSources,
  link,
  places,
  placeView,
  ranks,
  value,
  type View,
} from "../atlas";
import { growth } from "./Labor";

export function Measures({
  view,
  go,
  peerSelector,
}: {
  peerSelector: React.ReactNode;
  view: View;
  go: (v: View) => void;
}) {
  const { a, id, edition, tab, ranking } = view;
  const { measures, tabs } = catalog(edition);
  const m = measures[id];
  const amount = (row: string) =>
    row === "jobs"
      ? growth(a, edition)
      : format(row, value(a, row, edition), false, edition);
  const rows =
    tab === "Overview"
      ? ["income", "rent", "burden", "home", "prices", "school", "total", "tax"]
      : tabs[tab];
  const sorted = ranks(id, edition);
  const margin = value(a, id + "Error", edition);
  const labor = laborSources(id, edition);
  function select(topic: string, row: string) {
    go({ ...placeView(a, edition), tab: topic, id: row });
  }
  return (
    <div className="sheet">
      <div className="detailHead">
        <h2>{places[a].name} in detail</h2>
        {peerSelector}
      </div>
      <nav aria-label="Measures">
        {Object.keys(tabs).map((topic) => (
          <button
            key={topic}
            aria-pressed={topic === tab}
            className={topic === tab ? "on" : ""}
            onClick={() => select(topic, tabs[topic][0])}
          >
            {topic}
          </button>
        ))}
      </nav>
      <div className="selected" aria-live="polite">
        <h3 id="selected-measure" tabIndex={-1}>
          {m.label} · {amount(id)}
        </h3>
        <p>
          <a href={a === "US" && labor ? labor.url : m.url}>
            {m.source} · {m.year}
          </a>{" "}
          · {m.note}
        </p>
        {m.source === "ACS" && (
          <p>
            {Number.isFinite(margin)
              ? "90% margin of error ±" +
                (m.unit === "money" ? "$" : "") +
                margin.toLocaleString("en-US") +
                (m.unit === "percent" ? " percentage points" : "")
              : "Margin of error unavailable. Sampling uncertainty applies."}
          </p>
        )}
        {!Number.isFinite(value(a, id, edition)) && (
          <button
            className="action"
            onClick={() =>
              select("Overview", id === "income" ? "rent" : "income")
            }
          >
            See {id === "income" ? "rent" : "household income"} for{" "}
            {places[a].name} →
          </button>
        )}
      </div>
      {rows.map((row) => (
        <button
          className="metric"
          key={row}
          aria-pressed={row === id}
          onClick={() => select(tab, row)}
        >
          <span>
            {measures[row].label} <sub>{measures[row].year}</sub>
          </span>
          <b>{amount(row)}</b>
        </button>
      ))}
      <button
        className="action"
        aria-expanded={!!ranking}
        onClick={() => go(withRanking(view, ranking ? undefined : "high"))}
      >
        Rank states and DC by {m.label.toLowerCase()} {ranking ? "−" : "+"}
      </button>
      {ranking && (
        <div id="board">
          <button
            onClick={() =>
              go(withRanking(view, ranking === "low" ? "high" : "low"))
            }
          >
            {ranking === "low" ? "Lowest first ↑" : "Highest first ↓"}
          </button>
          {(ranking === "low" ? sorted.reverse() : sorted).map((row) => (
            <a
              key={row.k}
              href={link({ ...placeView(row.k, edition), tab, id })}
            >
              {row.rank}. {places[row.k].name}
              <span>{row.amount}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function Households({ view }: { view: View }) {
  const { a, edition } = view;
  const { measures } = catalog(edition);
  return (
    <div className="sheet household">
      <h2>Households · {measures.income.year}</h2>
      {["income", "rent", "burden"].map((id) => {
        const margin = value(a, id + "Error", edition);
        return (
          <a
            className="metric"
            key={id}
            href={link({ ...placeView(a, edition), tab: "Overview", id })}
          >
            <span>{measures[id].label}</span>
            <b>
              {format(id, value(a, id, edition), false, edition)}
              {Number.isFinite(margin) && (
                <>
                  {" "}
                  ±{margin.toLocaleString("en-US")}
                  {id === "burden" && " pp"}
                </>
              )}
            </b>
          </a>
        );
      })}
      <p>
        Census ACS one-year medians with 90% margins of error. Rent includes
        tenant-paid utilities. The rent share margin is in percentage points
        (pp).
      </p>
      <div className="quick">
        <a
          href={link({
            ...placeView(a, edition),
            tab: "Education",
            id: "school",
          })}
        >
          Education →
        </a>
        <a
          href={link({
            ...placeView(a, edition),
            tab: "Spending",
            id: "total",
          })}
        >
          Spending →
        </a>
      </div>
    </div>
  );
}
