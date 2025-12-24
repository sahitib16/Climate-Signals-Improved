import { ENTITY_ORDER, clamp } from '../lib/data.js';

export default function Controls({
  entities,
  selectedEntities,
  setSelectedEntities,
  metric,
  setMetric,
  startYear,
  endYear,
  setStartYear,
  setEndYear,
  yearMin,
  yearMax,
}) {
  const toggleEntity = (e) => {
    const next = new Set(selectedEntities);
    if (next.has(e)) next.delete(e);
    else next.add(e);
    // keep at least 1 selected
    if (next.size === 0) next.add(e);
    setSelectedEntities([...next]);
  };

  const onStart = (v) => {
    const sv = clamp(parseInt(v, 10), yearMin, endYear);
    setStartYear(sv);
  };
  const onEnd = (v) => {
    const ev = clamp(parseInt(v, 10), startYear, yearMax);
    setEndYear(ev);
  };

  const ordered = ENTITY_ORDER.filter(x => entities.includes(x)).concat(
    entities.filter(x => !ENTITY_ORDER.includes(x))
  );

  return (
    <div className="card">
      <div className="sectionTitle">Controls</div>
      <div className="hint">Pick who you want to compare and what you want to measure.</div>

      <div className="controlsGrid">
        <div>
          <label>Metric</label>
          <select value={metric} onChange={(e) => setMetric(e.target.value)}>
            <option value="co2_mt">Total emissions (MtCO₂)</option>
            <option value="co2_per_capita_t">Per capita emissions (tCO₂)</option>
            <option value="share_global_co2_pct">Share of global emissions (%)</option>
          </select>
        </div>

        <div>
          <label>Start year: {startYear}</label>
          <input type="range" min={yearMin} max={yearMax} value={startYear} onChange={(e) => onStart(e.target.value)} />
        </div>

        <div>
          <label>End year: {endYear}</label>
          <input type="range" min={yearMin} max={yearMax} value={endYear} onChange={(e) => onEnd(e.target.value)} />
        </div>

        <div>
          <label>Quick presets</label>
          <div className="presetRow">
            <button className="btn" onClick={() => { setStartYear(1960); setEndYear(yearMax); }}>1960 → now</button>
            <button className="btn" onClick={() => { setStartYear(1990); setEndYear(yearMax); }}>1990 → now</button>
            <button className="btn" onClick={() => { setStartYear(2000); setEndYear(yearMax); }}>2000 → now</button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label>Entities</label>
        <div className="chips">
          {ordered.map((e) => {
            const active = selectedEntities.includes(e);
            return (
              <button
                key={e}
                className={`chip ${active ? 'chipActive' : ''}`}
                onClick={() => toggleEntity(e)}
                type="button"
              >
                {e}
              </button>
            );
          })}
        </div>
        <div className="hint" style={{ marginTop: 8 }}>
          Tip: add “World” for context; compare China vs US vs EU; then switch to per-capita.
        </div>
      </div>
    </div>
  );
}
