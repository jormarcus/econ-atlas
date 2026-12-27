/** Answers the app builds itself from checked queries (no model), linkable as /map?answer=<key>. */
import { appAnswer, type AnswerSpec } from "./answer";
import { rank_places } from "./queries";

export const PRESETS: Record<string, () => AnswerSpec> = {
  jobs_growth: () =>
    appAnswer("Which states are adding jobs the fastest?", rank_places({ metric: "jobs_growth", top: 5 }), [
      "Which states are losing jobs?",
      "Where is unemployment lowest?",
    ]),
  jobs_losing: () =>
    appAnswer("Which states are losing jobs?", rank_places({ metric: "jobs_growth", order: "lowest", top: 5 }), [
      "Which states are adding jobs the fastest?",
    ]),
  gdp_growth: () =>
    appAnswer("Which economies are growing fastest?", rank_places({ metric: "gdp_growth", top: 5 }), [
      "Which states are adding jobs the fastest?",
    ]),
  factories: () =>
    appAnswer("Which states run most on factories?", rank_places({ metric: "industry_share", industry: "factories", top: 5 }), [
      "What if factories made 10% less?",
    ]),
  unemployment: () =>
    appAnswer("Where is unemployment lowest?", rank_places({ metric: "unemployment", order: "lowest", top: 5 }), [
      "Where is unemployment highest?",
    ]),
};
