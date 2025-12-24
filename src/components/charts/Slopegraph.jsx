import { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { extent } from 'd3-array';
import { fmt, fmtMt } from '../../lib/format.js';

function pickLabel(metric) {
  if (metric === 'co2_mt') return 'MtCO₂';
  if (metric === 'co2_per_capita_t') return 'tCO₂';
  if (metric === 'share_global_co2_pct') return '%';
  return '';
}

function formatVal(metric, v) {
  if (v == null || Number.isNaN(v)) return '—';
  if (metric === 'co2_mt') return fmtMt(v);
  if (metric === 'share_global_co2_pct') return `${fmt(v, 1)}%`;
  return fmt(v, 2);
}

export default function Slopegraph({ pairs, metric, startYear, endYear }) {
  const { lines, y, y0, y1 } = useMemo(() => {
    const vals = pairs
      .flatMap(p => [p.start, p.end])
      .filter(v => v != null && !Number.isNaN(v));
    const [mn, mx] = extent(vals);
    const y0 = mn ?? 0;
    const y1 = mx ?? 1;
    const y = scaleLinear().domain([y0, y1]).range([240, 20]);

    const lines = pairs.map((p, idx) => ({
      ...p,
      yStart: p.start == null ? null : y(p.start),
      yEnd: p.end == null ? null : y(p.end),
      idx
    }));
    return { lines, y, y0, y1 };
  }, [pairs, metric]);

  const W = 760;
  const H = 280;
  const xL = 160;
  const xR = 600;

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg width={W} height={H} style={{ borderRadius: 14, border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(0,0,0,0.10)' }}>
        <text x="16" y="22" fill="rgba(255,255,255,0.70)" fontSize="12">
          Change from {startYear} → {endYear} ({pickLabel(metric)})
        </text>
        <line x1={xL} y1={28} x2={xL} y2={252} stroke="rgba(255,255,255,0.12)" />
        <line x1={xR} y1={28} x2={xR} y2={252} stroke="rgba(255,255,255,0.12)" />

        <text x={xL - 40} y={44} fill="rgba(255,255,255,0.45)" fontSize="11">{startYear}</text>
        <text x={xR + 10} y={44} fill="rgba(255,255,255,0.45)" fontSize="11">{endYear}</text>

        {lines.map((l) => {
          const ok = l.yStart != null && l.yEnd != null;
          if (!ok) return null;
          const up = l.end - l.start;
          const stroke = up >= 0 ? 'rgba(255,209,102,0.90)' : 'rgba(99,211,146,0.90)';
          return (
            <g key={l.entity}>
              <line x1={xL} y1={l.yStart} x2={xR} y2={l.yEnd} stroke={stroke} strokeWidth={2} />
              <circle cx={xL} cy={l.yStart} r={4} fill={stroke} />
              <circle cx={xR} cy={l.yEnd} r={4} fill={stroke} />

              <text x={16} y={l.yStart + 4} fill="rgba(255,255,255,0.80)" fontSize="12">{l.entity}</text>
              <text x={xL + 8} y={l.yStart + 4} fill="rgba(255,255,255,0.55)" fontSize="11">
                {formatVal(metric, l.start)}
              </text>
              <text x={xR + 10} y={l.yEnd + 4} fill="rgba(255,255,255,0.55)" fontSize="11">
                {formatVal(metric, l.end)}
              </text>
            </g>
          );
        })}

        {/* Range labels */}
        <text x={W - 12} y={70} textAnchor="end" fill="rgba(255,255,255,0.35)" fontSize="10">max: {formatVal(metric, y1)}</text>
        <text x={W - 12} y={86} textAnchor="end" fill="rgba(255,255,255,0.35)" fontSize="10">min: {formatVal(metric, y0)}</text>
      </svg>
      <div className="hint" style={{ marginTop: 8 }}>
        Each line is an entity. Color indicates direction (up = warmer, down = greener). This is a custom SVG chart (D3 scale).
      </div>
    </div>
  );
}
