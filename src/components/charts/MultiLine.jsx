import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { fmt } from '../../lib/format.js';

const COLORS = [
  'rgba(122,167,255,0.95)',
  'rgba(99,211,146,0.90)',
  'rgba(255,209,102,0.90)',
  'rgba(255,107,107,0.90)',
  'rgba(200,160,255,0.90)',
  'rgba(120,220,230,0.90)',
  'rgba(255,160,220,0.90)'
];

export default function MultiLine({ rows, keys, yLabel, yFormatter }) {
  return (
    <div style={{ width: '100%', height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ top: 10, right: 18, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="year" tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: 'rgba(10,11,16,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }}
            formatter={(v, k) => [yFormatter ? yFormatter(v) : fmt(v, 2), k]}
            labelFormatter={(l) => `Year: ${l}`}
          />
          <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.65)' }} />
          {keys.map((k, idx) => (
            <Line
              key={k}
              type="monotone"
              dataKey={k}
              stroke={COLORS[idx % COLORS.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {yLabel ? <div className="hint" style={{ marginTop: 8 }}>{yLabel}</div> : null}
    </div>
  );
}
