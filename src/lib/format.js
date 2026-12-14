// PT-PT number parsing and formatting (comma as decimal separator).

export function parseNumber(text) {
  if (text === null || text === undefined) return NaN
  const t = String(text).trim().replace(/\s/g, '').replace(',', '.')
  if (t === '' || !/^\d*\.?\d+$|^\d+\.?$/.test(t)) return NaN
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? n : NaN
}

const nf = (d) => new Intl.NumberFormat('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d })

export function fmt(n, decimals = 1) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'
  return nf(decimals).format(n)
}

// Report rounding: nearest kg, one decimal under 10 kg.
export function fmtKgReport(n) {
  if (!Number.isFinite(n)) return '—'
  return Math.abs(n) < 10 ? fmt(n, 1) : fmt(n, 0)
}

export function fmtPct(fraction) {
  if (!Number.isFinite(fraction)) return '—'
  return `${fmt(fraction * 100, 0)}%`
}
