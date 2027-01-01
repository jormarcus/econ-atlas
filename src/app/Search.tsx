import { useRef, useState } from "react";
import { type View, catalog, placeView, review } from "../atlas";
import { spendingSearch, search, unsupported, missingTopics, type Result, type Pick, historyKey, recentPicks } from "../search";

export default function Search({
  view,
  go,
}: {
  view: View;
  go: (v: View) => void;
}) {
  const { measures, tabs } = catalog(view.edition);
  const key = historyKey(view.edition);
  function recent() {
    try {
      return recentPicks(localStorage.getItem(key) ?? "[]", view.edition);
    } catch {
      return [];
    }
  }
  function save(picks: Pick[]) {
    try {
      localStorage.setItem(key, JSON.stringify(picks.slice(-30)));
    } catch {}
  }
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(""),
    [submitted, setSubmitted] = useState(""),
    [open, setOpen] = useState(false),
    [picks, setPicks] = useState<Pick[]>([]);
  const count = (id: string) => picks.filter((p) => p.id === id).length;
  const top = [...new Set(picks.map((p) => p.id).reverse())]
    .sort((a, b) => count(b) - count(a))
    .slice(0, 3);
  const defaults: Result[] = top.map((id) => ({
    measure: true,
    title: measures[id].label,
    view: {
      ...(view.single ? placeView(view.a, view.edition) : view),
      id,
      tab: Object.keys(tabs).find((t) => tabs[t].includes(id))!,
      story: "",
    },
  }));
  const nationalOnly = /\b(inflation|cpi|consumer prices?|hourly|earnings|pay|wages?)\b/i.test(submitted);
  const gap = unsupported(submitted);
  const results = submitted
    ? search(submitted, view)
    : q.trim()
      ? []
      : defaults
          .concat(
            ["Indiana", "Rent as a share of income", "Lynnwood"].flatMap((t) =>
              search(t, view).slice(0, 1),
            ),
          )
          .filter(
            (r, i, all) =>
              all.findIndex(
                (s) =>
                  s.view.id === r.view.id &&
                  s.view.indicator === r.view.indicator &&
                  s.view.output === r.view.output &&
                  s.view.a === r.view.a &&
                  s.view.b === r.view.b &&
                  s.view.story === r.view.story,
              ) === i,
          );
  const currentGDP = submitted && !results.length && view.edition !== review
    ? search(submitted, { ...view, edition: review })
        .find(({ view: result }) => result.output || result.indicator === "gdp")
    : undefined;
  function choose({ view: next, measure }: Result) {
    if (measure) {
      const updated = [...recent(), { id: next.id, time: Date.now() }].slice(
        -30,
      );
      save(updated);
      setPicks(updated);
    }
    input.current?.focus();
    setSubmitted("");
    go(next);
    setQ("");
    setOpen(false);
  }
  return (
    <form
      role="search"
      onMouseDown={(e) => {
        if (e.target instanceof HTMLButtonElement) e.preventDefault();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          input.current?.focus();
          setOpen(false);
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        if (spendingSearch(term)) {
          window.location.assign("/spending");
          return;
        }
        const matches = search(term, view);
        if (matches.length === 1) choose(matches[0]);
        else {
          setSubmitted(term);
          setOpen(true);
        }
      }}
    >
      <input
        ref={input}
        type="search"
        autoComplete="off"
        placeholder="Search places, measures or projects…"
        aria-label="Search states, topics or projects"
        maxLength={100}
        value={q}
        onChange={(e) => {
          setSubmitted("");
          setQ(e.target.value);
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onFocus={() => {
          const p = recent();
          save(p);
          setPicks(p);
          setOpen(true);
        }}
      />
      <button aria-label="Search">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M2 9h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </button>
      {open && (!q.trim() || submitted) && (
        <div className="choices">
          <small>
            {q
              ? "Results"
              : top.length
                ? "Based on your searches"
                : "Explore the atlas"}
          </small>
          {results.map((result, i) => (
            <button type="button" key={i} onClick={() => choose(result)}>
              {result.title}
            </button>
          ))}
          {!results.length && (
            <>
              <p role="status">
                {currentGDP
                  ? "GDP is available in the current edition."
                  : nationalOnly
                  ? "No match for this request. CPI-U and private hourly pay before inflation are available for the US in the current edition."
                  : gap
                  ? gap + " data is unavailable in this edition."
                  : "No match. Was your question about one of these topics?"}
              </p>
              {currentGDP && (
                <button type="button" onClick={() => choose(currentGDP)}>
                  Open {currentGDP.title}
                </button>
              )}
              {nationalOnly && (
                <button type="button" onClick={() => choose({
                  title: "US overview", view: placeView("US", review),
                })}>Open current US overview</button>
              )}
              {!currentGDP && !nationalOnly && !gap &&
                missingTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setQ(topic);
                      setSubmitted(topic);
                    }}
                  >
                    {topic}
                  </button>
                ))}
              <p>Try “Ohio vs Michigan rent” or “Kokomo”.</p>
            </>
          )}
          <p>
            Suggestions use up to 30 measure picks from the last 30 days on this
            browser. Search text stays private.
          </p>
          <button
            type="button"
            onClick={() => {
              save([]);
              setSubmitted("");
              setPicks([]);
              setQ("");
            }}
          >
            Clear history
          </button>
        </div>
      )}
    </form>
  );
}
