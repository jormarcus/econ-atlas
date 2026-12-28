"""Extract only the published rows needed for Plan 004 profiles."""
import argparse
import csv
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

if __package__:
    from . import profiles
else:
    import profiles

QCEW = "https://data.bls.gov/cew/data/api/2025/a/area/{}000.csv"
ACS = ("https://www2.census.gov/programs-surveys/acs/summary_file/2025/"
       "table-based-SF/data/1YRData/acsdt1y2025-b17001.dat")


def rows(url, name, source):
    if source is not None:
        return (source / name).read_text(encoding="utf-8-sig").splitlines()
    with urlopen(url, timeout=60) as response:
        return response.read().decode("utf-8-sig").splitlines()


def extract(target, source=None):
    target.mkdir(parents=True, exist_ok=False)
    with (target / "qcew.csv").open("w", newline="") as out:
        fields = ("area_fips own_code industry_code year qtr disclosure_code "
                  "annual_avg_emplvl").split()
        writer = csv.DictWriter(out, fields, extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        for place in sorted(profiles.PLACES):
            area = place + "000"
            for row in csv.DictReader(rows(QCEW.format(place), area + ".csv", source)):
                if row["area_fips"] != area:
                    raise ValueError(area)
                if row["own_code"] == "5" and row["industry_code"] in [profiles.TOTAL, *profiles.SECTORS]:
                    writer.writerow(row)

    geos = {"0100000US" if p == "US" else "0400000US" + p for p in profiles.PLACES}
    with (target / "poverty.dat").open("w") as out:
        lines = rows(ACS, "poverty.dat", source)
        print("|".join(lines[0].split("|")[:5]), file=out)
        for line in lines[1:]:
            if line.split("|", 1)[0] in geos:
                print("|".join(line.split("|")[:5]), file=out)


def snapshot(directory, retrieved):
    """Rebuild the 2025 observations from the two local extracts only."""
    qcew = directory / "qcew.csv"
    acs = directory / "poverty.dat"
    with qcew.open(encoding="utf-8-sig", newline="") as file:
        counts = profiles.employment(csv.DictReader(file), 2025)
    with acs.open(encoding="utf-8-sig", newline="") as file:
        context = profiles.poverty_counts(file)
    sources = {}
    for name, path, url in (("qcew", qcew, QCEW), ("acs", acs, ACS)):
        sources[name] = {
            "year": 2025, "retrieved": retrieved.isoformat(), "url": url,
            "input": path.name, "sha256": sha256(path.read_bytes()).hexdigest(),
        }
    sources["acs"]["table"] = "B17001"
    return {"sources": sources, "places": profiles.observations(counts, context)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path, nargs="?")
    parser.add_argument("source", type=Path, nargs="?")
    parser.add_argument("--observations", type=Path, help="rebuild from a local extract directory")
    parser.add_argument("--retrieved", type=date.fromisoformat)
    args = parser.parse_args()
    if args.observations:
        if args.target or not args.retrieved:
            parser.error("Use --observations DIR --retrieved YYYY-MM-DD")
        print(json.dumps(snapshot(args.observations, args.retrieved), indent=2, allow_nan=False))
    elif args.target and not args.retrieved:
        extract(args.target, args.source)
    else:
        parser.error("Use TARGET [SOURCE] or --observations DIR --retrieved YYYY-MM-DD")
