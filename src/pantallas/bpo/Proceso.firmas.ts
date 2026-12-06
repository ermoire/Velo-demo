// Proceso del día (BPO) · el bosque de los clientes: un resumen de los pasos del proceso por firma (completitud,
// casuísticas y pase a valorización), con lo que el equipo resolvió en la sesión. Puro sobre un DatosApex: lo usan
// el bosque (las 4 firmas, con datosDe) y las pruebas (que lo cruzan con Proceso.datos para la firma activa).
import { FIRMAS, claveGlobal, datosDe } from '@/datos/firmas'
import { estadoEfectivo } from '@/datos/cola-sesion'
import type { ResolucionCaso } from '@/comp/sesion'
import type { CuentaDia, DatosApex, EstadoItem, ItemCola } from '@/varenne/tipos'

/** Estados en que el turno es del equipo BPO (los demás esperan a otra persona o a la familia). */
export const ES_TURNO_BPO = new Set<EstadoItem>(['abierto', 'investigando', 'parcialmente_resuelto'])
export const ES_PEDIDO = (i: ItemCola): boolean => i.tipo === 'file_missing' || i.tipo === 'client_data_request'

export type Bucket = 'dir' | 'auto' | 'just' | 'no'

/** Resolución por código de la cola (ya filtrada a la firma). */
export type ResolPorCodigo = Readonly<Record<string, ResolucionCaso>>

export const estadoDe = (i: ItemCola, res: ResolPorCodigo): EstadoItem => estadoEfectivo(i.estado, res[i.codigo])

/** Ítems abiertos de una cuenta-día con lo resuelto en la sesión. */
export const abiertosCon = (d: DatosApex, cd: CuentaDia, res: ResolPorCodigo): ItemCola[] =>
  d.cola.filter((i) => cd.itemIds.includes(i.codigo) && estadoDe(i, res) !== 'resuelto')

export const incompletaEn = (d: DatosApex, cd: CuentaDia): boolean =>
  d.entregas.some((e) => e.cuentaId === cd.cuentaId && e.periodo === cd.corte.slice(0, 7) && e.recepcion === 'faltante')

/** Resultado del motor de ingesta para una cuenta-día (misma regla que el paso 4 de la pantalla). */
export function bucketDe(d: DatosApex, cd: CuentaDia, res: ResolPorCodigo): Bucket {
  if (incompletaEn(d, cd)) return 'no'
  const ab = abiertosCon(d, cd, res)
  const resueltoAqui = cd.itemIds.some((c) => res[c]?.modo === 'justificado')
  if (ab.length > 0) return 'no'
  if (!resueltoAqui && (cd.veredicto === 'DESCUADRA' || cd.veredicto === 'SIN_EVALUAR')) return 'no'
  if (cd.preciosRetenidos.length > 0) return 'auto'
  if (cd.veredicto === 'CUADRA_CON_TOQUE' || resueltoAqui) return 'just'
  return 'dir'
}

export interface ResumenProceso {
  cartolas: number
  completas: number
  /** Archivos faltantes del período (una fila por entrega). */
  incompletas: number
  casos: number
  porResolver: number
  esperando: number
  resueltosHoy: number
  pasan: number
  noPasan: number
  pasanIds: string[]
  solicitudes: number
}

export function resumenProceso(d: DatosApex, res: ResolPorCodigo = {}): ResumenProceso {
  const casos = d.cola.filter((i) => i.cuentaDia !== null && i.estado !== 'resuelto')
  const vivos = casos.filter((i) => estadoDe(i, res) !== 'resuelto')
  const buckets = d.cuentasDia.map((cd) => ({ id: cd.id, b: bucketDe(d, cd, res) }))
  const pasan = buckets.filter((x) => x.b !== 'no')
  return {
    cartolas: d.cuentasDia.length,
    completas: d.cuentasDia.filter((cd) => !incompletaEn(d, cd)).length,
    incompletas: d.cuentasDia.filter((cd) => incompletaEn(d, cd)).reduce((a, cd) => a + d.entregas.filter((e) => e.cuentaId === cd.cuentaId && e.periodo === cd.corte.slice(0, 7) && e.recepcion === 'faltante').length, 0),
    casos: casos.length,
    porResolver: vivos.filter((i) => ES_TURNO_BPO.has(estadoDe(i, res))).length,
    esperando: vivos.filter((i) => !ES_TURNO_BPO.has(estadoDe(i, res))).length,
    resueltosHoy: casos.length - vivos.length,
    pasan: pasan.length,
    noPasan: buckets.length - pasan.length,
    pasanIds: pasan.map((x) => x.id),
    solicitudes: d.cola.filter((i) => ES_PEDIDO(i) && i.estado !== 'resuelto').length,
  }
}

export interface ProcesoFirma extends ResumenProceso {
  id: string
  nombre: string
  perimetro: { singular: string; plural: string }
  familias: number
}

/** Una fila del bosque por firma; `todas` es el mapa global de la sesión (claves firmaId/código). */
export function procesoFirmas(ids: readonly string[], todas: Readonly<Record<string, ResolucionCaso>> = {}): ProcesoFirma[] {
  return ids.map((id) => {
    const f = FIRMAS.find((x) => x.id === id)
    const d = datosDe(id)
    const res: Record<string, ResolucionCaso> = {}
    for (const i of d.cola) {
      const r = todas[claveGlobal(id, i.codigo)]
      if (r) res[i.codigo] = r
    }
    return { id, nombre: f?.nombre ?? id, perimetro: f?.perimetro ?? { singular: 'familia', plural: 'familias' }, familias: d.familias.length, ...resumenProceso(d, res) }
  })
}
