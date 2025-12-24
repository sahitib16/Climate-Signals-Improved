import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { pct } from '../../lib/format.js';

const COLORS = {
  coal: 'rgba(255,107,107,0.85)',
  oil: 'rgba(255,209,102,0.85)',
  gas: 'rgba(99,211,146,0.85)',
  cement: 'rgba(122,167,255,0.85)'
};

export default function FuelStackArea({ rows }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <AreaChart data={rows} margin={{ top: 10, right: 18, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="year" tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }} domain={[0, 1]} tickFormatter={(v) => `${Math.round(v*100)}%`} />
          <Tooltip
            contentStyle={{ background: 'rgba(10,11,16,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }}
            formatter={(v, k) => [pct(v, 0), k]}
            labelFormatter={(l) => `Year: ${l}`}
          />
          <Area type="monotone" dataKey="coal" stackId="1" stroke="rgba(0,0,0,0)" fill={COLORS.coal} />
          <Area type="monotone" dataKey="oil" stackId="1" stroke="rgba(0,0,0,0)" fill={COLORS.oil} />
          <Area type="monotone" dataKey="gas" stackId="1" stroke="rgba(0,0,0,0)" fill={COLORS.gas} />
          <Area type="monotone" dataKey="cement" stackId="1" stroke="rgba(0,0,0,0)" fill={COLORS.cement} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="hint" style={{ marginTop: 8 }}>
        Shares of reported CO₂ by fuel/industry (coal, oil, gas, cement). This is a composition view, not absolute emissions.
      </div>
    </div>
  );
}
