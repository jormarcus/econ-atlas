import { useRef, useState } from "react";
import { type View, measures, tabs } from "../atlas";
import { search, unsupported, missingTopics, type Result } from "../search";

const key = "atlas.picks.v1";
type Pick = { id: string; time: number };
function recent(): Pick[] {
  try {
    const p: Pick[] = JSON.parse(localStorage.getItem(key) ?? "[]");
    return p
      .filter(
        (x) =>
          Object.hasOwn(measures, x.id) &&
          Number.isFinite(x.time) &&
          x.time <= Date.now() &&
          Date.now() - x.time < 30 * 86400000,
      )
      .slice(-30);
  } catch {
    return [];
  }
}
function save(p: Pick[]) {
  try {
    localStorage.setItem(key, JSON.stringify(p.slice(-30)));
  } catch {}
}
export default function Search({
  view,
  go,
}: {
  view: View;
  go: (v: View) => void;
}) {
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
      ...view,
      id,
      tab: Object.keys(tabs).find((t) => tabs[t].includes(id))!,
      story: "",
    },
  }));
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
                  s.view.a === r.view.a &&
                  s.view.b === r.view.b &&
                  s.view.story === r.view.story,
              ) === i,
          );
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
        placeholder="Search states, rent, school spending…"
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
      <button aria-label="Search">→</button>
      {open && (!q.trim() || submitted) && (
        <div className="choices">
          <small>
            {q
              ? "Results"
              : top.length
                ? "Based on your searches"
                : "Try a comparison"}
          </small>
          {results.map((result, i) => (
            <button type="button" key={i} onClick={() => choose(result)}>
              {result.title}
            </button>
          ))}
          {!results.length && (
            <>
              <p role="status">
                {gap
                  ? gap + " data is unavailable in this edition."
                  : "No match. Was your question about one of these topics?"}
              </p>
              {!gap &&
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
