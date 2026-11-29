import Link from "next/link";
import type { ReactNode } from "react";
import { FAMILY_COLORS, ICONS, type Family, type IconName } from "@/lib/industries";
import type { Source } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Glyph({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-[18px] flex-none fill-none stroke-current", className)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Line glyph in a colored rounded badge, one color per industry family. */
export function Badge({ icon, family, className }: { icon: IconName; family: Family; className?: string }) {
  const c = FAMILY_COLORS[family];
  return (
    <span className={cn("flex size-8 flex-none items-center justify-center rounded-[9px]", className)} style={{ background: c.bg, color: c.fg }}>
      <Glyph name={icon} />
    </span>
  );
}

/** Small source line with the as-of date; the full source sits behind a tap (title + link). */
export function SourceNote({ source, prefix, className }: { source: Source; prefix?: string; className?: string }) {
  const asOf = /^\d{4}-\d{2}$/.test(source.asOf) ? monthName(source.asOf) : source.asOf;
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      title={`${source.name}. Downloaded or published ${source.updated}.`}
      className={cn("text-xs text-ea-muted hover:text-ea-text", className)}
    >
      {prefix ? `${prefix} ` : ""}
      {source.agency} · {asOf}
    </a>
  );
}

/** Same as SourceNote, as plain text (for use inside links). */
export function SourceText({ source, className }: { source: Source; className?: string }) {
  const asOf = /^\d{4}-\d{2}$/.test(source.asOf) ? monthName(source.asOf) : source.asOf;
  return <span className={cn("text-xs text-ea-muted", className)} title={source.name}>{source.agency} · {asOf}</span>;
}

function monthName(p: string) {
  const [y, m] = p.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}`;
}

export function Header({ active, children, dataNote }: { active: "home" | "map"; children?: ReactNode; dataNote: string }) {
  const tab = (href: string, label: string, on: boolean) => (
    <Link href={href} className={cn("py-1.5", on ? "border-b-2 border-ea-teal font-semibold text-white" : "text-ea-muted hover:text-white")} aria-current={on ? "page" : undefined}>
      {label}
    </Link>
  );
  return (
    <header className={cn("flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-ea-border bg-ea-panel", active === "home" ? "px-6 py-3" : "px-5 py-2.5")}>
      <Link href="/" className="font-display text-lg font-bold">Econ Atlas</Link>
      <nav className="flex gap-5">
        {tab("/", "Home", active === "home")}
        {tab("/map", "Map", active === "map")}
      </nav>
      {children}
      <div className="ml-auto text-xs text-ea-muted">{dataNote}</div>
    </header>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("flex min-w-0 flex-col gap-3 rounded-2xl border border-ea-border bg-ea-panel p-5", className)}>{children}</section>;
}
