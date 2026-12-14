// Seeded sample attendees: same 50 every time (spec, "Sample attendees").
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick(rng, weighted) {
  const r = rng()
  let acc = 0
  for (const [value, w] of weighted) {
    acc += w
    if (r < acc) return value
  }
  return weighted[weighted.length - 1][0]
}

const MODE_MIX = [['metro', 0.35], ['autocarro', 0.1], ['comboio', 0.05], ['ape', 0.05], ['bicicleta', 0.05], ['carro', 0.4]]
const FUEL_MIX = [['gasolina', 0.5], ['gasoleo', 0.3], ['hibrido', 0.15], ['eletrico', 0.05]]

export function sampleRegistrations(zones, count = 50, seed = 20261215) {
  const rng = mulberry32(seed)
  const out = []
  for (let i = 0; i < count; i++) {
    const zone = zones[i % zones.length]
    const mode = pick(rng, MODE_MIX)
    const leg = { mode }
    if (mode === 'carro') {
      leg.fuel = pick(rng, FUEL_MIX)
      leg.occ = 1 + Math.floor(rng() * 3)
    }
    const same = rng() < 0.8
    out.push({
      id: `exemplo-${i + 1}`,
      zoneId: zone.id,
      out: leg,
      same,
      ret: same ? { ...leg } : { mode: 'metro' },
      exemplo: true,
    })
  }
  return out
}
