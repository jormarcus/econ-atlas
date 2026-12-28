import assert from "node:assert/strict";
import { test } from "node:test";

// Synthetic inputs only. The search outcome is supplied by the fixture.
const topics = ["housing", "spending", "education", "childcare", "insurance", "wages", "unknown"] as const;
const gaps = ["childcare", "insurance", "wages"] as const;
const outcomes = ["matched", "ambiguous", "unsupported", "unknown"] as const;
const results = ["profile", "comparison", "metric", "initiative"] as const;
const answers = ["yes", "no"] as const;

type Topic = (typeof topics)[number];
type Outcome = (typeof outcomes)[number];
type Increment =
  | ["search_submitted", Topic, Outcome]
  | ["result_opened", Topic, (typeof results)[number]]
  | ["search_retried", Topic]
  | ["gap_selected", (typeof gaps)[number]]
  | ["answer_feedback", Topic, (typeof answers)[number]];

function allowed<T extends string>(values: readonly T[], value: unknown): value is T {
  return values.some((option) => option === value);
}

type Attribution = {
  topic: Topic;
  outcome: Outcome;
  remainingMs: number;
  opened: boolean;
  answered: boolean;
  gapChosen: boolean;
};

class Page {
  private optedIn = false;
  private current?: Attribution;
  readonly increments: Increment[] = [];

  consent(enabled: boolean) {
    this.optedIn = enabled;
    if (!enabled) this.leave();
  }

  leave() {
    this.current = undefined;
  }

  advance(ms: number) {
    if (!this.current) return;
    this.current.remainingMs -= ms;
    if (this.current.remainingMs < 0) this.leave();
  }

  submit(text: string, topic: unknown, outcome: unknown) {
    if (!this.optedIn || !text.trim()) return;
    if (!allowed(topics, topic) || !allowed(outcomes, outcome)) {
      this.leave();
      return;
    }
    if (this.current && !this.current.opened) {
      this.increments.push(["search_retried", this.current.topic]);
    }
    this.start(topic, outcome);
  }

  resolve(topic: unknown) {
    if (this.current?.outcome === "ambiguous" && allowed(topics, topic)) {
      this.start(topic, "matched");
    }
  }

  private start(topic: Topic, outcome: Outcome) {
    this.increments.push(["search_submitted", topic, outcome]);
    this.current = {
      topic,
      outcome,
      remainingMs: 60_000,
      opened: false,
      answered: false,
      gapChosen: false,
    };
  }

  open(kind: unknown, succeeded: boolean) {
    const search = this.current;
    if (search?.outcome !== "matched" || search.opened || !succeeded) return;
    if (!allowed(results, kind)) return;
    search.opened = true;
    this.increments.push(["result_opened", search.topic, kind]);
  }

  feedback(answer: unknown) {
    const search = this.current;
    if (!search?.opened || search.answered || !allowed(answers, answer)) return;
    search.answered = true;
    this.increments.push(["answer_feedback", search.topic, answer]);
  }

  gap(topic: unknown) {
    const search = this.current;
    if (search?.outcome !== "unknown" || search.gapChosen || !allowed(gaps, topic)) return;
    search.gapChosen = true;
    this.increments.push(["gap_selected", topic]);
  }
}

function optedInPage() {
  const page = new Page();
  page.consent(true);
  return page;
}

test("default off, explicit opt-in and withdrawal never backfill attribution", () => {
  const page = new Page();
  page.submit("rent", "housing", "matched");
  page.open("metric", true);
  page.feedback("yes");
  page.submit("?", "unknown", "unknown");
  page.gap("wages");
  assert.deepEqual(page.increments, []);

  page.consent(true);
  page.gap("wages");
  page.open("metric", true);
  page.submit("rent", "housing", "matched");
  page.open("metric", true);
  page.consent(false);
  page.feedback("yes");
  page.submit("?", "unknown", "unknown");
  page.gap("insurance");
  page.consent(true);
  page.feedback("no");
  page.submit("school", "education", "matched");
  assert.deepEqual(page.increments, [
    ["search_submitted", "housing", "matched"],
    ["result_opened", "housing", "metric"],
    ["search_submitted", "education", "matched"],
  ]);
});

test("withdrawal cancels pending attribution even after opting in again", () => {
  const page = optedInPage();
  page.submit("rent", "housing", "matched");
  page.consent(false);
  page.consent(true);
  page.open("metric", true);
  page.submit("?", "unknown", "unknown");
  page.consent(false);
  page.consent(true);
  page.gap("wages");
  assert.deepEqual(page.increments, [
    ["search_submitted", "housing", "matched"],
    ["search_submitted", "unknown", "unknown"],
  ]);
});

test("only committed nonempty searches count, even when suggestions open", () => {
  const page = optedInPage();
  page.open("profile", true);
  page.submit("", "housing", "matched");
  page.submit("  \t", "housing", "matched");
  assert.deepEqual(page.increments, []);
});

test("each replacement credits the preceding topic once until a result opens", () => {
  const page = optedInPage();
  page.submit("wages", "wages", "unsupported");
  page.advance(60_000);
  page.submit("spending", "spending", "ambiguous");
  page.advance(1);
  page.submit("rent", "housing", "matched");
  page.open("metric", false);
  page.submit("rent", "housing", "matched");
  page.open("comparison", true);
  page.submit("school", "education", "matched");
  assert.deepEqual(page.increments, [
    ["search_submitted", "wages", "unsupported"],
    ["search_retried", "wages"],
    ["search_submitted", "spending", "ambiguous"],
    ["search_retried", "spending"],
    ["search_submitted", "housing", "matched"],
    ["search_retried", "housing"],
    ["search_submitted", "housing", "matched"],
    ["result_opened", "housing", "comparison"],
    ["search_submitted", "education", "matched"],
  ]);
});

