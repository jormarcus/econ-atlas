"""Verify BLS endpoint pairs offline or capture a new API vintage."""
import argparse
import json
import re
from datetime import date, datetime, timezone
from decimal import Decimal
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

DATA = Path(__file__).resolve().parents[1] / "data"
API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
FIPS = dict(pair.split(":") for pair in """
AL:01 AK:02 AZ:04 AR:05 CA:06 CO:08 CT:09 DE:10 DC:11 FL:12 GA:13 HI:15
ID:16 IL:17 IN:18 IA:19 KS:20 KY:21 LA:22 ME:23 MD:24 MA:25 MI:26 MN:27
MS:28 MO:29 MT:30 NE:31 NV:32 NH:33 NJ:34 NM:35 NY:36 NC:37 ND:38 OH:39
OK:40 OR:41 PA:42 RI:44 SC:45 SD:46 TN:47 TX:48 UT:49 VT:50 VA:51 WA:53
WV:54 WI:55 WY:56
""".split())
SERIES = {"US": {"jobs": "CES0000000001", "unemployment": "LNS14000000"}}
for code, fips in FIPS.items():
    SERIES[code] = {"jobs": f"SMS{fips}000000000000001",
                    "unemployment": f"LASST{fips}0000000000003"}
IDS = {sid: (code, metric) for code, metrics in SERIES.items()
       for metric, sid in metrics.items()}
UNITS = {"jobs": "thousands of jobs", "unemployment": "percent"}


def read(path):
    return json.loads(path.read_text())


def add(points, sid, month, raw, preliminary):
    if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", month):
        raise ValueError(f"Invalid month {month}")
    key = (sid, month)
    if key in points:
        raise ValueError(f"Duplicate observation {key}")
    if raw in (None, "", "-", "—"):
        points[key] = None
        return
    if not re.fullmatch(r"(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?", raw):
        raise ValueError(f"Invalid value {raw!r} for {key}")
    value = Decimal(raw.replace(",", ""))
    if IDS[sid][1] == "unemployment" and value > 100:
        raise ValueError(f"Invalid rate for {key}")
    points[key] = {"value": str(value), "preliminary": preliminary}


def release_points(snapshot):
    places = read(DATA / "comparison.json")["places"]
    names = {places[code]["name"]: code for code in FIPS}
    tables = snapshot["tables"]
    specs = {
        "laus.t03": ("jobs", None),
        "laus.t01": ("unemployment", None),
        "empsit.t17": ("jobs", "Total nonfarm"),
        "empsit.t01": ("unemployment", "Unemployment rate"),
    }
    if set(tables) != set(specs):
        raise ValueError("Expected four BLS release tables")
    points = {}
    for table_id, (metric, national_label) in specs.items():
        table = tables[table_id]
        if table["url"] != f"https://www.bls.gov/news.release/{table_id}.htm":
            raise ValueError(f"Unexpected URL for {table_id}")
        if date.fromisoformat(table["published"]) > date.fromisoformat(snapshot["retrieved"]):
            raise ValueError(f"Future release {table_id}")
        for label, *values in table["rows"]:
            if national_label:
                if label != national_label:
                    raise ValueError(f"Unexpected national row {label}")
                code = "US"
            else:
                code = names[label]
            sid = SERIES[code][metric]
            for column, raw in zip(table["columns"], values, strict=True):
                add(points, sid, column.removesuffix("p"), raw, column.endswith("p"))
    return points


