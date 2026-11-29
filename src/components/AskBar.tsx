"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Home's big ask bar. Asking opens the Map with the answer in the panel. */
export function AskBar({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (text: string) => {
    const t = text.trim() || placeholder;
    router.push(`/map?q=${encodeURIComponent(t)}`);
  };
  return (
    <form
      className="flex w-full max-w-[720px] gap-2 rounded-[14px] border border-ea-border-strong bg-ea-panel p-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        go(q);
      }}
    >
      <label htmlFor="ask" className="sr-only">Ask a question</label>
      <input
        id="ask"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="min-h-12 min-w-0 flex-1 bg-transparent px-3.5 text-[17px] text-ea-text outline-none placeholder:text-ea-muted"
      />
      <button type="submit" className="min-h-12 rounded-[10px] bg-ea-teal px-[22px] font-semibold text-ea-bg">Ask</button>
    </form>
  );
}
