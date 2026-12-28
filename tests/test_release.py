"""Exercise offline checks using the committed comparison and temporary copies."""
import copy
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from scripts import release, snapshot


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.raw, self.data = release.baseline()
        self.metadata = release.decode((release.DATA / release.MANIFEST).read_bytes())
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.store = Path(temporary.name) / "revisions"

    def test_school_columns_match_their_own_headings(self):
        headers = {"A1": "Table 8.", "B1": "Per Pupil Amounts for Current Spending",
                   "B2": "Fiscal Year 2024", "A3": "(Dollars.)", "C9": "Total 1",
                   "F6": "Instruction", "I6": "Support services", "F9": "Total 1", "I9": "Total 1"}
        snapshot.check_school_headers(headers)
        headers["F6"], headers["I6"] = headers["I6"], headers["F6"]
        with self.assertRaisesRegex(ValueError, "Instruction in F6"):
            snapshot.check_school_headers(headers)

    def test_approved_edition(self):
        self.assertEqual(len(self.data["places"]), 52)
        self.assertEqual(len(self.metadata["measures"]), 32)
        self.assertEqual(self.metadata["retrieved"], "2026-12-28")
        self.assertEqual(self.metadata["measures"]["totalPrior"]["period"], "2024")
        self.assertEqual(self.metadata["measures"]["total"]["period"], "2025")
        self.assertEqual(self.metadata["measures"]["school"]["period"], "FY 2024")

    def test_metadata_mismatch(self):
        for field, attribute, replacement in [
            ("rent", "unit", "USD per year"),
            ("totalPrior", "period", "2025"),
            ("degree", "source", "edu"),
            ("taxError", "series", "B25103_001 estimate"),
        ]:
            with self.subTest(field=field):
                metadata = copy.deepcopy(self.metadata)
                metadata["measures"][field][attribute] = replacement
                with self.assertRaises(ValueError):
                    release.stage(self.raw, metadata, self.store)
        self.assertFalse(self.store.exists())

    def test_invalid_snapshot_even_with_new_digest(self):
        def reject(data):
            raw = json.dumps(data).encode()
            with self.assertRaises(ValueError):
                release.stage(raw, release.manifest(raw, data["retrieved"]), self.store)

        for code in ("US", "DC", "WA"):
            data = copy.deepcopy(self.data)
            del data["places"][code]
            reject(data)
        for field, value in [
            ("name", "Indiana"), ("rent", None), ("home", True), ("burden", 101),
            ("rentError", -1), ("prices", float("nan")), ("degree", float("inf")),
            ("totalPrior", "missing"), ("school", 0), ("total", 1),
        ]:
            with self.subTest(field=field):
                data = copy.deepcopy(self.data)
                data["places"]["WA"][field] = value
                reject(data)
        data = copy.deepcopy(self.data)
        del data["places"]["IN"]["burdenError"]
        reject(data)
        data = copy.deepcopy(self.data)
        data["sources"]["acs"] = data["sources"]["edu"]
        reject(data)
        data = copy.deepcopy(self.data)
        data["retrieved"] = "2026-02-30"
        reject(data)
        self.assertFalse(self.store.exists())

    def test_duplicate_keys_and_digest_mismatch(self):
        raw = self.raw.replace(b'"US": {', b'"US": {}, "US": {')
        with self.assertRaisesRegex(ValueError, "duplicate"):
            release.validate(raw, self.metadata)
        with self.assertRaisesRegex(ValueError, "digest"):
            release.validate(self.raw + b" ", self.metadata)

    def test_revision_is_immutable_and_repeatable(self):
        original = release.stage(self.raw, self.metadata, self.store)
        self.assertEqual(original, release.stage(self.raw, self.metadata, self.store))
        self.assertEqual(release.decode((original / "changes.json").read_bytes())["changes"], [])
        # Exchange existing observations to exercise the diff without inventing figures.
        places = self.data["places"]
        for key in ("rent", "rentError"):
            places["WA"][key], places["IN"][key] = places["IN"][key], places["WA"][key]
        raw = release.encode(self.data)
        meta = release.manifest(raw, self.data["retrieved"])
        revision = release.stage(raw, meta, self.store)
        self.assertNotEqual(original, revision)
        self.assertEqual(revision.name, meta["sha256"])
        self.assertEqual((revision / "previous.json").read_bytes(), self.raw)
        self.assertEqual((original / release.SNAPSHOT).read_bytes(), self.raw)
        self.assertEqual((revision / release.SNAPSHOT).read_bytes(), raw)
        changes = release.decode((revision / "changes.json").read_bytes())["changes"]
        self.assertEqual({(c["place"], c["field"]) for c in changes},
                         {(code, key) for code in ("WA", "IN") for key in ("rent", "rentError")})
        self.assertEqual(revision.stat().st_mode & 0o222, 0)
        self.assertEqual((revision / release.SNAPSHOT).stat().st_mode & 0o222, 0)
        self.assertEqual(release.baseline()[0], self.raw)

    def test_collision_never_overwrites(self):
        target = self.store / self.metadata["sha256"]
        target.mkdir(parents=True)
        with self.assertRaisesRegex(ValueError, "collision"):
            release.stage(self.raw, self.metadata, self.store)
        self.assertEqual(list(target.iterdir()), [])

    def test_rollback_on_write_or_rename_failure(self):
        original = release.stage(self.raw, self.metadata, self.store)
        raw = self.raw + b" "
        metadata = release.manifest(raw, self.data["retrieved"])
        for method in ("write_bytes", "rename"):
            with self.subTest(method=method), patch.object(Path, method, side_effect=OSError("failure")):
                with self.assertRaises(OSError):
                    release.stage(raw, metadata, self.store)
            self.assertEqual(list(self.store.iterdir()), [original])
            self.assertEqual((original / release.SNAPSHOT).read_bytes(), self.raw)
            self.assertEqual(release.baseline()[0], self.raw)

    def test_checkout_cannot_be_store(self):
        with self.assertRaisesRegex(ValueError, "outside"):
            release.stage(self.raw, self.metadata, release.DATA)

    def test_raw_geographies_and_periods(self):
        self.store.mkdir()
        response = {"release": {"id": "acs2024_1yr"}, "tables": {"B25071": {}},
                    "data": {}, "geography": {}}
        rows = ["GeoFIPS,LineCode,TableName,Unit,2024,2025"]
        for code, (fips, name) in release.PLACES.items():
            geo = "01000US" if code == "US" else "04000US" + fips
            record = self.data["places"][code]
            response["geography"][geo] = {"name": name}
            response["data"][geo] = {"B25071": {"estimate": {"B25071001": record["burden"]}}}
            rows.append(f"{fips}000,1,SAPCE2,Dollars,{record['totalPrior']},{record['total']}")
        path = self.store / "B25071.json"
        path.write_bytes(release.encode(response))
        self.assertEqual(snapshot.acs(self.store, "B25071"), response["data"])
        response["geography"]["04000US53"]["name"] = "Indiana"
        path.write_bytes(release.encode(response))
        with self.assertRaisesRegex(ValueError, "geography"):
            snapshot.acs(self.store, "B25071")

        archive_path = self.store / "SAPCE.zip"

        def read_rows():
            with ZipFile(archive_path, "w") as archive:
                archive.writestr("SAPCE2__ALL.csv", "\n".join(rows))
            return snapshot.bea(archive_path, "SAPCE2__ALL", "SAPCE2", {1}, {"2024", "2025"})

        rows.append("91000,1,SAPCE2,Dollars,1,2")
        parsed = read_rows()
        self.assertEqual(len(parsed), 52)
        for code, (fips, _) in release.PLACES.items():
            for year, field in (("2024", "totalPrior"), ("2025", "total")):
                self.assertEqual(int(parsed[fips, 1][year]), self.data["places"][code][field])
        rows.append(rows[1])
        with self.assertRaisesRegex(ValueError, "duplicate"):
            read_rows()

    def test_raw_inputs_reject_wrong_vintage_and_units(self):
        self.store.mkdir()
        (self.store / "B25071.json").write_text('{"release":{"id":"acs2024_5yr"}}')
        with self.assertRaisesRegex(ValueError, "one-year"):
            snapshot.acs(self.store, "B25071")
        path = self.store / "SAPCE.zip"
        for unit, year, error in [("Thousands of dollars", "2025", "dollars"),
                                  ("Dollars", "2023", "missing year")]:
            with ZipFile(path, "w") as archive:
                archive.writestr("SAPCE2__ALL.csv",
                                 f"GeoFIPS,LineCode,TableName,Unit,2024,{year}\n"
                                 f"00000,1,SAPCE2,{unit},,\n")
            with self.assertRaisesRegex(ValueError, error):
                snapshot.bea(path, "SAPCE2__ALL", "SAPCE2", {1}, {"2024", "2025"})


if __name__ == "__main__":
    unittest.main()
