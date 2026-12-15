import { useMemo, useState, useEffect, useRef } from 'react'
import {
  MODES, FUELS, FOOD_IDS, initialFactors, initialZones, initialEvent, initialOrganiser, exampleOrganiser,
} from './lib/data.js'
import { calculate, respondentEmissions, factorMap } from './lib/calc.js'
import { sampleRegistrations } from './lib/sample.js'
import { fmt, fmtPct, parseNumber } from './lib/format.js'
import { downloadReport } from './lib/report.js'
import { distanceToVenue } from './lib/geo.js'

const TABS = [
  { id: 'evento', label: 'Evento' },
  { id: 'registo', label: 'Registo' },
  { id: 'organizador', label: 'Organizador', short: 'Comida' },
  { id: 'fatores', label: 'Fatores' },
  { id: 'painel', label: 'Painel' },
  { id: 'relatorio', label: 'Relatório' },
]

const FIXED_ZERO = ['ape', 'bicicleta']
const modeLabel = (id) => MODES.find((m) => m.id === id)?.label ?? id
const fuelLabel = (id) => FUELS.find((f) => f.id === id)?.label ?? id

const freshState = () => ({
  event: initialEvent(),
  registrations: [],
  organiser: initialOrganiser(),
  factors: initialFactors(),
  zones: initialZones(),
})

export default function App() {
  const [state, setState] = useState(freshState)
  const [tab, setTab] = useState('registo')
  const result = useMemo(() => calculate(state), [state])
  const update = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }))

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      <TopBar total={result.total} hasData={result.transport !== null || result.food > 0 || result.energy > 0} />
      <nav className="hidden md:flex max-w-3xl mx-auto px-4 pt-4 gap-2" aria-label="Secções">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`min-h-11 px-4 rounded-lg font-medium ${tab === t.id ? 'bg-granate text-crema' : 'bg-white text-tinta border border-linha'}`}>
            {t.label}
          </button>
        ))}
      </nav>
      <main className="max-w-3xl mx-auto px-4 py-5">
        {tab === 'evento' && <Evento state={state} update={update} result={result} />}
        {tab === 'registo' && <Registo state={state} update={update} result={result} />}
        {tab === 'organizador' && <Organizador state={state} update={update} result={result} />}
        {tab === 'fatores' && <Fatores state={state} update={update} />}
        {tab === 'painel' && <Painel result={result} />}
        {tab === 'relatorio' && <Relatorio state={state} result={result} />}
      </main>
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-linha grid grid-cols-6 pb-[env(safe-area-inset-bottom)]" aria-label="Secções">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`min-h-14 min-w-0 text-[11px] tracking-tight font-medium leading-tight text-center ${tab === t.id ? 'text-granate border-t-[3px] border-granate bg-crema' : 'text-tinta-soft border-t-[3px] border-transparent'}`}>
            {t.short ?? t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

function TopBar({ total, hasData }) {
  const [flash, setFlash] = useState(false)
  const prev = useRef(total)
  useEffect(() => {
    if (prev.current !== total) { setFlash(true); const t = setTimeout(() => setFlash(false), 900); prev.current = total; return () => clearTimeout(t) }
  }, [total])
  return (
    <header className="sticky top-0 z-10 bg-granate text-crema shadow-sm">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Target />
          <div className="min-w-0">
            <p className="font-display text-[19px] font-semibold leading-tight truncate">Pegada Carbónica</p>
            <p className="text-[13px] text-salvia leading-tight">JuniFEUP</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-salvia leading-tight">Total</p>
          <p className={`font-display text-[22px] font-semibold leading-tight px-1 ${flash ? 'flash' : ''}`}>
            {hasData ? `${fmt(total, 1)} kg` : '—'} <span className="text-[13px] font-sans font-normal">CO₂e</span>
          </p>
        </div>
      </div>
    </header>
  )
}

function Target() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="16" cy="16" r="13" fill="none" stroke="#F5EFE6" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#A9B59A" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="3.5" fill="#F5EFE6" />
    </svg>
  )
}

const Card = ({ children, className = '' }) => <section className={`bg-white rounded-xl border border-linha p-4 ${className}`}>{children}</section>
const H1 = ({ children }) => <h1 className="font-display text-[28px] font-semibold text-granate leading-tight mb-1">{children}</h1>
const Lead = ({ children }) => <p className="text-tinta-soft mb-4">{children}</p>
const Label = ({ children, htmlFor }) => <label htmlFor={htmlFor} className="block font-medium mb-1.5">{children}</label>

