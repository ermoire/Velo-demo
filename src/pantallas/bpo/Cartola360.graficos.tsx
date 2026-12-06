// Gráficos de la Cartola 360. Reciben cifras ya calculadas (strings decimales) y solo las ubican en el
// plano: la conversión a número es únicamente para la geometría del dibujo, nunca para mostrar ni operar importes.
import { millones, numero } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'

const TINTA = '#0B0B0C'
const ROJO = '#D92F38'
const EJE = '#E8EAED'
const TEXTO = '#6B6B70'

export function SinDatoBloque({ texto, titulo = SIN_DATO }: { texto: string; titulo?: string }) {
  return (
    <div
      role="note"
      style={{ padding: '28px 8px', textAlign: 'center', color: 'var(--fg-muted)', font: '400 13px/1.45 var(--font-sans)' }}
    >
      <b style={{ display: 'block', color: 'var(--fg)', font: '500 14px/1.4 var(--font-sans)', marginBottom: 4 }}>{titulo}</b>
      {texto}
    </div>
  )
}

/** Línea del patrimonio por cierre. */
export function LineaSerie({
  puntos,
  moneda,
  etiqueta,
}: {
  puntos: { etiqueta: string; valor: string }[]
  moneda: string
  etiqueta: string
}) {
  if (puntos.length < 2) return <SinDatoBloque texto="La fuente no trae una serie para este alcance." />
  const W = 820
  const H = 260
  const x0 = 56
  const y0 = 18
  const y1 = 216
  const v = puntos.map((p) => Number(p.valor))
  const lo = Math.min(...v)
  const hi = Math.max(...v)
  const span = hi - lo || 1
  const px = (i: number) => x0 + (i * (W - 8 - x0)) / (puntos.length - 1)
  const py = (n: number) => y1 - ((n - lo) / span) * (y1 - y0)
  const pts = v.map((n, i) => `${px(i).toFixed(1)},${py(n).toFixed(1)}`).join(' ')
  const marcas = [0, 1, 2, 3].map((k) => lo + (span * k) / 3)
  const valorDe = (k: number) => puntos[Math.min(puntos.length - 1, Math.round(((puntos.length - 1) * k) / 3))]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={etiqueta} style={{ display: 'block', overflow: 'visible' }}>
      {marcas.map((m, k) => (
        <g key={k}>
          <line x1={x0} x2={W} y1={py(m)} y2={py(m)} stroke={EJE} />
          <text x={x0 - 8} y={py(m) + 4} textAnchor="end" fontSize="11" fill={TEXTO}>
            {millones(String(Math.round(m)), moneda).replace(' MM ', ' ').replace(` ${moneda}`, '')}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => {
        const idx = Math.min(puntos.length - 1, Math.round(((puntos.length - 1) * k) / 3))
        return (
          <text key={k} x={px(idx)} y={240} textAnchor={k === 0 ? 'start' : k === 3 ? 'end' : 'middle'} fontSize="11" fill={TEXTO}>
            {valorDe(k)?.etiqueta}
          </text>
        )
      })}
      <polyline points={pts} fill="none" stroke="#212E42" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {puntos.map((p, i) => (
        <circle key={i} cx={px(i)} cy={py(v[i] ?? 0)} r={i === puntos.length - 1 ? 4 : 2.5} fill="#212E42">
          <title>{`${p.etiqueta}: ${millones(p.valor, moneda)}`}</title>
        </circle>
      ))}
    </svg>
  )
}

