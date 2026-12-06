// Gráficos de la Cartola 360. Reciben cifras ya calculadas (strings decimales) y solo las llevan a coordenadas:
// `Number()` aparece únicamente para convertir una cifra en píxeles; ningún importe se suma ni se convierte aquí.
import type { ReactNode } from 'react'
import { compararDecimal } from '@/varenne/lectura'
import { anchoBarra, mesCorto, numero, signo } from '@/varenne/formato'
import { cifra, partirMM, type LineaPuente } from '@/datos/vistas-cartola-cliente'

const px = (v: string): number => Number(v)
const absoluto = (v: string): string => (v.startsWith('-') ? v.slice(1) : v)
const fmt = (n: number): string => n.toFixed(1)

function extremos(vals: readonly string[]): { lo: string; hi: string } {
  let lo = vals[0] ?? '0'
  let hi = lo
  for (const v of vals) {
    if (compararDecimal(v, lo) < 0) lo = v
    if (compararDecimal(v, hi) > 0) hi = v
  }
  return { lo, hi }
}

function mayorAbsoluto(vals: readonly string[]): string {
  let m = '0'
  for (const v of vals) if (compararDecimal(absoluto(v), m) > 0) m = absoluto(v)
  return m
}

const mes3 = (iso: string): string => mesCorto(iso).slice(0, 3)

