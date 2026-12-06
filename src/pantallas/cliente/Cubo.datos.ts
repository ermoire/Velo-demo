// Lecturas tipadas del cubo de renta fija de la firma activa (extra «cubo»: src/datos/extra/cubo.json en Quillay,
// src/datos/extra/firmas/<ID>/cubo.json en las demás), derivado por script de sus posiciones: aquí solo se busca, se
// ordena y se da formato (docs/DATOS-FIRMAS.md).
import type CuboJson from '@/datos/extra/cubo.json'
import type MercadoJson from '@/datos/extra/activos-mercado.json'
import firma, { extraActiva } from '@/datos/firma-activa'

const datos = await extraActiva<typeof CuboJson>('cubo')
const mercado = await extraActiva<typeof MercadoJson>('activos-mercado')
import { Decimal, type DecimalValue } from '@/varenne/decimal'

export type Moneda = 'CLP' | 'USD'
export type DimFila = 'clase' | 'cliente' | 'cuenta' | 'instrumento'
export type DimCol = 'custodio' | 'moneda' | 'perfil' | 'concil'

export interface Periodo {
  id: string
  nombre: string
  rango: string
  desde: string
  hasta: string
  ref: string
  varEt: string
  cuando: string
}
interface Magnitud {
  v: string
  n: number
  p: string | null
}
export interface TablaCorte {
  gran: string
  celdas: Magnitud[][]
  filas: Magnitud[]
  cols: Magnitud[]
}
export interface TablaVar {
  celdas: (string | null)[][]
  filas: (string | null)[]
  cols: (string | null)[]
  gran: string | null
}
export interface Detalle {
  pRow: string | null
  comp: [string, string | null][]
  ids: string[]
  resto: { n: number; v: string } | null
}
export interface CuboRenta {
  cols: { k: string; l: string }[]
  filas: { k: string; l: string; corto: string; sqlw: string }[]
  porCorte: Record<string, TablaCorte>
  vars: Record<string, TablaVar>
  detalle: Record<string, (Detalle | null)[][]>
}
interface DatosCubo {
  rotulo: string
  corte: string
  runId: string
  periodos: Periodo[]
  cortes: string[]
  monedas: Record<
    Moneda,
    {
      unidad: string
      porCorte: Record<
        string,
        { rfPct: string | null; custodioTop: { nombre: string; pct: string | null } }
      >
      cubos: Record<string, CuboRenta>
    }
  >
  posiciones: Record<Moneda, Record<string, { i: string; c: string; v: Record<string, string> }>>
}

export const CUBO = datos as unknown as DatosCubo
export const PERIODOS = CUBO.periodos
export const periodo = (id: string): Periodo =>
  PERIODOS.find((p) => p.id === id) ?? (PERIODOS[0] as Periodo)
export const cuboDe = (cur: Moneda, rd: DimFila, cd: DimCol): CuboRenta =>
  CUBO.monedas[cur].cubos[`${rd}|${cd}`] as CuboRenta
export const resumenCorte = (cur: Moneda, corte: string) => CUBO.monedas[cur].porCorte[corte]
export const posicionCubo = (cur: Moneda, id: string) => CUBO.posiciones[cur][id]
export const UNIDAD = (cur: Moneda): string => CUBO.monedas[cur].unidad

// Duración por fila del cubo: promedio de la duración de cada instrumento (src/datos/extra/activos-mercado.json)
// ponderado por el valor de la posición al corte. Las posiciones salen de la firma activa; los valores, del mismo cubo.
interface PosQ {
  id: string
  cuentaId: string
  instrumentoId: string
  clase: string
  monedaBase: string
}
const Q = firma as unknown as {
  posiciones: PosQ[]
  instrumentos: { id: string; tipo: string }[]
  cuentas: { id: string; familiaId: string }[]
}
const TIPO = new Map(Q.instrumentos.map((i) => [i.id, i.tipo]))
const FAMILIA = new Map(Q.cuentas.map((c) => [c.id, c.familiaId]))
const DURACION = (mercado as unknown as { instrumentos: Record<string, { duracion?: string }> })
  .instrumentos

const claveFila = (rd: DimFila, p: PosQ): string =>
  rd === 'clase'
    ? (TIPO.get(p.instrumentoId) ?? '')
    : rd === 'cliente'
      ? (FAMILIA.get(p.cuentaId) ?? '')
      : rd === 'cuenta'
        ? p.cuentaId
        : p.instrumentoId

interface Acum {
  vd: DecimalValue
  v: DecimalValue
}
const promedio = (a: Acum | undefined): string | null =>
  a && a.v.gt(0) ? a.vd.div(a.v).toString() : null

/** Duración en años (texto decimal) de cada fila del cubo y del total, al corte dado. */
export function duracionesCubo(
  cur: Moneda,
  rd: DimFila,
  cd: DimCol,
  corte: string,
): { filas: (string | null)[]; total: string | null } {
  const cubo = cuboDe(cur, rd, cd)
  const claves = new Set(cubo.filas.map((f) => f.k))
  const porFila = new Map<string, Acum>()
  const total: Acum = { vd: new Decimal(0), v: new Decimal(0) }
  for (const p of Q.posiciones) {
    if (p.clase !== 'renta_fija' || p.monedaBase !== cur) continue
    const val = CUBO.posiciones[cur][p.id]?.v[corte]
    const dur = DURACION[p.instrumentoId]?.duracion
    if (!val || !dur) continue
    const v = new Decimal(val)
    const vd = v.times(dur)
    const k0 = claveFila(rd, p)
    const k = claves.has(k0) ? k0 : 'otros'
    const a = porFila.get(k) ?? { vd: new Decimal(0), v: new Decimal(0) }
    porFila.set(k, { vd: a.vd.plus(vd), v: a.v.plus(v) })
    total.vd = total.vd.plus(vd)
    total.v = total.v.plus(v)
  }
  return { filas: cubo.filas.map((f) => promedio(porFila.get(f.k))), total: promedio(total) }
}
