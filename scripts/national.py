"""Reproduce the approved US indicators offline. Never overwrite a vintage."""
import hashlib
import json
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data/national/2026-12-29"
PIN = "1e9f70ba56e1ae3cba17f5b79d55ca575a666e1fd656893783af8796193c8a9d"


def levels(series, periods):
    dates, values = zip(*(row.split(",") for row in series["rows"]), strict=True)
    if dates != periods:
        raise ValueError("Unexpected annual endpoints")
    prior, current = map(Decimal, values)
    if not all(x.is_finite() and x > 0 for x in (prior, current)):
        raise ValueError("Invalid level")
    return prior, current


def change(series, periods):
    prior, current = levels(series, periods)
    percent = 100 * (current - prior) / prior
    return dict(prior=str(prior), current=str(current),
                percent=str(percent.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)))


def reproduce(raw):
    # Pin metadata (including URLs, units, publication and revision flags)
    # and every observation to the independently reviewed source file.
    if hashlib.sha256(raw).hexdigest() != PIN:
        raise ValueError("Unreviewed national extract")
    data = json.loads(raw)
    quarters = ("2025-07-01", "2026-07-01")
    months = ("2025-11", "2026-11")
    gdp = data["gdp"]
    _, size = levels(gdp["nominal"], quarters)
    return {
        "gdp": change(gdp["real"], quarters),
        "nominalTrillions": str((size / 1000).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        "cpi": change(data["prices"], months),
        "earnings": change(data["earnings"], months),
    }


if __name__ == "__main__":
    result = reproduce((ROOT / "sources.json").read_bytes())
    print(json.dumps(result, indent=2))
