"""Generate src/data/co2_subset.json from OWID's owid-co2-data.csv.

Usage:
  python scripts/make_subset.py --csv /path/to/owid-co2-data.csv --out src/data/co2_subset.json

Source:
  https://github.com/owid/co2-data
"""

import argparse
import json
import datetime
import pandas as pd
import numpy as np

ENTITIES = [
    "World",
    "United States",
    "China",
    "India",
    "European Union (27)",
    "Japan",
    "United Kingdom",
]

KEEP_COLS = [
    "country","year","co2","co2_per_capita","share_global_co2",
    "population","gdp","coal_co2","oil_co2","gas_co2","cement_co2",
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", required=True, help="Path to owid-co2-data.csv")
    ap.add_argument("--out", required=True, help="Output JSON path")
    ap.add_argument("--min_year", type=int, default=1960)
    args = ap.parse_args()

    df = pd.read_csv(args.csv)
    df = df[df["country"].isin(ENTITIES)][KEEP_COLS]
    df = df.dropna(subset=["co2"])
    df = df[df["year"] >= args.min_year]

    for c in ["coal_co2","oil_co2","gas_co2","cement_co2"]:
        df[c] = df[c].fillna(0.0)

    df["known_sum"] = df["coal_co2"] + df["oil_co2"] + df["gas_co2"] + df["cement_co2"]
    for c in ["coal_co2","oil_co2","gas_co2","cement_co2"]:
        df[c+"_share"] = np.where(df["known_sum"] > 0, df[c] / df["known_sum"], np.nan)

    meta = {
        "source_name": "Our World in Data – CO2 and Greenhouse Gas Emissions dataset (owid/co2-data)",
        "source_url": "https://github.com/owid/co2-data",
        "license": "OWID content is CC BY; underlying sources vary (see OWID docs).",
        "generated_on": str(datetime.date.today()),
        "notes": "Subset of owid-co2-data.csv for selected entities. co2 units: million tonnes (MtCO2).",
    }

    out = {"meta": meta, "records": []}
    for country, g in df.groupby("country"):
        g = g.sort_values("year")
        vals = []
        for _, r in g.iterrows():
            vals.append({
                "year": int(r["year"]),
                "co2_mt": float(r["co2"]) if pd.notna(r["co2"]) else None,
                "co2_per_capita_t": float(r["co2_per_capita"]) if pd.notna(r["co2_per_capita"]) else None,
                "share_global_co2_pct": float(r["share_global_co2"]) if pd.notna(r["share_global_co2"]) else None,
                "population": float(r["population"]) if pd.notna(r["population"]) else None,
                "gdp": float(r["gdp"]) if pd.notna(r["gdp"]) else None,
                "fuel_shares": {
                    "coal": float(r["coal_co2_share"]) if pd.notna(r["coal_co2_share"]) else None,
                    "oil": float(r["oil_co2_share"]) if pd.notna(r["oil_co2_share"]) else None,
                    "gas": float(r["gas_co2_share"]) if pd.notna(r["gas_co2_share"]) else None,
                    "cement": float(r["cement_co2_share"]) if pd.notna(r["cement_co2_share"]) else None,
                },
            })
        out["records"].append({"entity": country, "values": vals})

    with open(args.out, "w") as f:
        json.dump(out, f)

    print(f"Wrote {args.out} with {len(out['records'])} entities.")

if __name__ == "__main__":
    main()
