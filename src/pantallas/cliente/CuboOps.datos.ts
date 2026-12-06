// Lecturas tipadas del cubo de operación: el cubo de renta fija (src/datos/extra/cubo.json, compartido con el de
// gerencia) y las métricas que este cubo agrega (src/datos/extra/cuboops.json, scripts/generar-cuboops.mjs). Solo se busca.
import type CuboJson from '@/datos/extra/cubo.json'
import type OpsJson from '@/datos/extra/cuboops.json'
import { extraActiva } from '@/datos/firma-activa'

// Extras de la firma activa (docs/DATOS-FIRMAS.md): mismo nombre y forma que los de Quillay.
const datos = await extraActiva<typeof CuboJson>('cubo')
const ops = await extraActiva<typeof OpsJson>('cuboops')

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

/** Métricas que el cubo de operación agrega a pedido («Posiciones» y «Duración, años»), por moneda, filas y corte. */
export interface MetricasCubo {
  /** Duración ponderada por valor de cada fila (clave de la fila), en años; null si la fila no tiene valor. */
  dur: Record<string, string | null>
  durTotal: string | null
  nTotal: number
}
const METRICAS = (
  ops as unknown as { metricas: Record<Moneda, Record<DimFila, Record<string, MetricasCubo>>> }
).metricas
export const metricasCubo = (cur: Moneda, rd: DimFila, corte: string): MetricasCubo =>
  METRICAS[cur][rd][corte] as MetricasCubo
