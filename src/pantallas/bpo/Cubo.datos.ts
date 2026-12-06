// Lecturas tipadas del cubo de renta fija del equipo BPO. Según el cliente elegido (selector «Cliente»):
//  · «Todos los clientes»: src/datos/extra/bpo/cubo.json (scripts/generar-cubo-bpo.mjs), las 4 firmas juntas con la
//    dimensión «Cliente» (firma) en filas o columnas y claves globales «firma/id».
//  · una firma: su cubo.json y cubo-metricas.json (extras de la firma).
// La pantalla solo busca, ordena y da formato: todas las cifras vienen calculadas por los generadores (decimal.js).
import universoJson from '@/datos/extra/bpo/cubo.json'
import { cargarExtra, extraEnCache } from '@/datos/firmas-carga'
import { FIRMAS } from '@/datos/firma-seleccion'
import { TODAS } from '@/datos/cliente-bpo'

export type Moneda = 'CLP' | 'USD'
export type DimFila = 'clase' | 'firma' | 'cliente' | 'cuenta' | 'instrumento'
export type DimCol = 'firma' | 'custodio' | 'moneda' | 'perfil' | 'concil'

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
interface MetricasCorte {
  n: number
  dur: string | null
  filas: Partial<Record<DimFila, (string | null)[]>>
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
  metricas?: Record<Moneda, Record<string, MetricasCorte>>
}

/** Fuente del cubo para un alcance (todas las firmas o una). La pantalla lee siempre a través de esto. */
export interface FuenteCubo {
  alcance: string
  universo: boolean
  corte: string
  runId: string
  periodos: Periodo[]
  periodo: (id: string) => Periodo
  /** Dimensiones de filas y columnas que el alcance ofrece («firma» solo con todos los clientes). */
  filasDisponibles: DimFila[]
  colsDisponibles: DimCol[]
  tiene: (rd: DimFila, cd: DimCol) => boolean
  cuboDe: (cur: Moneda, rd: DimFila, cd: DimCol) => CuboRenta
  resumenCorte: (cur: Moneda, corte: string) => { rfPct: string | null; custodioTop: { nombre: string; pct: string | null } }
  posicionCubo: (cur: Moneda, id: string) => { i: string; c: string; v: Record<string, string> }
  unidad: (cur: Moneda) => string
  metricas: (cur: Moneda, corte: string) => MetricasCorte
}

const fuente = (alcance: string, datos: DatosCubo, metricas: Record<Moneda, Record<string, MetricasCorte>>): FuenteCubo => {
  const universo = alcance === TODAS
  const filasDisponibles: DimFila[] = universo ? ['clase', 'firma', 'cliente', 'cuenta', 'instrumento'] : ['clase', 'cliente', 'cuenta', 'instrumento']
  const colsDisponibles: DimCol[] = universo ? ['firma', 'custodio', 'moneda', 'perfil', 'concil'] : ['custodio', 'moneda', 'perfil', 'concil']
  const tiene = (rd: DimFila, cd: DimCol) => !!datos.monedas.CLP.cubos[`${rd}|${cd}`]
  return {
    alcance,
    universo,
    corte: datos.corte,
    runId: datos.runId,
    periodos: datos.periodos,
    periodo: (id) => datos.periodos.find((p) => p.id === id) ?? (datos.periodos[0] as Periodo),
    filasDisponibles,
    colsDisponibles,
    tiene,
    cuboDe: (cur, rd, cd) => datos.monedas[cur].cubos[`${rd}|${cd}`] as CuboRenta,
    resumenCorte: (cur, corte) => datos.monedas[cur].porCorte[corte] ?? { rfPct: null, custodioTop: { nombre: '', pct: null } },
    posicionCubo: (cur, id) => datos.posiciones[cur][id] ?? { i: id, c: '', v: {} },
    unidad: (cur) => datos.monedas[cur].unidad,
    metricas: (cur, corte) => metricas[cur][corte] as MetricasCorte,
  }
}

const UNIVERSO = universoJson as unknown as DatosCubo

// Cubo y métricas de cada firma: se cargan una vez (un chunk por archivo) y se leen síncronos.
await Promise.all(FIRMAS.flatMap((f) => [cargarExtra(f.id, 'cubo'), cargarExtra(f.id, 'cubo-metricas')]))

const cache = new Map<string, FuenteCubo>()

/** Fuente del cubo para el cliente elegido en el selector BPO («todas» o un id de firma). */
export function fuenteCubo(alcance: string): FuenteCubo {
  const clave = FIRMAS.some((f) => f.id === alcance) ? alcance : TODAS
  const enCache = cache.get(clave)
  if (enCache) return enCache
  let f: FuenteCubo
  if (clave === TODAS) {
    f = fuente(TODAS, UNIVERSO, UNIVERSO.metricas as Record<Moneda, Record<string, MetricasCorte>>)
  } else {
    const datos = extraEnCache<DatosCubo>(clave, 'cubo') as DatosCubo
    const m = extraEnCache<{ monedas: Record<Moneda, Record<string, MetricasCorte>> }>(clave, 'cubo-metricas')
    f = fuente(clave, datos, (m as { monedas: Record<Moneda, Record<string, MetricasCorte>> }).monedas)
  }
  cache.set(clave, f)
  return f
}
