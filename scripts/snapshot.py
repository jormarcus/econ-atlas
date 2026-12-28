"""Build a staged comparison from downloaded agency files, with optional source retrieval."""
import argparse
import csv
import io
from pathlib import Path
import re
import subprocess
from datetime import datetime, timezone
import xml.etree.ElementTree as ET
import zipfile

if __package__:
    from . import release
else:
    import release


def acs(directory, table):
    response = release.decode((directory / f"{table}.json").read_bytes())
    if response["release"]["id"] != "acs2024_1yr" or response["tables"].keys() != {table}:
        raise ValueError(f"{table}: expected 2024 ACS one-year table")
    data = response["data"]
    expected = {"01000US" if code == "US" else "04000US" + fips
                for code, (fips, _) in release.PLACES.items()}
    if data.keys() != expected:
        raise ValueError(f"{table}: wrong geography")
    for code, (fips, name) in release.PLACES.items():
        geo = "01000US" if code == "US" else "04000US" + fips
        if response["geography"][geo]["name"] != name or data[geo].keys() != {table}:
            raise ValueError(f"{table}: mismatched geography or table for {code}")
    return data


def bea(path, prefix, table, lines, years):
    rows = {}
    with zipfile.ZipFile(path) as archive:
        members = [name for name in archive.namelist()
                   if name.startswith(prefix) and name.lower().endswith(".csv")]
        if len(members) != 1:
            raise ValueError(f"{path}: expected one {prefix} CSV")
        with archive.open(members[0]) as source:
            reader = csv.DictReader(io.TextIOWrapper(source, encoding="latin1"), skipinitialspace=True)
            headers = reader.fieldnames or []
            if len(headers) != len(set(headers)) or not years.issubset(headers):
                raise ValueError(f"{table}: duplicate columns or missing year")
            for row in reader:
                if not row.get("LineCode"):
                    continue
                line = int(row["LineCode"])
                if line not in lines:
                    continue
                fips = row["GeoFIPS"].strip()
                if not re.fullmatch(r"[0-9]{2}000", fips):
                    continue
                # SAPCE includes eight BEA regional aggregates alongside the states.
                if re.fullmatch(r"9[1-8]000", fips):
                    continue
                key = (fips[:2], line)
                if key in rows or row["TableName"] != table:
                    raise ValueError(f"{table}: duplicate or wrong series {key}")
                unit = row["Unit"].strip().lower()
                if table == "SAPCE2" and unit != "dollars":
                    raise ValueError(f"{table}: expected dollars per person")
                if table == "SARPP" and not unit.startswith("index"):
                    raise ValueError(f"{table}: expected an index")
                rows[key] = row
    expected = {(fips, line) for fips, _ in release.PLACES.values() for line in lines}
    if rows.keys() != expected:
        raise ValueError(f"{table}: incomplete or unexpected state coverage")
    return rows


def check_school_headers(headers):
    expected = {
        "A1": "Table 8.", "B2": "Fiscal Year 2024", "A3": "(Dollars.)",
        "F6": "Instruction", "I6": "Support services",
        "C9": "Total 1", "F9": "Total 1", "I9": "Total 1",
    }
    if not headers.get("B1", "").startswith("Per Pupil Amounts for Current Spending"):
        raise ValueError("expected current spending per pupil in B1")
    for cell, label in expected.items():
        if headers.get(cell) != label:
            raise ValueError(f"expected {label} in {cell}")


