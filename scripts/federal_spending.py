"""Run with Python and openpyxl, passing the directory containing OMB workbooks."""
import hashlib
import json
from pathlib import Path
import sys

from openpyxl import load_workbook

sources = {}
def read(number):
    name = f"hist0{number}z1_fy2027.xlsx"
    path = Path(sys.argv[1]) / name
    sources[name] = hashlib.sha256(path.read_bytes()).hexdigest()
    return list(load_workbook(path, data_only=True).active.values)

summary, detail = read(1), read(3)
indices = [34, 3, 9, 7, 6, 8, 12, 21, 5, 13, 24, 31]
annual = []
for year in range(1940, 2026):
    columns = [i for i, label in enumerate(detail[1]) if label == str(year)]
    [column] = columns
    [check] = [row[2] for row in summary if row[0] == str(year)]
    values = [detail[i][column] for i in indices]
    if year < 1966 and values[3] == "..........":
        values[3] = 0
    if not all(type(v) is int for v in values) or check != values[0] or abs(sum(values[1:]) - check) > 6:
        raise ValueError((year, values, check))
    annual.append([year, *values, check])

data = dict(sources=sources, columns=["FY", *[detail[i][0] for i in indices], "Table 1.1 outlays"], annual=annual)
Path("data/spending/federal.json").write_text(json.dumps(data).replace("], [", "],\n[") + "\n")
