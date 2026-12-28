"""Import local BLS QCEW annual and Census ACS one-year files. See data/profiles."""
import argparse
import csv
from datetime import date
from fractions import Fraction
from hashlib import sha256
import json
from math import sqrt
from pathlib import Path

# State FIPS codes, including DC. US is a separate published geography.
STATES = set("""
01 02 04 05 06 08 09 10 11 12 13 15 16 17 18 19 20 21 22 23 24 25 26 27
28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 44 45 46 47 48 49 50 51 53
54 55 56
""".split())
PLACES = STATES | {"US"}
SECTORS = sorted("""
11 21 22 23 31-33 42 44-45 48-49 51 52 53 54 55 56 61 62 71 72 81
""".split())
TOTAL = "10"
ESTIMATE = "S1701_C03_001E"
MARGIN = "S1701_C03_001M"


def employment(rows, year):
    """Read published private totals and broad sectors, never sum components."""
    counts = {place: {} for place in PLACES}
    for row in rows:
        area = row["area_fips"]
        place = "US" if area == "US000" else area[:2]
        code = row["industry_code"]
        if (place not in PLACES or area != place + "000" or row["own_code"] != "5"
                or code not in [TOTAL, *SECTORS]):
            continue
        if row["year"] != str(year) or row["qtr"] != "A":
            raise ValueError(f"Expected annual QCEW {year} for {area}")
        if code in counts[place]:
            raise ValueError(f"Duplicate QCEW row {area} {code}")
        flag = row["disclosure_code"].strip()
        value = row["annual_avg_emplvl"].strip()
        if flag or not value:
            counts[place][code] = None
        elif value.isdecimal():
            counts[place][code] = int(value)
        else:
            raise ValueError(f"Invalid QCEW count {area} {code}")

    for place, jobs in counts.items():
        total = jobs.get(TOTAL)
        if not total:
            raise ValueError(f"Missing, suppressed or zero private total for {place}")
        if sum(n for code, n in jobs.items() if code != TOTAL and n is not None) > total:
            raise ValueError(f"Sector jobs exceed private total for {place}")
    return counts


def poverty(table, geography):
    """Use the published percentage and 90% margin as a pair."""
    header, *rows = table
    if len(set(header)) != len(header) or not {geography, ESTIMATE, MARGIN} <= set(header):
        raise ValueError("Expected ACS S1701 percent and margin columns")
    result = {}
    for values in rows:
        row = dict(zip(header, values, strict=True))
        place = row[geography]
        if geography == "us":
            if place != "1":
                raise ValueError("Expected national ACS row")
            place = "US"
        elif place == "72":
            continue
        elif place not in STATES:
            raise ValueError(f"Unexpected ACS geography {place}")
        if place in result:
            raise ValueError(f"Duplicate ACS row {place}")
        fields = [row[ESTIMATE], row[MARGIN]]
        result[place] = None
        if all(field not in (None, "") for field in fields):
            estimate, margin = map(float, fields)
            if 0 <= estimate <= 100 and 0 <= margin <= 100:
                result[place] = {"percent": estimate, "margin90": margin}
    return result


def poverty_ratio(population, population_moe, below, below_moe):
    """ACS 90% margin for a proportion whose numerator is a subset."""
    if population <= 0 or not 0 <= below <= population or min(population_moe, below_moe) < 0:
        raise ValueError("Invalid B17001 counts or margins")
    ratio = Fraction(below, population)
    variance = below_moe ** 2 - (ratio * population_moe) ** 2
    if variance < 0:
        variance = below_moe ** 2 + (ratio * population_moe) ** 2
    return {
        "population": population, "below": below,
        "percent": round(float(100 * ratio), 1),
        "margin90": round(100 * sqrt(variance) / population, 1),
    }


