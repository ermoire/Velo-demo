// Vista de «Carteras» del cliente armada con lecturas del conjunto de Quillay (src/datos/quillay.json) y de los datos
// derivados de src/datos/extra (referencias, política y linaje, los mismos de Cartola, Cartola 360 y la auditoría).
// Donde la pantalla necesita una cifra que el cierre no persiste (peso de una cartera en el alcance, contribución de un
// instrumento al alcance, rango de política ponderado, efecto de asignación) se deriva aquí en Decimal y se explica en
// el comentario de cada función.
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  cartera,
  carterasDe,
  compararDecimal,
  custodio,
  familia,
  instrumento,
  nombreCartera,
  nombreCustodio,
  nombreInstrumento,
  perfilDe,
  posicionesDe,
  rentabilidad,
} from '@/varenne/lectura'
import { Decimal, type DecimalValue } from '@/varenne/decimal'
import { etiquetaMoneda, fecha, mesCorto, mesLargo, monto, numero, plural, porcentaje, signo } from '@/varenne/formato'
import { CLASES_RAIZ, type Alcance, type ClaseRaiz, type PuenteLinea, type ResumenMoneda } from '@/varenne/tipos'
import { conDato, rotuloCorte } from './vistas'
import { cifra, partirMM } from './vistas-cartola-cliente'
import { mensualAlcance, nombreReferencia, pctMesCartera, puenteCompleto, rangoPolitica, refAlcance, referenciaAlcance, twrAlcance, twrCartera, twrMesesAlcance } from './referencias'
import { linajeCartera, linajeDe } from './linaje'

export type PestanaCarteras = 'res' | 'ren' | 'expo' | 'pos'
export type VistaExposicion = 'clase' | 'moneda' | 'custodio'

export interface SelCarteras {
  scope: string
  tab: PestanaCarteras
  exView: VistaExposicion
  /** Posiciones: todas en lugar de las diez mayores. */
  todas: boolean
}

export const SEL_CARTERAS: SelCarteras = { scope: 'organizacion', tab: 'expo', exView: 'clase', todas: false }

/** Raya para la celda que no aplica (mes antes de la apertura, fila sin historia). */
const RAYA = '—'
const VENTANA = 'ytd'

// ───────────────────────── aritmética (Decimal) ─────────────────────────

const D = (x: string | number): DecimalValue => new Decimal(x)
/** a / b × 100, con 6 decimales (presentación con 1 o 2). */
const pctDe = (a: string | DecimalValue, b: string | DecimalValue): string => {
  const db = D(b.toString())
  return db.isZero() ? '0' : D(a.toString()).div(db).times(100).toFixed(6)
}
const suma = (xs: readonly (string | DecimalValue)[]): DecimalValue => xs.reduce<DecimalValue>((s, x) => s.plus(x.toString()), D(0))
const firmado = (v: string, f: (x: string) => string): string => (signo(v) > 0 ? `+${f(v)}` : f(v))
const pts = (v: string, dp = 2): string => `${numero(v, dp, true)} pts`

/** Reparte por mayor resto: pesos a 1 decimal que suman exactamente `objetivo` (la regla del cierre para los pesos). */
function mayorResto(pesos: readonly DecimalValue[], objetivo: DecimalValue = D(100)): string[] {
  const total = suma(pesos)
  if (total.isZero()) return pesos.map(() => '0.0')
  const decimas = objetivo.times(10)
  const esc = pesos.map((p) => p.div(total).times(decimas))
  const piso = esc.map((x) => x.floor())
  let resto = decimas.minus(suma(piso)).toNumber()
  const orden = esc.map((x, i) => ({ i, f: x.minus(x.floor()) })).sort((a, b) => b.f.comparedTo(a.f))
  for (const o of orden) {
    if (resto <= 0) break
    piso[o.i] = piso[o.i]!.plus(1)
    resto--
  }
  return piso.map((x) => x.div(10).toFixed(1))
}

// ───────────────────────── alcance ─────────────────────────

export interface OpcionAlcance {
  valor: string
  nombre: string
  sub: string
  meta: string
  grupo: 'rapido' | 'familia' | 'cartera'
  /** Para la vista previa del panel. */
  carteras: string[]
}

export function opcionesAlcance(): OpcionAlcance[] {
  const out: OpcionAlcance[] = []
  const org = alcancePorClave('organizacion')
  if (org) out.push({ valor: org.clave, nombre: 'Toda la firma', sub: `Las ${DATOS.carteras.length} carteras de las ${DATOS.familias.length} familias`, meta: metaAlcance(org), grupo: 'rapido', carteras: carterasDe(org).map((c) => c.id) })
  for (const f of DATOS.familias) {
    const a = alcancePorClave(`familia:${f.id}`)
    if (a) out.push({ valor: a.clave, nombre: f.nombre, sub: carterasDe(a).map((c) => c.nombre.split(' · ').slice(1).join(' · ') || c.nombre).join(' · '), meta: metaAlcance(a), grupo: 'familia', carteras: carterasDe(a).map((c) => c.id) })
  }
  for (const c of DATOS.carteras) {
    const a = alcancePorClave(`cartera:${c.id}`)
    const cus = a?.monedas[0]?.porCustodio.map((x) => nombreCustodio(x.custodioId)).join(', ') ?? ''
    if (a) out.push({ valor: a.clave, nombre: c.nombre, sub: `${c.codigo} · perfil ${perfilDe(c.perfilId)?.nombre.toLowerCase() ?? ''}${cus ? ` · ${cus}` : ''}`, meta: metaAlcance(a), grupo: 'cartera', carteras: [c.id] })
  }
  return out
}

function metaAlcance(a: Alcance): string {
  return a.monedas.map((m) => cifra(m.patrimonio, m.moneda)).join(' · ')
}

export interface VistaPrevia {
  nombre: string
  carteras: number
  patrimonio: string
  mandatos: string
  custodios: { nombre: string; n: string }[]
  incluye: { nombre: string; valor: string }[]
  mas: string
  cierre: string
}

/** Resumen de lo que entra en un alcance, antes de aplicarlo (panel de alcance). */
export function vistaPrevia(clave: string): VistaPrevia | null {
  const a = alcancePorClave(clave)
  if (!a) return null
  const cs = carterasDe(a)
  const perfiles = new Map<string, number>()
  const cust = new Map<string, number>()
  for (const c of cs) {
    const n = perfilDe(c.perfilId)?.nombre.toLowerCase() ?? ''
    perfiles.set(n, (perfiles.get(n) ?? 0) + 1)
    for (const x of alcancePorClave(`cartera:${c.id}`)?.monedas[0]?.porCustodio ?? []) cust.set(x.custodioId, (cust.get(x.custodioId) ?? 0) + 1)
  }
  const items = cs
    .map((c) => ({ c, r: alcancePorClave(`cartera:${c.id}`)?.monedas[0] }))
    .filter((x): x is { c: (typeof cs)[number]; r: ResumenMoneda } => x.r !== undefined)
    .sort((x, y) => (x.r.moneda === y.r.moneda ? compararDecimal(y.r.patrimonio, x.r.patrimonio) : x.r.moneda.localeCompare(y.r.moneda)))
  return {
    nombre: a.tipo === 'organizacion' ? 'Toda la firma' : a.nombre,
    carteras: cs.length,
    patrimonio: metaAlcance(a),
    mandatos: [...perfiles.entries()].map(([n, k]) => `${k} ${n}`).join(' · '),
    custodios: [...cust.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([id, n]) => ({ nombre: nombreCustodio(id), n: plural(n, 'cartera', 'carteras') })),
    incluye: items.slice(0, 8).map((x) => ({ nombre: x.c.nombre, valor: cifra(x.r.patrimonio, x.r.moneda) })),
    mas: items.length > 8 ? `y ${items.length - 8} más` : '',
    cierre: `Entran ${cs.length === 1 ? 'la cartera' : `las ${cs.length}`} con la cartola completa de ${mesLargo(DATOS.snapshot.corte)}.`,
  }
}

// ───────────────────────── tipos de la vista ─────────────────────────

export interface Kpi {
  k: string
  kSub: string
  v: string
  u: string
  s: string
  s2: string
  /** Píldora «+0,28 pts vs benchmark» (KPI de rentabilidad). */
  pill?: { t: string; neg: boolean }
}

export interface PuntoAcum {
  rotulo: string
  cartera: string
  bench: string
  /** Texto del detalle al pasar el cursor. */
  tip: string
}

