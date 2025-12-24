export function indexByEntity(dataset) {
  const m = new Map();
  for (const r of dataset.records) {
    m.set(r.entity, r.values);
  }
  return m;
}

export function yearsRange(values) {
  if (!values.length) return { min: 0, max: 0 };
  return { min: values[0].year, max: values[values.length - 1].year };
}

export function sliceYears(values, startYear, endYear) {
  return values.filter(v => v.year >= startYear && v.year <= endYear);
}

export function last(values) {
  return values[values.length - 1];
}

export function first(values) {
  return values[0];
}

export function fuelStackRow(v) {
  const s = v.fuel_shares || {};
  return {
    year: v.year,
    coal: s.coal ?? null,
    oil: s.oil ?? null,
    gas: s.gas ?? null,
    cement: s.cement ?? null
  };
}

export const ENTITY_ORDER = [
  'World',
  'China',
  'United States',
  'European Union (27)',
  'India',
  'Japan',
  'United Kingdom'
];

export function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
