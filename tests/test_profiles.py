"""Synthetic fixtures only. Run from the repository root."""
import csv
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from scripts import profiles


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
