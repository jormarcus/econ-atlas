import unittest
from decimal import Decimal

from scripts import labor


class LaborTests(unittest.TestCase):
    def setUp(self):
        self.source = labor.read(labor.DATA / "labor/2026-12-28.json")
        self.points = labor.release_points(self.source)

    def test_common_endpoints_and_flags(self):
        report = labor.report(self.points)
        codes = set(labor.read(labor.DATA / "labor.json")["places"])
        self.assertEqual(len(codes), 52)
        for metric, result in report.items():
            self.assertEqual(result["months"], ["2025-11", "2026-11"])
            self.assertEqual(set(result["places"]), codes)
            for code, pair in result["places"].items():
                self.assertFalse(pair["start"]["preliminary"])
                self.assertEqual(pair["end"]["preliminary"], metric == "jobs" or code != "US")
        jobs = report["jobs"]["places"]
        rates = report["unemployment"]["places"]
        self.assertEqual(jobs["US"]["series"], "CES0000000001")
        self.assertEqual(rates["US"]["series"], "LNS14000000")
        self.assertEqual(jobs["DC"]["series"], "SMS11000000000000001")
        self.assertEqual(rates["WA"]["series"], "LASST530000000000003")
        self.assertEqual(jobs["DC"]["jobs"], "-9100")
        self.assertEqual(jobs["WA"]["jobs"], "26700")
        self.assertEqual(rates["IN"]["percentage_points"], "0.0")
        self.assertEqual(rates["US"]["percentage_points"], "-0.5")
        self.assertEqual([jobs[c]["jobs"] for c in ("TX", "CA", "FL")],
                         ["218400", "167500", "104100"])

    def test_revisions_use_only_overlap(self):
        changes = labor.revisions(self.points, labor.baseline())
        self.assertEqual(len(changes), 53)
        self.assertEqual({r["month"] for r in changes}, {"2026-10"})
        unchanged = [r["series"] for r in changes
                     if Decimal(r["before"]["value"]) == Decimal(r["after"]["value"])]
        self.assertEqual(unchanged, [labor.SERIES["VT"]["jobs"]])
        self.assertEqual(labor.revisions(self.points, self.points), [])

    def test_missing_series_and_endpoint(self):
        rows = self.source["tables"]["laus.t01"]["rows"]
        rows[0][-1] = "-"
        with self.assertRaisesRegex(ValueError, "No complete 12-month unemployment"):
            labor.report(labor.release_points(self.source))
        rows.pop(0)
        with self.assertRaisesRegex(ValueError, "Missing unemployment series"):
            labor.report(labor.release_points(self.source))

    def test_fallback_requires_a_shared_pair(self):
        for sid, (_, metric) in labor.IDS.items():
            if metric == "jobs":
                self.points[sid, "2025-10"] = self.points[sid, "2025-11"]
        del self.points[labor.SERIES["DC"]["jobs"], "2026-11"]
        report = labor.report(self.points)
        self.assertEqual(report["jobs"]["months"], ["2025-10", "2026-10"])
        self.assertEqual(report["unemployment"]["months"], ["2025-11", "2026-11"])

    def test_duplicate_and_malformed_data(self):
        rows = self.source["tables"]["laus.t03"]["rows"]
        rows.append(rows[0])
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            labor.release_points(self.source)
        rows.pop()
        rows[0][-1] = "1,2"
        with self.assertRaisesRegex(ValueError, "Invalid value"):
            labor.release_points(self.source)

    def test_api_footnotes_and_annual_exclusion(self):
        sid = labor.SERIES["US"]["jobs"]
        point = self.points[sid, "2026-11"]
        data = [{"year": "2026", "period": "M11", "value": point["value"],
                 "footnotes": [{"code": "P", "text": "Preliminary."}]},
                {"year": "2026", "period": "M13"}]
        response = {"status": "REQUEST_SUCCEEDED", "message": [],
                    "Results": {"series": [{"seriesID": sid, "data": data}]}}
        snapshot = {"url": labor.API, "responses": [response]}
        self.assertEqual(labor.api_points(snapshot), {(sid, "2026-11"): point})
        response["message"] = ["Partial response"]
        with self.assertRaisesRegex(ValueError, "incomplete"):
            labor.api_points(snapshot)


if __name__ == "__main__":
    unittest.main()
