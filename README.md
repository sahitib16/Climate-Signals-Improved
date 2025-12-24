# Climate Signals (React data-viz mini portfolio)

A small data-storytelling web app built with **React + Vite**, featuring coordinated interactive views and one custom **D3 (SVG) chart**.

## What this shows
- Trend view (multi-line)
- “Today” snapshot (bar chart)
- Fuel composition over time (stacked share area)
- Endpoint change (custom slopegraph)

## Data
This project uses **real data** from Our World in Data:
- Repo: https://github.com/owid/co2-data
- Dataset file: `owid-co2-data.csv`

This app includes a *subset* of that dataset (1960–2024 for a handful of entities) in:
- `src/data/co2_subset.json`

### How the subset was generated
A helper script is included:
- `scripts/make_subset.py`

It reads the OWID CSV and writes the JSON subset used by the app.

## Run locally
```bash
npm install
npm run dev
```

## Notes
- Units:
  - `co2_mt` is **million tonnes CO₂** (MtCO₂)
  - `co2_per_capita_t` is **tonnes CO₂ per person** (tCO₂)
  - `share_global_co2_pct` is **percent share**

## Why this is portfolio-ready
It demonstrates:
- data shaping + derived views
- multiple coordinated charts
- deliberate narrative structure
- a custom SVG visualization (not just “library defaults”)