/** Patrimonio a fin de mes: línea y área en la rampa de datos (no en «tu color»). */
export function LineaPatrimonio({ puntos, moneda, capital }: { puntos: { fecha: string; valor: string }[]; moneda: string; capital?: { fecha: string; valor: string }[] }) {
  if (puntos.length === 0) return <p className="mini">Este alcance aún no tiene cierres.</p>
  const { lo, hi } = extremos([...puntos.map((p) => p.valor), ...(capital ?? []).map((p) => p.valor)])
  const x0 = 44
  const x1 = 812
  const yTop = 28
  const yBase = 216
  const rango = px(hi) - px(lo)
  const xs = (i: number) => (puntos.length === 1 ? x0 : x0 + ((x1 - x0) * i) / (puntos.length - 1))
  const ys = (v: string) => (rango === 0 ? (yTop + yBase) / 2 : yBase - ((px(v) - px(lo)) / rango) * (yBase - yTop))
  const pts = puntos.map((p, i) => `${fmt(xs(i))},${fmt(ys(p.valor))}`)
  const ultimo = puntos[puntos.length - 1]!
  return (
    <svg viewBox="0 0 820 260" width="100%" role="img" aria-label="Patrimonio a fin de mes" style={{ display: 'block', overflow: 'visible' }}>
      <line x1={x0} x2="820" y1={yBase} y2={yBase} stroke="#E8EAED" />
      <text x={x0} y={yBase + 14} fontSize="11" fill="#6B6B70">
        {`mínimo ${cifra(lo, moneda)}`}
      </text>
      <line x1={x0} x2="820" y1={yTop} y2={yTop} stroke="#E8EAED" />
      <text x={x0} y={yTop - 6} fontSize="11" fill="#6B6B70">
        {`máximo ${cifra(hi, moneda)}`}
      </text>
      <polygon points={`${fmt(xs(0))},234 ${pts.join(' ')} ${fmt(xs(puntos.length - 1))},234`} fill="var(--p-d-1)" opacity=".08" />
      <polyline points={pts.join(' ')} fill="none" stroke="var(--p-d-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <title>Patrimonio</title>
      </polyline>
      <circle cx={fmt(xs(puntos.length - 1))} cy={fmt(ys(ultimo.valor))} r="3.5" fill="var(--p-d-1)" />
      {capital && capital.length === puntos.length ? (
        <>
          <polyline points={capital.map((p, i) => `${fmt(xs(i))},${fmt(ys(p.valor))}`).join(' ')} fill="none" stroke="#0B0B0C" strokeWidth="1.5" strokeDasharray="4 4" strokeLinejoin="round">
            <title>Capital aportado</title>
          </polyline>
          <circle cx={fmt(xs(capital.length - 1))} cy={fmt(ys(capital[capital.length - 1]!.valor))} r="3" fill="#0B0B0C" />
        </>
      ) : null}
      {puntos.map((p, i) => (
        <text key={p.fecha} x={fmt(xs(i))} y="254" textAnchor={i === 0 ? 'start' : i === puntos.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#6B6B70">
          {mes3(p.fecha)}
        </text>
      ))}
    </svg>
  )
}

const CORTA: Record<string, [string, string]> = {
  inicial: ['Valor', 'inicial'],
  aportes: ['Aportes', ''],
  retiros: ['Retiros', ''],
  ingresos: ['Ingresos', ''],
  gastos: ['Gastos', ''],
  valorizacion: ['Valoriz.', ''],
  cambiario: ['Cambio', ''],
  pendiente: ['Pendiente', ''],
  final: ['Valor', 'final'],
}

/** Líneas del puente: cada una con su altura propia desde la línea base (no es una cascada acumulada). */
export function PuenteBarras({ lineas, moneda }: { lineas: LineaPuente[]; moneda: string }) {
  const deltas = lineas.filter((l) => l.clave !== 'inicial' && l.clave !== 'final' && l.monto !== null).map((l) => l.monto as string)
  const maximo = px(mayorAbsoluto(deltas))
  const ancho = 560 / Math.max(lineas.length, 1)
  const base = 130
  const alto = (v: string) => (maximo === 0 ? 0 : (px(absoluto(v)) / maximo) * 90)
  return (
    <svg viewBox="0 0 560 260" width="100%" role="img" aria-label="Puente del patrimonio" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="0" x2="560" y1={base} y2={base} stroke="#BDC1C6" />
      {lineas.map((l, i) => {
        const cx = ancho * i + ancho / 2
        const [a, b] = CORTA[l.clave] ?? [l.etiqueta, '']
        const etiquetas = (
          <>
            <text x={fmt(cx)} y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {a}
            </text>
            {b ? (
              <text x={fmt(cx)} y="247" textAnchor="middle" fontSize="11" fill="#6B6B70">
                {b}
              </text>
            ) : null}
          </>
        )
        let cuerpo: ReactNode
        if (l.monto === null) {
          cuerpo = (
            <text x={fmt(cx)} y={base - 6} textAnchor="middle" fontSize="11" fill="#6B6B70">
              —
              <title>{l.motivo ?? 'Sin cifra en el cierre'}</title>
            </text>
          )
        } else if (l.clave === 'inicial' || l.clave === 'final') {
          cuerpo = (
            <>
              <rect x={fmt(cx - ancho * 0.3)} y={base - 3} width={fmt(ancho * 0.6)} height="6" rx="3" fill="#0B0B0C">
                <title>{`${l.etiqueta}: ${l.texto}`}</title>
              </rect>
              <text x={fmt(cx)} y={base - 12} textAnchor="middle" fontSize="11" fill="#0B0B0C">
                {partirMM(l.texto).v}
              </text>
            </>
          )
        } else {
          const h = alto(l.monto)
          const neg = signo(l.monto) < 0
          const y = neg ? base : base - h
          cuerpo = (
            <>
              <rect x={fmt(cx - ancho * 0.3)} y={fmt(y)} width={fmt(ancho * 0.6)} height={fmt(Math.max(h, 1))} rx="3" fill={neg ? '#D92F38' : '#0B0B0C'}>
                <title>{`${l.etiqueta}: ${l.texto}`}</title>
              </rect>
              <text x={fmt(cx)} y={neg ? y + h + 14 : y - 6} textAnchor="middle" fontSize="11" fill="#0B0B0C">
                {partirMM(l.texto).v}
              </text>
            </>
          )
        }
        return (
          <g key={l.clave}>
            {cuerpo}
            {etiquetas}
          </g>
        )
      })}
      <text x="0" y="12" fontSize="11" fill="#6B6B70">{moneda === 'CLP' ? 'cifras en MM CLP' : `cifras en ${moneda}`}</text>
    </svg>
  )
}

/** Rentabilidad acumulada base 100: la cartera en la rampa de datos y su referencia punteada. */
export function LineaAcumulada({ puntos }: { puntos: { mes: string; cartera: string; ref: string | null }[] }) {
  if (puntos.length < 2) return <p className="mini">Este alcance aún no tiene cierres mensuales.</p>
  const vals = puntos.flatMap((p) => (p.ref === null ? [p.cartera] : [p.cartera, p.ref]))
  const { lo, hi } = extremos(vals)
  const x0 = 44
  const x1 = 812
  const yTop = 16
  const yBase = 196
  const min = Math.floor(px(lo))
  const max = Math.ceil(px(hi))
  const rango = Math.max(max - min, 1)
  const paso = rango <= 4 ? 1 : rango <= 10 ? 2 : 5
  const ticks: number[] = []
  for (let t = Math.ceil(min / paso) * paso; t <= max; t += paso) ticks.push(t)
  const xs = (i: number) => x0 + ((x1 - x0) * i) / (puntos.length - 1)
  const ys = (v: number) => yBase - ((v - min) / rango) * (yBase - yTop)
  const linea = (k: 'cartera' | 'ref') => puntos.map((p, i) => `${fmt(xs(i))},${fmt(ys(px(p[k] ?? '0')))}`).join(' ')
  const u = puntos[puntos.length - 1]!
  return (
    <svg viewBox="0 0 820 230" width="100%" role="img" aria-label="Rentabilidad acumulada base 100" style={{ display: 'block', overflow: 'visible' }}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x0} x2="820" y1={fmt(ys(t))} y2={fmt(ys(t))} stroke="#E8EAED" />
          <text x={x0 - 8} y={fmt(ys(t) + 4)} textAnchor="end" fontSize="11" fill="#6B6B70">
            {t}
          </text>
        </g>
      ))}
      <polygon points={`${fmt(xs(0))},${yBase} ${linea('cartera')} ${fmt(xs(puntos.length - 1))},${yBase}`} fill="var(--p-d-1)" opacity=".08" />
      {u.ref !== null ? <polyline points={linea('ref')} fill="none" stroke="#0B0B0C" strokeWidth="1.5" strokeDasharray="4 4" strokeLinejoin="round" /> : null}
      <polyline points={linea('cartera')} fill="none" stroke="var(--p-d-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {puntos.map((p, i) => (
        <circle key={p.mes} cx={fmt(xs(i))} cy={fmt(ys(px(p.cartera)))} r="7" fill="transparent">
          <title>{`${mes3(`${p.mes}-01`)}: cartera ${numero(p.cartera, 2)}${p.ref !== null ? ` · referencia ${numero(p.ref, 2)}` : ''}`}</title>
        </circle>
      ))}
      <circle cx={fmt(xs(puntos.length - 1))} cy={fmt(ys(px(u.cartera)))} r="3.5" fill="var(--p-d-1)" />
      {u.ref !== null ? <circle cx={fmt(xs(puntos.length - 1))} cy={fmt(ys(px(u.ref)))} r="3" fill="#0B0B0C" /> : null}
      {puntos.map((p, i) => (
        <text key={p.mes} x={fmt(xs(i))} y="222" textAnchor={i === 0 ? 'start' : i === puntos.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#6B6B70">
          {mes3(`${p.mes}-01`)}
        </text>
      ))}
    </svg>
  )
}

