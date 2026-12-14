import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculate, respondentEmissions, factorMap } from './calc.js'
import { initialFactors, initialZones, initialEvent, initialOrganiser, exampleOrganiser } from './data.js'
import { sampleRegistrations } from './sample.js'
import { parseNumber } from './format.js'

const base = () => ({ event: initialEvent(), registrations: [], organiser: initialOrganiser(), factors: initialFactors(), zones: initialZones() })
const zonesById = Object.fromEntries(initialZones().map((z) => [z.id, z]))
const f = factorMap(initialFactors())
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)

const carBoavista = { id: 'a', zoneId: 'boavista', out: { mode: 'carro', fuel: 'gasolina', occ: 2 }, same: true, ret: null }
const metroMaia = { id: 'b', zoneId: 'maia', out: { mode: 'metro' }, same: false, ret: { mode: 'autocarro' } }

test('AC3 petrol car from Boavista, 2 people, same way back = 0,9 kg', () => {
  close(respondentEmissions(carBoavista, zonesById, f).total, 0.9)
})

test('AC4 metro from Maia, return by bus = 1,965 kg', () => {
  close(respondentEmissions(metroMaia, zonesById, f).total, 1.965)
})

test('AC6 extrapolation to 53 participants', () => {
  const r = calculate({ ...base(), registrations: [carBoavista, metroMaia] })
  close(r.transport, 1.4325 * 53)
  close(r.coverage, 2 / 53)
  const modeSum = Object.values(r.byMode).reduce((a, b) => a + b, 0)
  close(modeSum, r.transport)
})

test('AC7 energy 10,75 kWh = 1,677 kg', () => {
  const r = calculate({ ...base(), organiser: exampleOrganiser() })
  close(r.energy, 1.677)
  const expectedFood = 20 * 0.18 + 40 * 0.23 + 15 * 0.18 + 20 * 0.3 + 30 * 0.18 + 60 * 0.11 + 10 * 0.16 + 20 * 0.18
  close(r.food, expectedFood)
})

test('AC12 no registrations: transport is null (Sem dados)', () => {
  const r = calculate(base())
  assert.equal(r.transport, null)
})

test('people in car empty or 0 count as 1; unknown fuel = 0,195', () => {
  const reg = { id: 'c', zoneId: 'aldoar', out: { mode: 'carro', fuel: 'naosei', occ: 0 }, same: true }
  close(respondentEmissions(reg, zonesById, f).total, 2.5 * 0.195 * 2)
})

test('AC10 sample attendees are identical across runs', () => {
  assert.deepEqual(sampleRegistrations(initialZones()), sampleRegistrations(initialZones()))
  assert.equal(sampleRegistrations(initialZones()).length, 50)
})

test('participants 0: per participant and coverage are null', () => {
  const s = base(); s.event.participantesTexto = '0'
  const r = calculate({ ...s, registrations: [carBoavista] })
  assert.equal(r.perParticipant, null); assert.equal(r.coverage, null)
  close(r.transport, 0.9)
})

test('number parsing accepts comma, rejects text', () => {
  close(parseNumber('0,18'), 0.18); assert.ok(Number.isNaN(parseNumber('abc'))); assert.ok(Number.isNaN(parseNumber('')))
})
