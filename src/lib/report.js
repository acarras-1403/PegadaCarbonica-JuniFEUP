// Word export — neutral formatting, 7 PT-PT sections (docs/product-spec.md, "Export Arm").
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, HeadingLevel, AlignmentType,
} from 'docx'
import { MODES } from './data.js'
import { fmt, fmtKgReport, fmtPct } from './format.js'

const FONT = 'Calibri'
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' }
const borders = { top: border, bottom: border, left: border, right: border }

const p = (text, opts = {}) => new Paragraph({ children: [new TextRun({ text, font: FONT, size: 22 })], spacing: { after: 120 }, ...opts })
const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: FONT, size: 32, bold: true, color: '000000' })], spacing: { before: 0, after: 200 } })
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT, size: 26, bold: true, color: '000000' })], spacing: { before: 280, after: 120 }, keepNext: true })
const bullet = (text) => new Paragraph({ children: [new TextRun({ text: `• ${text}`, font: FONT, size: 22 })], indent: { left: 360 }, spacing: { after: 60 } })

function table(widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0)
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0,
      children: r.map((c, j) => new TableCell({
        borders,
        width: { size: widths[j], type: WidthType.DXA },
        shading: i === 0 ? { type: ShadingType.CLEAR, fill: 'E7E6E6', color: 'auto' } : undefined,
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({
          alignment: j > 0 && typeof c === 'string' && /^[\d−\-—]/.test(c) ? AlignmentType.RIGHT : AlignmentType.LEFT,
          children: [new TextRun({ text: String(c), font: FONT, size: 20, bold: i === 0 })],
        })],
      })),
    })),
  })
}

const modeLabel = (id) => MODES.find((m) => m.id === id)?.label ?? id

function formatDate(iso) {
  if (!iso) return 'data a definir'
  const [y, m, d] = iso.split('-')
  return d && m && y ? `${d}/${m}/${y}` : iso
}

export function slug(text) {
  return (text || 'evento').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'evento'
}

export function reportFileName(event) {
  const today = new Date().toISOString().slice(0, 10)
  return `pegada-carbonica-${slug(event.nome)}-${today}.docx`
}

