import { useState } from "react";
import { type View, measures, tabs } from "../atlas";
import { search } from "../search";

const key = "atlas.picks.v1";
type Pick = { id: string; time: number };
function recent(): Pick[] {
  try {
    const p: Pick[] = JSON.parse(localStorage.getItem(key) ?? "[]");
    return p
      .filter(
        (x) =>
          Object.hasOwn(measures, x.id) && Date.now() - x.time < 30 * 86400000,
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
  const [q, setQ] = useState(""),
    [open, setOpen] = useState(false),
    [picks, setPicks] = useState<Pick[]>([]);
  const count = (id: string) => picks.filter((p) => p.id === id).length;
  const top = [...new Set(picks.map((p) => p.id).reverse())]
    .sort((a, b) => count(b) - count(a))
    .slice(0, 3);
  const defaults = top.map((id) => ({
    title: measures[id].label,
    view: {
      ...view,
      id,
      tab: Object.keys(tabs).find((t) => tabs[t].includes(id))!,
      story: "",
    },
  }));
  const results = q.trim()
    ? search(q, view)
    : defaults
        .concat(
          ["Indiana", "Rent share", "Lynnwood"].flatMap((t) =>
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
  function choose(next: View) {
    if (q.trim() && !next.story && next.b !== "US")
      save([...recent(), { id: next.id, time: Date.now() }]);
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
        if (e.key === "Escape") setOpen(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (results.length === 1) choose(results[0].view);
        else setOpen(true);
      }}
    >
      <input
        type="search"
        autoComplete="off"
        placeholder="Search states, rent, school spending…"
        aria-label="Search states, topics or projects"
        maxLength={100}
        value={q}
        onChange={(e) => {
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
      {open && (
        <div className="choices">
          <small>
            {q
              ? "Results"
              : top.length
                ? "Based on your searches"
                : "Try a comparison"}
          </small>
          {results.map(({ title, view: v }, i) => (
            <button type="button" key={i} onClick={() => choose(v)}>
              {title}
            </button>
          ))}
          {!results.length && (
            <p>
              No match in this edition. Try “Ohio vs Michigan rent” or “Kokomo”.
            </p>
          )}
          <p>
            Suggestions use up to 30 measure picks from the last 30 days on this
            browser. Search text stays private.
          </p>
          <button
            type="button"
            onClick={() => {
              save([]);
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
