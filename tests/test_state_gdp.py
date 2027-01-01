import json
import unittest

from scripts.state_gdp import ROOT, STATES, extract, extract_history, reproduce, reproduce_history, reproduce_industries


class StateGDPTests(unittest.TestCase):
    observations = (ROOT / "observations.csv").read_text()
    history = (ROOT / "real-history.csv").read_text()

    def test_reproduce_all_profiles(self):
        result = reproduce(self.observations)
        self.assertEqual(result, json.loads((ROOT / "summary.json").read_text()))
        places = result["places"]
        self.assertEqual(set(places), set(STATES.values()))
        self.assertEqual(result["sectorCount"], 20)
        self.assertEqual(sum(place["withheld"] for place in places.values()), 141)
        self.assertEqual(places["IN"]["realGrowth"], 2.0)
        self.assertEqual(places["IN"]["nominalMillions"], 581319.6)
        self.assertEqual(places["IN"]["industries"][0], {"name": "Manufacturing", "share": 25.0})
        self.assertEqual(places["DC"]["realGrowth"], -0.1)
        self.assertEqual(places["DC"]["withheld"], 14)
        self.assertEqual(places["DC"]["industries"][0]["name"], "Government and government enterprises")

    def test_reject_missing_duplicate_and_invalid_rows(self):
        header, row, rest = self.observations.split("\n", 2)
        for extract_csv in (
            f"{header}\n{rest}",
            self.observations + row + "\n",
            self.observations.replace("147218.9", "NaN", 1),
        ):
            with self.assertRaises(ValueError):
                reproduce(extract_csv)
        with self.assertRaisesRegex(ValueError, "Archive does not match"):
            extract(b"wrong vintage")

    def test_industry_breakdown_preserves_coverage_and_published_zero(self):
        profiles = reproduce(self.observations)["places"]
        breakdowns = reproduce_industries(self.observations)
        self.assertEqual(breakdowns, json.loads((ROOT / "industry-breakdown.json").read_text()))
        self.assertEqual(breakdowns.keys(), profiles.keys())
        for code, breakdown in breakdowns.items():
            with self.subTest(place=code):
                published = profiles[code]["industries"] + breakdown["industries"]
                self.assertEqual(len(breakdown["withheld"]), profiles[code]["withheld"])
                self.assertEqual(len({row["name"] for row in published} | set(breakdown["withheld"])), 20)
                shares = [row["share"] for row in published]
                self.assertEqual(shares, sorted(shares, reverse=True))
        self.assertIn("Manufacturing", breakdowns["DC"]["withheld"])
        self.assertEqual(breakdowns["DC"]["industries"][-1], {
            "name": "Mining, quarrying, and oil and gas extraction",
            "share": 0.0,
        })

    def test_history_matches_profile_and_uses_one_zero_centered_scale(self):
        result = reproduce_history(self.history)
        self.assertEqual(result, json.loads((ROOT / "growth-history.json").read_text()))
        self.assertEqual(list(result["years"]), list(range(2020, 2027)))
        self.assertEqual(result["axisLimit"], 14)
        self.assertEqual(result["places"]["IN"], [-1.0, 5.9, 1.4, 1.3, 4.0, 1.6, 2.0])
        profiles = reproduce(self.observations)["places"]
        self.assertEqual(result["places"].keys(), profiles.keys())
        for code, rates in result["places"].items():
            self.assertEqual(len(rates), len(result["years"]))
            self.assertEqual(rates[-1], profiles[code]["realGrowth"])
            self.assertTrue(all(abs(rate) <= result["axisLimit"] for rate in rates))

    def test_history_rejects_incomplete_or_changed_inputs(self):
        header, row, rest = self.history.split("\n", 2)
        for invalid in (
            f"{header}\n{rest}",
            self.history + row + "\n",
            self.history.replace("2019:Q3", "2019:Q2", 1),
            self.history.replace(row, row.rpartition(",")[0] + ",NaN", 1),
        ):
            with self.assertRaises(ValueError):
                reproduce_history(invalid)
        with self.assertRaisesRegex(ValueError, "Archive does not match"):
            extract_history(b"wrong vintage")