/** Barras mensuales de rentabilidad: positivo en tinta con su signo, negativo en el rojo de estado. */
export function BarrasMeses({ barras }: { barras: { etiqueta: string; pct: string | null; ref?: string | null }[] }) {
  const n = barras.length
  const W = 560
  const H = 190
  const base = 100
  const vals = barras.map((b) => (b.pct === null ? 0 : Number(b.pct)))
  const refs = barras.map((b) => (b.ref == null ? null : Number(b.ref)))
  const max = Math.max(...vals.map(Math.abs), ...refs.map((r) => Math.abs(r ?? 0)), 0.1)
  const ancho = W / n
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Rentabilidad mensual de la cartera" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="0" x2={W} y1={base} y2={base} stroke={EJE} />
      {barras.map((b, i) => {
        const v = vals[i] ?? 0
        const h = (Math.abs(v) / max) * 70
        const x = i * ancho + ancho * 0.2
        const neg = v < 0
        return (
          <g key={i}>
            {b.pct !== null ? (
              <>
                <rect x={x} y={neg ? base : base - h} width={ancho * 0.6} height={Math.max(h, 1)} rx="3" fill={neg ? ROJO : TINTA}>
                  <title>{`${b.etiqueta}: ${numero(b.pct, 2, true)} %${b.ref ? ` · referencia ${numero(b.ref, 2, true)} %` : ''}`}</title>
                </rect>
                {refs[i] != null ? (
                  <line x1={x - ancho * 0.08} x2={x + ancho * 0.68} y1={base - ((refs[i] ?? 0) / max) * 70} y2={base - ((refs[i] ?? 0) / max) * 70} stroke="#8393AB" strokeWidth="2" strokeLinecap="round" />
                ) : null}
                <text x={x + ancho * 0.3} y={neg ? base + h + 13 : base - h - 5} textAnchor="middle" fontSize="11" fill={TINTA}>
                  {numero(b.pct, 1, true)}
                </text>
              </>
            ) : (
              <text x={x + ancho * 0.3} y={base - 5} textAnchor="middle" fontSize="11" fill={TEXTO}>
                —
              </text>
            )}
            <text x={x + ancho * 0.3} y={H - 6} textAnchor="middle" fontSize="11" fill={TEXTO}>
              {b.etiqueta}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Barras horizontales: etiqueta, barra desde una base y valor (ya formateado). */
export function BarrasH({
  filas,
  ancho = 560,
  color = '#5A6B84',
}: {
  filas: { nombre: string; valor: string; texto: string; neg?: boolean }[]
  ancho?: number
  color?: string
}) {
  if (filas.length === 0) return <SinDatoBloque texto="No hay filas para este alcance." />
  const nums = filas.map((f) => Math.abs(Number(f.valor)))
  const max = Math.max(...nums, 0.0001)
  const x0 = Math.round(ancho * 0.42)
  const maxW = ancho - x0 - 64
  const alto = filas.length * 30 + 6
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" role="img" aria-label="Barras por posición" style={{ display: 'block', overflow: 'visible' }}>
      {filas.map((f, i) => {
        const w = ((nums[i] ?? 0) / max) * maxW
        return (
          <g key={i}>
            <text x="0" y={i * 30 + 19} fontSize="12.5" fill={TINTA}>
              {f.nombre.length > 34 ? `${f.nombre.slice(0, 33)}…` : f.nombre}
              <title>{f.nombre}</title>
            </text>
            <rect x={x0} y={i * 30 + 8} width={Math.max(w, 1)} height="14" rx="3" fill={f.neg ? ROJO : color} />
            <text x={x0 + w + 8} y={i * 30 + 19} fontSize="12" fill={TINTA}>
              {f.texto}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Barra apilada al 100 % (monedas, custodios, carteras). */
export function Apilada({ tramos, etiqueta }: { tramos: { etiqueta: string; peso: string }[]; etiqueta: string }) {
  const W = 520
  let x = 0
  const colores = ['#212E42', '#3E4E66', '#8393AB', '#CAD2DD', '#5A6B84', '#A9B5C8']
  return (
    <svg viewBox={`0 0 ${W} 14`} width="100%" role="img" aria-label={etiqueta} style={{ display: 'block', overflow: 'visible' }}>
      {tramos.map((t, i) => {
        const w = (Number(t.peso) / 100) * W
        const el = (
          <rect key={i} x={x} y="0" width={Math.max(w - 2, 1)} height="14" rx="3" fill={colores[i % colores.length]}>
            <title>{`${t.etiqueta}: ${numero(t.peso, 1)} %`}</title>
          </rect>
        )
        x += w
        return el
      })}
    </svg>
  )
}

export const COLORES_APILADA = ['var(--p-d-1)', 'var(--p-d-2)', 'var(--p-d-4)', 'var(--p-d-6)', 'var(--p-d-3)', 'var(--p-d-5)']

/**
 * Cascada del puente del patrimonio: apertura y cierre en tinta, cada variación flota sobre el nivel anterior
 * (suma en pizarra, resta en rojo; nunca verde). Los rótulos son las cifras ya calculadas; el número solo ubica las barras.
 */
export function CascadaPuente({
  lineas,
  moneda,
}: {
  lineas: { etiqueta: string; corta?: string; monto: string | null; total: boolean }[]
  moneda: string
}) {
  const filas = lineas.filter((l) => l.monto !== null)
  if (filas.length < 2) return <SinDatoBloque titulo="Sin puente" texto="Este alcance no tiene un puente del patrimonio para el período." />
  const W = 560
  const H = 262
  const top = 22
  const bot = 214
  const paso = W / filas.length
  const anchoB = paso * 0.72
  // Niveles solo de geometría: [desde, hasta] de cada barra.
  let nivel = 0
  const tramos = filas.map((l, i) => {
    const v = Number(l.monto)
    if (l.total) {
      nivel = v
      return { desde: 0, hasta: v, total: true, i }
    }
    const desde = nivel
    nivel += v
    return { desde, hasta: nivel, total: false, i }
  })
  const niveles = tramos.flatMap((t) => (t.total ? [t.hasta] : [t.desde, t.hasta]))
  const hi = Math.max(...niveles)
  const bajo = Math.min(...niveles)
  const lo = Math.max(0, bajo - (hi - bajo || Math.abs(hi) * 0.1) * 1.2)
  const span = hi - lo || 1
  const py = (n: number) => bot - ((Math.max(n, lo) - lo) / span) * (bot - top)
  const corto = (m: string, conSigno: boolean) => {
    const t = millones(m, moneda).replace(/ MM .*$/, '')
    return conSigno && Number(m) > 0 ? `+${t}` : t
  }
  const partir = (t: string): string[] => {
    const p = t.split(' ')
    if (p.length <= 1) return [t]
    const mitad = Math.ceil(p.length / 2)
    return [p.slice(0, mitad).join(' '), p.slice(mitad).join(' ')]
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Puente del patrimonio" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="0" x2={W} y1={bot} y2={bot} stroke={EJE} />
      {tramos.map((t) => {
        const l = filas[t.i]
        if (!l) return null
        const x = t.i * paso + (paso - anchoB) / 2
        const y1 = t.total ? py(t.hasta) : py(Math.max(t.desde, t.hasta))
        const y2 = t.total ? bot : py(Math.min(t.desde, t.hasta))
        const neg = !t.total && t.hasta < t.desde
        const fill = t.total ? TINTA : neg ? ROJO : '#5A6B84'
        const texto = corto(l.monto ?? '0', !t.total)
        return (
          <g key={t.i}>
            <rect x={x} y={y1} width={anchoB} height={Math.max(y2 - y1, 1.5)} rx="3" fill={fill}>
              <title>{`${l.etiqueta}: ${texto}`}</title>
            </rect>
            <text x={x + anchoB / 2} y={y1 - 5} textAnchor="middle" fontSize="11" fill={TINTA}>
              {texto}
            </text>
            {t.i < tramos.length - 1 ? (
              <line x1={x + anchoB} x2={x + paso} y1={py(t.hasta)} y2={py(t.hasta)} stroke="#BDC1C6" strokeDasharray="2 3" />
            ) : null}
            {partir(l.corta ?? l.etiqueta).map((r, k) => (
              <text key={k} x={x + anchoB / 2} y={bot + 18 + k * 13} textAnchor="middle" fontSize="11" fill={TEXTO}>
                {r}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