def poverty_counts(lines):
    rows = csv.reader(lines, delimiter="|")
    if next(rows, None) != ["GEO_ID", "B17001_E001", "B17001_M001", "B17001_E002", "B17001_M002"]:
        raise ValueError("Expected B17001 total and below-poverty counts and margins")
    geos = {"0400000US" + place: place for place in STATES}
    geos["0100000US"] = "US"
    result = {}
    for geo, *fields in rows:
        if geo not in geos or geos[geo] in result:
            raise ValueError(f"Unexpected or duplicate B17001 geography {geo}")
        if len(fields) != 4 or not all(field.isdecimal() for field in fields):
            raise ValueError(f"Missing or invalid B17001 values for {geo}")
        result[geos[geo]] = poverty_ratio(*map(int, fields))
    return result


def profile(jobs, national):
    total = jobs[TOTAL]
    industries = {}
    gaps = {}
    for code in SECTORS:
        count = jobs.get(code)
        reference = national.get(code)
        share = None if count is None else Fraction(100 * count, total)
        gap = None
        if share is not None and reference is not None:
            gap = share - Fraction(100 * reference, national[TOTAL])
            if share >= 5 and gap > 0:
                gaps[code] = gap
        industries[code] = {
            "jobs": count,
            "sharePercent": float(share) if share is not None else None,
            "gapPoints": float(gap) if gap is not None else None,
        }

    covered = [code for code in SECTORS if jobs.get(code) is not None]
    observation = None
    if gaps:
        observation = {"kind": "specialization", "code": max(gaps, key=gaps.get)}
    elif covered:
        observation = {"kind": "largestCovered", "code": max(covered, key=jobs.get)}
    return {
        "privateJobs": total,
        "industries": industries,
        "missingLocal": [code for code in SECTORS if jobs.get(code) is None],
        "missingUS": [code for code in SECTORS if national.get(code) is None],
        "observation": observation,
    }


def build(counts, context):
    if set(context) != PLACES:
        raise ValueError(f"Missing ACS rows for {sorted(PLACES - set(context))}")
    places = {}
    for place in sorted(PLACES):
        record = profile(counts[place], counts["US"])
        if place == "US":
            record["observation"] = None
        record["poverty"] = context[place]
        places[place] = record
    return places


def observations(counts, context):
    """Keep only the selected sector and its published US comparator."""
    places = build(counts, context)
    for record in places.values():
        industries = record.pop("industries")
        selected = record["observation"]
        if selected is None:
            continue
        code = selected["code"]
        sector = industries[code]
        reference = counts["US"].get(code)
        selected.update(
            jobs=sector["jobs"], sharePercent=round(sector["sharePercent"], 2),
            gapPoints=round(sector["gapPoints"], 2) if reference is not None else None,
            usJobs=reference,
            usSharePercent=round(100 * reference / counts["US"][TOTAL], 2)
            if reference is not None else None,
        )
    return places


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("qcew", type=Path)
    parser.add_argument("states", type=Path)
    parser.add_argument("us", type=Path)
    for name in ("qcew", "acs"):
        parser.add_argument(f"--{name}-year", type=int, required=True)
        parser.add_argument(f"--{name}-retrieved", type=date.fromisoformat, required=True)
    args = parser.parse_args()
    bls = f"https://www.bls.gov/cew/data/files/{args.qcew_year}/csv/{args.qcew_year}_annual_singlefile.zip"
    census = f"https://api.census.gov/data/{args.acs_year}/acs/acs1/subject?get={ESTIMATE},{MARGIN}&for="
    sources = {}
    for name, url in (("qcew", bls), ("states", census + "state:*"), ("us", census + "us:1")):
        agency = "qcew" if name == "qcew" else "acs"
        path = getattr(args, name)
        with path.open("rb") as file:
            digest = sha256()
            for chunk in iter(lambda: file.read(1024 * 1024), b""):
                digest.update(chunk)
        sources[name] = {
            "url": url, "input": path.name, "sha256": digest.hexdigest(),
            "year": getattr(args, agency + "_year"),
            "retrieved": getattr(args, agency + "_retrieved").isoformat(),
        }

    with args.qcew.open(encoding="utf-8-sig", newline="") as file:
        counts = employment(csv.DictReader(file), args.qcew_year)
    context = poverty(json.loads(args.states.read_bytes()), "state")
    context.update(poverty(json.loads(args.us.read_bytes()), "us"))
    snapshot = {"sources": sources, "places": build(counts, context)}
    print(json.dumps(snapshot, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
