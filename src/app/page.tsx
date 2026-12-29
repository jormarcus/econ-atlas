import { readFileSync } from "node:fs";
import { leadingIndustries } from "../industries";
import Atlas from "./Atlas";

export default function Page() {
  const rows = readFileSync("data/profiles/2026-12-28/qcew.csv", "utf8");
  return <Atlas leaders={leadingIndustries(rows)} />;
}
