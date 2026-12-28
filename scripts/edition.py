"""Rebuild and verify the 2026-12-r2 comparison from pinned local sources."""
import argparse
from decimal import Decimal
from hashlib import sha256
from pathlib import Path
import re
from urllib.request import urlopen

if __package__:
    from . import labor, release
else:
    import labor
    import release


EDITION = release.DATA / "2026-12-r2"
ACS = EDITION / "acs"
SNAPSHOT = EDITION / "snapshot.json"
DATE = "2026-12-28"
CENSUS = ("https://www2.census.gov/programs-surveys/acs/summary_file/2025/"
          "table-based-SF/data/1YRData/acsdt1y2025-")
WIDTHS = {table: 1 for table, _ in release.ACS.values()}
WIDTHS.update(B25103=3, B25003=3, B15003=23)
GEOS = {"0100000US" if code == "US" else "0400000US" + fips: code
        for code, (fips, _) in release.PLACES.items()}


def checked(raw, digest, name):
    if sha256(raw).hexdigest() != digest:
        raise ValueError(f"{name}: SHA-256 mismatch")
    return raw


def sources():
    raw = checked((ACS / "sources.json").read_bytes(),
                  "c54f5019ac083e5e6e49cfb5549e8444d8b48c6b1db73f5232700b320077ae24",
                  "ACS manifest")
    manifest = release.decode(raw)
    files = manifest["files"]
    if manifest["retrieved"] != DATE or files.keys() != {t + ".dat" for t in WIDTHS}:
        raise ValueError("Expected all seven ACS tables from the dated capture")
    for name, spec in files.items():
        if spec["url"] != CENSUS + name.lower():
            raise ValueError(f"{name}: expected 2025 ACS one-year source")
    return files


def parse_table(table, raw):
    width = WIDTHS[table]
    header = ["GEO_ID"] + [f"{table}_{kind}{column:03}"
                           for column in range(1, width + 1) for kind in "EM"]
    lines = raw.decode("utf-8-sig").splitlines()
    if not lines or lines[0].split("|") != header:
        raise ValueError(f"{table}: unexpected columns or annotations")
    rows = {}
    for line in lines[1:]:
        geo, *cells = line.split("|")
        if geo not in GEOS or geo in rows or len(cells) != 2 * width:
            raise ValueError(f"{table}: invalid or repeated row {geo}")
        # Reject blanks, annotation symbols, negative Census sentinels and nonfinite values.
        pattern = r"[0-9]+(?:\.[0-9]+)?" if table == "B25071" else r"[0-9]+"
        if any(not re.fullmatch(pattern, cell) for cell in cells):
            raise ValueError(f"{table}: invalid estimate or margin for {geo}")
        estimates = list(map(Decimal, cells[::2]))
        margins = list(map(Decimal, cells[1::2]))
        if table == "B25071" and estimates[0] > 100:
            raise ValueError(f"{table}: invalid percentage for {geo}")
        if table in ("B15003", "B25003"):
            if not estimates[0] or sum(estimates[1:]) != estimates[0]:
                raise ValueError(f"{table}: inconsistent counts for {geo}")
        rows[geo] = estimates, margins
    if rows.keys() != GEOS.keys():
        raise ValueError(f"{table}: incomplete geography")
    return {GEOS[geo]: values for geo, values in rows.items()}


def extract(raw, spec, name):
    checked(raw, spec["downloadSha256"], name)
    header, *lines = raw.decode("utf-8-sig").splitlines()
    selected = [header] + [line for line in lines if line.partition("|")[0] in GEOS]
    return ("\n".join(selected) + "\n").encode()


def tables(directory, *, download=False, replay=False):
    files = sources()
    if download:
        directory.mkdir(parents=True, exist_ok=False)
    result = {}
    for name, spec in files.items():
        path = directory / name
        if download:
            with urlopen(spec["url"], timeout=60) as response:
                raw = response.read()
        else:
            raw = path.read_bytes()
        selected = extract(raw, spec, name) if download or replay else raw
        checked(selected, spec["extractSha256"], name)
        result[path.stem] = parse_table(path.stem, selected)
        if download:
            with path.open("xb") as output:
                output.write(raw)
    return result


def endpoints():
    raw = checked((release.DATA / f"labor/{DATE}.json").read_bytes(),
                  "0b62a559ae0bb49207054d5f0395c6a15cf8ce746a2e97a3d0bd93b374641f6c",
                  "BLS release")
    capture = release.decode(raw)
    if capture["retrieved"] != DATE:
        raise ValueError("Unexpected BLS capture date")
    report = labor.report(labor.release_points(capture))
    result = {code: {} for code in release.PLACES}
    for metric, unit in labor.UNITS.items():
        series = report[metric]
        if (series["unit"] != unit or series["months"] != ["2025-11", "2026-11"]
                or series["places"].keys() != result.keys()):
            raise ValueError(f"Expected complete November {metric} endpoints")
        for code, record in series["places"].items():
            preliminary = metric == "jobs" or code != "US"
            if record["start"]["preliminary"] or record["end"]["preliminary"] != preliminary:
                raise ValueError(f"{code}: unexpected {metric} preliminary flags")
            result[code][metric + "Prior"] = float(record["start"]["value"])
            result[code][metric + "Current"] = float(record["end"]["value"])
    return result


def build(directory=ACS, *, download=False, replay=False):
    _, baseline = release.baseline()
    if baseline["retrieved"] != DATE:
        raise ValueError("Unexpected comparison date")
    data = tables(directory, download=download, replay=replay)
    labor_values = endpoints()
    places = baseline["places"]
    for code, row in places.items():
        for key, (table, _) in release.ACS.items():
            estimates, margins = data[table][code]
            row[key] = float(estimates[0])
            row[key + "Error"] = float(margins[0])
        tenure = data["B25003"][code][0]
        education = data["B15003"][code][0]
        row["owners"] = float(100 * tenure[1] / tenure[0])
        row["degree"] = float(100 * sum(education[19:23]) / education[0])
        row.update(labor_values[code])
    return release.encode({"places": places})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs = parser.add_mutually_exclusive_group()
    inputs.add_argument("--inputs", type=Path, help="directory of extracted tables")
    inputs.add_argument("--download", type=Path, help="fetch full tables into a fresh directory")
    inputs.add_argument("--replay", type=Path, help="use previously downloaded full tables")
    parser.add_argument("--write", action="store_true", help="create the r2 snapshot once")
    args = parser.parse_args()
    try:
        raw = build(args.download or args.replay or args.inputs or ACS,
                    download=bool(args.download), replay=bool(args.replay))
        if args.write:
            with SNAPSHOT.open("xb") as output:
                output.write(raw)
        if SNAPSHOT.read_bytes() != raw:
            raise ValueError("r2 snapshot differs from the verified rebuild")
    except (OSError, ValueError, KeyError, TypeError, ArithmeticError) as error:
        parser.error(str(error))
    print(f"Verified {len(GEOS)} places, SHA-256 {sha256(raw).hexdigest()}")


if __name__ == "__main__":
    main()