export interface BarraMes {
  rotulo: string
  pct: string
  ref: string | null
  enPeriodo: boolean
}

export interface FilaPeriodo {
  etiqueta: string
  sub: string
  pct: string
  ref: string
  dif: string
  negPct: boolean
  negDif: boolean
}

export interface FilaAtribucion {
  n: string
  v: string
  /** Valor sin formato, para el ancho de la barra. */
  x: string
  neg: boolean
  total: boolean
}

export interface FilaMatriz {
  anio: string
  celdas: { v: string; enPeriodo: boolean; neg: boolean }[]
  total: string
  totalNeg: boolean
  bench: string
}

export interface FilaRent {
  id: string
  nombre: string
  sub: string
  aum: string
  peso: string
  twr: string
  bench: string
  dif: string
  flujo: string
  negTwr: boolean
  negDif: boolean
  negFlujo: boolean
}

export interface TramoApilado {
  etiqueta: string
  peso: string
  tono: string
}

export interface FilaExposicion {
  clave: string
  nombre: string
  sub: string
  /** Hay al menos una cartera (o la cartera) fuera del rango. */
  fuera: boolean
  peso: string
  valor: string
  /** Cambio frente al inicio del año, en puntos. */
  delta: string
  tono: string
  /** Rango de la política (presentación: posición de la banda). */
  rango: { min: string; max: string } | null
  /** El peso del alcance está fuera del rango. */
  pesoFuera: boolean
}

export interface FilaPosicion {
  instrumentoId: string
  k: number
  nombre: string
  sub: string
  valor: string
  peso: string
  rent: string
  negRent: boolean
  contrib: string
  /** Contribución sin formato, para la barra. */
  contribX: string
  negContrib: boolean
}

export interface TotalPosiciones {
  valor: string
  peso: string
  rent: string
  negRent: boolean
  contrib: string
  negContrib: boolean
}

export interface VistaCarteras {
  clave: string
  pill: { nombre: string; sub: string }
  titulo: string
  meta: string
  rotulo: string
  nota: string
  strip: { l: string; v: string; s: string }[]
  kpis: Kpi[]
  tabs: { id: PestanaCarteras; nombre: string }[]
  moneda: string
  esCartera: boolean
  carteraId: string | null
  nCarteras: number
  varias: boolean
  ret: {
    acum: PuntoAcum[]
    finCartera: string
    finBench: string
    subAcum: string
    barras: BarraMes[]
    subBarras: string
    periodos: FilaPeriodo[]
    subPeriodos: string
    notaPeriodos: string
    atribucion: FilaAtribucion[]
    subAtribucion: string
  }
  ren: {
    matriz: FilaMatriz[]
    filas: FilaRent[]
    totales: (FilaRent & { etiqueta: string })[]
    subCarteras: string
  }
  expo: {
    vistas: { clave: VistaExposicion; etiqueta: string; titulo: string; sub: string; nota: string; lineas: FilaExposicion[] }[]
    inicio: { rotulo: string; tramos: TramoApilado[] }
    cierre: { rotulo: string; tramos: TramoApilado[] }
  }
  pos: {
    kpis: Kpi[]
    filas: FilaPosicion[]
    total: number
    sub: string
    subtotal: TotalPosiciones & { etiqueta: string }
    otras: TotalPosiciones | null
    totalFila: TotalPosiciones
  }
  aum: {
    puntos: { rotulo: string; valor: string; flujo: string | null; enPeriodo: boolean; tipValor: string; tipFlujo: string }[]
    sub: string
    puente: { n: string; v: string; neg: boolean; p: string; total: boolean }[]
    subPuente: string
  }
  notas: { cierre: string; corte: string; monedas: string }
}

/** Tonos de las clases (los mismos de Cartola): tinta en los oscuros, gris en los claros. */
export const TONOS = ['#212E42', '#3E4E66', '#5A6B84', '#8393AB', '#A9B5C8', '#CAD2DD', '#E8EAED']
export const TONO_TINTA = (i: number): string => (i < 4 ? '#FFFFFF' : '#0B0B0C')

const resumenPrincipal = (a: Alcance): ResumenMoneda | undefined => a.monedas.find((m) => m.moneda === 'CLP') ?? a.monedas[0]
const lineaPuente = (p: readonly PuenteLinea[], clave: PuenteLinea['clave']): PuenteLinea | undefined => p.find((x) => x.clave === clave)
const mesRotulo = (mes: string): string => {
  const [m, y] = mesCorto(`${mes}-01`).split(' ')
  return `${(m ?? '').slice(0, 3)} ${(y ?? '').slice(2)}`
}

function kpiMM(k: string, kSub: string, valor: string, moneda: string, s: string, s2: string, conSigno = false): Kpi {
  const t = conSigno ? firmado(valor, (x) => cifra(x, moneda)) : cifra(valor, moneda)
  return { k, kSub, ...partirMM(t), s, s2 }
}

function splitPct(t: string): { v: string; u: string } {
  const i = t.lastIndexOf(' ')
  return { v: t.slice(0, i), u: t.slice(i + 1) }
}

/** Peso de cada cartera del alcance en su patrimonio (misma moneda), %. */
function pesoCartera(r: ResumenMoneda, carteraId: string): string {
  const pc = alcancePorClave(`cartera:${carteraId}`)?.monedas.find((m) => m.moneda === r.moneda)
  return pc ? pctDe(pc.patrimonio, r.patrimonio) : '0'
}

/**
 * Rango de la política de un conjunto de carteras: min y max de cada perfil ponderados por el patrimonio de la cartera
 * (para una sola cartera, el de su perfil).
 */
function rangoPonderado(ids: readonly string[], moneda: string, clase: ClaseRaiz): { min: string; max: string } | null {
  let w = D(0)
  let mn = D(0)
  let mx = D(0)
  for (const id of ids) {
    const c = cartera(id)
    const r = c ? rangoPolitica(c.perfilId, clase) : undefined
    const p = alcancePorClave(`cartera:${id}`)?.monedas.find((m) => m.moneda === moneda)?.patrimonio
    if (!r || !p) continue
    w = w.plus(p)
    mn = mn.plus(D(p).times(r.min))
    mx = mx.plus(D(p).times(r.max))
  }
  return w.isZero() ? null : { min: mn.div(w).toFixed(4), max: mx.div(w).toFixed(4) }
}

/** Desvío de un peso frente a su rango, en puntos (0 si está dentro; tolerancia de medio decimal). */
function desvioRango(peso: string, r: { min: string; max: string } | null): string {
  if (!r) return '0'
  const p = D(peso)
  if (p.greaterThan(D(r.max).plus('0.049'))) return p.minus(r.max).toFixed(4)
  if (p.lessThan(D(r.min).minus('0.049'))) return p.minus(r.min).toFixed(4)
  return '0'
}

const rangoTexto = (r: { min: string; max: string } | null): string => (r ? `${numero(r.min, 0)}–${numero(r.max, 0)} %` : '')

/** TWR acumulada encadenando meses: Π(1 + r) − 1, en %. */
function encadenar(pcts: readonly string[]): string {
  return pcts.reduce<DecimalValue>((p, x) => p.times(D(1).plus(D(x).div(100))), D(1)).minus(1).times(100).toFixed(6)
}

// ───────────────────────── vista ─────────────────────────

