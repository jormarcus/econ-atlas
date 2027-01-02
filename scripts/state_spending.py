"""Reproduce the FY2023 Census spending extract or check its saved rows offline."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from zipfile import ZipFile

OUTPUT = Path(__file__).resolve().parents[1] / "data/spending/states.json"
SOURCE = ("https://www2.census.gov/programs-surveys/state/tables/2023/"
          "2023%20ASFIN%20State%20Totals.xlsx")
DIGEST = "4ff4f0f7217797dee84588954e512df71a9623ed375ee8f1f1980e70d79b6494"
# Table 1, columns B through AZ in this pinned workbook.
CODES = """US AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN
MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY""".split()
ROWS = [61, 62, 63, 66, 67, 70, 69, 68, 73, 72, 74, 75, 76, 78, 79]


def extract(path):
    if sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unreviewed Census revision. Check units, columns and rows.")
    with ZipFile(path) as book:
        sheet = ET.fromstring(book.read("xl/worksheets/sheet1.xml"))
    columns = {code: [] for code in CODES}
    rows = {int(row.get("r")): row for row in sheet.findall(".//{*}row")}
    for number in ROWS:
        cells = rows[number].findall("{*}c")[1:]
        if len(cells) != len(CODES):
            raise ValueError(f"Unexpected column count at {number}")
        for code, cell in zip(CODES, cells):
            if cell.get("t", "n") != "n":
                raise ValueError(f"Missing or nonnumeric amount at {cell.get('r')}")
            columns[code].append(int(cell.findtext("{*}v")))
    return columns


def snapshot(columns):
    if set(columns) != set(CODES):
        raise ValueError("Expected the national aggregate and all 50 states")
    states = {}
    for code, column in columns.items():
        if len(column) != len(ROWS) or any(type(v) is not int or v < 0 for v in column):
            raise ValueError(f"Invalid amounts for {code}")
        total, transfers, direct, *functions = column
        if not total or total != transfers + direct or total != sum(functions):
            raise ValueError(f"Unreconciled general expenditure for {code}")
        if code != "US":
            states[code] = [total, *functions[:6], sum(functions[6:])]
    if [sum(row) for row in zip(*(columns[c] for c in CODES[1:]))] != columns["US"]:
        raise ValueError("State sums disagree with the Census national column")
    return {"year": 2023, "source": SOURCE, "states": states, "sourceRows": columns}


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate key in state snapshot")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", nargs="?", type=Path)
    args = parser.parse_args()
    if args.workbook:
        checked = snapshot(extract(args.workbook))
        OUTPUT.write_text(json.dumps(checked, indent=2) + "\n")
    else:
        saved = json.loads(OUTPUT.read_text(), object_pairs_hook=unique)
        if snapshot(saved["sourceRows"]) != saved:
            raise ValueError("State snapshot differs from saved inputs")
