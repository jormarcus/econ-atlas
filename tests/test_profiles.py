"""Dated extracts and synthetic edge cases. Run from the repository root."""
import csv
from hashlib import sha256
import json
from math import sqrt
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from scripts import profiles

EDITION = Path("data/profiles/2026-12-28")


def row(place, code="10", jobs="100", **overrides):
    return {
        "area_fips": place + "000", "own_code": "5", "industry_code": code,
        "year": "2025", "qtr": "A", "disclosure_code": "",
        "annual_avg_emplvl": jobs, **overrides,
    }


def totals():
    return [row(place) for place in sorted(profiles.PLACES)]


class ProfilesTest(unittest.TestCase):
    def test_private_annual_totals_and_suppression(self):
        rows = totals() + [
            row("11", own_code="0"), row("11", area_fips="11001"),
            row("11", "311"), row("72"), row("11", "31-33", "20"),
            row("11", "21", "25", disclosure_code="N"), row("11", "22", ""),
            row("US", "31-33", "10"), row("US", "22", "4"),
            row("US", "23", "0", disclosure_code="N"), row("11", "23", "30"),
        ]
        counts = profiles.employment(rows, 2025)
        record = profiles.profile(counts["11"], counts["US"])
        self.assertEqual(record["privateJobs"], 100)
        self.assertEqual(record["observation"], {"kind": "specialization", "code": "31-33"})
        self.assertEqual(record["industries"]["31-33"]["gapPoints"], 10)
        self.assertIsNone(record["industries"]["21"]["jobs"])
        self.assertIsNone(record["industries"]["22"]["sharePercent"])
        self.assertIsNone(record["industries"]["23"]["gapPoints"])
        self.assertIn("21", record["missingLocal"])
        self.assertIn("23", record["missingUS"])

    def test_invalid_totals_and_periods(self):
        for invalid in (None, row("US", jobs="0"), row("US", disclosure_code="N"),
                        row("US", year="2024"), row("US", qtr="4")):
            rows = [r for r in totals() if r["area_fips"] != "US000"]
            with self.assertRaises(ValueError):
                profiles.employment(rows + ([invalid] if invalid else []), 2025)
        for extra in (row("11"), row("11", "21", "101"), row("11", "21", "-1")):
            with self.assertRaises(ValueError):
                profiles.employment(totals() + [extra], 2025)

    def test_exact_threshold_and_ties(self):
        jobs = {"10": 1000, "11": 49, "21": 50, "22": 60}
        us = {"10": 100, "11": 0, "21": 1, "22": 2}
        self.assertEqual(profiles.profile(jobs, us)["observation"]["code"], "21")
        jobs["22"] = 61
        self.assertEqual(profiles.profile(jobs, us)["observation"]["code"], "22")

    def test_fallback_and_no_coverage(self):
        us = {"10": 100, "21": 8, "22": 10}
        jobs = {"10": 100, "21": 8, "22": 8, "23": 4}
        self.assertEqual(profiles.profile(jobs, us)["observation"],
                         {"kind": "largestCovered", "code": "21"})
        self.assertIsNone(profiles.profile({"10": 100}, us)["observation"])

    def test_acs_missing_and_duplicate(self):
        header = ["state", profiles.ESTIMATE, profiles.MARGIN]
        rows = [header, ["01", "0", "1.2"], ["02", "10", "-555555555"],
                ["11", None, "1"], ["72", "15", "2"]]
        self.assertEqual(profiles.poverty(rows, "state"),
                         {"01": {"percent": 0, "margin90": 1.2}, "02": None, "11": None})
        with self.assertRaises(ValueError):
            profiles.poverty(rows + [rows[1]], "state")
        with self.assertRaises(ValueError):
            profiles.build(profiles.employment(totals(), 2025), {})

    def test_end_to_end(self):
        with TemporaryDirectory(dir="data/profiles") as directory:
            qcew, states, us = [Path(directory, name) for name in ("annual.csv", "states", "us")]
            with qcew.open("w", newline="") as file:
                writer = csv.DictWriter(file, fieldnames=row("US").keys())
                writer.writeheader()
                writer.writerows(totals())
                writer.writerow(row("US", "21", "12"))
                writer.writerow(row("11", "21", "15"))
            header = [profiles.ESTIMATE, profiles.MARGIN]
            states.write_text(json.dumps([header + ["state"]] +
                                         [["10", "2", p] for p in sorted(profiles.STATES)]))
            us.write_text(json.dumps([header + ["us"], ["14", "1", "1"]]))
            command = [sys.executable, "-B", "scripts/profiles.py", qcew, states, us,
                       "--qcew-year", "2025", "--acs-year", "2024",
                       "--qcew-retrieved", "2026-01-01", "--acs-retrieved", "2026-01-02"]
            output = subprocess.check_output(command)
            self.assertEqual(output, subprocess.check_output(command))
            snapshot = json.loads(output)
            self.assertEqual(len(snapshot["places"]), 52)
            self.assertEqual(snapshot["places"]["US"]["poverty"]["percent"], 14)
            self.assertIsNone(snapshot["places"]["US"]["observation"])
            self.assertEqual(snapshot["places"]["11"]["industries"]["21"]["gapPoints"], 3)
            self.assertEqual(snapshot["sources"]["qcew"]["sha256"], sha256(qcew.read_bytes()).hexdigest())
            self.assertEqual(snapshot["sources"]["us"]["year"], 2024)

    def test_b17001_fallback_and_invalid_inputs(self):
        # The subset subtraction is negative. Use the general ratio margin.
        self.assertEqual(profiles.poverty_ratio(100, 10, 50, 3)["margin90"], 5.8)
        lines = (EDITION / "poverty.dat").read_text().splitlines()
        for bad in ("0100000US|0|1|0|1", "0100000US|10|1|11|1",
                    "0100000US|10|1|5|-555555555", "0100000US|10|1|5|",
                    "0400000US72|10|1|5|1", lines[1]):
            with self.assertRaises(ValueError):
                profiles.poverty_counts(lines + [bad] if bad == lines[1] else [lines[0], bad])
        with self.assertRaises(ValueError):
            profiles.poverty_counts([lines[0].replace("E001", "E002"), *lines[1:]])
        with self.assertRaises(ValueError):
            profiles.observations(profiles.employment(totals(), 2025), profiles.poverty_counts(lines[:-1]))

    def test_dated_observations(self):
        command = [sys.executable, "-B", "scripts/profile_sources.py", "--observations",
                   EDITION, "--retrieved", "2026-12-28"]
        output = subprocess.check_output(command)
        self.assertEqual(output, (EDITION / "observations.json").read_bytes())
        snapshot = json.loads(output)
        self.assertEqual(snapshot["sources"]["acs"]["table"], "B17001")
        self.assertNotIn("S1701", output.decode())
        places = snapshot["places"]
        self.assertEqual(set(places), profiles.PLACES)
        self.assertEqual(len(places), 52)
        self.assertIsNone(places["US"]["observation"])

        jobs = {place: {} for place in places}
        with (EDITION / "qcew.csv").open() as file:
            for row in csv.DictReader(file):
                if not row["disclosure_code"]:
                    jobs[row["area_fips"][:2]][row["industry_code"]] = int(row["annual_avg_emplvl"])
        us = jobs["US"]
        self.assertEqual(us["10"], 133160274)
        self.assertEqual(sum(len(p["missingLocal"]) for p in places.values()), 136)
        self.assertIn("21", places["11"]["missingLocal"])  # absent
        self.assertIn("11", places["11"]["missingLocal"])  # suppressed
        for place, record in places.items():
            local = jobs[place]
            self.assertEqual(record["privateJobs"], local["10"])
            self.assertEqual(record["missingLocal"], sorted(set(profiles.SECTORS) - local.keys()))
            self.assertEqual(record["missingUS"], [])
            if place == "US":
                continue
            gaps = {code: 100 * (local[code] / local["10"] - us[code] / us["10"])
                    for code in profiles.SECTORS if local.get(code, 0) * 20 >= local["10"]}
            code = max(gaps, key=gaps.get)
            self.assertGreater(gaps[code], 0)
            self.assertEqual(record["observation"], {
                "kind": "specialization", "code": code, "jobs": local[code],
                "sharePercent": round(100 * local[code] / local["10"], 2),
                "gapPoints": round(gaps[code], 2), "usJobs": us[code],
                "usSharePercent": round(100 * us[code] / us["10"], 2),
            })

        with (EDITION / "poverty.dat").open() as file:
            next(file)
            for geo, *fields in csv.reader(file, delimiter="|"):
                population, total_moe, below, below_moe = map(int, fields)
                ratio = below / population
                margin = sqrt(below_moe ** 2 - (ratio * total_moe) ** 2) / population
                self.assertEqual(places[geo[-2:]]["poverty"], {
                    "population": population, "below": below,
                    "percent": round(100 * ratio, 1), "margin90": round(100 * margin, 1),
                })