export function buildReport({ event, factors, result, zones = [] }) {
  const r = result
  const nome = event.nome || 'o evento'
  const total = r.total
  const cats = [
    ['Transportes', r.transport ?? 0],
    ['Alimentação e bebidas', r.food],
    ['Energia', r.energy],
  ]
  const share = (v) => (total > 0 ? v / total : NaN)
  const hasTransport = r.transport !== null
  const included = [
    hasTransport && 'deslocações dos participantes, de ida e de regresso',
    r.food > 0 && 'alimentação e bebidas servidas',
    r.energy > 0 && 'eletricidade consumida no espaço do evento',
  ].filter(Boolean)

  const children = []
  children.push(h1('Impacto Ambiental — Pegada Carbónica'))

  // 1. Introdução
  children.push(h2('Introdução'))
  children.push(p(`O evento «${nome}» decorreu a ${formatDate(event.data)}${event.local ? `, em ${event.local}` : ''}, com ${r.participants || 'um número não indicado de'} participantes.`))
  children.push(p('A JuniFEUP mede a pegada carbónica dos seus eventos para conhecer o impacto das suas atividades, identificar onde pode reduzir emissões e comunicar resultados de forma transparente e comparável de ano para ano.'))

  // 2. Âmbito e limites
  children.push(h2('Âmbito e limites'))
  children.push(p(included.length
    ? `Incluído no cálculo: ${included.join('; ')}.`
    : 'Ainda não foram introduzidos dados de nenhuma categoria.'))
  children.push(p('Excluído do cálculo: resíduos; materiais e merchandising; aquecimento e arrefecimento, exceto se incluídos no consumo elétrico indicado; deslocações logísticas da organização.'))

  // 3. Metodologia
  children.push(h2('Metodologia'))
  children.push(p('O cálculo segue a lógica do GHG Protocol: para cada fonte de emissão, multiplica-se o dado de atividade pelo respetivo fator de emissão, obtendo-se o resultado em kg de CO₂ equivalente (kg CO₂e).'))
  children.push(bullet('As deslocações foram recolhidas no momento do registo de cada participante (zona de partida, meio de transporte e, no caso do carro, combustível e número de ocupantes).'))
  children.push(bullet('Os fatores de automóvel são por veículo-km e divididos pelo número de ocupantes; os de transportes públicos são por passageiro-km.'))
  children.push(bullet('É contabilizada a viagem de ida e a de regresso, com a distância aproximada da zona de partida até ao local do evento.'))
  if (zones.some((z) => z.origem)) children.push(bullet('Para partidas fora das zonas pré-definidas, a distância foi calculada a partir da localidade indicada (geocodificação OpenStreetMap; distância por estrada via OSRM ou, na sua falta, linha reta × 1,3).'))
  if (hasTransport && r.scale > 1) {
    children.push(bullet(`As emissões de transporte foram extrapoladas da média dos ${r.respondents} respondentes para o total de ${r.participants} participantes.`))
  }
  children.push(p('Fatores de emissão utilizados:'))
  const usedIds = new Set(r.usedFactorIds)
  const usedFactors = factors.filter((f) => usedIds.has(f.id))
  if (usedFactors.length) children.push(table([1300, 2400, 900, 1600, 2000, 826], [
    ['Categoria', 'Fonte de emissão', 'Fator', 'Unidade', 'Fonte', 'Ano'],
    ...usedFactors.map((f) => [f.categoria, f.subcategoria, fmt(f.valor, 3), f.unidade, f.fonte, f.ano || 'a confirmar']),
  ]))

  // 4. Resultados
  children.push(h2('Resultados'))
  children.push(table([4000, 2513, 2513], [
    ['Categoria', 'kg CO₂e', '% do total'],
    ...cats.map(([c, v]) => [c === 'Transportes' && !hasTransport ? `${c} (sem dados)` : c, fmtKgReport(v), fmtPct(share(v))]),
    ['Total', fmtKgReport(total), total > 0 ? '100%' : '—'],
  ]))
  children.push(p(''))
  children.push(p(r.perParticipant !== null
    ? `A pegada do evento foi de cerca de ${fmtKgReport(total)} kg CO₂e, o que corresponde a ${fmt(r.perParticipant, 1)} kg CO₂e por participante.`
    : `A pegada do evento foi de cerca de ${fmtKgReport(total)} kg CO₂e.`))
  if (hasTransport) {
    const counted = MODES.map((m) => m.id).filter((id) => r.byMode[id] !== undefined || r.byModeCount[id])
    children.push(p('Transportes por meio de deslocação (inclui a extrapolação para o total de participantes):'))
    children.push(table([4000, 2513, 2513], [
      ['Meio de transporte', 'kg CO₂e', 'Respondentes (ida)'],
      ...counted.map((id) => [modeLabel(id), fmtKgReport(r.byMode[id] ?? 0), String(r.byModeCount[id] ?? 0)]),
    ]))
  }

  // 6. Qualidade dos dados
  children.push(h2('Qualidade dos dados'))
  children.push(p(hasTransport
    ? `Responderam ${r.respondents} de ${r.participants || '—'} participantes${r.coverage !== null ? ` (cobertura de ${fmtPct(r.coverage)})` : ''}.`
    : 'Não foram registadas deslocações, pelo que os transportes não estão incluídos no total.'))
  children.push(bullet('Dados medidos: respostas de registo dos participantes, porções compradas e consumo elétrico indicado.'))
  children.push(bullet('Dados estimados: distâncias aproximadas por zona de partida' + (r.scale > 1 ? ' e extrapolação dos respondentes para todos os participantes.' : '.')))
  const tbc = factors.filter((f) => usedIds.has(f.id) && (!f.ano || /confirmar/i.test(f.ano))).length
  if (tbc > 0) children.push(bullet(`${tbc} fatores de emissão utilizados não têm ainda o ano de referência confirmado.`))

  // 7. Conclusões e recomendações
  children.push(h2('Conclusões e recomendações'))
  const sorted = [...cats].sort((a, b) => b[1] - a[1])
  if (total > 0) {
    children.push(p(`A maior fonte de emissões foi ${sorted[0][0].toLowerCase()}, com ${fmtPct(share(sorted[0][1]))} do total.`))
  }
  if (hasTransport) children.push(bullet('Transportes: promover o metro, os transportes públicos e a partilha de carro, e escolher locais bem servidos de transportes.'))
  if (r.food > 0) children.push(bullet('Alimentação: privilegiar opções vegetarianas e locais e ajustar as quantidades ao número real de participantes.'))
  if (r.energy > 0) children.push(bullet('Energia: pedir ao espaço a leitura do contador e preferir espaços com eletricidade de origem renovável.'))
  if (r.coverage === null || r.coverage < 0.8) children.push(bullet('Dados: tornar obrigatórias as perguntas de deslocação no formulário de registo, para aumentar a cobertura acima de 80%.'))
  children.push(bullet('Manter a mesma metodologia e os mesmos fatores, com fonte e ano, para que os resultados sejam comparáveis entre eventos.'))

  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 22 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1417, bottom: 1417, left: 1417, right: 1417 } } },
      children,
    }],
  })
}

export async function downloadReport(args) {
  const blob = await Packer.toBlob(buildReport(args))
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = reportFileName(args.event)
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
