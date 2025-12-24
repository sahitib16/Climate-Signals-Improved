import { useMemo, useState } from 'react';
import dataset from './data/co2_subset.json';
import Header from './components/Header.jsx';
import Section from './components/Section.jsx';
import Controls from './components/Controls.jsx';
import MultiLine from './components/charts/MultiLine.jsx';
import SnapshotBars from './components/charts/SnapshotBars.jsx';
import FuelStackArea from './components/charts/FuelStackArea.jsx';
import Slopegraph from './components/charts/Slopegraph.jsx';

import { fmt, fmtMt } from './lib/format.js';
import { indexByEntity, sliceYears, yearsRange, last, fuelStackRow, ENTITY_ORDER } from './lib/data.js';

function metricLabel(metric) {
  if (metric === 'co2_mt') return 'Total emissions (MtCO₂)';
  if (metric === 'co2_per_capita_t') return 'Per capita emissions (tCO₂)';
  if (metric === 'share_global_co2_pct') return 'Share of global emissions (%)';
  return metric;
}

export default function App() {
  const entities = useMemo(() => dataset.records.map(r => r.entity).sort((a,b) => {
    const ia = ENTITY_ORDER.indexOf(a);
    const ib = ENTITY_ORDER.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    return a.localeCompare(b);
  }), []);

  const byEntity = useMemo(() => indexByEntity(dataset), []);

  const worldValues = byEntity.get('World') || dataset.records[0].values;
  const { min: yearMin, max: yearMax } = yearsRange(worldValues);

  const [metric, setMetric] = useState('co2_mt');
  const [selectedEntities, setSelectedEntities] = useState(['World', 'China', 'United States', 'European Union (27)', 'India']);
  const [startYear, setStartYear] = useState(1990);
  const [endYear, setEndYear] = useState(yearMax);

  const series = useMemo(() => {
    const out = new Map();
    for (const e of selectedEntities) {
      const vals = byEntity.get(e) || [];
      out.set(e, sliceYears(vals, startYear, endYear));
    }
    return out;
  }, [selectedEntities, startYear, endYear, byEntity]);

  const rowsForLines = useMemo(() => {
    // align by year across selected entities
    const years = [];
    for (let y = startYear; y <= endYear; y++) years.push(y);

    const rows = years.map((y) => {
      const row = { year: y };
      for (const e of selectedEntities) {
        const vals = series.get(e) || [];
        const v = vals.find(x => x.year === y);
        row[e] = v ? v[metric] : null;
      }
      return row;
    });
    return rows;
  }, [series, selectedEntities, metric, startYear, endYear]);

  const snapshot = useMemo(() => {
    const y = endYear;
    const rows = [];
    for (const e of selectedEntities) {
      const vals = byEntity.get(e) || [];
      const v = vals.find(x => x.year === y);
      if (!v) continue;
      rows.push({ entity: e, [metric]: v[metric] });
    }
    return rows.sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
  }, [selectedEntities, metric, endYear, byEntity]);

  const slopePairs = useMemo(() => {
    return selectedEntities.map((e) => {
      const vals = byEntity.get(e) || [];
      const s = vals.find(x => x.year === startYear)?.[metric] ?? null;
      const t = vals.find(x => x.year === endYear)?.[metric] ?? null;
      return { entity: e, start: s, end: t };
    }).sort((a,b) => ((b.end ?? -1) - (a.end ?? -1)));
  }, [selectedEntities, metric, startYear, endYear, byEntity]);

  const worldLatest = useMemo(() => {
    const v = (byEntity.get('World') || []).find(x => x.year === endYear) || null;
    return v;
  }, [endYear, byEntity]);

  const fuelEntity = useMemo(() => {
    // pick a single entity for composition: prefer non-World if selected
    const pick = selectedEntities.find(e => e !== 'World') || 'World';
    const vals = byEntity.get(pick) || [];
    const sliced = sliceYears(vals, startYear, endYear).map(fuelStackRow).filter(r => r.coal != null);
    return { entity: pick, rows: sliced };
  }, [selectedEntities, startYear, endYear, byEntity]);

  const headline = useMemo(() => {
    if (!worldLatest) return null;
    return {
      year: endYear,
      co2: worldLatest.co2_mt,
      share: worldLatest.share_global_co2_pct
    };
  }, [worldLatest, endYear]);

  return (
    <div className="container">
      <Header meta={dataset.meta} />

      <Controls
        entities={entities}
        selectedEntities={selectedEntities}
        setSelectedEntities={setSelectedEntities}
        metric={metric}
        setMetric={setMetric}
        startYear={startYear}
        endYear={endYear}
        setStartYear={setStartYear}
        setEndYear={setEndYear}
        yearMin={yearMin}
        yearMax={yearMax}
      />

      <Section
        kicker="Part 1"
        title="The long view"
        hint="How the selected metric changes over time. Try switching between total emissions and per-capita."
        right={headline ? <span className="pill">World in {headline.year}: {fmtMt(headline.co2)}</span> : null}
      >
        <MultiLine
          rows={rowsForLines}
          keys={selectedEntities}
          yLabel={metricLabel(metric)}
        />
        <div className="note">
          This is intentionally interactive: you’re not just looking at a chart, you’re testing a hypothesis.
          Example: total emissions can rise while per-capita stays flat or falls.
        </div>
      </Section>

      <Section
        kicker="Part 2"
        title="Where we are right now"
        hint={`A snapshot for ${endYear}. This is the “compare at a glance” view.`}
      >
        <SnapshotBars rows={snapshot} metric={metric} />
        <div className="note">
          This chart is useful because it forces a question: are we comparing absolute impact (total) or lived footprint (per-capita)?
        </div>
      </Section>

      <Section
        kicker="Part 3"
        title={`What fuels dominate? (${fuelEntity.entity})`}
        hint="Fuel composition over time. Switch the entity set to see how the story changes."
        right={<span className="pill">Stacked share view</span>}
      >
        <FuelStackArea rows={fuelEntity.rows} />
        <div className="note">
          This view is about composition: it answers “what is this emissions profile made of?” not “how big is it?”
        </div>
      </Section>

      <Section
        kicker="Part 4"
        title="Change between two endpoints"
        hint="A custom slopegraph (SVG + D3 scale). It’s a compact way to show direction and magnitude for multiple entities."
        right={<span className="pill">Custom viz</span>}
      >
        <Slopegraph pairs={slopePairs} metric={metric} startYear={startYear} endYear={endYear} />
      </Section>

      <Section
        kicker="Wrap"
        title="What this project demonstrates"
        hint="If you’re submitting this as a data-viz portfolio piece, you want reviewers to see the skills quickly."
      >
        <ul className="bullets">
          <li>Data storytelling: a narrative flow (trend → snapshot → composition → change)</li>
          <li>Front-end engineering: React state, derived views, reusable components, clean file structure</li>
          <li>Visualization design: coordinated views, metric switches, and a custom D3-based chart</li>
          <li>Real data: OWID CO₂ dataset subset with citation and reproduction script</li>
        </ul>
        <div className="note">
          Next step (if you want to level it up): add a “search any country” mode and cache results, or add annotations for major events.
        </div>
      </Section>

      <div className="footer">
        Built as a small portfolio-ready data story. Dataset: Our World in Data (see README for citation).
      </div>
    </div>
  );
}
