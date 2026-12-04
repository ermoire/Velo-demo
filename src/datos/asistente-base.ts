// Piezas comunes de Ask varenne: tipos, normalización de texto, rótulo de corte y armado de una respuesta.
import { fecha, mesCorto } from '@/varenne/formato'
import { Decimal } from '@/varenne/decimal'
import { compararDecimal } from '@/varenne/lectura'
import { CORTE } from './vistas'

export type Lado = 'cliente' | 'bpo'

export interface Respuesta {
  /** Párrafos o líneas de la respuesta. */
  lineas: string[]
  /** Dónde verlo; null solo cuando no se reconoció la pregunta. */
  enlace: { ruta: string; etiqueta: string } | null
  corte: string
  /** Bloques visuales opcionales. Cada cifra que muestran ya está en `lineas` (texto principal y accesible). */
  bloques?: Bloque[]
  /** Con bloques: cuántas líneas iniciales se leen sobre ellos; el resto queda en «Detalle en texto». */
  resumen?: number
}

// ───────────────────────── bloques visuales ─────────────────────────
// Solo presentación: las cifras llegan ya formateadas desde el JSON. La única aritmética es la PROPORCIÓN (0–1) que da el
// ancho de una barra o la altura de un punto, hecha con Decimal sobre cifras persistidas de UNA misma moneda.

export type Tono = 'ok' | 'aviso' | 'error' | 'neutro'
export interface Chip {
  texto: string
  tono: Tono
}
export interface Kpi {
  rotulo: string
  valor: string
  nota?: string
}
export interface FilaBarra {
  etiqueta: string
  valor: string
  /** Ancho 0–1 respecto de la mayor fila del bloque (o del 100 % si son pesos). */
  proporcion: number
  /** Valor bajo cero (barras divergentes). */
  negativo?: boolean
  /** Peso objetivo 0–1 (marca vertical) y su texto. */
  objetivo?: number
  objetivoTexto?: string
}
export interface PuntoGrafico {
  fecha: string
  valor: string
  /** Altura 0–1 entre el mínimo y el máximo de la serie. */
  y: number
}

export type Bloque =
  | { tipo: 'kpis'; items: Kpi[] }
  | { tipo: 'barras'; titulo: string; filas: FilaBarra[]; divergente?: boolean; nota?: string }
  | { tipo: 'serie'; titulo: string; puntos: PuntoGrafico[] }
  | { tipo: 'tabla'; titulo: string; columnas: string[]; filas: string[][]; derecha?: number[] }
  | { tipo: 'estado'; titulo?: string; chips: Chip[] }
  | { tipo: 'progreso'; rotulo: string; valor: string; proporcion: number }
  | { tipo: 'lista'; titulo?: string; items: { texto: string; detalle?: string; chips: Chip[] }[] }

const acotar = (d: InstanceType<typeof Decimal>): number => Math.min(1, Math.max(0, d.toDecimalPlaces(4).toNumber()))

/** |valor| / |max| en 0–1 (Decimal). Max cero → 0. */
export function proporcion(valor: string, max: string): number {
  const m = new Decimal(max).abs()
  return m.isZero() ? 0 : acotar(new Decimal(valor).abs().div(m))
}
/** Peso persistido en % («44.2») → 0–1. */
export const proporcionPeso = (peso: string): number => acotar(new Decimal(peso).div(100))
/** Conteo «a de b» → 0–1. */
export const proporcionConteo = (a: number, b: number): number => (b <= 0 ? 0 : acotar(new Decimal(a).div(b)))
/** Mayor |valor| de una lista de importes de la misma moneda. */
export const mayorAbs = (vs: readonly string[]): string =>
  vs.map((v) => new Decimal(v).abs().toString()).reduce((m, v) => (compararDecimal(v, m) > 0 ? v : m), '0')

/** Serie persistida → puntos normalizados; `fmt` da el texto de cada valor. */
export function serieGrafico(titulo: string, xs: readonly { fecha: string; valor: string }[], fmt: (v: string) => string): Bloque | null {
  if (xs.length < 2) return null
  const ds = xs.map((x) => new Decimal(x.valor))
  const min = Decimal.min(...ds)
  const rango = Decimal.max(...ds).minus(min)
  return {
    tipo: 'serie',
    titulo,
    puntos: xs.map((x, i) => ({ fecha: mesCorto(x.fecha), valor: fmt(x.valor), y: rango.isZero() ? 0.5 : acotar(ds[i]!.minus(min).div(rango)) })),
  }
}
export const chipsCuadre = (ok: number, no: number, sinEvaluar: number): Chip[] => [
  { texto: `${ok} cuadran`, tono: 'ok' },
  { texto: `${no} no cuadran`, tono: no > 0 ? 'error' : 'neutro' },
  { texto: `${sinEvaluar} sin evaluar`, tono: sinEvaluar > 0 ? 'aviso' : 'neutro' },
]
export const chipsEntregas = (aTiempo: number, tarde: number, faltan: number): Chip[] => [
  { texto: `${aTiempo} a tiempo`, tono: 'ok' },
  { texto: `${tarde} con retraso`, tono: tarde > 0 ? 'aviso' : 'neutro' },
  { texto: `${faltan} sin llegar`, tono: faltan > 0 ? 'error' : 'neutro' },
]

/** Texto equivalente de una serie, para `lineas`: «de X (dic 2025) a Y (nov 2026)». */
export function textoSerie(b: Bloque | null): string {
  if (b?.tipo !== 'serie') return ''
  const a = b.puntos[0]!
  const z = b.puntos[b.puntos.length - 1]!
  return `${b.titulo}: de ${a.valor} (${a.fecha}) a ${z.valor} (${z.fecha}).`
}

export const ROTULO_CORTE = `corte ${fecha(CORTE)}`

/** Minúsculas, sin acentos ni signos: «¿Cuántas?» → «cuantas». */
export const normalizar = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9•\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Quita las marcas «(ejemplo)» / «de ejemplo» que traen algunos textos del JSON: el panel no las muestra. */
export const limpiar = (s: string): string =>
  s
    .replace(/\s*·\s*datos? de ejemplo/gi, '')
    .replace(/\s*\((de )?ejemplo\)/gi, '')
    .replace(/ de ejemplo\b/gi, '')
    .replace(/\s{2,}/g, ' ')

export const r = (lineas: string[], ruta: string, etiqueta: string, bloques: (Bloque | null)[] = [], resumen = 1): Respuesta => {
  const bs = bloques.filter((b): b is Bloque => b !== null)
  return {
    lineas: lineas.filter((l) => l !== '').map(limpiar),
    enlace: { ruta, etiqueta },
    corte: ROTULO_CORTE,
    ...(bs.length ? { bloques: bs, resumen } : {}),
  }
}
