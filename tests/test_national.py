import json
import unittest

from scripts.national import ROOT, levels, reproduce, reproduce_gdp_history


class NationalTests(unittest.TestCase):
    raw = (ROOT / "sources.json").read_bytes()

    def test_reproduce(self):
        result = reproduce(self.raw)
        self.assertEqual(result, json.loads((ROOT / "summary.json").read_text()))
        for key, prior, current in [
            ("gdp", 24112.966, 24663.360),
            ("cpi", 324.122, 336.040),
            ("earnings", 37, 38.10),
        ]:
            self.assertEqual(result[key]["percent"], f"{100 * (current / prior - 1):.1f}")
        self.assertEqual(result["nominalTrillions"], "33.07")

    def test_reject_changes_to_published_vintage(self):
        for token in (b"preliminary", b"Third estimate", b"CUUR0000SA0",
                      b"2026-12-10", b"38.10", b"chained", b"NipaDataQ"):
            with self.assertRaises(ValueError):
                reproduce(self.raw.replace(token, b"changed"))

    def test_invalid_levels(self):
        months = ("2025-11", "2026-11")
        for row in ("2026-10,10", "2026-11,NaN", "2026-11,0", "2026-11,-1"):
            with self.assertRaises(ValueError):
                levels({"rows": ["2025-11,15", row]}, months)

    def test_gdp_history_reproduces_and_agrees_with_headline(self):
        extract = (ROOT / "gdp-history.csv").read_bytes()
        headline = reproduce(self.raw)["gdp"]
        history = reproduce_gdp_history(extract, headline)
        self.assertEqual(history, json.loads((ROOT / "gdp-history.json").read_text()))
        self.assertEqual(history["years"], list(range(2020, 2027)))
        self.assertEqual(history["rates"], [-1.4, 5.3, 2.2, 3.2, 2.9, 2.6, float(headline["percent"])])
        with self.assertRaisesRegex(ValueError, "headline endpoints"):
            reproduce_gdp_history(extract, {**headline, "current": "23456.789"})
        with self.assertRaisesRegex(ValueError, "Unreviewed"):
            reproduce_gdp_history(extract.replace(b"2021Q3", b"2021Q4"), headline)
