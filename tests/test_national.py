import json
import unittest

from scripts.national import ROOT, levels, reproduce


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
                      b"2026-12-10", b"38.10", b"chained", b"fredgraph"):
            with self.assertRaises(ValueError):
                reproduce(self.raw.replace(token, b"changed"))

    def test_invalid_levels(self):
        months = ("2025-11", "2026-11")
        for row in ("2026-10,10", "2026-11,NaN", "2026-11,0", "2026-11,-1"):
            with self.assertRaises(ValueError):
                levels({"rows": ["2025-11,15", row]}, months)