export function vistaCarteras(sel: SelCarteras): VistaCarteras {
  const a = alcancePorClave(sel.scope) ?? alcancePorClave('organizacion')!
  const r = resumenPrincipal(a)!
  const moneda = r.moneda
  const mon = etiquetaMoneda(moneda)
  const otras = a.monedas.filter((m) => m.moneda !== moneda)
  const car = a.tipo === 'cartera' && a.id !== null ? cartera(a.id) : undefined
  const snap = DATOS.snapshot
  const w = r.ventanas[VENTANA]
  const puente = puenteCompleto(w?.puente ?? [], a.clave, moneda, VENTANA)
  const rent = car ? rentabilidad(car.id, VENTANA) : undefined
  const twrAnio = twrAlcance(a.clave, moneda, VENTANA)
  const refAnio = referenciaAlcance(a.clave, moneda, VENTANA)
  const extra = refAlcance(a.clave, moneda)
  const carteras = carterasDe(a)
  const idsMoneda = r.carterasIds
  const varias = carteras.length > 1
  const inicioAnio = `${snap.corte.slice(0, 4)}-01`

  const nombre = a.tipo === 'organizacion' ? 'Toda la firma' : a.nombre
  const compara = refAnio
    ? D(refAnio.exceso).abs().lessThan('0.05')
      ? 'en línea con su benchmark'
      : `${numero(D(refAnio.exceso).abs().toFixed(4), 1)} pts ${signo(refAnio.exceso) > 0 ? 'sobre' : 'bajo'} su benchmark`
    : ''
  const titulo = twrAnio !== null ? `${nombre}: ${porcentaje(twrAnio, 1, true)} en lo que va del año${compara ? `, ${compara}` : ''}.` : `${nombre}: ${cifra(r.patrimonio, moneda)} al cierre de ${mesCorto(snap.corte)}.`
  const desde = rent?.desde ?? `${snap.corte.slice(0, 4)}-01-01`
  const rango = `${fecha(desde)} – ${fecha(rent?.hasta ?? snap.corte)}`
  const estado = snap.estado === 'reconciled' ? 'conciliado' : snap.estado
  const meta = `En el año · ${rango} (cerrado) · ${mon} · al cierre de ${mesLargo(snap.corte)} · ${estado}`
  const nota = otras.length
    ? `${otras.map((m) => `${plural(m.carterasIds.length, 'cartera', 'carteras')} en ${etiquetaMoneda(m.moneda)} (${cifra(m.patrimonio, m.moneda)})`).join(' y ')} van aparte: el peso chileno y el dólar no se suman.`
    : ''

  const strip = [
    { l: 'Alcance', v: a.tipo === 'organizacion' ? `Toda la firma · ${plural(carteras.length, 'cartera', 'carteras')}` : nombre, s: a.tipo === 'cartera' ? `${car?.codigo ?? ''} · perfil ${perfilDe(car?.perfilId ?? '')?.nombre.toLowerCase() ?? ''}` : `${plural(carteras.length, 'cartera', 'carteras')} · ${cifra(r.patrimonio, moneda)}` },
    { l: 'Período', v: 'Año a la fecha', s: `${rango} · ${plural(Number(snap.corte.slice(5, 7)), 'mes', 'meses')}` },
    { l: 'Moneda base', v: mon, s: `cifras en MM ${mon}${otras.length ? ` · ${otras.map((m) => `${etiquetaMoneda(m.moneda)} aparte`).join(' · ')}` : ''}` },
    { l: 'Corte', v: `Cierre de ${mesLargo(snap.corte).replace(' de ', ' ')}`, s: `${fecha(snap.corte)} · ${estado}` },
    { l: 'Benchmark', v: nombreReferencia(a.clave, moneda), s: car ? `compuesto · pesos objetivo del perfil ${perfilDe(car.perfilId)?.nombre.toLowerCase() ?? ''}` : 'ponderado por patrimonio al inicio de cada mes' },
  ]

  const ini = lineaPuente(puente, 'inicial')?.monto ?? null
  const ap = lineaPuente(puente, 'aportes')?.monto ?? '0'
  const rt = lineaPuente(puente, 'retiros')?.monto ?? '0'
  const kpis: Kpi[] = [
    kpiMM(
      'Patrimonio (AUM)',
      'al cierre',
      r.patrimonio,
      moneda,
      ini ? `${porcentaje(pctDe(D(r.patrimonio).minus(ini), ini), 1, true)} en el período` : `inicial ${cifra('0', moneda)}`,
      w ? `aportes ${firmado(w.flujosNetos, (x) => cifra(x, moneda))} · mercado ${firmado(w.resultado, (x) => cifra(x, moneda))}` : '',
    ),
    twrAnio !== null
      ? { k: 'Rentabilidad TWR', kSub: `ene–${mesCorto(snap.corte).slice(0, 3)} ${snap.corte.slice(0, 4)}`, ...splitPct(porcentaje(twrAnio, 2, true)), s: refAnio ? `Benchmark ${porcentaje(refAnio.pct, 2, true)}` : '', s2: '', pill: refAnio ? { t: `${pts(refAnio.exceso)} vs benchmark`, neg: signo(refAnio.exceso) < 0 } : undefined }
      : { k: 'Rentabilidad TWR', kSub: 'en el año', v: RAYA, u: '', s: 'la cartera aún no tiene un año de cierres', s2: '' },
    kpiMM('Aporte neto', `ene–${mesCorto(snap.corte).slice(0, 3)} ${snap.corte.slice(0, 4)}`, w?.flujosNetos ?? '0', moneda, `aportes ${firmado(ap, (x) => cifra(x, moneda))}`, `retiros ${firmado(rt, (x) => cifra(x, moneda))}`, true),
    extra
      ? { k: 'Riesgo', kSub: '12 m al cierre', ...splitPct(porcentaje(extra.riesgo.volatilidad, 1)), s: 'Volatilidad anualizada', s2: `Máxima caída ${porcentaje(extra.riesgo.maximaCaida, 1)}` }
      : { k: 'Riesgo', kSub: '12 m al cierre', v: RAYA, u: '', s: 'Volatilidad anualizada', s2: 'Se necesitan al menos 3 meses de historia' },
  ]

  // ── rentabilidad: meses del alcance y de su referencia
  const meses = twrMesesAlcance(a.clave, moneda)
  const refMeses = extra?.referenciaMeses ?? {}
  const delAnio = meses.filter((m) => m.mes >= inicioAnio)
  const punto = (rotulo: string, ca: string, be: string): PuntoAcum => ({
    rotulo,
    cartera: ca,
    bench: be,
    tip: `${rotulo} · cartera ${porcentaje(ca, 2, true)} · benchmark ${porcentaje(be, 2, true)} · diferencia ${pts(D(ca).minus(be).toFixed(4))}`,
  })
  const acum: PuntoAcum[] = [punto(mesRotulo(`${Number(inicioAnio.slice(0, 4)) - 1}-12`), '0', '0')]
  delAnio.forEach((m, i) => {
    const xs = delAnio.slice(0, i + 1)
    acum.push(punto(mesRotulo(m.mes), encadenar(xs.map((x) => x.pct)), encadenar(xs.map((x) => refMeses[x.mes] ?? '0'))))
  })
  const barras: BarraMes[] = meses.map((m) => ({ rotulo: mesRotulo(m.mes), pct: m.pct, ref: refMeses[m.mes] ?? null, enPeriodo: m.mes >= inicioAnio }))
  const periodos: FilaPeriodo[] = DATOS.ventanas.map((v) => {
    const ref = referenciaAlcance(a.clave, moneda, v.id)
    const t = twrAlcance(a.clave, moneda, v.id)
    if (t === null || !ref) return { etiqueta: v.rotulo, sub: 'sin historia suficiente', pct: RAYA, ref: RAYA, dif: RAYA, negPct: false, negDif: false }
    const rr = car ? rentabilidad(car.id, v.id) : undefined
    return {
      etiqueta: rr?.rotulo ?? v.rotulo,
      sub: rr ? `${fecha(rr.desde)} – ${fecha(rr.hasta)}` : v.id.length === 7 ? mesLargo(`${v.id}-01`) : v.id === 'ytd' ? rango : v.id === '12m' ? 'últimos doce cierres' : 'desde la primera cartola',
      pct: porcentaje(t, 2, true),
      ref: porcentaje(ref.pct, 2, true),
      dif: pts(ref.exceso),
      negPct: signo(t) < 0,
      negDif: signo(ref.exceso) < 0,
    }
  })

  // ── atribución: asignación = TWR − Σ objetivo × rentabilidad de la clase; selección = diferencia − asignación
  const atribucion = atribucionDe(a.clave, r, idsMoneda, car?.id ?? null, twrAnio, refAnio?.exceso ?? null)

  // ── matriz año × mes
  const matriz: FilaMatriz[] = []
  if (car) {
    const serie = DATOS.series.find((s) => s.carteraId === car.id)
    const anios = [...new Set((serie?.meses ?? []).map((m) => m.fecha.slice(0, 4)))].sort().reverse()
    for (const anio of anios) {
      const celdas = Array.from({ length: 12 }, (_, i) => {
        const f = serie?.meses.find((x) => x.fecha.startsWith(`${anio}-${String(i + 1).padStart(2, '0')}`))?.fecha
        const p = f ? pctMesCartera(car.id, f) : null
        return p === null ? { v: RAYA, enPeriodo: false, neg: false } : { v: numero(p, 1, true), enPeriodo: `${anio}` === snap.corte.slice(0, 4), neg: signo(p) < 0 }
      })
      const an = extra?.anual?.[anio]
      matriz.push({ anio, celdas, total: an ? numero(an.twr, 1, true) : RAYA, totalNeg: signo(an?.twr ?? '0') < 0, bench: an ? numero(an.referencia, 1, true) : RAYA })
    }
  } else {
    const anios = [...new Set(meses.map((m) => m.mes.slice(0, 4)))].sort().reverse()
    for (const anio of anios) {
      const celdas = Array.from({ length: 12 }, (_, i) => {
        const p = meses.find((x) => x.mes === `${anio}-${String(i + 1).padStart(2, '0')}`)?.pct
        return p === undefined ? { v: RAYA, enPeriodo: false, neg: false } : { v: numero(p, 1, true), enPeriodo: anio === snap.corte.slice(0, 4), neg: signo(p) < 0 }
      })
      const actual = anio === snap.corte.slice(0, 4)
      matriz.push({ anio, celdas, total: actual && twrAnio ? numero(twrAnio, 1, true) : RAYA, totalNeg: actual && signo(twrAnio) < 0, bench: actual && refAnio ? numero(refAnio.pct, 1, true) : RAYA })
    }
  }

  // ── rentabilidad por cartera (cada una en su moneda base, frente a su propio benchmark)
  const filaRent = (id: string, rm: ResumenMoneda): FilaRent => {
    const c = cartera(id)!
    const res = alcancePorClave(`cartera:${id}`)!.monedas[0]!
    const t = twrCartera(id, VENTANA)
    const ref = referenciaAlcance(`cartera:${id}`, res.moneda, VENTANA)
    const flujo = res.ventanas[VENTANA]?.flujosNetos ?? '0'
    return {
      id,
      nombre: c.nombre,
      sub: `${c.codigo} · ${perfilDe(c.perfilId)?.nombre.toLowerCase() ?? ''}`,
      aum: cifra(res.patrimonio, res.moneda),
      peso: porcentaje(pesoCartera(rm, id), 1),
      twr: t === null ? RAYA : porcentaje(t, 2, true),
      bench: ref ? porcentaje(ref.pct, 2, true) : RAYA,
      dif: ref ? pts(ref.exceso) : RAYA,
      flujo: firmado(flujo, (x) => cifra(x, res.moneda)),
      negTwr: signo(t) < 0,
      negDif: signo(ref?.exceso ?? '0') < 0,
      negFlujo: signo(flujo) < 0,
    }
  }
  const filasRent: FilaRent[] = a.monedas.flatMap((m) =>
    [...m.carterasIds].sort((x, y) => compararDecimal(alcancePorClave(`cartera:${y}`)!.monedas[0]!.patrimonio, alcancePorClave(`cartera:${x}`)!.monedas[0]!.patrimonio)).map((id) => filaRent(id, m)),
  )
  const totales = a.monedas.map((m) => {
    const t = twrAlcance(a.clave, m.moneda, VENTANA)
    const ref = referenciaAlcance(a.clave, m.moneda, VENTANA)
    const flujo = m.ventanas[VENTANA]?.flujosNetos ?? '0'
    return {
      id: m.moneda,
      etiqueta: a.monedas.length > 1 ? `Total en ${etiquetaMoneda(m.moneda)}` : 'Total del alcance',
      nombre: '',
      sub: '',
      aum: cifra(m.patrimonio, m.moneda),
      peso: '100,0 %',
      twr: t === null ? RAYA : porcentaje(t, 2, true),
      bench: ref ? porcentaje(ref.pct, 2, true) : RAYA,
      dif: ref ? pts(ref.exceso) : RAYA,
      flujo: firmado(flujo, (x) => cifra(x, m.moneda)),
      negTwr: signo(t) < 0,
      negDif: signo(ref?.exceso ?? '0') < 0,
      negFlujo: signo(flujo) < 0,
    }
  })

  // ── exposición
  const ev = r.evolucion
  const primero = ev.find((e) => e.fecha.startsWith(`${Number(inicioAnio.slice(0, 4)) - 1}-12`)) ?? ev[0]
  const ultimo = ev[ev.length - 1]
  const lineasClase: FilaExposicion[] = CLASES_RAIZ.map((k, i) => {
    const l = r.asignacion.clase.find((x) => x.clave === k)
    const peso = l?.peso ?? '0'
    const rg = rangoPonderado(idsMoneda, moneda, k)
    const fueraN = idsMoneda.filter((id) => refAlcance(`cartera:${id}`, moneda)?.desvios?.[k]?.estado !== undefined && refAlcance(`cartera:${id}`, moneda)?.desvios?.[k]?.estado !== 'dentro').length
    const dv = desvioRango(peso, rg)
    const sub = car
      ? `política ${rangoTexto(rg)} · ${signo(dv) === 0 ? 'dentro de rango' : `${pts(dv, 1)} ${signo(dv) > 0 ? 'sobre el máximo' : 'bajo el mínimo'}`}`
      : `política ${rangoTexto(rg)} · ${fueraN ? `${plural(fueraN, 'cartera fuera de rango', 'carteras fuera de rango')}` : 'todas dentro de rango'}`
    const p0 = primero?.pesos[k]
    return {
      clave: k,
      nombre: ETIQUETA_CLASE[k],
      sub,
      fuera: car ? signo(dv) !== 0 : fueraN > 0,
      peso,
      valor: porcentaje(peso, 1),
      delta: p0 !== undefined ? pts(D(peso).minus(p0).toFixed(4), 1) : '',
      tono: TONOS[i % TONOS.length]!,
      rango: rg,
      pesoFuera: signo(dv) !== 0,
    }
  })
  const lineasOtras = (ls: ResumenMoneda['asignacion']['moneda']): FilaExposicion[] =>
    ls.map((l, i) => ({ clave: l.clave, nombre: l.etiqueta, sub: cifra(l.valor, moneda), fuera: false, peso: l.peso, valor: porcentaje(l.peso, 1), delta: '', tono: TONOS[Math.min(i, 3)]!, rango: null, pesoFuera: false }))
  const nDesvios = idsMoneda.reduce((s, id) => s + Number(refAlcance(`cartera:${id}`, moneda)?.fueraDeRango ?? '0'), 0)
  const finTxt = mesCorto(snap.corte)
  const vistas: VistaCarteras['expo']['vistas'] = [
    {
      clave: 'clase',
      etiqueta: 'Clase de activo',
      titulo: 'Exposición por clase de activo',
      sub: `al cierre de ${finTxt} · ${car ? `frente al rango de su política (perfil ${perfilDe(car.perfilId)?.nombre.toLowerCase() ?? ''})` : `frente al rango de política, promedio ponderado${nDesvios ? ` · ${plural(nDesvios, 'desvío', 'desvíos')} entre carteras` : ''}`}`,
      nota: `Toca una clase para ver ${car ? 'los instrumentos que la componen.' : 'cómo está cada cartera frente a su rango.'}`,
      lineas: lineasClase,
    },
    { clave: 'moneda', etiqueta: 'Moneda', titulo: 'Exposición por moneda', sub: `al cierre de ${finTxt} · peso en el patrimonio`, nota: 'Las posiciones en UF son bonos reajustables; el dólar se convierte a pesos al tipo de cambio del cierre.', lineas: lineasOtras(r.asignacion.moneda) },
    { clave: 'custodio', etiqueta: 'Custodio', titulo: 'Exposición por custodio', sub: `al cierre de ${finTxt} · peso en el patrimonio`, nota: 'Peso de cada custodio en el patrimonio del alcance, según las cartolas del cierre.', lineas: lineasOtras(r.asignacion.custodio) },
  ]
  const tramos = (p: Readonly<Record<ClaseRaiz, string>>): TramoApilado[] => CLASES_RAIZ.map((k, i) => ({ etiqueta: ETIQUETA_CLASE[k], peso: p[k], tono: TONOS[i % TONOS.length]! }))

  // ── posiciones (agrupadas por instrumento en el alcance)
  const pos = posicionesAlcance(r, sel.todas, twrAnio)
  const mayor = r.concentracion.mayorInstrumento
  const posKpis: Kpi[] = [
    { k: 'Cinco mayores', kSub: '', v: conDato(extra?.concentracion.cinco, (x) => porcentaje(x, 1)), u: '', s: '', s2: 'del patrimonio del alcance' },
    { k: 'Diez mayores', kSub: '', v: conDato(extra?.concentracion.diez, (x) => porcentaje(x, 1)), u: '', s: '', s2: 'del patrimonio del alcance' },
    { k: 'Mayor instrumento', kSub: '', v: mayor ? porcentaje(mayor.peso, 1) : RAYA, u: '', s: '', s2: mayor ? nombreInstrumento(mayor.id) : '' },
    { k: 'Posiciones listadas', kSub: '', v: numero(String(pos.total)), u: '', s: '', s2: `instrumentos del alcance, en ${mon}` },
  ]

  // ── patrimonio y aportes (últimos 12 cierres)
  const puntosAum = r.serie.map((p) => {
    const mes = p.fecha.slice(0, 7)
    const fl = r.ventanas[mes]?.flujosNetos ?? mensualAlcance(a.clave, moneda, mes)?.flujosNetos ?? null
    const rot = mesRotulo(mes)
    return {
      rotulo: rot,
      valor: p.valor,
      flujo: fl,
      enPeriodo: mes >= inicioAnio,
      tipValor: `${rot} · patrimonio ${cifra(p.valor, moneda)}`,
      tipFlujo: `${rot} · aporte neto ${fl === null ? RAYA : firmado(fl, (x) => cifra(x, moneda))} · patrimonio ${cifra(p.valor, moneda)}`,
    }
  })
  const res = w?.resultado ?? '0'
  const pc = (x: string): string => (ini ? porcentaje(pctDe(x, ini), 1, true) : '')
  const puenteFilas = [
    { n: `Valor inicial · cierre de ${primero ? mesCorto(primero.fecha) : ''}`, v: cifra(ini ?? '0', moneda), neg: false, p: '', total: false },
    { n: 'Aportes', v: firmado(ap, (x) => cifra(x, moneda)), neg: false, p: pc(ap), total: false },
    { n: 'Retiros', v: firmado(rt, (x) => cifra(x, moneda)), neg: signo(rt) < 0, p: pc(rt), total: false },
    { n: 'Resultado de inversiones', v: firmado(res, (x) => cifra(x, moneda)), neg: signo(res) < 0, p: pc(res), total: false },
    { n: `Valor final · cierre de ${finTxt}`, v: cifra(r.patrimonio, moneda), neg: false, p: ini ? pc(D(r.patrimonio).minus(ini).toFixed(0)) : '', total: true },
  ]

  return {
    clave: a.clave,
    pill: { nombre, sub: a.tipo === 'organizacion' ? plural(carteras.length, 'cartera', 'carteras') : a.tipo === 'familia' ? plural(carteras.length, 'cartera', 'carteras') : '' },
    titulo,
    meta,
    rotulo: rotuloCorte(),
    nota,
    strip,
    kpis,
    tabs: [
      { id: 'res', nombre: 'Resumen' },
      { id: 'ren', nombre: 'Rentabilidad' },
      { id: 'expo', nombre: 'Exposición' },
      { id: 'pos', nombre: 'Posiciones' },
    ],
    moneda,
    esCartera: car !== undefined,
    carteraId: car?.id ?? null,
    nCarteras: carteras.length,
    varias,
    ret: {
      acum,
      finCartera: twrAnio !== null ? porcentaje(twrAnio, 2, true) : RAYA,
      finBench: refAnio ? porcentaje(refAnio.pct, 2, true) : RAYA,
      subAcum: `base 100 al cierre de ${acum[0]?.rotulo ?? ''} · cierres mensuales · benchmark: ${nombreReferencia(a.clave, moneda)}`,
      barras,
      subBarras: `TWR de cada mes, % · últimos ${meses.length} cierres · el año va más oscuro · la marca negra es el benchmark del mes`,
      periodos,
      subPeriodos: `al cierre de ${finTxt} · TWR en ${mon}`,
      notaPeriodos: `La diferencia es cartera menos benchmark, en puntos porcentuales.${twrAnio && refAnio ? ` En el año (${rango}) da ${porcentaje(twrAnio, 2, true)} frente a ${porcentaje(refAnio.pct, 2, true)}.` : ''}`,
      atribucion,
      subAtribucion: refAnio ? `diferencia ${pts(refAnio.exceso)} en lo que va del año` : 'sin benchmark para el período',
    },
    ren: {
      matriz,
      filas: filasRent,
      totales,
      subCarteras: `en lo que va del año · de mayor a menor patrimonio, por moneda · cada una frente a su propio benchmark`,
    },
    expo: {
      vistas,
      inicio: { rotulo: primero ? `Al inicio · cierre de ${mesCorto(primero.fecha)}` : 'Al inicio', tramos: primero ? tramos(primero.pesos) : [] },
      cierre: { rotulo: ultimo ? `Al cierre de ${mesCorto(ultimo.fecha)}` : 'Al cierre', tramos: ultimo ? tramos(ultimo.pesos) : [] },
    },
    pos: { kpis: posKpis, ...pos, sub: `al cierre de ${finTxt} · ordenadas por valor · en lo que va del año · cifras en ${moneda === 'CLP' ? 'MM CLP' : mon}` },
    aum: {
      puntos: puntosAum,
      sub: `cierre de cada mes, ${moneda === 'CLP' ? 'MM CLP' : mon} · últimos ${puntosAum.length} cierres · el año va más oscuro`,
      puente: puenteFilas,
      subPuente: `en lo que va del año · ${moneda === 'CLP' ? 'MM CLP' : mon}`,
    },
    notas: {
      cierre: `el último cierre es ${mesLargo(snap.corte)}, con la corrida ${snap.runId} (${snap.estado === 'reconciled' ? 'conciliada' : snap.estado}).`,
      corte: fecha(snap.corte),
      monedas: nota,
    },
  }
}