test("resolving ambiguity starts a fresh matched window without a retry", () => {
  const page = optedInPage();
  page.submit("spending", "spending", "ambiguous");
  page.open("metric", true);
  page.gap("childcare");
  page.advance(59_999);
  page.resolve("education");
  page.resolve("spending");
  page.advance(60_000);
  page.open("metric", true);
  assert.deepEqual(page.increments, [
    ["search_submitted", "spending", "ambiguous"],
    ["search_submitted", "education", "matched"],
    ["result_opened", "education", "metric"],
  ]);
});

test("only the first successful open and first voluntary answer count per result", () => {
  const page = optedInPage();
  page.submit("Indiana", "unknown", "matched");
  page.open("profile", false);
  page.feedback("yes");
  page.open("profile", true);
  page.open("comparison", true);
  page.feedback("no");
  page.feedback("no");
  page.feedback("yes");
  page.submit("Kokomo", "unknown", "matched");
  page.open("initiative", true);
  page.feedback("yes");
  assert.deepEqual(page.increments, [
    ["search_submitted", "unknown", "matched"],
    ["result_opened", "unknown", "profile"],
    ["answer_feedback", "unknown", "no"],
    ["search_submitted", "unknown", "matched"],
    ["result_opened", "unknown", "initiative"],
    ["answer_feedback", "unknown", "yes"],
  ]);
});

test("only a voluntary coarse button choice after no match counts as a gap", () => {
  const page = optedInPage();
  page.gap("wages");
  page.submit("insurance", "insurance", "unsupported");
  page.gap("insurance");
  page.open("metric", true);
  page.submit("?", "unknown", "unknown");
  page.open("profile", true);
  page.gap("housing");
  page.gap("childcare");
  page.gap("wages");
  assert.deepEqual(page.increments, [
    ["search_submitted", "insurance", "unsupported"],
    ["search_retried", "insurance"],
    ["search_submitted", "unknown", "unknown"],
    ["gap_selected", "childcare"],
  ]);
});

test("only fixed counter dimensions survive arbitrary text and malformed labels", () => {
  const page = optedInPage();
  const text = "private@example.invalid WA vs IN?visitor=secret";
  page.submit(text, text, "unknown");
  page.submit(text, "housing", text);
  page.submit(text, "unknown", "unknown");
  page.gap(text);
  page.submit(text, "housing", "matched");
  page.open({ kind: "metric", text }, true);
  page.open("comparison", true);
  page.feedback(text);
  page.feedback("yes");
  assert.deepEqual(page.increments, [
    ["search_submitted", "unknown", "unknown"],
    ["search_retried", "unknown"],
    ["search_submitted", "housing", "matched"],
    ["result_opened", "housing", "comparison"],
    ["answer_feedback", "housing", "yes"],
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(page)), {
    optedIn: true,
    current: {
      topic: "housing",
      outcome: "matched",
      remainingMs: 60_000,
      opened: true,
      answered: true,
      gapChosen: false,
    },
    increments: page.increments,
  });
});

test("timeout and leaving the page end open, retry, gap and feedback eligibility", () => {
  for (const expire of [(page: Page) => page.advance(60_001), (page: Page) => page.leave()]) {
    const page = optedInPage();
    page.submit("rent", "housing", "matched");
    expire(page);
    page.open("metric", true);
    page.submit("?", "unknown", "unknown");
    expire(page);
    page.gap("wages");
    page.submit("spending", "spending", "ambiguous");
    expire(page);
    page.resolve("education");
    page.submit("school", "education", "matched");
    page.open("metric", true);
    expire(page);
    page.feedback("yes");
    assert.deepEqual(page.increments, [
      ["search_submitted", "housing", "matched"],
      ["search_submitted", "unknown", "unknown"],
      ["search_submitted", "spending", "ambiguous"],
      ["search_submitted", "education", "matched"],
      ["result_opened", "education", "metric"],
    ]);
  }
});

// One complete partition, without overlapping subtotals or rolling windows.
function report(counts: readonly number[]) {
  const cells = counts.map((count) => count >= 10 ? count : null);
  const total = cells.includes(null) ? null : counts.reduce((sum, count) => sum + count, 0);
  return { cells, total };
}

test("suppress small cells and totals that expose them by subtraction", () => {
  assert.deepEqual(report([0, 9, 10, 11]), { cells: [null, null, 10, 11], total: null });
  assert.deepEqual(report([9, 10]), { cells: [null, 10], total: null });
  assert.deepEqual(report([10, 11]), { cells: [10, 11], total: 21 });
});

function expireWeeks(weeklyTotals: Map<number, number>, currentWeek: number) {
  for (const week of weeklyTotals.keys()) {
    if (currentWeek - week >= 12) weeklyTotals.delete(week);
  }
}

test("delete expired weekly totals, including across skipped reviews", () => {
  const totals = new Map([[0, 9], [1, 10], [11, 12]]);
  expireWeeks(totals, 11);
  assert.equal(totals.size, 3);
  expireWeeks(totals, 12);
  assert.deepEqual([...totals], [[1, 10], [11, 12]]);
  expireWeeks(totals, 24);
  assert.equal(totals.size, 0);
});
