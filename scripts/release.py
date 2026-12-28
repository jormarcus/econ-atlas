"""Offline validation and immutable staging for the December 2026 comparison."""
import argparse
from contextlib import contextmanager
from datetime import date
import fcntl
from hashlib import sha256
import json
import math
import os
import shutil
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SNAPSHOT = "comparison.json"
MANIFEST = "comparison-manifest.json"
BASE_DIGEST = "563af0d813a64668f657e07a5da46dffebac8f4cb27dffb5b8eada099fda775c"
SOURCES = {
    "acs": "https://api.censusreporter.org/1.0/data/show/acs2024_1yr?table_ids=B{}&geo_ids=040%7C01000US,01000US",
    "price": "https://apps.bea.gov/regional/zip/SARPP.zip",
    "spending": "https://apps.bea.gov/regional/zip/SAPCE.zip",
    "edu": "https://www2.census.gov/programs-surveys/school-finances/tables/2024/secondary-education-finance/elsec24_sumtables.xlsx",
}
ACS = {
    "income": ("B19013", "USD per household per year"),
    "rent": ("B25064", "USD per month"),
    "burden": ("B25071", "percent of income"),
    "home": ("B25077", "USD per owner-occupied home"),
    "tax": ("B25103", "USD per year"),
}
PCE = {"total": 1, "food": 9, "housing": 15, "health": 16, "transit": 17,
       "fuel": 11, "clothing": 10, "recreation": 18}
SCHOOL = {"school": "C", "instruction": "F", "support": "I"}

# Census state FIPS, postal code and official name. 00 is the national reference.
GEOGRAPHY = """00 US United States
01 AL Alabama
02 AK Alaska
04 AZ Arizona
05 AR Arkansas
06 CA California
08 CO Colorado
09 CT Connecticut
10 DE Delaware
11 DC District of Columbia
12 FL Florida
13 GA Georgia
15 HI Hawaii
16 ID Idaho
17 IL Illinois
18 IN Indiana
19 IA Iowa
20 KS Kansas
21 KY Kentucky
22 LA Louisiana
23 ME Maine
24 MD Maryland
25 MA Massachusetts
26 MI Michigan
27 MN Minnesota
28 MS Mississippi
29 MO Missouri
30 MT Montana
31 NE Nebraska
32 NV Nevada
33 NH New Hampshire
34 NJ New Jersey
35 NM New Mexico
36 NY New York
37 NC North Carolina
38 ND North Dakota
39 OH Ohio
40 OK Oklahoma
41 OR Oregon
42 PA Pennsylvania
44 RI Rhode Island
45 SC South Carolina
46 SD South Dakota
47 TN Tennessee
48 TX Texas
49 UT Utah
50 VT Vermont
51 VA Virginia
53 WA Washington
54 WV West Virginia
55 WI Wisconsin
56 WY Wyoming"""
PLACES = {code: (fips, name) for fips, code, name in
          (line.split(" ", 2) for line in GEOGRAPHY.splitlines())}


def measures():
    fields = {}

    def add(key, source, period, unit, series):
        fields[key] = dict(source=source, period=period, unit=unit, series=series)

    for key, (table, unit) in ACS.items():
        add(key, "acs", "2024 ACS 1-year", unit, table + "_001 estimate")
        add(key + "Error", "acs", "2024 ACS 1-year", unit, table + "_001 90% MOE")
    add("owners", "acs", "2024 ACS 1-year", "percent", "B25003 002 / 001")
    add("degree", "acs", "2024 ACS 1-year", "percent", "B15003 sum(022–025) / 001")
    add("prices", "price", "2025", "index US=100", "SARPP line 1")
    for key, column in SCHOOL.items():
        add(key, "edu", "FY 2024", "USD per pupil", "Table 8 column " + column)
    for key, line in PCE.items():
        for suffix, year in (("", "2025"), ("Prior", "2024")):
            add(key + suffix, "spending", year, "current USD per person", f"SAPCE2 line {line}")
    return fields


MEASURES = measures()


def encode(value):
    return (json.dumps(value, indent=2, allow_nan=False) + "\n").encode()


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {key}")
        result[key] = value
    return result


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique_object)


def manifest(raw, retrieved):
    return dict(edition="2026-12", retrieved=retrieved, sha256=sha256(raw).hexdigest(),
                sources=SOURCES, geography="50 states, DC and US", measures=MEASURES)