/** Rentabilidad mensual: positivos en tinta, negativos en rojo de estado, con su signo. */
export function BarrasMensuales({ barras }: { barras: { fecha: string; pct: string; ref?: string | null }[] }) {
  const maximo = px(mayorAbsoluto(barras.flatMap((b) => (b.ref ? [b.pct, b.ref] : [b.pct]))))
  const ancho = 820 / Math.max(barras.length, 1)
  const base = 110
  const alto = (v: string) => (maximo === 0 ? 0 : (px(absoluto(v)) / maximo) * 80)
  const conRef = barras.some((b) => b.ref)
  return (
    <>
      <svg viewBox="0 0 820 200" width="100%" role="img" aria-label="Rentabilidad mensual" style={{ display: 'block', overflow: 'visible' }}>
        <line x1="0" x2="820" y1={base} y2={base} stroke="#BDC1C6" />
        {barras.map((b, i) => {
          const cx = ancho * i + ancho / 2
          const h = alto(b.pct)
          const neg = signo(b.pct) < 0
          const y = neg ? base : base - h
          const yRef = b.ref ? (signo(b.ref) < 0 ? base + alto(b.ref) : base - alto(b.ref)) : null
          return (
            <g key={b.fecha}>
              <rect x={fmt(cx - ancho * 0.3)} y={fmt(y)} width={fmt(ancho * 0.6)} height={fmt(Math.max(h, 1))} rx="3" fill={neg ? '#D92F38' : '#212E42'}>
                <title>{`${mes3(b.fecha)}: ${numero(b.pct, 2, true)} %${b.ref ? ` · referencia ${numero(b.ref, 2, true)} %` : ''}`}</title>
              </rect>
              {yRef !== null ? <line x1={fmt(cx - ancho * 0.38)} x2={fmt(cx + ancho * 0.38)} y1={fmt(yRef)} y2={fmt(yRef)} stroke="#8393AB" strokeWidth="2" strokeLinecap="round" /> : null}
              <text x={fmt(cx)} y={neg ? y + h + 14 : y - 6} textAnchor="middle" fontSize="11" fill="#0B0B0C">
                {numero(b.pct, 2, true)}
              </text>
              <text x={fmt(cx)} y="192" textAnchor="middle" fontSize="11" fill="#6B6B70">
                {mes3(b.fecha)}
              </text>
            </g>
          )
        })}
      </svg>
      {conRef ? (
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', font: '400 12px/1.4 var(--font-sans)', color: 'var(--fg-muted)' }}>
          <span>
            <i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#212E42', marginRight: 6, verticalAlign: -1 }} />
            TWR del mes
          </span>
          <span>
            <i style={{ display: 'inline-block', width: 14, height: 2, borderRadius: 1, background: '#8393AB', marginRight: 6, verticalAlign: 3 }} />
            Referencia
          </span>
        </div>
      ) : null}
    </>
  )
}

