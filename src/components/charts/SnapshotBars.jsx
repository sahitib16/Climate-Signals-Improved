import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { fmt, fmtMt } from '../../lib/format.js';

function formatVal(metric, v) {
  if (v == null || Number.isNaN(v)) return '—';
  if (metric === 'co2_mt') return fmtMt(v);
  if (metric === 'share_global_co2_pct') return `${fmt(v, 1)}%`;
  return fmt(v, 2);
}

export default function SnapshotBars({ rows, metric }) {
  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 10, right: 18, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="entity" tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} interval={0} angle={-15} height={60} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: 'rgba(10,11,16,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }}
            formatter={(v) => [formatVal(metric, v), metric]}
          />
          <Bar dataKey={metric} fill="rgba(122,167,255,0.85)" radius={[10,10,10,10]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