def validate(raw, metadata):
    data = decode(raw)
    if not isinstance(data, dict) or data.keys() != {"retrieved", "sources", "places"}:
        raise ValueError("unexpected snapshot schema")
    retrieved = data["retrieved"]
    if not isinstance(retrieved, str) or date.fromisoformat(retrieved).isoformat() != retrieved:
        raise ValueError("expected YYYY-MM-DD retrieval date")
    if retrieved < "2026-12-28":
        raise ValueError("retrieval predates the approved snapshot")
    if data["sources"] != SOURCES or metadata != manifest(raw, retrieved):
        raise ValueError("source, period, unit, edition, date or digest mismatch")
    places = data["places"]
    if not isinstance(places, dict) or places.keys() != PLACES.keys():
        raise ValueError("expected exactly 50 states, DC and US")
    for code, (_, name) in PLACES.items():
        row = places[code]
        if not isinstance(row, dict) or row.keys() != MEASURES.keys() | {"name"}:
            raise ValueError(f"{code}: missing or unexpected fields")
        if row["name"] != name:
            raise ValueError(f"{code}: expected {name}")
        for key, spec in MEASURES.items():
            value = row[key]
            if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
                raise ValueError(f"{code}.{key}: invalid number")
            if spec["unit"].startswith("percent") and value > 100:
                raise ValueError(f"{code}.{key}: percentage out of range")
            if spec["source"] in {"spending", "edu"}:
                if type(value) is not int:
                    raise ValueError(f"{code}.{key}: expected whole dollars")
        if any(row[key] <= 0 for key in ("income", "rent", "home", "school", "total", "totalPrior")):
            raise ValueError(f"{code}: missing positive estimate or denominator")
        if row["prices"] <= 0 or (code == "US" and row["prices"] != 100):
            raise ValueError(f"{code}: invalid price index")
        if row["instruction"] + row["support"] > row["school"]:
            raise ValueError(f"{code}: school components exceed total")
        for suffix in ("", "Prior"):
            if sum(row[key + suffix] for key in PCE if key != "total") > row["total" + suffix]:
                raise ValueError(f"{code}: spending components exceed total{suffix}")
    return data


def baseline():
    raw = (DATA / SNAPSHOT).read_bytes()
    metadata = decode((DATA / MANIFEST).read_bytes())
    data = validate(raw, metadata)
    if metadata["sha256"] != BASE_DIGEST:
        raise ValueError("snapshot differs from approved base")
    return raw, data


def changes(before, after):
    return [
        dict(place=code, field=key, period=MEASURES[key]["period"],
             before=before["places"][code][key], after=after["places"][code][key])
        for code in PLACES for key in MEASURES
        if before["places"][code][key] != after["places"][code][key]
    ]


@contextmanager
def locked_store(store):
    descriptor = os.open(store, os.O_RDONLY | os.O_DIRECTORY)
    try:
        fcntl.flock(descriptor, fcntl.LOCK_EX)
        yield
    finally:
        os.close(descriptor)


def stage(raw, metadata, store):
    """Publish a complete review directory in one rename, outside the checkout."""
    previous, before = baseline()
    after = validate(raw, metadata)
    if store.resolve().is_relative_to(ROOT):
        raise ValueError("choose a revision store outside the repository")
    digest = metadata["sha256"]
    files = {
        SNAPSHOT: raw,
        MANIFEST: encode(metadata),
        "previous.json": previous,
        "changes.json": encode(dict(previous=BASE_DIGEST, candidate=digest,
                                    changes=changes(before, after))),
    }
    store.mkdir(parents=True, exist_ok=True)
    target = store / digest
    with locked_store(store):
        if target.exists() or target.is_symlink():
            if (target.is_symlink() or not target.is_dir() or target.stat().st_mode & 0o222
                    or {p.name for p in target.iterdir()} != files.keys()
                    or any(path.is_symlink() or not path.is_file() or path.stat().st_mode & 0o222
                           or path.read_bytes() != files[path.name] for path in target.iterdir())):
                raise ValueError("revision collision or damaged archive")
            return target
        pending = Path(tempfile.mkdtemp(prefix=".pending-", dir=store))
        try:
            for name, content in files.items():
                path = pending / name
                path.write_bytes(content)
                path.chmod(0o444)
            pending.chmod(0o555)
            pending.rename(target)
        except BaseException:
            pending.chmod(0o700)
            shutil.rmtree(pending)
            raise
    return target


def check():
    _, data = baseline()
    print(f"Verified {len(data['places'])} places, {len(MEASURES)} measures, {BASE_DIGEST}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check")
    refresh = commands.add_parser("stage")
    refresh.add_argument("candidate", type=Path, help="directory containing snapshot and manifest")
    refresh.add_argument("store", type=Path)
    args = parser.parse_args()
    try:
        if args.command == "check":
            check()
        else:
            raw = (args.candidate / SNAPSHOT).read_bytes()
            metadata = decode((args.candidate / MANIFEST).read_bytes())
            print(stage(raw, metadata, args.store))
    except (ValueError, OSError, OverflowError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
