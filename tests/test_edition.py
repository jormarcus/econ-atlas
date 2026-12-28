import csv
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts import edition, labor, release


class EditionTests(unittest.TestCase):
    def test_snapshot(self):
        raw = edition.build()
        self.assertEqual(raw, edition.SNAPSHOT.read_bytes())
        snapshot = release.decode(raw)
        self.assertEqual(snapshot.keys(), {"places"})
        places = snapshot["places"]
        self.assertEqual(places.keys(), release.PLACES.keys())
        self.assertEqual(len(places), 52)
        original = release.baseline()[1]["places"]
        capture = labor.read(labor.DATA / "labor/2026-12-28.json")
        points = labor.release_points(capture)
        for code, row in places.items():
            self.assertEqual(row.keys(), original[code].keys() | {
                "jobsPrior", "jobsCurrent", "unemploymentPrior", "unemploymentCurrent"})
            for key, spec in release.MEASURES.items():
                if spec["source"] != "acs":
                    self.assertEqual(row[key], original[code][key])
            self.assertEqual(row["name"], original[code]["name"])
            for metric, sid in labor.SERIES[code].items():
                for suffix, month in (("Prior", "2025-11"), ("Current", "2026-11")):
                    self.assertEqual(row[metric + suffix], float(points[sid, month]["value"]))

        for table in edition.WIDTHS:
            with (edition.ACS / f"{table}.dat").open() as source:
                for cells in csv.DictReader(source, delimiter="|"):
                    row = places[edition.GEOS[cells["GEO_ID"]]]
                    total = float(cells[f"{table}_E001"])
                    if table == "B15003":
                        degrees = sum(int(cells[f"B15003_E{column:03}"]) for column in range(20, 24))
                        self.assertAlmostEqual(row["degree"], 100 * degrees / total)
                    elif table == "B25003":
                        self.assertAlmostEqual(row["owners"], 100 * int(cells["B25003_E002"]) / total)
                    else:
                        key = next(k for k, (t, _) in release.ACS.items() if t == table)
                        self.assertEqual(row[key], total)
                        self.assertEqual(row[key + "Error"], float(cells[f"{table}_M001"]))

    def test_invalid_acs(self):
        raw = (edition.ACS / "B25071.dat").read_bytes()
        lines = raw.splitlines(keepends=True)
        for invalid in (raw + lines[1], raw[:-len(lines[-1])],
                        raw.replace(b"0400000US01", b"0400000US72"),
                        raw.replace(b"_M001", b"_MA001"),
                        raw.replace(b"30.9|0.1", b"101|0.1")):
            with self.assertRaises(ValueError):
                edition.parse_table("B25071", invalid)
        for cell in (b"", b"**", b"(X)", b"-555555555", b"NaN", b"1|2"):
            for value in (cell + b"|0.1", b"30.9|" + cell):
                with self.assertRaises(ValueError):
                    edition.parse_table("B25071", raw.replace(b"30.9|0.1", value))
        counts = (edition.ACS / "B15003.dat").read_bytes()
        with self.assertRaises(ValueError):
            edition.parse_table("B15003", counts.replace(b"|238379028|", b"|0|"))

    def test_replay_and_integrity(self):
        with TemporaryDirectory() as temp:
            directory = Path(temp)
            with self.assertRaises(FileExistsError):
                edition.build(directory, download=True)
            files = edition.sources()
            for name, spec in files.items():
                raw = (edition.ACS / name).read_bytes()
                header, rest = raw.split(b"\n", 1)
                full = header + b"\n0500000US01001|ignored\n" + rest
                (directory / name).write_bytes(full)
                spec["downloadSha256"] = sha256(full).hexdigest()
            with patch.object(edition, "sources", return_value=files):
                self.assertEqual(edition.build(directory, replay=True), edition.build())
                with self.assertRaisesRegex(ValueError, "SHA-256"):
                    edition.build(directory)
                (directory / "B15003.dat").unlink()
                with self.assertRaises(FileNotFoundError):
                    edition.build(directory, replay=True)

    def test_labor_fallback_and_flags_rejected(self):
        report = labor.report(labor.release_points(labor.read(labor.DATA / "labor/2026-12-28.json")))
        with patch.object(labor, "report", return_value=report):
            report["jobs"]["months"] = ["2025-10", "2026-10"]
            with self.assertRaises(ValueError):
                edition.endpoints()
            report["jobs"]["months"] = ["2025-11", "2026-11"]
            report["unemployment"]["places"]["US"]["end"]["preliminary"] = True
            with self.assertRaises(ValueError):
                edition.endpoints()
