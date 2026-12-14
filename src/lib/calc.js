// Footprint calculation — rules from CLAUDE.md "Business Rules" and docs/product-spec.md "Logic and Calculations".
import { FOOD_IDS } from './data.js'
import { parseNumber } from './format.js'

export const PASSENGER_MODES = ['metro', 'comboio', 'autocarro']

export function factorMap(factors) {
  return Object.fromEntries(factors.map((f) => [f.id, f.valor]))
}

export function occupants(occ) {
  const n = Number(occ)
  return Number.isFinite(n) && n >= 1 ? n : 1
}

// Emissions of one leg (one way), kg CO2e.
export function legEmissions(leg, km, f) {
  if (!leg || !leg.mode) return 0
  switch (leg.mode) {
    case 'ape':
    case 'bicicleta':
      return 0
    case 'carro': {
      const fuel = leg.fuel || 'naosei'
      return (km * f[fuel]) / occupants(leg.occ)
    }
    case 'mota':
      return km * f.mota
    default:
      return km * f[leg.mode]
  }
}

export function returnLeg(reg) {
  return reg.same ? reg.out : reg.ret
}

export function respondentEmissions(reg, zonesById, f) {
  const km = zonesById[reg.zoneId]?.km ?? 0
  const out = legEmissions(reg.out, km, f)
  const back = legEmissions(returnLeg(reg), km, f)
  return { out, back, total: out + back, km }
}

export function participantsNumber(event) {
  const n = parseNumber(event.participantesTexto)
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0
}

export function calculate({ event, registrations, organiser, factors, zones }) {
  const f = factorMap(factors)
  const zonesById = Object.fromEntries(zones.map((z) => [z.id, z]))
  const participants = participantsNumber(event)
  const respondents = registrations.length

  const byMode = {}
  const byModeCount = {}
  const used = new Set()
  const legFactor = (leg) => (leg.mode === 'carro' ? leg.fuel || 'naosei' : leg.mode)
  let sum = 0
  for (const reg of registrations) {
    used.add(legFactor(reg.out))
    used.add(legFactor(returnLeg(reg)))
    const r = respondentEmissions(reg, zonesById, f)
    sum += r.total
    byMode[reg.out.mode] = (byMode[reg.out.mode] || 0) + r.out
    const rl = returnLeg(reg)
    byMode[rl.mode] = (byMode[rl.mode] || 0) + r.back
    byModeCount[reg.out.mode] = (byModeCount[reg.out.mode] || 0) + 1
  }

  const hasTransport = respondents > 0
  const scale = hasTransport && participants > respondents ? participants / respondents : 1
  const transport = hasTransport ? sum * scale : null
  for (const k of Object.keys(byMode)) byMode[k] *= scale

  let food = 0
  const foodLines = []
  for (const id of FOOD_IDS) {
    const q = parseNumber(organiser.porcoes[id])
    const portions = Number.isFinite(q) ? q : 0
    const kg = portions * f[id]
    food += kg
    if (portions > 0) { foodLines.push({ id, portions, kg }); used.add(id) }
  }
  const kwhParsed = parseNumber(organiser.kwh)
  const kwh = Number.isFinite(kwhParsed) ? kwhParsed : 0
  const energy = kwh * f.eletricidade
  if (kwh > 0) used.add('eletricidade')

  const total = (transport ?? 0) + food + energy
  return {
    participants,
    respondents,
    coverage: participants > 0 ? respondents / participants : null,
    scale,
    transportSum: sum,
    transport,
    byMode,
    byModeCount,
    food,
    foodLines,
    kwh,
    energy,
    total,
    perParticipant: participants > 0 ? total / participants : null,
    usedFactorIds: [...used],
  }
}