/** Lista de barras horizontales con signo (variación de precio): positivas en tinta, negativas en rojo de estado. */
export function BarrasConSigno({ filas, rotulo }: { filas: { etiqueta: string; pct: string }[]; rotulo: string }) {
  const maximo = px(mayorAbsoluto(filas.map((f) => f.pct)))
  const centro = 400
  const largo = (v: string) => (maximo === 0 ? 0 : (px(absoluto(v)) / maximo) * 130)
  return (
    <svg viewBox={`0 0 600 ${filas.length * 30 + 8}`} width="100%" role="img" aria-label={rotulo} style={{ display: 'block', overflow: 'visible' }}>
      <line x1={centro} x2={centro} y1="0" y2={filas.length * 30 + 4} stroke="#BDC1C6" />
      {filas.map((f, i) => {
        const y = i * 30
        const neg = signo(f.pct) < 0
        const l = largo(f.pct)
        const txt = `${numero(f.pct, 2, true)} %`
        return (
          <g key={`${f.etiqueta}-${i}`}>
            <text x="0" y={y + 19} fontSize="12.5" fill="#0B0B0C">
              {f.etiqueta}
            </text>
            <rect x={fmt(neg ? centro - l : centro)} y={y + 8} width={fmt(Math.max(l, 1))} height="14" rx="3" fill={neg ? '#D92F38' : '#212E42'} />
            <text x={fmt(neg ? centro - l - 6 : centro + l + 6)} y={y + 19} textAnchor={neg ? 'end' : 'start'} fontSize="12" fill="#0B0B0C">
              {txt}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Peso por instrumento: la barra mide el peso persistido sobre 100 %. */
export function BarrasPeso({ filas, rotulo }: { filas: { etiqueta: string; peso: string }[]; rotulo: string }) {
  return (
    <svg viewBox={`0 0 420 ${filas.length * 30 + 8}`} width="100%" role="img" aria-label={rotulo} style={{ display: 'block', overflow: 'visible' }}>
      {filas.map((f, i) => {
        const y = i * 30
        const w = Math.max(px(anchoBarra(f.peso)) * 2.2, 1)
        return (
          <g key={`${f.etiqueta}-${i}`}>
            <text x="0" y={y + 19} fontSize="12.5" fill="#0B0B0C">
              {f.etiqueta.length > 24 ? `${f.etiqueta.slice(0, 23)}…` : f.etiqueta}
            </text>
            <rect x="170" y={y + 8} width={fmt(w)} height="14" rx="3" fill="#5A6B84" />
            <text x={fmt(170 + w + 8)} y={y + 19} fontSize="12" fill="#0B0B0C">
              {numero(f.peso, 1)} %
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Barra apilada: cada tramo crece según su peso (flex), sin sumar nada. */
export function BarraApilada({ partes }: { partes: { etiqueta: string; peso: string }[] }) {
  const tonos = ['var(--p-d-1)', 'var(--p-d-2)', 'var(--p-d-4)', 'var(--p-d-5)', 'var(--p-d-6)', 'var(--p-d-3)', 'var(--p-d-ref)']
  return (
    <>
      <div style={{ display: 'flex', gap: 2, height: 14 }} role="img" aria-label={partes.map((p) => `${p.etiqueta} ${p.peso} %`).join(', ')}>
        {partes.map((p, i) => (
          <i key={p.etiqueta} title={`${p.etiqueta}: ${p.peso} %`} style={{ flex: `${p.peso} 1 0`, minWidth: 2, borderRadius: 3, background: tonos[i % tonos.length] }} />
        ))}
      </div>
      <div className="x-lg">
        {partes.map((p, i) => (
          <span key={p.etiqueta}>
            <i style={{ background: tonos[i % tonos.length] }} />
            {p.etiqueta} {numero(p.peso, 1)} %
          </span>
        ))}
      </div>
    </>
  )
}

/** Intensidad (0–100) de una celda del mapa de calor, proporcional al mayor resultado del mapa. */
export function intensidad(pct: string, maximo: string): number {
  const m = px(maximo)
  return m === 0 ? 0 : Math.round((px(absoluto(pct)) / m) * 45) + 8
}

export { mayorAbsoluto }