def api_points(snapshot):
    if snapshot["url"] != API:
        raise ValueError("Unexpected API URL")
    points = {}
    seen = set()
    for response in snapshot["responses"]:
        if response["status"] != "REQUEST_SUCCEEDED" or response.get("message"):
            raise ValueError(f"BLS request failed or incomplete: {response.get('message')}")
        for series in response["Results"]["series"]:
            sid = series["seriesID"]
            if sid not in IDS or sid in seen:
                raise ValueError(f"Unexpected or repeated series {sid}")
            seen.add(sid)
            for row in series["data"]:
                period = row["period"]
                if period == "M13":
                    continue
                if not re.fullmatch(r"M(0[1-9]|1[0-2])", period):
                    raise ValueError(f"Unexpected period {period}")
                notes = row["footnotes"]
                preliminary = any(note.get("code") == "P" or
                                  note.get("text", "").lower().startswith("preliminary")
                                  for note in notes)
                add(points, sid, f"{row['year']}-{period[1:]}", row["value"], preliminary)
    return points


def capture(path):
    today = datetime.now(timezone.utc).date()
    ids = list(IDS)
    responses = []
    for start in range(0, len(ids), 25):
        payload = {"seriesid": ids[start:start + 25], "startyear": str(today.year - 2),
                   "endyear": str(today.year)}
        request = Request(API, json.dumps(payload).encode(), {"Content-Type": "application/json"})
        with urlopen(request, timeout=60) as response:
            responses.append(json.load(response))
    snapshot = {"retrieved": str(today), "url": API, "responses": responses}
    points = api_points(snapshot)
    report(points)
    with path.open("x") as output:
        json.dump(snapshot, output, indent=2)
        output.write("\n")
    return snapshot


def report(points):
    result = {}
    for metric, unit in UNITS.items():
        ids = {code: series[metric] for code, series in SERIES.items()}
        available = {sid for (sid, _), point in points.items() if point}
        absent = sorted(set(ids.values()) - available)
        if absent:
            raise ValueError(f"Missing {metric} series: {absent}")
        months = {month for sid, month in points if sid in ids.values()}
        for end in sorted(months, reverse=True):
            start = f"{int(end[:4]) - 1}{end[4:]}"
            missing = [sid for sid in ids.values()
                       if not points.get((sid, start)) or not points.get((sid, end))]
            if missing:
                continue
            places = {}
            for code, sid in ids.items():
                first, last = points[sid, start], points[sid, end]
                change = Decimal(last["value"]) - Decimal(first["value"])
                if metric == "jobs":
                    delta = {"jobs": format((change * 1000).normalize(), "f")}
                else:
                    delta = {"percentage_points": str(change)}
                places[code] = {"series": sid, "start": first, "end": last, **delta}
            result[metric] = {"unit": unit, "months": [start, end], "places": places}
            break
        else:
            raise ValueError(f"No complete 12-month {metric} comparison")
    return result


def revisions(points, previous):
    changes = []
    for (sid, month), current in sorted(points.items()):
        old = previous.get((sid, month))
        if not current or not old:
            continue
        if (Decimal(old["value"]) != Decimal(current["value"]) or
                old["preliminary"] is not None and old["preliminary"] != current["preliminary"]):
            changes.append({"series": sid, "month": month, "before": old, "after": current})
    return changes


def baseline():
    points = {}
    for code, record in read(DATA / "labor.json")["places"].items():
        for metric, sid in SERIES[code].items():
            for month, value in record[metric]:
                preliminary = month >= record["preliminaryFrom"] if metric == "jobs" else None
                add(points, sid, month, str(value), preliminary)
    return points


def observations(snapshot):
    return release_points(snapshot) if "tables" in snapshot else api_points(snapshot)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--input", type=Path, default=DATA / "labor/2026-12-28.json")
    source.add_argument("--capture", type=Path, help="save a fresh BLS API response to a new file")
    parser.add_argument("--previous", type=Path, help="earlier release or API snapshot")
    args = parser.parse_args()
    try:
        snapshot = capture(args.capture) if args.capture else read(args.input)
    except (URLError, FileExistsError) as error:
        parser.error(str(error))
    points = observations(snapshot)
    previous = observations(read(args.previous)) if args.previous else baseline()
    output = {"retrieved": snapshot["retrieved"], "comparisons": report(points),
              "revisions": revisions(points, previous)}
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
