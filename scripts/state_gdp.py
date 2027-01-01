"""Extract and reproduce the December 2026 BEA state GDP vintage."""

import argparse
import csv
import io
import json
import zipfile
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from math import ceil
from pathlib import Path

if __package__:
    from .release import PLACES
else:
    from release import PLACES

ROOT = Path(__file__).resolve().parents[1] / "data/state-gdp/2026-12-23"
ARCHIVE_SHA = "198f8cabbd1bf40ed0cf49176599797de7765f47167d02144230335498e91a24"
RELEASE = {
    "published": "2026-12-23",
    "quarter": "Q3 2026",
    "priorQuarter": "Q3 2025",
    "url": "https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd",
    "archive": "https://apps.bea.gov/regional/zip/SQGDP.zip",
}
PERIODS = ("2025:Q3", "2026:Q3")
STATES = {fips + "000": code for code, (fips, _) in PLACES.items() if code != "US"}
SECTORS = frozenset("11 21 22 23 31-33 42 44-45 48-49 51 52 53 54 55 56 61 62 71 72 81 92".split())
UNITS = {"SQGDP1": "Millions of chained 2017 dollars", "SQGDP2": "Millions of current dollars"}
FIELDS = ("fips", "table", "sector", "industry", "prior", "current")
HISTORY_YEARS = tuple(range(2019, 2027))
HISTORY_PERIODS = tuple(f"{year}:Q3" for year in HISTORY_YEARS)
HISTORY_FIELDS = ("fips", *HISTORY_PERIODS)


def release_archive(raw):
    if sha256(raw).hexdigest() != ARCHIVE_SHA:
        raise ValueError("Archive does not match the December 23 BEA release")
    return zipfile.ZipFile(io.BytesIO(raw))


def table_rows(archive, table):
    with archive.open(f"{table}__ALL_AREAS_2005_2026.csv") as member:
        yield from csv.DictReader(io.TextIOWrapper(member, encoding="utf-8-sig"))


def extract(raw):
    output = io.StringIO(newline="")
    writer = csv.DictWriter(output, FIELDS, lineterminator="\n")
    writer.writeheader()
    with release_archive(raw) as archive:
        for table, unit in UNITS.items():
            for row in table_rows(archive, table):
                fips = row["GeoFIPS"].strip().strip('"')
                if fips not in STATES:
                    continue
                total = row["LineCode"] == "1"
                sector = "" if total else row["IndustryClassification"]
                if not total and (table != "SQGDP2" or sector not in SECTORS):
                    continue
                if row["Unit"] != unit:
                    raise ValueError(f"Unexpected units for {table}")
                writer.writerow({
                    "fips": fips,
                    "table": table,
                    "sector": sector,
                    "industry": row["Description"].strip() if sector else "",
                    "prior": row[PERIODS[0]] if table == "SQGDP1" else "",
                    "current": row[PERIODS[1]],
                })
    return output.getvalue()


def extract_history(raw):
    output = io.StringIO(newline="")
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(HISTORY_FIELDS)
    with release_archive(raw) as archive:
        for row in table_rows(archive, "SQGDP1"):
            fips = row["GeoFIPS"].strip().strip('"')
            if fips not in STATES or row["LineCode"] != "1":
                continue
            if row["Unit"] != UNITS["SQGDP1"]:
                raise ValueError("Unexpected units for SQGDP1")
            writer.writerow([fips, *(row[period] for period in HISTORY_PERIODS)])
    return output.getvalue()


def number(raw, positive=False):
    value = Decimal(raw)
    if not value.is_finite() or (positive and value <= 0):
        raise ValueError(f"Invalid GDP value {raw}")
    return value


def percent(value):
    return float(value.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def real_growth(prior, current):
    return percent(100 * (current - prior) / prior)


def reproduce_history(observations):
    rows = csv.DictReader(io.StringIO(observations))
    if tuple(rows.fieldnames or ()) != HISTORY_FIELDS:
        raise ValueError("Unexpected real GDP history columns")
    places = {}
    for row in rows:
        code = STATES.get(row["fips"])
        if not code or code in places or None in row or None in row.values():
            raise ValueError(f"Unexpected or repeated real GDP row: {row['fips']}")
        levels = [number(row[period], positive=True) for period in HISTORY_PERIODS]
        places[code] = [real_growth(prior, current) for prior, current in zip(levels, levels[1:])]
    if places.keys() != set(STATES.values()):
        raise ValueError("Incomplete real GDP history")
    largest = max(abs(rate) for rates in places.values() for rate in rates)
    return {
        "years": list(HISTORY_YEARS[1:]),
        "axisLimit": max(2, 2 * ceil(largest / 2)),
        "places": dict(sorted(places.items())),
    }


def collect_places(observations):
    rows = csv.DictReader(io.StringIO(observations))
    groups = {code: {} for code in STATES.values()}
    expected = {("SQGDP1", ""), ("SQGDP2", "")} | {("SQGDP2", sector) for sector in SECTORS}
    if tuple(rows.fieldnames or ()) != FIELDS:
        raise ValueError("Unexpected state GDP extract columns")
    for row in rows:
        state = groups[STATES[row["fips"]]]
        key = (row["table"], row["sector"])
        if key not in expected or key in state:
            raise ValueError(f"Unexpected or repeated GDP row: {row['fips']} {key}")
        state[key] = row

    places = {}
    for code, state in sorted(groups.items()):
        if state.keys() != expected:
            raise ValueError(f"Incomplete GDP extract for {code}")
        real = state["SQGDP1", ""]
        prior = number(real["prior"], positive=True)
        current = number(real["current"], positive=True)
        nominal = number(state["SQGDP2", ""]["current"], positive=True)
        industries = []
        withheld = []
        for sector in sorted(SECTORS):
            row = state["SQGDP2", sector]
            name = row["industry"]
            if not name:
                raise ValueError(f"Missing industry name for {code} {sector}")
            if row["current"] == "(D)":
                withheld.append(name)
            else:
                industries.append((number(row["current"]), name))

        # Rank unrounded current-dollar levels before formatting their shares.
        industries.sort(key=lambda entry: (-entry[0], entry[1]))
        places[code] = {
            "nominalMillions": float(nominal),
            "realGrowth": real_growth(prior, current),
            "industries": [
                {"name": name, "share": percent(100 * value / nominal)}
                for value, name in industries
            ],
            "withheld": sorted(withheld),
        }
    return places


def reproduce(observations):
    places = collect_places(observations)
    for stats in places.values():
        stats["industries"] = stats["industries"][:3]
        stats["withheld"] = len(stats["withheld"])
    return {"release": RELEASE, "sectorCount": len(SECTORS), "places": places}


def reproduce_industries(observations):
    return {
        code: {"industries": stats["industries"][3:], "withheld": stats["withheld"]}
        for code, stats in collect_places(observations).items()
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--extract", type=Path, metavar="SQGDP.zip")
    view = parser.add_mutually_exclusive_group()
    view.add_argument("--history", action="store_true")
    view.add_argument("--industries", action="store_true")
    args = parser.parse_args()
    if args.extract:
        if args.industries:
            parser.error("--industries uses the saved observations. Use --extract alone to verify them.")
        extract_rows = extract_history if args.history else extract
        print(extract_rows(args.extract.read_bytes()), end="")
    elif args.history:
        print(json.dumps(reproduce_history((ROOT / "real-history.csv").read_text()), indent=2))
    else:
        verify = reproduce_industries if args.industries else reproduce
        print(json.dumps(verify((ROOT / "observations.csv").read_text()), indent=2))
