// Lecturas tipadas del cubo de renta fija (src/datos/extra/cubo.json). Dato de ejemplo propio de la pantalla,
// derivado por script de las posiciones de Quillay Patrimonial: la pantalla solo busca, ordena y da formato.
import datos from '@/datos/extra/cubo.json'
import metricas from '@/datos/extra/cubo-metricas.json'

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
      porCorte: Record<string, { rfPct: string | null; custodioTop: { nombre: string; pct: string | null } }>
      cubos: Record<string, CuboRenta>
    }
  >
  posiciones: Record<Moneda, Record<string, { i: string; c: string; v: Record<string, string> }>>
}

export const CUBO = datos as unknown as DatosCubo
export const PERIODOS = CUBO.periodos
export const periodo = (id: string): Periodo => PERIODOS.find((p) => p.id === id) ?? (PERIODOS[0] as Periodo)
export const cuboDe = (cur: Moneda, rd: DimFila, cd: DimCol): CuboRenta =>
  CUBO.monedas[cur].cubos[`${rd}|${cd}`] as CuboRenta
export const resumenCorte = (cur: Moneda, corte: string) => CUBO.monedas[cur].porCorte[corte]
export const posicionCubo = (cur: Moneda, id: string) => CUBO.posiciones[cur][id]
export const UNIDAD = (cur: Moneda): string => CUBO.monedas[cur].unidad

// Métricas agregables («Agregar métrica»): src/datos/extra/cubo-metricas.json (scripts/generar-cubo-metricas.mjs).
interface MetricasCorte {
  n: number
  dur: string | null
  filas: Record<DimFila, (string | null)[]>
}
const METRICAS = metricas as unknown as { monedas: Record<Moneda, Record<string, MetricasCorte>> }
export const metricasCubo = (cur: Moneda, corte: string): MetricasCorte =>
  METRICAS.monedas[cur][corte] as MetricasCorte