/**
 * Asignación y selección del exceso del año. Con la rentabilidad de cada clase en el alcance (contribución ÷ peso), la
 * asignación es lo que rinde la cartera menos lo que habría rendido con los pesos objetivo de su política (ponderados por
 * patrimonio si son varias carteras) y la misma rentabilidad por clase; la selección es el resto del exceso.
 */
function atribucionDe(clave: string, r: ResumenMoneda, ids: readonly string[], carteraId: string | null, twr: string | null, exceso: string | null): FilaAtribucion[] {
  if (twr === null || exceso === null) return []
  const lc = carteraId ? linajeCartera(carteraId) : undefined
  const contrib = refAlcance(clave, r.moneda)?.atribucion[VENTANA] ?? {}
  // pesos objetivo ponderados por patrimonio
  const pw = ids.map((id) => ({ c: cartera(id), p: alcancePorClave(`cartera:${id}`)?.monedas[0]?.patrimonio ?? '0' }))
  const tot = suma(pw.map((x) => x.p))
  let politica = D(0)
  for (const k of CLASES_RAIZ) {
    const obj = tot.isZero() ? D(0) : pw.reduce<DecimalValue>((s, x) => s.plus(D(x.p).times(perfilDe(x.c?.perfilId ?? '')?.objetivo[k] ?? '0')), D(0)).div(tot)
    const vc = lc?.clases[k]?.ventanas[VENTANA]
    const peso = vc ? D(vc[0]) : D(r.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0')
    const rentK = vc ? D(vc[1]) : peso.abs().lessThan('0.05') ? D(twr) : D(contrib[k] ?? '0').div(peso).times(100)
    politica = politica.plus(obj.times(rentK).div(100))
  }
  const asig = D(twr).minus(politica)
  const sel = D(exceso).minus(asig)
  return [
    { n: 'Asignación', v: pts(asig.toFixed(4)), x: asig.toFixed(4), neg: asig.isNegative(), total: false },
    { n: 'Selección', v: pts(sel.toFixed(4)), x: sel.toFixed(4), neg: sel.isNegative(), total: false },
    { n: 'Total', v: pts(exceso), x: exceso, neg: signo(exceso) < 0, total: true },
  ]
}

interface Agrupada {
  instrumentoId: string
  valor: DecimalValue
  peso: DecimalValue
  contrib: DecimalValue
  pesoProm: DecimalValue
  carteras: { carteraId: string; posicionId: string; valor: string; peso: string; rent: string | null }[]
}

/**
 * Instrumentos del alcance: valor y peso suman las posiciones de cada cartera; la contribución al alcance es la de la
 * posición en su cartera por el peso de la cartera en el alcance, y la rentabilidad, esa contribución sobre el peso
 * promedio del instrumento en el alcance.
 */
function agrupar(r: ResumenMoneda): Agrupada[] {
  const m = new Map<string, Agrupada>()
  for (const p of posicionesDe(r)) {
    const wc = pesoCartera(r, p.carteraId)
    const rt = linajeDe(p.id)?.rent[VENTANA]
    const g = m.get(p.instrumentoId) ?? { instrumentoId: p.instrumentoId, valor: D(0), peso: D(0), contrib: D(0), pesoProm: D(0), carteras: [] }
    g.valor = g.valor.plus(p.valor)
    g.peso = g.peso.plus(r.pesoPosicion[p.id] ?? '0')
    if (rt) {
      g.contrib = g.contrib.plus(D(rt[2]).times(wc).div(100))
      g.pesoProm = g.pesoProm.plus(D(rt[0]).times(wc).div(100))
    }
    g.carteras.push({ carteraId: p.carteraId, posicionId: p.id, valor: p.valor, peso: r.pesoPosicion[p.id] ?? '0', rent: rt ? rt[1] : null })
    m.set(p.instrumentoId, g)
  }
  return [...m.values()].sort((x, y) => y.valor.comparedTo(x.valor))
}

const cifraSin = (v: string, moneda: string): string => (moneda === 'CLP' ? cifra(v, moneda).replace(/ MM CLP$/, '') : monto(v, moneda))

function totalPos(valor: DecimalValue, peso: DecimalValue, contrib: DecimalValue, pesoProm: DecimalValue, moneda: string): TotalPosiciones {
  const rent = pesoProm.isZero() ? D(0) : contrib.div(pesoProm).times(100)
  return {
    valor: cifraSin(valor.toFixed(0), moneda),
    peso: porcentaje(peso.toFixed(4), 1),
    rent: porcentaje(rent.toFixed(4), 1, true),
    negRent: rent.isNegative(),
    contrib: numero(contrib.toFixed(4), 2, true),
    negContrib: contrib.isNegative(),
  }
}

function posicionesAlcance(r: ResumenMoneda, todas: boolean, twr: string | null): Pick<VistaCarteras['pos'], 'filas' | 'total' | 'subtotal' | 'otras' | 'totalFila'> {
  const gs = agrupar(r)
  const top = todas ? gs : gs.slice(0, 10)
  const filas: FilaPosicion[] = top.map((g, k) => {
    const i = instrumento(g.instrumentoId)
    const rent = g.pesoProm.isZero() ? null : g.contrib.div(g.pesoProm).times(100)
    const primera = g.carteras[0]
    return {
      instrumentoId: g.instrumentoId,
      k: k + 1,
      nombre: nombreInstrumento(g.instrumentoId),
      sub: `${i?.nemotecnico ?? i?.isin ?? g.instrumentoId} · ${etiquetaMoneda(i?.moneda ?? r.moneda)} · ${g.carteras.length > 1 ? plural(g.carteras.length, 'cartera', 'carteras') : `${custodio(posicionCustodio(primera?.posicionId))?.nombre ?? ''}${r.carterasIds.length > 1 ? ` · ${nombreCartera(primera?.carteraId ?? null)}` : ''}`}`,
      valor: cifraSin(g.valor.toFixed(0), r.moneda),
      peso: porcentaje(g.peso.toFixed(4), 1),
      rent: rent ? porcentaje(rent.toFixed(4), 1, true) : RAYA,
      negRent: rent?.isNegative() ?? false,
      contrib: numero(g.contrib.toFixed(4), 2, true),
      contribX: g.contrib.toFixed(4),
      negContrib: g.contrib.isNegative(),
    }
  })
  const sV = suma(top.map((g) => g.valor))
  const sW = suma(top.map((g) => g.peso))
  const sC = suma(top.map((g) => g.contrib))
  const sWa = suma(top.map((g) => g.pesoProm))
  const tV = suma(gs.map((g) => g.valor))
  const tW = suma(gs.map((g) => g.peso))
  // el total es la TWR del alcance: «Otras» lleva la diferencia, para que las contribuciones sumen la rentabilidad
  const tC = twr === null ? suma(gs.map((g) => g.contrib)) : D(twr)
  const tWa = suma(gs.map((g) => g.pesoProm))
  const otras = gs.length > top.length ? totalPos(tV.minus(sV), tW.minus(sW), tC.minus(sC), tWa.minus(sWa), r.moneda) : null
  return {
    filas,
    total: gs.length,
    subtotal: { etiqueta: todas ? `Subtotal de los ${gs.length} instrumentos` : `Subtotal de los ${top.length} mayores`, ...totalPos(sV, sW, sC, sWa, r.moneda) },
    otras,
    totalFila: { ...totalPos(D(r.patrimonio), D(100), tC, tWa, r.moneda), peso: '100,0 %', ...(twr === null ? {} : { rent: porcentaje(twr, 1, true), negRent: signo(twr) < 0 }) },
  }
}

const posicionCustodio = (posicionId: string | undefined): string => DATOS.posiciones.find((p) => p.id === posicionId)?.custodioId ?? ''

// ───────────────────────── panel de detalle (clase o instrumento) ─────────────────────────

export interface Detalle {
  tag: string
  miga: string
  titulo: string
  meta: string
  cols: [string, string, string, string]
  filas: { id: string; n: string; sub: string; c2: string; c3: string; c4: string; neg: boolean; carteraId: string }[]
  nota: string
  ficha: boolean
}

/** Una clase de activo: cada cartera frente a su rango (varias) o los instrumentos de la clase (una cartera). */
export function detalleClase(clave: string, clase: ClaseRaiz): Detalle | null {
  const a = alcancePorClave(clave)
  const r = a ? resumenPrincipal(a) : undefined
  if (!a || !r) return null
  const corte = mesCorto(DATOS.snapshot.corte)
  if (a.tipo === 'cartera' && a.id) {
    const gs = agrupar(r).filter((g) => instrumento(g.instrumentoId)?.clase === clase)
    return {
      tag: ETIQUETA_CLASE[clase],
      miga: ETIQUETA_CLASE[clase],
      titulo: `${ETIQUETA_CLASE[clase]} · ${a.nombre}`,
      meta: `Instrumentos de la clase al cierre de ${corte} · en lo que va del año`,
      cols: ['Instrumento', `Valor, ${r.moneda === 'CLP' ? 'MM CLP' : etiquetaMoneda(r.moneda)}`, 'Peso', 'Contribución'],
      filas: gs.map((g) => ({ id: g.instrumentoId, n: nombreInstrumento(g.instrumentoId), sub: `${instrumento(g.instrumentoId)?.nemotecnico ?? g.instrumentoId} · ${etiquetaMoneda(instrumento(g.instrumentoId)?.moneda ?? r.moneda)}`, c2: cifraSin(g.valor.toFixed(0), r.moneda), c3: porcentaje(g.peso.toFixed(4), 1), c4: numero(g.contrib.toFixed(4), 2, true), neg: g.contrib.isNegative(), carteraId: a.id! })),
      nota: gs.length ? 'Peso en la cartera y contribución a su rentabilidad del año.' : 'La cartera no tiene posiciones en esta clase al cierre.',
      ficha: false,
    }
  }
  const filas = r.carterasIds
    .map((id) => {
      const c = cartera(id)!
      const res = alcancePorClave(`cartera:${id}`)!.monedas[0]!
      const peso = res.asignacion.clase.find((l) => l.clave === clase)?.peso ?? '0'
      const rg = rangoPolitica(c.perfilId, clase) ?? null
      const dv = desvioRango(peso, rg)
      return { id, n: c.nombre, sub: `${c.codigo} · ${perfilDe(c.perfilId)?.nombre.toLowerCase() ?? ''}`, c2: porcentaje(peso, 1), c3: rangoTexto(rg), c4: signo(dv) === 0 ? 'dentro de rango' : pts(dv, 1), neg: signo(dv) !== 0, carteraId: id, dv: D(dv).abs() }
    })
    .sort((x, y) => y.dv.comparedTo(x.dv) || x.n.localeCompare(y.n, 'es'))
    .map((f) => ({ id: f.id, n: f.n, sub: f.sub, c2: f.c2, c3: f.c3, c4: f.c4, neg: f.neg, carteraId: f.carteraId }))
  return {
    tag: ETIQUETA_CLASE[clase],
    miga: ETIQUETA_CLASE[clase],
    titulo: `${ETIQUETA_CLASE[clase]} · por cartera`,
    meta: `Peso de la clase en cada cartera frente a su política · al cierre de ${corte}`,
    cols: ['Cartera', 'Peso', 'Política', 'Desvío'],
    filas,
    nota: 'Ordenadas por desvío. El rango sale del perfil de cada cartera.',
    ficha: false,
  }
}

/** Un instrumento: en qué carteras del alcance está, con su valor, peso y rentabilidad en cada una. */
export function detalleInstrumento(clave: string, instrumentoId: string): Detalle | null {
  const a = alcancePorClave(clave)
  const r = a ? resumenPrincipal(a) : undefined
  const g = r ? agrupar(r).find((x) => x.instrumentoId === instrumentoId) : undefined
  const i = instrumento(instrumentoId)
  if (!r || !g || !i) return null
  return {
    tag: i.nemotecnico ?? i.isin ?? i.id,
    miga: 'Posición',
    titulo: i.nombre,
    meta: `${i.nemotecnico ?? i.id} · ${etiquetaMoneda(i.moneda)} · ${ETIQUETA_CLASE[i.clase]} · ${porcentaje(g.peso.toFixed(4), 1)} del alcance · ${cifra(g.valor.toFixed(0), r.moneda)}`,
    cols: ['Cartera', `Valor, ${r.moneda === 'CLP' ? 'MM CLP' : etiquetaMoneda(r.moneda)}`, 'Peso', 'Rentabilidad'],
    filas: [...g.carteras]
      .sort((x, y) => compararDecimal(y.valor, x.valor))
      .map((c) => ({ id: c.posicionId, n: nombreCartera(c.carteraId), sub: `${cartera(c.carteraId)?.codigo ?? ''} · ${nombreCustodio(posicionCustodio(c.posicionId))}`, c2: cifraSin(c.valor, r.moneda), c3: porcentaje(c.peso, 1), c4: c.rent === null ? RAYA : porcentaje(c.rent, 1, true), neg: signo(c.rent) < 0, carteraId: c.carteraId })),
    nota: 'Rentabilidad del instrumento en cada cartera en lo que va del año; la diferencia entre carteras viene de las fechas de compra y de los flujos.',
    ficha: true,
  }
}

// ───────────────────────── mapa de política ─────────────────────────

export type OrdenMapa = 'aum' | 'out' | ClaseRaiz
export type DimFiltro = 'perfil' | 'custodio' | 'moneda' | 'politica'

export interface FiltrosMapa {
  perfil: string[]
  custodio: string[]
  moneda: string[]
  politica: 'todas' | 'con' | 'sin'
  q: string
}

export const FILTROS_VACIOS: FiltrosMapa = { perfil: [], custodio: [], moneda: [], politica: 'todas', q: '' }

export interface CeldaMapa {
  v: string
  d: string
  fuera: boolean
  tip: string
}

export interface FilaMapa {
  clave: string
  nombre: string
  sub: string
  mandato: string
  custodios: string
  aum: string
  celdas: CeldaMapa[]
  total: string
  totalOk: boolean
  desvios: string
  fuera: boolean
  familia: boolean
  hija: boolean
  abierta: boolean
  carteraId: string | null
}

interface BaseMapa {
  id: string
  nombre: string
  codigo: string
  familiaId: string
  perfilId: string
  moneda: string
  patrimonio: string
  pesos: Record<ClaseRaiz, string>
  custodios: string[]
  nFuera: number
  texto: string
}

const sinTildes = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

function baseMapa(clave: string): BaseMapa[] {
  const a = alcancePorClave(clave) ?? alcancePorClave('organizacion')!
  return carterasDe(a).map((c) => {
    const res = alcancePorClave(`cartera:${c.id}`)!.monedas[0]!
    const pesos = Object.fromEntries(CLASES_RAIZ.map((k) => [k, res.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0'])) as Record<ClaseRaiz, string>
    const custodios = res.porCustodio.map((x) => x.custodioId)
    const nFuera = CLASES_RAIZ.filter((k) => signo(desvioRango(pesos[k], rangoPolitica(c.perfilId, k) ?? null)) !== 0).length
    return {
      id: c.id,
      nombre: c.nombre,
      codigo: c.codigo,
      familiaId: c.familiaId,
      perfilId: c.perfilId,
      moneda: res.moneda,
      patrimonio: res.patrimonio,
      pesos,
      custodios,
      nFuera,
      texto: sinTildes([c.nombre, c.codigo, familia(c.familiaId)?.nombre ?? '', perfilDe(c.perfilId)?.nombre ?? '', res.moneda, ...custodios.map(nombreCustodio)].join(' ')),
    }
  })
}

function pasa(b: BaseMapa, f: FiltrosMapa, fav: ReadonlySet<string> | null, salvo?: DimFiltro): boolean {
  if (salvo !== 'perfil' && f.perfil.length && !f.perfil.includes(b.perfilId)) return false
  if (salvo !== 'custodio' && f.custodio.length && !b.custodios.some((c) => f.custodio.includes(c))) return false
  if (salvo !== 'moneda' && f.moneda.length && !f.moneda.includes(b.moneda)) return false
  if (salvo !== 'politica' && f.politica === 'con' && b.nFuera === 0) return false
  if (salvo !== 'politica' && f.politica === 'sin' && b.nFuera > 0) return false
  if (f.q.trim() && !b.texto.includes(sinTildes(f.q.trim()))) return false
  if (fav && !fav.has(b.id)) return false
  return true
}

/** Opciones del panel de filtros, con cuántas carteras entran en cada una (con los demás filtros del borrador). */
export function opcionesFiltro(clave: string, dim: DimFiltro, f: FiltrosMapa, fav: ReadonlySet<string> | null): { k: string; nombre: string; n: number }[] {
  const base = baseMapa(clave).filter((b) => pasa(b, f, fav, dim))
  const opts: { k: string; nombre: string; f: (b: BaseMapa) => boolean }[] =
    dim === 'perfil'
      ? DATOS.perfiles.map((p) => ({ k: p.id, nombre: p.nombre, f: (b) => b.perfilId === p.id }))
      : dim === 'custodio'
        ? DATOS.custodios.map((c) => ({ k: c.id, nombre: c.nombre, f: (b) => b.custodios.includes(c.id) }))
        : dim === 'moneda'
          ? ['CLP', 'USD'].map((m) => ({ k: m, nombre: m === 'CLP' ? 'Peso chileno (CLP)' : 'Dólar (USD)', f: (b) => b.moneda === m }))
          : [
              { k: 'todas', nombre: 'Todas', f: () => true },
              { k: 'con', nombre: 'Con desvíos', f: (b) => b.nFuera > 0 },
              { k: 'sin', nombre: 'Dentro de rango', f: (b) => b.nFuera === 0 },
            ]
  return opts.map((o) => ({ k: o.k, nombre: o.nombre, n: base.filter(o.f).length }))
}

export const nombreFiltro = (dim: DimFiltro, k: string): string =>
  dim === 'perfil' ? (perfilDe(k)?.nombre ?? k) : dim === 'custodio' ? nombreCustodio(k) : dim === 'moneda' ? k : k === 'con' ? 'Con desvíos' : k === 'sin' ? 'Dentro de rango' : 'Todas'

export interface OpcionesMapa {
  por: 'cartera' | 'familia'
  filtros: FiltrosMapa
  favoritas: ReadonlySet<string> | null
  orden: OrdenMapa
  todas: boolean
  abiertas: ReadonlySet<string>
}

export interface VistaMapa {
  filas: FilaMapa[]
  totales: FilaMapa[]
  base: number
  entran: number
  unidades: number
  mostradas: number
  todasOk: boolean
}

const TOPE = 8

const sinOrden = (u: FilaMapa): FilaMapa => ({
  clave: u.clave,
  nombre: u.nombre,
  sub: u.sub,
  mandato: u.mandato,
  custodios: u.custodios,
  aum: u.aum,
  celdas: u.celdas,
  total: u.total,
  totalOk: u.totalOk,
  desvios: u.desvios,
  fuera: u.fuera,
  familia: u.familia,
  hija: u.hija,
  abierta: u.abierta,
  carteraId: u.carteraId,
})

/** Celdas de una fila del mapa: peso de cada clase, desvío frente al rango y total. */
function celdasMapa(pesos: Record<ClaseRaiz, string>, rangos: Record<ClaseRaiz, { min: string; max: string } | null>): { celdas: CeldaMapa[]; nFuera: number; total: string; ok: boolean } {
  let n = 0
  const celdas = CLASES_RAIZ.map((k) => {
    const dv = desvioRango(pesos[k], rangos[k])
    if (signo(dv) !== 0) n++
    return { v: numero(pesos[k], 1), d: signo(dv) === 0 ? '' : numero(dv, 1, true), fuera: signo(dv) !== 0, tip: `${ETIQUETA_CLASE[k]}: ${numero(pesos[k], 1)} %${rangos[k] ? ` · política ${rangoTexto(rangos[k])}` : ''}` }
  })
  const total = suma(CLASES_RAIZ.map((k) => pesos[k]))
  return { celdas, nFuera: n, total: numero(total.toFixed(4), 1), ok: total.minus(100).abs().lessThan('0.05') }
}

/** Pesos de un conjunto de carteras de una moneda, ponderados por patrimonio y repartidos para sumar 100,0. */
function pesosConjunto(bs: readonly BaseMapa[]): Record<ClaseRaiz, string> {
  const tot = suma(bs.map((b) => b.patrimonio))
  const raw = CLASES_RAIZ.map((k) => (tot.isZero() ? D(0) : bs.reduce<DecimalValue>((s, b) => s.plus(D(b.patrimonio).times(b.pesos[k])), D(0)).div(tot)))
  // los derivados pueden pesar en negativo: quedan con su peso y el resto se reparte entre las clases positivas
  const negs = raw.map((x) => (x.isNegative() ? D(x.toFixed(1)) : D(0)))
  const rep = mayorResto(raw.map((x) => (x.isNegative() ? D(0) : x)), D(100).minus(suma(negs)))
  return Object.fromEntries(CLASES_RAIZ.map((k, i) => [k, raw[i]!.isNegative() ? negs[i]!.toFixed(1) : rep[i]!])) as Record<ClaseRaiz, string>
}

export function mapaPolitica(clave: string, o: OpcionesMapa): VistaMapa {
  const base = baseMapa(clave)
  const filtradas = base.filter((b) => pasa(b, o.filtros, o.favoritas))
  const rangosDe = (bs: readonly BaseMapa[], moneda: string): Record<ClaseRaiz, { min: string; max: string } | null> =>
    Object.fromEntries(CLASES_RAIZ.map((k) => [k, rangoPonderado(bs.map((b) => b.id), moneda, k)])) as Record<ClaseRaiz, { min: string; max: string } | null>
  const filaCartera = (b: BaseMapa, hija: boolean): FilaMapa & { orden: { aum: string; nFuera: number; pesos: Record<ClaseRaiz, string>; moneda: string } } => {
    const c = celdasMapa(b.pesos, rangosDe([b], b.moneda))
    return {
      clave: b.id,
      nombre: b.nombre,
      sub: b.codigo,
      mandato: perfilDe(b.perfilId)?.nombre ?? '',
      custodios: b.custodios.map(nombreCustodio).join(' · '),
      aum: cifraSin(b.patrimonio, b.moneda) + (b.moneda === 'CLP' ? '' : ` ${b.moneda}`),
      celdas: c.celdas,
      total: c.total,
      totalOk: c.ok,
      desvios: c.nFuera ? String(c.nFuera) : '·',
      fuera: c.nFuera > 0,
      familia: false,
      hija,
      abierta: false,
      carteraId: b.id,
      orden: { aum: b.patrimonio, nFuera: c.nFuera, pesos: b.pesos, moneda: b.moneda },
    }
  }
  type Unidad = ReturnType<typeof filaCartera> & { hijas: BaseMapa[] }
  let unidades: Unidad[]
  if (o.por === 'familia') {
    const grupos = new Map<string, BaseMapa[]>()
    for (const b of filtradas) {
      const k = `${b.familiaId}|${b.moneda}`
      grupos.set(k, [...(grupos.get(k) ?? []), b])
    }
    unidades = [...grupos.entries()].map(([k, bs]) => {
      if (bs.length === 1) return { ...filaCartera(bs[0]!, false), hijas: [] }
      const moneda = bs[0]!.moneda
      const fam = familia(bs[0]!.familiaId)
      const pa = alcancePorClave(`familia:${bs[0]!.familiaId}`)?.monedas.find((m) => m.moneda === moneda)
      const completa = pa && pa.carterasIds.length === bs.length
      const pesos = completa ? (Object.fromEntries(CLASES_RAIZ.map((c) => [c, pa.asignacion.clase.find((l) => l.clave === c)?.peso ?? '0'])) as Record<ClaseRaiz, string>) : pesosConjunto(bs)
      const pat = completa ? pa.patrimonio : suma(bs.map((b) => b.patrimonio)).toFixed(0)
      const c = celdasMapa(pesos, rangosDe(bs, moneda))
      const perfiles = [...new Set(bs.map((b) => perfilDe(b.perfilId)?.nombre.toLowerCase() ?? ''))]
      return {
        clave: k,
        nombre: fam?.nombre ?? k,
        sub: `${plural(bs.length, 'cartera', 'carteras')}${moneda === 'CLP' ? '' : ` en ${moneda}`}`,
        mandato: perfiles.join(' + '),
        custodios: [...new Set(bs.flatMap((b) => b.custodios))].map(nombreCustodio).join(' · '),
        aum: cifraSin(pat, moneda) + (moneda === 'CLP' ? '' : ` ${moneda}`),
        celdas: c.celdas,
        total: c.total,
        totalOk: c.ok,
        desvios: c.nFuera ? String(c.nFuera) : '·',
        fuera: c.nFuera > 0,
        familia: true,
        hija: false,
        abierta: o.abiertas.has(k),
        carteraId: null,
        orden: { aum: pat, nFuera: c.nFuera, pesos, moneda },
        hijas: [...bs].sort((x, y) => compararDecimal(y.patrimonio, x.patrimonio)),
      }
    })
  } else unidades = filtradas.map((b) => ({ ...filaCartera(b, false), hijas: [] }))

  unidades.sort((x, y) => {
    if (x.orden.moneda !== y.orden.moneda && o.orden === 'aum') return x.orden.moneda.localeCompare(y.orden.moneda)
    if (o.orden === 'out') return y.orden.nFuera - x.orden.nFuera || compararDecimal(y.orden.aum, x.orden.aum)
    if (o.orden !== 'aum') return compararDecimal(y.orden.pesos[o.orden], x.orden.pesos[o.orden]) || compararDecimal(y.orden.aum, x.orden.aum)
    return compararDecimal(y.orden.aum, x.orden.aum)
  })
  const visibles = o.todas ? unidades : unidades.slice(0, TOPE)
  const filas: FilaMapa[] = []
  for (const u of visibles) {
    filas.push(sinOrden(u))
    if (u.familia && u.abierta) for (const h of u.hijas) filas.push(sinOrden(filaCartera(h, true)))
  }
  const totales: FilaMapa[] = ['CLP', 'USD']
    .map((m) => filtradas.filter((b) => b.moneda === m))
    .filter((bs) => bs.length > 0)
    .map((bs) => {
      const moneda = bs[0]!.moneda
      const a = alcancePorClave(clave)
      const am = a?.monedas.find((x) => x.moneda === moneda)
      const completa = am && am.carterasIds.length === bs.length
      const pesos = completa ? (Object.fromEntries(CLASES_RAIZ.map((c) => [c, am.asignacion.clase.find((l) => l.clave === c)?.peso ?? '0'])) as Record<ClaseRaiz, string>) : pesosConjunto(bs)
      const pat = completa ? am.patrimonio : suma(bs.map((b) => b.patrimonio)).toFixed(0)
      const c = celdasMapa(pesos, rangosDe(bs, moneda))
      return {
        clave: `tot-${moneda}`,
        nombre: `Total de ${plural(bs.length, 'cartera', 'carteras')}${moneda === 'CLP' ? '' : ` en ${moneda}`}`,
        sub: 'ponderado',
        mandato: '',
        custodios: '',
        aum: cifraSin(pat, moneda) + (moneda === 'CLP' ? '' : ` ${moneda}`),
        celdas: c.celdas,
        total: c.total,
        totalOk: c.ok,
        desvios: c.nFuera ? String(c.nFuera) : '·',
        fuera: c.nFuera > 0,
        familia: false,
        hija: false,
        abierta: false,
        carteraId: null,
      }
    })
  return { filas, totales, base: base.length, entran: filtradas.length, unidades: unidades.length, mostradas: visibles.length, todasOk: filas.every((f) => f.totalOk) }
}

export const TOPE_MAPA = TOPE