def schools(path):
    with zipfile.ZipFile(path) as archive:
        strings = ["".join(item.itertext()) for item in ET.fromstring(archive.read("xl/sharedStrings.xml"))]
        sheet = ET.fromstring(archive.read("xl/worksheets/sheet9.xml"))
    result = {}
    names = {name for _, name in release.PLACES.values()}
    headings = {}
    for row in sheet.findall(".//{*}row"):
        cells = {}
        for cell in row.findall("{*}c"):
            value = cell.findtext("{*}v")
            if value is None:
                continue
            column = cell.attrib["r"].rstrip("0123456789")
            cells[column] = strings[int(value)] if cell.get("t") == "s" else value
        name = cells.get("A", "").strip().rstrip(".")
        if name not in names:
            headings.update({col + row.attrib["r"]: val.strip() for col, val in cells.items()})
            continue
        if name in result:
            raise ValueError(f"duplicate school row {name}")
        result[name] = {key: round(float(cells[column])) for key, column in release.SCHOOL.items()}
    check_school_headers(headings)
    return result


def build(directory, retrieved):
    tables = {table: acs(directory, table) for table, _ in release.ACS.values()}
    for table in ("B25003", "B15003"):
        tables[table] = acs(directory, table)
    prices = bea(directory / "SARPP.zip", "SARPP_STATE", "SARPP", {1}, {"2025"})
    spending = bea(directory / "SAPCE.zip", "SAPCE2__ALL", "SAPCE2",
                   set(release.PCE.values()), {"2024", "2025"})
    school = schools(directory / "elsec24_sumtables.xlsx")
    places = {}
    for code, (fips, name) in release.PLACES.items():
        geo = "01000US" if code == "US" else "04000US" + fips

        def value(table, column=1, field="estimate"):
            number = tables[table][geo][table][field][f"{table}{column:03}"]
            if type(number) not in (int, float) or number < 0:
                raise ValueError(f"{code}: missing or invalid {table} column {column}")
            return number

        record = dict(name=name, prices=float(prices[fips, 1]["2025"]))
        for key, (table, _) in release.ACS.items():
            record[key] = value(table)
            record[key + "Error"] = value(table, field="error")
        record["owners"] = 100 * value("B25003", 2) / value("B25003")
        record["degree"] = 100 * sum(value("B15003", j) for j in range(22, 26)) / value("B15003")
        record.update(school[name])
        for key, line in release.PCE.items():
            row = spending[fips, line]
            record[key] = int(row["2025"])
            record[key + "Prior"] = int(row["2024"])
        places[code] = record
    return release.encode(dict(retrieved=retrieved, sources=release.SOURCES, places=places))


def download(directory):
    """Keep the source files for replay. Never replace an existing capture."""
    directory.mkdir(parents=True, exist_ok=False)
    tables = [table for table, _ in release.ACS.values()] + ["B25003", "B15003"]
    sources = {table + ".json": release.SOURCES["acs"].format(table[1:]) for table in tables}
    for name in ("price", "spending", "edu"):
        url = release.SOURCES[name]
        sources[url.rsplit("/", 1)[1]] = url
    for name, url in sources.items():
        subprocess.run(["curl", "-fsSL", "--retry", "2", "--max-time", "60",
                        "--output", str(directory / name), url], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", type=Path, nargs="?")
    parser.add_argument("store", type=Path, nargs="?")
    parser.add_argument("--retrieved", help="actual download date (YYYY-MM-DD)")
    parser.add_argument("--download", action="store_true", help="fetch into a new inputs directory")
    args = parser.parse_args()
    try:
        if args.download:
            if not args.inputs or not args.store or args.retrieved:
                parser.error("--download needs inputs and store and sets its own retrieval date")
            if args.inputs.resolve().is_relative_to(release.ROOT):
                parser.error("download outside the checkout")
            download(args.inputs)
            args.retrieved = datetime.now(timezone.utc).date().isoformat()
        if not any((args.inputs, args.store, args.retrieved)):
            release.check()
            return
        if not all((args.inputs, args.store, args.retrieved)):
            parser.error("staging requires inputs, store and --retrieved")
        raw = build(args.inputs, args.retrieved)
        print(release.stage(raw, release.manifest(raw, args.retrieved), args.store))
    except (subprocess.CalledProcessError, OSError, ValueError, KeyError, IndexError, TypeError, ArithmeticError,
            zipfile.BadZipFile, ET.ParseError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
