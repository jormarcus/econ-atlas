import json
import unittest

from scripts.state_gdp import ROOT, STATES, extract, reproduce


class StateGDPTests(unittest.TestCase):
    observations = (ROOT / "observations.csv").read_text()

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
