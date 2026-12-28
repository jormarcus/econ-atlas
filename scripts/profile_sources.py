"""Extract only the published rows needed for Plan 004 profiles."""
import csv
from pathlib import Path
import sys
from urllib.request import urlopen

from profiles import PLACES, SECTORS, TOTAL

QCEW = "https://data.bls.gov/cew/data/api/2025/a/area/{}000.csv"
ACS = ("https://www2.census.gov/programs-surveys/acs/summary_file/2025/"
       "table-based-SF/data/1YRData/acsdt1y2025-b17001.dat")


def rows(url, name):
    if len(sys.argv) == 3:
        return (Path(sys.argv[2]) / name).read_text(encoding="utf-8-sig").splitlines()
    with urlopen(url, timeout=60) as response:
        return response.read().decode("utf-8-sig").splitlines()


def extract(target):
    target.mkdir(parents=True, exist_ok=False)
    with (target / "qcew.csv").open("w", newline="") as out:
        fields = ("area_fips own_code industry_code year qtr disclosure_code "
                  "annual_avg_emplvl").split()
        writer = csv.DictWriter(out, fields, extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        for place in sorted(PLACES):
            area = place + "000"
            for row in csv.DictReader(rows(QCEW.format(place), area + ".csv")):
                if row["area_fips"] != area:
                    raise ValueError(area)
                if row["own_code"] == "5" and row["industry_code"] in [TOTAL, *SECTORS]:
                    writer.writerow(row)

    geos = {"0100000US" if p == "US" else "0400000US" + p for p in PLACES}
    with (target / "poverty.dat").open("w") as out:
        lines = rows(ACS, "poverty.dat")
        print("|".join(lines[0].split("|")[:5]), file=out)
        for line in lines[1:]:
            if line.split("|", 1)[0] in geos:
                print("|".join(line.split("|")[:5]), file=out)


if __name__ == "__main__":
    extract(Path(sys.argv[1]))