function TextInput({ id, value, onChange, error, inputMode, type = 'text', ...rest }) {
  return (
    <>
      <input id={id} type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        className={`w-full min-h-11 rounded-lg border px-3 bg-white ${error ? 'border-granate ring-2 ring-granate/30' : 'border-linha'}`} {...rest} />
      {error && <p className="text-granate text-[14px] mt-1">{error}</p>}
    </>
  )
}

function Choice({ options, value, onChange, cols = 'grid-cols-3' }) {
  return (
    <div className={`grid ${cols} gap-2`} role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={`min-h-12 rounded-lg border px-2 font-medium ${value === o.id ? 'bg-oliva text-white border-oliva' : 'bg-white text-tinta border-linha'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Stepper({ value, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="Menos uma pessoa"
        className="w-12 h-12 rounded-lg border border-linha bg-white text-[22px]">−</button>
      <span className="font-display text-[26px] w-8 text-center" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(5, value + 1))} aria-label="Mais uma pessoa"
        className="w-12 h-12 rounded-lg border border-linha bg-white text-[22px]">+</button>
    </div>
  )
}

const Primary = ({ children, className = '', ...p }) => (
  <button {...p} className={`min-h-12 rounded-lg bg-granate text-crema font-semibold px-4 disabled:opacity-40 ${className}`}>{children}</button>
)
const Secondary = ({ children, className = '', ...p }) => (
  <button {...p} className={`min-h-11 rounded-lg border border-oliva text-oliva-dark bg-white font-medium px-4 ${className}`}>{children}</button>
)

// ---------- Evento ----------
function Evento({ state, update, result }) {
  const ev = state.event
  const set = (k) => (v) => update((s) => ({ event: { ...s.event, [k]: v } }))
  const pErr = ev.participantesTexto.trim() !== '' && !(parseNumber(ev.participantesTexto) > 0) ? 'Indica um número maior que zero.' : ''
  return (
    <div className="space-y-4">
      <div><H1>Evento</H1><Lead>O evento a que esta pegada diz respeito.</Lead></div>
      <Card className="space-y-4">
        <div><Label htmlFor="nome">Nome do evento</Label><TextInput id="nome" value={ev.nome} onChange={set('nome')} /></div>
        <div><Label htmlFor="data">Data</Label><TextInput id="data" type="date" value={ev.data} onChange={set('data')} /></div>
        <div><Label htmlFor="local">Local</Label><TextInput id="local" value={ev.local} onChange={set('local')} /></div>
        <div>
          <Label htmlFor="part">Número de participantes</Label>
          <TextInput id="part" inputMode="numeric" value={ev.participantesTexto} onChange={set('participantesTexto')} error={pErr} />
          <p className="text-tinta-soft text-[14px] mt-1.5">Serve para extrapolar as deslocações dos respondentes para todos os participantes. Registados até agora: {result.respondents}.</p>
        </div>
      </Card>
    </div>
  )
}

// ---------- Registo ----------
const emptyForm = () => ({ zoneId: '', outMode: '', outFuel: '', outOcc: 1, same: true, retMode: '', retFuel: '', retOcc: 1 })

function LegFields({ prefix, form, setForm }) {
  const mode = form[`${prefix}Mode`]
  return (
    <div className="space-y-4">
      <Choice options={MODES} value={mode} onChange={(v) => setForm({ [`${prefix}Mode`]: v })} />
      {mode === 'carro' && (
        <div className="space-y-4 border-l-4 border-arena pl-3">
          <div>
            <p className="font-medium mb-1.5">Combustível</p>
            <Choice options={FUELS} value={form[`${prefix}Fuel`]} onChange={(v) => setForm({ [`${prefix}Fuel`]: v })} />
          </div>
          <div>
            <p className="font-medium mb-1.5">Quantas pessoas no carro?</p>
            <Stepper value={form[`${prefix}Occ`]} onChange={(v) => setForm({ [`${prefix}Occ`]: v })} />
          </div>
        </div>
      )}
    </div>
  )
}

function Registo({ state, update, result }) {
  const [form, setFormRaw] = useState(emptyForm)
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const setForm = (p) => setFormRaw((f) => ({ ...f, ...p }))
  const f = factorMap(state.factors)
  const zonesById = Object.fromEntries(state.zones.map((z) => [z.id, z]))

  const legOk = (mode, fuel) => mode && (mode !== 'carro' || fuel)
  const valid = form.zoneId && form.zoneId !== NEW_PLACE && legOk(form.outMode, form.outFuel) && (form.same || legOk(form.retMode, form.retFuel))
  const leg = (p) => (form[`${p}Mode`] === 'carro'
    ? { mode: 'carro', fuel: form[`${p}Fuel`], occ: form[`${p}Occ`] }
    : { mode: form[`${p}Mode`] })

  const register = () => {
    if (!valid) return
    const out = leg('out')
    const reg = { id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, zoneId: form.zoneId, out, same: form.same, ret: form.same ? { ...out } : leg('ret') }
    const kg = respondentEmissions(reg, zonesById, f).total
    update((s) => ({ registrations: [...s.registrations, reg] }))
    setMsg(`Registado: ${fmt(kg, 2)} kg CO₂e (ida e volta).`)
    setFormRaw(emptyForm())
  }

  const addSamples = () => {
    update((s) => {
      const registrations = [...s.registrations, ...sampleRegistrations(s.zones)]
      const part = parseNumber(s.event.participantesTexto)
      if (!(part >= registrations.length)) {
        setMsg(`Adicionados 50 participantes de exemplo. O número de participantes passou para ${registrations.length}.`)
        return { registrations, event: { ...s.event, participantesTexto: String(registrations.length) } }
      }
      setMsg('Adicionados 50 participantes de exemplo.')
      return { registrations }
    })
  }

  const reset = () => {
    update(freshState())
    setFormRaw(emptyForm()); setConfirmReset(false); setMsg('Tudo recomeçado.')
  }

  const recent = [...state.registrations].reverse().slice(0, 5)
  const missing = !form.zoneId || form.zoneId === NEW_PLACE ? 'Escolhe a zona de partida.'
    : !form.outMode ? 'Escolhe como vens.'
    : form.outMode === 'carro' && !form.outFuel ? 'Escolhe o combustível.'
    : !form.same && !form.retMode ? 'Escolhe como regressas.'
    : !form.same && form.retMode === 'carro' && !form.retFuel ? 'Escolhe o combustível do regresso.' : ''

  return (
    <div className="space-y-4">
      <div><H1>Registo</H1><Lead>Regista a deslocação de cada participante. Sem nomes: só a viagem.</Lead></div>
      <Card className="space-y-5">
        <div>
          <Label htmlFor="zona">Zona de partida</Label>
          <select id="zona" value={form.zoneId} onChange={(e) => setForm({ zoneId: e.target.value })}
            className="w-full min-h-12 rounded-lg border border-linha bg-white px-3">
            <option value="">Escolher…</option>
            {state.zones.map((z) => <option key={z.id} value={z.id}>{z.nome} · {fmt(z.km, 1)} km{z.origem ? ' (calculada)' : ''}</option>)}
            <option value={NEW_PLACE}>+ Outro local de partida…</option>
          </select>
          {form.zoneId === NEW_PLACE && (
            <NewPlace local={state.event.local}
              onAdd={(zone) => { update((s) => ({ zones: [...s.zones, zone] })); setForm({ zoneId: zone.id }); setMsg(`Distância calculada: ${fmt(zone.km, 1)} km ${zone.origem === 'estrada' ? 'por estrada' : '(linha reta × 1,3)'}. Podes ajustá-la em Fatores.`) }}
              onCancel={() => setForm({ zoneId: '' })} />
          )}
        </div>
        <div><p className="font-medium mb-1.5">Como vens?</p><LegFields prefix="out" form={form} setForm={setForm} /></div>
        <div>
          <p className="font-medium mb-1.5">Regressas da mesma forma?</p>
          <Choice cols="grid-cols-2" options={[{ id: 'sim', label: 'Sim' }, { id: 'nao', label: 'Não' }]}
            value={form.same ? 'sim' : 'nao'} onChange={(v) => setForm({ same: v === 'sim' })} />
        </div>
        {!form.same && <div><p className="font-medium mb-1.5">Como regressas?</p><LegFields prefix="ret" form={form} setForm={setForm} /></div>}
        <Primary className="w-full text-[18px]" onClick={register} disabled={!valid}>Registar</Primary>
        {!valid && missing && <p className="text-tinta-soft text-[14px] -mt-2">{missing}</p>}
        {msg && <p className="text-oliva-dark font-medium" role="status">{msg}</p>}
      </Card>

      <Card>
        <div className="flex items-baseline justify-between mb-2">
          <h2 className="font-display text-[20px] font-semibold text-granate">{result.respondents} participantes registados</h2>
        </div>
        {recent.length === 0 ? <p className="text-tinta-soft">Ainda ninguém registado.</p> : (
          <ul className="divide-y divide-linha">
            {recent.map((r) => {
              const kg = respondentEmissions(r, zonesById, f).total
              const how = r.out.mode === 'carro' ? `Carro (${fuelLabel(r.out.fuel).toLowerCase()}, ${r.out.occ} p.)` : modeLabel(r.out.mode)
              return (
                <li key={r.id} className="flex items-center justify-between gap-2 py-2">
                  <span className="min-w-0 truncate">{zonesById[r.zoneId]?.nome ?? '—'} · {how}{r.same ? '' : ` / ${modeLabel(r.ret.mode)}`}</span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="font-medium">{fmt(kg, 2)} kg</span>
                    <button onClick={() => update((s) => ({ registrations: s.registrations.filter((x) => x.id !== r.id) }))}
                      aria-label="Apagar registo" className="w-11 h-11 rounded-lg border border-linha text-granate text-[20px]">×</button>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <div className="grid gap-2 sm:grid-cols-2">
        <Secondary onClick={addSamples}>Adicionar 50 participantes de exemplo</Secondary>
        {!confirmReset
          ? <Secondary onClick={() => setConfirmReset(true)} className="border-granate text-granate">Recomeçar</Secondary>
          : (
            <div className="flex gap-2">
              <Primary className="flex-1" onClick={reset}>Confirmar: apagar tudo</Primary>
              <Secondary onClick={() => setConfirmReset(false)}>Cancelar</Secondary>
            </div>
          )}
      </div>
    </div>
  )
}


// ---------- Outro local de partida: distância calculada ----------
const NEW_PLACE = '__novo'

function NewPlace({ local, onAdd, onCancel }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const go = async () => {
    const q = text.trim()
    if (q.length < 3) { setMsg('Escreve uma localidade ou um código postal.'); return }
    setBusy(true); setMsg('')
    try {
      const r = await distanceToVenue(q, local)
      const nome = q.length > 28 ? q.slice(0, 28) + '…' : q
      onAdd({ id: `zona-${Date.now()}`, nome, km: r.km, texto: fmt(r.km, 1), origem: r.method })
      setText('')
    } catch (e) {
      setMsg(e.message === 'origem' ? 'Não encontrei esse local. Tenta a localidade ou o código postal (ex.: 4450-208).'
        : e.message === 'destino' ? 'Não encontrei o local do evento. Corrige-o no separador Evento.'
        : 'Sem ligação ao serviço de mapas. Escolhe uma zona da lista ou acrescenta-a em Fatores.')
    } finally { setBusy(false) }
  }
  return (
    <div className="mt-3 space-y-2 border-l-4 border-arena pl-3">
      <Label htmlFor="origem">Localidade ou código postal de partida</Label>
      <TextInput id="origem" value={text} onChange={setText} placeholder="ex.: Braga ou 4450-208" autoComplete="off" />
      <p className="text-tinta-soft text-[14px]">Não escrevas a morada: basta a localidade. A distância (só ida) é calculada até ao local do evento.</p>
      <div className="flex gap-2">
        <Primary className="flex-1" onClick={go} disabled={busy}>{busy ? 'A calcular…' : 'Calcular distância'}</Primary>
        <Secondary onClick={onCancel}>Cancelar</Secondary>
      </div>
      {msg && <p className="text-granate text-[14px]" role="status">{msg}</p>}
      <p className="text-tinta-soft text-[12px]">Mapas © contribuidores do OpenStreetMap</p>
    </div>
  )
}

// ---------- Organizador ----------
function Organizador({ state, update, result }) {
  const factorsById = Object.fromEntries(state.factors.map((x) => [x.id, x]))
  const setPortion = (id) => (v) => update((s) => ({ organiser: { ...s.organiser, porcoes: { ...s.organiser.porcoes, [id]: v } } }))
  const err = (t) => (t.trim() !== '' && Number.isNaN(parseNumber(t)) ? 'Número inválido.' : '')
  const groups = [['Alimentação', FOOD_IDS.filter((id) => factorsById[id].categoria === 'Alimentação')], ['Bebidas', FOOD_IDS.filter((id) => factorsById[id].categoria === 'Bebidas')]]
  return (
    <div className="space-y-4">
      <div><H1>Comida e energia</H1><Lead>Dados do organizador: o que foi comprado e o que o espaço consumiu. São dados medidos, não respostas de memória.</Lead></div>
      <Secondary onClick={() => update({ organiser: exampleOrganiser() })}>Preencher exemplo</Secondary>
      {groups.map(([title, ids]) => (
        <Card key={title}>
          <h2 className="font-display text-[20px] font-semibold text-granate mb-3">{title} <span className="font-sans text-[15px] text-tinta-soft font-normal">· porções compradas</span></h2>
          <div className="space-y-3">
            {ids.map((id) => (
              <div key={id} className="grid grid-cols-[1fr_96px] items-start gap-3">
                <label htmlFor={`p-${id}`} className="pt-2.5">{factorsById[id].subcategoria}</label>
                <TextInput id={`p-${id}`} inputMode="decimal" value={state.organiser.porcoes[id]} onChange={setPortion(id)} error={err(state.organiser.porcoes[id])} placeholder="0" />
              </div>
            ))}
          </div>
        </Card>
      ))}
      <Card>
        <Label htmlFor="kwh">Eletricidade do espaço (kWh)</Label>
        <TextInput id="kwh" inputMode="decimal" value={state.organiser.kwh} onChange={(v) => update((s) => ({ organiser: { ...s.organiser, kwh: v } }))} error={err(state.organiser.kwh)} placeholder="0" />
        <p className="text-tinta-soft text-[14px] mt-1.5">Pede ao espaço a leitura do contador do dia.</p>
      </Card>
      <Card className="flex justify-between gap-4">
        <span>Alimentação e bebidas: <b>{fmt(result.food, 1)} kg</b></span>
        <span>Energia: <b>{fmt(result.energy, 1)} kg</b></span>
      </Card>
    </div>
  )
}

// ---------- Fatores e zonas ----------
function Fatores({ state, update }) {
  const [zoneMsg, setZoneMsg] = useState('')
  const setFactor = (id, patch) => update((s) => ({ factors: s.factors.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))
  const onValue = (id, text) => {
    const n = parseNumber(text)
    setFactor(id, Number.isNaN(n) ? { texto: text } : { texto: text, valor: n })
  }
  const setZone = (id, patch) => update((s) => ({ zones: s.zones.map((z) => (z.id === id ? { ...z, ...patch } : z)) }))
  const onKm = (id, text) => {
    const n = parseNumber(text)
    setZone(id, Number.isNaN(n) ? { texto: text } : { texto: text, km: n })
  }
  const removeZone = (id) => {
    if (state.registrations.some((r) => r.zoneId === id)) { setZoneMsg('Esta zona está em uso em registos e não pode ser apagada.'); return }
    update((s) => ({ zones: s.zones.filter((z) => z.id !== id) })); setZoneMsg('')
  }
  const addZone = () => update((s) => ({ zones: [...s.zones, { id: `zona-${Date.now()}`, nome: 'Nova zona', km: 0, texto: '' }] }))
  const cats = [...new Set(state.factors.map((x) => x.categoria))]
  return (
    <div className="space-y-4">
      <div><H1>Fatores e zonas</H1><Lead>Cada número tem fonte e ano. Edita aqui e tudo recalcula de imediato.</Lead></div>
      <p className="text-[15px] text-tinta-soft">Fatores de carro por veículo-km, divididos pelas pessoas no carro. Transportes públicos por passageiro-km.</p>
      {cats.map((c) => (
        <Card key={c}>
          <h2 className="font-display text-[20px] font-semibold text-granate mb-2">{c}</h2>
          <ul className="divide-y divide-linha">
            {state.factors.filter((x) => x.categoria === c).map((x) => {
              if (FIXED_ZERO.includes(x.id)) {
                return (
                  <li key={x.id} className="py-3 flex justify-between gap-3">
                    <span className="font-medium">{x.subcategoria}</span>
                    <span className="text-[15px] text-tinta-soft text-right">0 · sem emissões diretas (fixo)</span>
                  </li>
                )
              }
              const bad = Number.isNaN(parseNumber(x.texto))
              const tbc = !x.ano || /confirmar/i.test(x.ano)
              return (
                <li key={x.id} className="py-3 space-y-2">
                  <span className="font-medium block">{x.subcategoria}</span>
                  <div className="grid grid-cols-[110px_1fr] gap-2 items-start">
                    <TextInput inputMode="decimal" value={x.texto} onChange={(v) => onValue(x.id, v)} aria-label={`Fator ${x.subcategoria}`} />
                    <p className="text-[14px] text-tinta-soft pt-3">{x.unidade}</p>
                  </div>
                  {bad && <p className="text-granate text-[14px]">Valor inválido: continua a ser usado {fmt(x.valor, 3)}.</p>}
                  <div className="grid grid-cols-[1fr_112px] gap-2">
                    <div>
                      <label className="block text-[13px] text-tinta-soft mb-1" htmlFor={`fonte-${x.id}`}>Fonte</label>
                      <TextInput id={`fonte-${x.id}`} value={x.fonte} onChange={(v) => setFactor(x.id, { fonte: v })} />
                    </div>
                    <div>
                      <label className="block text-[13px] text-tinta-soft mb-1" htmlFor={`ano-${x.id}`}>Ano</label>
                      <TextInput id={`ano-${x.id}`} inputMode="numeric" value={tbc ? '' : x.ano} placeholder="ex.: 2025"
                        onChange={(v) => setFactor(x.id, { ano: v.trim() === '' ? 'a confirmar' : v })} />
                    </div>
                  </div>
                  {tbc && <p className="text-[14px] text-granate">Ano a confirmar: a folha de cálculo original não indica o ano deste fator.</p>}
                </li>
              )
            })}
          </ul>
        </Card>
      ))}
      <Card>
        <h2 className="font-display text-[20px] font-semibold text-granate mb-2">Zonas de partida <span className="font-sans text-[15px] text-tinta-soft font-normal">· km de ida até ao evento</span></h2>
        <ul className="divide-y divide-linha">
          {state.zones.map((z) => (
            <li key={z.id} className="py-2 grid grid-cols-[1fr_88px_44px] gap-2 items-start">
              <TextInput value={z.nome} onChange={(v) => setZone(z.id, { nome: v })} aria-label="Nome da zona" />
              <TextInput inputMode="decimal" value={z.texto} onChange={(v) => onKm(z.id, v)} aria-label={`km ${z.nome}`} error={Number.isNaN(parseNumber(z.texto)) ? 'km?' : ''} />
              <button onClick={() => removeZone(z.id)} aria-label={`Apagar ${z.nome}`} className="w-11 h-11 rounded-lg border border-linha text-granate text-[20px]">×</button>
            </li>
          ))}
        </ul>
        {zoneMsg && <p className="text-granate text-[14px] mt-2" role="status">{zoneMsg}</p>}
        <Secondary className="mt-3" onClick={addZone}>Adicionar zona</Secondary>
      </Card>
    </div>
  )
}

// ---------- Painel ----------
function Bar({ label, value, max, detail, strong }) {
  const w = max > 0 ? Math.max(1.5, (value / max) * 100) : 0
  return (
    <div>
      <div className="flex justify-between gap-2 text-[15px] mb-1"><span>{label}</span><span className="font-medium">{detail}</span></div>
      <div className="h-4 bg-crema rounded"><div className={`h-4 rounded ${strong ? 'bg-granate' : 'bg-oliva'}`} style={{ width: `${w}%` }} /></div>
    </div>
  )
}

function Big({ label, value, unit }) {
  return (
    <Card className="text-center">
      <p className="text-tinta-soft text-[14px]">{label}</p>
      <p className="font-display text-[34px] font-semibold text-granate leading-tight">{value}</p>
      {unit && <p className="text-[14px] text-tinta-soft">{unit}</p>}
    </Card>
  )
}

function Painel({ result: r }) {
  const cats = [
    ['Transportes', r.transport],
    ['Alimentação e bebidas', r.food],
    ['Energia', r.energy],
  ]
  const max = Math.max(...cats.map(([, v]) => v ?? 0))
  const top = Math.max(...cats.map(([, v]) => v ?? 0))
  const modes = MODES.filter((m) => r.byMode[m.id] !== undefined)
  const modeMax = Math.max(0, ...modes.map((m) => r.byMode[m.id]))
  return (
    <div className="space-y-4">
      <div><H1>Painel</H1><Lead>A pegada do evento, ao vivo.</Lead></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Big label="Total" value={fmt(r.total, 1)} unit="kg CO₂e" /></div>
        <Big label="Por participante" value={r.perParticipant === null ? '—' : fmt(r.perParticipant, 2)} unit="kg CO₂e" />
        <Big label="Cobertura" value={r.coverage === null ? '—' : fmtPct(Math.min(1, r.coverage))} unit={`${r.respondents} de ${r.participants || '—'}`} />
      </div>
      <Card className="space-y-4">
        <h2 className="font-display text-[20px] font-semibold text-granate">Por categoria</h2>
        {cats.map(([c, v]) => (
          <Bar key={c} label={c} value={v ?? 0} max={max} strong={v !== null && v === top && top > 0}
            detail={v === null ? 'Sem dados' : `${fmt(v, 1)} kg · ${r.total > 0 ? fmtPct(v / r.total) : '—'}`} />
        ))}
      </Card>
      <Card className="space-y-4">
        <h2 className="font-display text-[20px] font-semibold text-granate">Transportes por meio</h2>
        {modes.length === 0 ? <p className="text-tinta-soft">Sem dados: ainda não há registos.</p> : modes.map((m) => (
          <Bar key={m.id} label={`${m.label} · ${r.byModeCount[m.id] ?? 0} resp.`} value={r.byMode[m.id]} max={modeMax}
            detail={`${fmt(r.byMode[m.id], 1)} kg`} />
        ))}
      </Card>
      <Card className="bg-crema">
        <p className="text-[15px]">
          {r.transport === null
            ? 'Transportes ainda sem dados: o total inclui apenas alimentação e energia.'
            : r.scale > 1
              ? `Transportes estimados a partir de ${r.respondents} de ${r.participants} participantes (${fmtPct(r.coverage)}).`
              : `Transportes calculados com as respostas de ${r.respondents} participantes.`}
        </p>
      </Card>
    </div>
  )
}

// ---------- Relatório ----------
function Relatorio({ state, result: r }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = async () => {
    setBusy(true); setError('')
    try { await downloadReport({ event: state.event, factors: state.factors, result: r, zones: state.zones }) } catch (e) { setError('Não foi possível gerar o ficheiro. Tenta de novo.') } finally { setBusy(false) }
  }
  const sections = ['Introdução', 'Âmbito e limites', 'Metodologia', 'Resultados', 'Qualidade dos dados', 'Conclusões e recomendações']
  return (
    <div className="space-y-4">
      <div><H1>Relatório</H1><Lead>A secção "Pegada Carbónica" do relatório de sustentabilidade, pronta a colar.</Lead></div>
      <Card>
        <p className="font-display text-[20px] font-semibold text-granate mb-2">Impacto Ambiental — Pegada Carbónica</p>
        <ol className="list-decimal pl-5 space-y-1 mb-4">{sections.map((s) => <li key={s}>{s}</li>)}</ol>
        <div className="bg-crema rounded-lg p-3 text-[15px] space-y-1">
          <p><b>{state.event.nome || 'Evento'}</b> · {r.participants || '—'} participantes</p>
          <p>Total: <b>{fmt(r.total, 1)} kg CO₂e</b> · por participante: <b>{r.perParticipant === null ? '—' : fmt(r.perParticipant, 1)} kg</b></p>
          <p>Cobertura das respostas: {r.coverage === null ? '—' : fmtPct(Math.min(1, r.coverage))}</p>
        </div>
      </Card>
      <Primary className="w-full text-[18px]" onClick={go} disabled={busy}>{busy ? 'A gerar…' : 'Descarregar relatório (Word)'}</Primary>
      {error && <p className="text-granate">{error}</p>}
      <p className="text-tinta-soft text-[14px]">Formato Word (.docx), formatação neutra, para integrar no relatório da JuniFEUP.</p>
    </div>
  )
}
