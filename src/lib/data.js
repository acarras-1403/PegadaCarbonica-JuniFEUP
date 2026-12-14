// Pre-loaded values from JuniFEUP's workbook "Evento Alumni 25/26 – Cálculo da Pegada Carbónica"
// (docs/product-spec.md, sections "Data Architecture" and "Logic and Calculations").

export const MODES = [
  { id: 'ape', label: 'A pé' },
  { id: 'bicicleta', label: 'Bicicleta' },
  { id: 'metro', label: 'Metro' },
  { id: 'autocarro', label: 'Autocarro' },
  { id: 'comboio', label: 'Comboio' },
  { id: 'mota', label: 'Mota' },
  { id: 'carro', label: 'Carro' },
]

export const FUELS = [
  { id: 'gasolina', label: 'Gasolina' },
  { id: 'gasoleo', label: 'Gasóleo' },
  { id: 'hibrido', label: 'Híbrido' },
  { id: 'eletrico', label: 'Elétrico' },
  { id: 'naosei', label: 'Não sei' },
]

export const FOOD_IDS = [
  'croissant', 'pastelaria', 'nata', 'bolo', 'broa', 'salgado', 'batatas',
  'chourico', 'bola', 'agua', 'pedras', 'refrigerante', 'sangria',
]

const DEFRA = 'DEFRA UK'
const APA = 'APA (Agência Portuguesa do Ambiente)'
const JF = 'Tabela de Fatores de Emissão JuniFEUP'
const TBC = 'a confirmar'

// [id, categoria, subcategoria, valor, unidade, fonte]
const RAW = [
  ['ape', 'Transportes', 'A pé', 0, 'kg CO₂e/km', DEFRA],
  ['bicicleta', 'Transportes', 'Bicicleta', 0, 'kg CO₂e/km', DEFRA],
  ['metro', 'Transportes', 'Metro', 0.027, 'kg CO₂e/pkm', DEFRA],
  ['comboio', 'Transportes', 'Comboio', 0.035, 'kg CO₂e/pkm', DEFRA],
  ['autocarro', 'Transportes', 'Autocarro', 0.104, 'kg CO₂e/pkm', DEFRA],
  ['mota', 'Transportes', 'Mota', 0.12, 'kg CO₂e/km', DEFRA],
  ['gasolina', 'Transportes', 'Carro a gasolina', 0.2, 'kg CO₂e/km (veículo)', APA],
  ['gasoleo', 'Transportes', 'Carro a gasóleo', 0.19, 'kg CO₂e/km (veículo)', APA],
  ['hibrido', 'Transportes', 'Carro híbrido', 0.14, 'kg CO₂e/km (veículo)', APA],
  ['eletrico', 'Transportes', 'Carro elétrico', 0.06, 'kg CO₂e/km (veículo)', APA],
  ['naosei', 'Transportes', 'Carro, combustível desconhecido', 0.195, 'kg CO₂e/km (veículo)', APA],
  ['eletricidade', 'Energia', 'Eletricidade (Portugal)', 0.156, 'kg CO₂e/kWh', APA],
  ['croissant', 'Alimentação', 'Croissant simples (unidade)', 0.18, 'kg CO₂e/porção', JF],
  ['pastelaria', 'Alimentação', 'Pastelaria doce/recheada', 0.23, 'kg CO₂e/porção', JF],
  ['nata', 'Alimentação', 'Pastel de nata (unidade)', 0.18, 'kg CO₂e/porção', JF],
  ['bolo', 'Alimentação', 'Bolo (fatia)', 0.3, 'kg CO₂e/porção', JF],
  ['broa', 'Alimentação', 'Broa de mel', 0.15, 'kg CO₂e/porção', JF],
  ['salgado', 'Alimentação', 'Salgado (rissol, croquete, etc.)', 0.18, 'kg CO₂e/porção', JF],
  ['batatas', 'Alimentação', 'Porção de batatas (150 g)', 0.3, 'kg CO₂e/porção', JF],
  ['chourico', 'Alimentação', 'Pão com chouriço (unidade)', 0.45, 'kg CO₂e/porção', JF],
  ['bola', 'Alimentação', 'Bôla de carne (fatia)', 0.25, 'kg CO₂e/porção', JF],
  ['agua', 'Bebidas', 'Garrafa de água (0,33 L)', 0.11, 'kg CO₂e/porção', JF],
  ['pedras', 'Bebidas', 'Água das Pedras (0,33 L)', 0.16, 'kg CO₂e/porção', JF],
  ['refrigerante', 'Bebidas', 'Refrigerante (0,33 L)', 0.18, 'kg CO₂e/porção', JF],
  ['sangria', 'Bebidas', 'Sangria (copo 200 mL)', 0.25, 'kg CO₂e/porção', JF],
]

export const initialFactors = () =>
  RAW.map(([id, categoria, subcategoria, valor, unidade, fonte]) => ({
    id, categoria, subcategoria, valor, texto: String(valor).replace('.', ','), unidade, fonte, ano: TBC,
  }))

export const initialZones = () =>
  [
    ['boavista', 'Boavista', 4.5],
    ['aldoar', 'Aldoar', 2.5],
    ['matosinhos', 'Matosinhos', 3.5],
    ['gaia', 'Vila Nova de Gaia', 11],
    ['maia', 'Maia', 15],
    ['asprela', 'Asprela', 10],
  ].map(([id, nome, km]) => ({ id, nome, km, texto: String(km).replace('.', ',') }))

export const initialEvent = () => ({
  nome: 'Evento Alumni 2026',
  data: '2026-05-23',
  local: 'Workin (Edifício Transparente), Porto',
  participantesTexto: '53',
})

export const initialOrganiser = () => ({
  porcoes: Object.fromEntries(FOOD_IDS.map((id) => [id, ''])),
  kwh: '',
})

// Illustrative quantities for "Preencher exemplo" (spec, Organizador view).
export const exampleOrganiser = () => ({
  porcoes: {
    croissant: '20', pastelaria: '40', nata: '15', bolo: '20', broa: '0', salgado: '30', batatas: '0',
    chourico: '0', bola: '0', agua: '60', pedras: '10', refrigerante: '20', sangria: '0',
  },
  kwh: '10,75',
})
