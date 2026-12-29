"""Reproduce the approved US indicators offline. Never overwrite a vintage."""
import argparse
import csv
import hashlib
import io
import json
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data/national/2026-12-29"
PIN = "2dd474926e9e0574ab848a30eee3a7b48065103dacd537742197ba9bd63e016f"
GDP_HISTORY_PIN = "4d05d6a985000c2a2fdd2dfe5ea3401d4c648944bd54bd51c44c26eecf2fe10c"


def levels(series, periods):
    dates, values = zip(*(row.split(",") for row in series["rows"]), strict=True)
    if dates != periods:
        raise ValueError("Unexpected annual endpoints")
    prior, current = map(Decimal, values)
    if not all(x.is_finite() and x > 0 for x in (prior, current)):
        raise ValueError("Invalid level")
    return prior, current


def growth_percent(prior, current):
    percent = 100 * (current - prior) / prior
    return percent.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def change(series, periods):
    prior, current = levels(series, periods)
    return dict(prior=str(prior), current=str(current),
                percent=str(growth_percent(prior, current)))


def reproduce(raw):
    # Pin metadata (including URLs, units, publication and revision flags)
    # and every observation to the independently reviewed source file.
    if hashlib.sha256(raw).hexdigest() != PIN:
        raise ValueError("Unreviewed national extract")
    data = json.loads(raw)
    quarters = ("2025Q3", "2026Q3")
    months = ("2025-11", "2026-11")
    gdp = data["gdp"]
    _, size = levels(gdp["nominal"], quarters)
    return {
        "gdp": change(gdp["real"], quarters),
        "nominalTrillions": str((size / 1000).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        "cpi": change(data["prices"], months),
        "earnings": change(data["earnings"], months),
    }


def reproduce_gdp_history(raw, headline):
    if hashlib.sha256(raw).hexdigest() != GDP_HISTORY_PIN:
        raise ValueError("Unreviewed US GDP history extract")

    years = list(range(2019, 2027))
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8"))))
    expected = [("A191RX", f"{year}Q3") for year in years]
    if [(row["series"], row["period"]) for row in rows] != expected:
        raise ValueError("Unexpected US GDP history series or periods")
    amounts = [Decimal(row["value"].replace(",", "")) for row in rows]
    if not all(amount.is_finite() and amount > 0 for amount in amounts):
        raise ValueError("Invalid US GDP history level")
    headline_levels = [Decimal(headline["prior"]), Decimal(headline["current"])]
    if [amount / 1000 for amount in amounts[-2:]] != headline_levels:
        raise ValueError("US GDP history does not match the headline endpoints")
    return {
        "years": years[1:],
        "rates": [float(growth_percent(prior, current)) for prior, current in zip(amounts, amounts[1:])],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gdp-history", action="store_true")
    args = parser.parse_args()
    result = reproduce((ROOT / "sources.json").read_bytes())
    if args.gdp_history:
        result = reproduce_gdp_history((ROOT / "gdp-history.csv").read_bytes(), result["gdp"])
    print(json.dumps(result, indent=2))
