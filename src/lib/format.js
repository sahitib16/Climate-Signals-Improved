export function fmt(n, digits = 0) {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(n);
}

export function fmtMt(n) {
  if (n == null || Number.isNaN(n)) return '—';
  if (Math.abs(n) >= 1000) return `${fmt(n / 1000, 2)} Gt`;
  return `${fmt(n, 0)} Mt`;
}

export function pct(x, digits = 0) {
  if (x == null || Number.isNaN(x)) return '—';
  return `${(x * 100).toFixed(digits)}%`;
}
