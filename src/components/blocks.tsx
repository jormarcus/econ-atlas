"use client";
/** Fixed components the answer spec renders from. Numbers come only from query results. */
import { useState } from "react";
import type { ComparisonResult, MixResult, RankingResult } from "@/lib/queries";
import type { ThreadResult } from "@/lib/thread";
import { Badge, SourceNote } from "./bits";
import { FAMILY_COLORS } from "@/lib/industries";

export function RankingBars({ r }: { r: RankingResult }) {
  const max = Math.max(...r.rows.map((x) => Math.abs(x.value)), Math.abs(r.us?.value ?? 0)) || 1;
  return (
    <div className="grid items-center gap-x-3 gap-y-2.5" style={{ gridTemplateColumns: "28px minmax(80px,120px) minmax(0,1fr) 56px" }}>
      {r.rows.map((row, i) => (
        <RowFrag key={row.code} rank={i + 1} name={row.name} pct={(Math.abs(row.value) / max) * 100} display={row.display} first={i === 0} />
      ))}
      {r.us && (
        <>
          <span />
          <span className="text-ea-muted">US average</span>
          <span className="h-0 border-t-2 border-dashed border-ea-dim" style={{ width: `${(Math.abs(r.us.value) / max) * 100}%` }} />
          <span className="text-right text-ea-muted">{r.us.display}</span>
        </>
      )}
    </div>
  );
}

function RowFrag({ rank, name, pct, display, first }: { rank: number; name: string; pct: number; display: string; first: boolean }) {
  return (
    <>
      <b className={first ? "text-ea-teal" : "text-ea-muted"}>{rank}</b>
      <span className="truncate">{name}</span>
      <span className="h-3 rounded-[3px]" style={{ width: `${Math.max(pct, 2)}%`, background: first ? "var(--ea-teal)" : "var(--ea-bar)" }} />
      <b className="text-right">{display}</b>
    </>
  );
}

export function ComparisonBlock({ r }: { r: ComparisonResult }) {
  const hasUs = r.a.code === "US" || r.b.code === "US";
  const rows = [r.a, r.b, ...(r.us && !hasUs ? [{ ...r.us, name: "US average" }] : [])];
  const max = Math.max(...rows.map((x) => Math.abs(x.value))) || 1;
  return (
    <div className="flex flex-col gap-2">
      <div className="text-xs text-ea-muted">{r.label} · {r.period}</div>
      {rows.map((row, i) => (
        <div key={row.code + i} className="grid items-center gap-3" style={{ gridTemplateColumns: "minmax(80px,120px) minmax(0,1fr) 56px" }}>
          <span className={row.code === "US" ? "text-ea-muted" : ""}>{row.name}</span>
          {row.code === "US" ? (
            <span className="h-0 border-t-2 border-dashed border-ea-dim" style={{ width: `${(Math.abs(row.value) / max) * 100}%` }} />
          ) : (
            <span className="h-3 rounded-[3px]" style={{ width: `${Math.max((Math.abs(row.value) / max) * 100, 2)}%`, background: i === 0 ? "var(--ea-teal)" : "var(--ea-bar)" }} />
          )}
          <b className="text-right">{row.display}</b>
        </div>
      ))}
    </div>
  );
}

/** "What X makes": top industries as icon + bar, the rest behind "more". */
export function MixBlock({ r, title }: { r: MixResult; title?: string }) {
  const [more, setMore] = useState(false);
  const rows = more ? [...r.rows, ...r.more] : r.rows;
  const max = r.rows[0]?.share || 1;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="text-xs text-ea-muted">{title ?? `What ${r.placeName} makes`} · share of the economy</div>
      {rows.map((row) => (
        <div key={row.line} className="flex items-center gap-3" title={row.technical}>
          <Badge icon={row.icon} family={row.family} />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2"><span>{row.name}</span><span className="text-ea-muted">{row.display}</span></div>
            <div className="mt-0.5 h-[5px] rounded-[3px]" style={{ width: `${Math.max((row.share / max) * 100, 2)}%`, background: FAMILY_COLORS[row.family].fg }} />
          </div>
        </div>
      ))}
      {r.more.length > 0 && (
        <button type="button" onClick={() => setMore(!more)} className="self-start text-xs text-ea-muted hover:text-ea-text">
          {more ? "Show less" : `${r.more.length} more`}
        </button>
      )}
      <SourceNote source={r.source} prefix="GDP by industry ·" />
    </div>
  );
}

export function RippleList({ r, limit = 5 }: { r: ThreadResult; limit?: number }) {
  const [more, setMore] = useState(false);
  const rows = more ? r.ripple : r.ripple.slice(0, limit);
  return (
    <div className="flex flex-col gap-2">
      {rows.map((row) => (
        <div key={row.key} className="flex items-center gap-3">
          <Badge icon={row.icon} family={row.family} />
          <span className="flex-1">{row.name}</span>
          <b style={{ color: row.changePct < 0 ? "var(--ea-warm)" : "var(--ea-teal)" }}>{row.display}</b>
        </div>
      ))}
      {r.ripple.length > limit && (
        <button type="button" onClick={() => setMore(!more)} className="self-start text-xs text-ea-muted hover:text-ea-text">
          {more ? "Show less" : `${r.ripple.length - limit} more`}
        </button>
      )}
    </div>
  );
}

export function feltMostSentence(r: ThreadResult): string {
  const names = r.states.slice(0, 4).map((s) => s.name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return `Felt most in ${list}, where ${r.industryName.toLowerCase()} and the industries it buys from are a bigger slice of the economy.`;
}
