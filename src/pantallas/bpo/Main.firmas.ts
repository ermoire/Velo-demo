// Mi día (BPO) · el bosque de los clientes que atiende el BPO (4 firmas) y su detalle: firma → familia → cuenta-día.
// Lee las 4 firmas con datosDe (no la firma activa) y la operación del cierre de cada una (extra «operacion»: meta y
// serie horaria de liberación, hitos). Cuenta y da formato; los importes se suman con decimal.js en
// src/datos/universo.ts (patrimonio). Lo que el equipo hizo en la sesión (RESOLUCIONES_CASO) se superpone aquí.
import { FIRMAS, cargarExtra, claveGlobal, datosDe } from '@/datos/firmas'
import { resumenFirma, totalUniverso, type ResumenFirma, type TotalUniverso } from '@/datos/universo'
import { estadoEfectivo } from '@/datos/cola-sesion'
import type { ResolucionCaso } from '@/comp/sesion'
import type { CuentaDia, DatosApex, EstadoItem, ItemCola, Veredicto } from '@/varenne/tipos'
import type OPERACION from '@/datos/extra/operacion.json'

type Operacion = typeof OPERACION
type Resoluciones = Readonly<Record<string, ResolucionCaso>>

/** Persona de la sesión en el BPO (el equipo es el mismo para las 4 firmas). */
export const SESION_BPO = 'P-01'

const OPS: ReadonlyMap<string, Operacion> = new Map(
  await Promise.all(FIRMAS.map(async (f) => [f.id, await cargarExtra<Operacion>(f.id, 'operacion')] as const)),
)
const opDe = (id: string): Operacion => {
  const o = OPS.get(id)
  if (!o) throw new Error(`Sin operación para la firma ${id}`)
  return o
}

const VEREDICTO: Record<Veredicto, string> = {
  CUADRA_SIN_TOQUE: 'Cuadra',
  CUADRA_CON_TOQUE: 'Cuadra con ajuste',
  CON_RESIDUAL_ACEPTADO: 'Residual aceptado',
  DESCUADRA: 'No cuadra',
  SIN_EVALUAR: 'Sin evaluar',
}
const ESTADO_CASO: Record<EstadoItem, [string, 'ok' | 'run' | 'warn' | 'err' | 'mut']> = {
  abierto: ['Por resolver', 'err'],
  investigando: ['En curso', 'run'],
  esperando_aprobacion: ['Espera aprobación', 'run'],
  esperando_cliente: ['Espera a la familia', 'mut'],
  parcialmente_resuelto: ['Parcial', 'warn'],
  resuelto: ['Resuelto', 'ok'],
  borrador: ['Borrador', 'mut'],
}
const ESPERA = new Set<EstadoItem>(['esperando_cliente', 'esperando_aprobacion'])
const MAPEO = new Set<ItemCola['tipo']>(['mapping_required', 'mapping_ambiguous'])

/** Estado efectivo de un ítem de la firma con las resoluciones de la sesión (claves firmaId/código). */
const efectivo = (firmaId: string, i: ItemCola, res: Resoluciones): EstadoItem =>
  estadoEfectivo(i.estado, res[claveGlobal(firmaId, i.codigo)])

export interface CasoDia {
  clave: string
  codigo: string
  titulo: string
  estado: string
  tono: string
}
export interface CuentaDiaFila {
  clave: string
  id: string
  cuenta: string
  cartera: string
  /** lib: sin casos abiertos · esp: todos sus casos esperan a otros · res: hay casos del equipo. */
  tab: 'lib' | 'esp' | 'res'
  estado: string
  tono: string
  veredicto: string
  casos: CasoDia[]
  faltaArchivo: string
}
export interface FamiliaDia {
  clave: string
  id: string
  nombre: string
  total: number
  liberadas: number
  enProceso: number
  abiertos: number
  faltantes: number
  cuentas: CuentaDiaFila[]
}
export interface DiaFirma {
  id: string
  nombre: string
  corto: string
  perimetro: { singular: string; plural: string }
  resumen: ResumenFirma
  cuentasDia: number
  liberadas: number
  enProceso: number
  /** Casos de la cola abiertos (sin resueltos ni borradores) con lo hecho en la sesión. */
  casosAbiertos: number
  esperanFirma: number
  mapeosTotal: number
  mapeosPendientes: number
  cuadran: number
  porRevisar: number
  custodiosSinArchivo: string[]
  meta: number
  necesarias: number
  registro: string
  desde: string
  hasta: string
  serie: { hora: string; liberadas: number }[]
  familias: FamiliaDia[]
}

const nombreCustodioDe = (d: DatosApex, id: string): string => d.custodios.find((c) => c.id === id)?.nombre ?? id
const cuadra = (v: Veredicto): boolean => v === 'CUADRA_SIN_TOQUE' || v === 'CUADRA_CON_TOQUE' || v === 'CON_RESIDUAL_ACEPTADO'

function filaCuentaDia(firmaId: string, d: DatosApex, cd: CuentaDia, res: Resoluciones): CuentaDiaFila {
  const items = d.cola.filter((i) => cd.itemIds.includes(i.codigo))
  const est = items.map((i) => ({ i, e: efectivo(firmaId, i, res) }))
  const ab = est.filter((x) => x.e !== 'resuelto')
  const tab: CuentaDiaFila['tab'] = ab.length === 0 ? 'lib' : ab.every((x) => ESPERA.has(x.e)) ? 'esp' : 'res'
  const cta = d.cuentas.find((c) => c.id === cd.cuentaId)
  const faltan = d.entregas.filter((e) => e.cuentaId === cd.cuentaId && e.periodo === d.firma.periodo && e.recepcion === 'faltante')
  return {
    clave: claveGlobal(firmaId, cd.id),
    id: cd.id,
    cuenta: cta ? `${nombreCustodioDe(d, cta.custodioId)} ${cta.referencia}` : cd.cuentaId,
    cartera: d.carteras.find((c) => c.id === cd.carteraId)?.nombre ?? cd.carteraId,
    tab,
    estado: tab === 'lib' ? 'Liberada' : tab === 'esp' ? 'Esperando a otros' : 'Por resolver',
    tono: tab === 'lib' ? 'ok' : tab === 'esp' ? 'mut' : 'err',
    veredicto: VEREDICTO[cd.veredicto],
    casos: est.map(({ i, e }) => ({ clave: claveGlobal(firmaId, i.codigo), codigo: i.codigo, titulo: i.titulo, estado: ESTADO_CASO[e][0], tono: ESTADO_CASO[e][1] })),
    faltaArchivo: faltan.length ? `Falta el archivo de ${faltan.map((e) => e.tipoArchivo).join(' y ')}` : '',
  }
}

/** Mi día de una firma: avance del cierre, cartolas, cola y sus familias con cada cuenta-día. */
export function diaFirma(id: string, res: Resoluciones = {}): DiaFirma {
  const f = FIRMAS.find((x) => x.id === id)
  if (!f) throw new Error(`Firma desconocida: ${id}`)
  const d = datosDe(id)
  const op = opDe(id)
  const filas = d.cuentasDia.map((cd) => filaCuentaDia(id, d, cd, res))
  const abiertos = d.cola.filter((i) => {
    const e = efectivo(id, i, res)
    return e !== 'resuelto' && e !== 'borrador'
  })
  const familias: FamiliaDia[] = d.familias
    .map((fa) => {
      const cs = filas.filter((_, k) => d.cuentasDia[k]?.familiaId === fa.id)
      const ctas = new Set(d.cuentas.filter((c) => c.familiaId === fa.id).map((c) => c.id))
      return {
        clave: claveGlobal(id, fa.id),
        id: fa.id,
        nombre: fa.nombre,
        total: cs.length,
        liberadas: cs.filter((c) => c.tab === 'lib').length,
        enProceso: cs.filter((c) => c.tab !== 'lib').length,
        abiertos: abiertos.filter((i) => i.familiaId === fa.id).length,
        faltantes: d.entregas.filter((e) => ctas.has(e.cuentaId) && e.periodo === d.firma.periodo && e.recepcion === 'faltante').length,
        cuentas: cs,
      }
    })
    .filter((x) => x.total > 0)
    .sort((a, b) => b.enProceso - a.enProceso || b.abiertos - a.abiertos || a.nombre.localeCompare(b.nombre, 'es'))
  const r = resumenFirma(id)
  const cuadranN = d.cuentasDia.filter((c) => cuadra(c.veredicto)).length
  const mapeos = d.cola.filter((i) => MAPEO.has(i.tipo))
  return {
    id,
    nombre: f.nombre,
    corto: f.corto,
    perimetro: f.perimetro,
    resumen: r,
    cuentasDia: d.cuentasDia.length,
    liberadas: filas.filter((c) => c.tab === 'lib').length,
    enProceso: filas.filter((c) => c.tab !== 'lib').length,
    casosAbiertos: abiertos.length,
    esperanFirma: abiertos.filter((i) => efectivo(id, i, res) === 'esperando_cliente').length,
    mapeosTotal: mapeos.length,
    mapeosPendientes: mapeos.filter((i) => efectivo(id, i, res) !== 'resuelto').length,
    cuadran: cuadranN,
    porRevisar: d.cuentasDia.length - cuadranN,
    custodiosSinArchivo: Array.from(new Set(d.entregas.filter((e) => e.periodo === d.firma.periodo && e.recepcion === 'faltante').map((e) => nombreCustodioDe(d, e.custodioId)))),
    meta: op.liberacion.meta,
    necesarias: op.liberacion.necesariasAlRegistro,
    registro: op.liberacion.registro,
    desde: op.liberacion.desde,
    hasta: op.liberacion.hasta,
    serie: op.liberacion.serie,
    familias,
  }
}

export interface DiaAgregado {
  firmas: DiaFirma[]
  total: TotalUniverso
  familias: number
  cuentasDia: number
  liberadas: number
  enProceso: number
  casosAbiertos: number
  esperanFirma: number
  mapeosTotal: number
  mapeosPendientes: number
  cuadran: number
  porRevisar: number
  custodiosSinArchivo: string[]
  meta: number
  necesarias: number
  registro: string
  desde: string
  hasta: string
  /** Liberadas acumuladas por hora, sumadas entre las firmas (las series comparten horas). */
  serie: { hora: string; liberadas: number }[]
}

/** Suma (conteos) de las firmas visibles. El patrimonio lo suma totalUniverso con decimal.js. */
export function diaAgregado(ids: readonly string[], res: Resoluciones = {}): DiaAgregado {
  const fs = ids.map((id) => diaFirma(id, res))
  const suma = (k: (x: DiaFirma) => number) => fs.reduce((a, x) => a + k(x), 0)
  const base = fs[0]
  const serie = (base?.serie ?? []).map((p, k) => ({
    hora: p.hora,
    liberadas: fs.reduce((a, x) => a + (x.serie[k]?.hora === p.hora ? x.serie[k].liberadas : 0), 0),
  }))
  return {
    firmas: fs,
    total: totalUniverso(fs.map((x) => x.resumen)),
    familias: suma((x) => x.resumen.familias),
    cuentasDia: suma((x) => x.cuentasDia),
    liberadas: suma((x) => x.liberadas),
    enProceso: suma((x) => x.enProceso),
    casosAbiertos: suma((x) => x.casosAbiertos),
    esperanFirma: suma((x) => x.esperanFirma),
    mapeosTotal: suma((x) => x.mapeosTotal),
    mapeosPendientes: suma((x) => x.mapeosPendientes),
    cuadran: suma((x) => x.cuadran),
    porRevisar: suma((x) => x.porRevisar),
    custodiosSinArchivo: Array.from(new Set(fs.flatMap((x) => x.custodiosSinArchivo))),
    meta: suma((x) => x.meta),
    necesarias: suma((x) => x.necesarias),
    registro: base?.registro ?? '',
    desde: base?.desde ?? '08:00',
    hasta: base?.hasta ?? '12:00',
    serie,
  }
}

/** «144 a las 12:00». */
export const textoMetaDe = (a: Pick<DiaAgregado, 'meta' | 'hasta'>): string => `${a.meta} a las ${a.hasta}`

/** Ritmo de liberación con la misma redacción de la operación (src/datos/operacion.ts · textoRitmo). */
export function textoRitmoDe(a: Pick<DiaAgregado, 'meta' | 'hasta' | 'registro' | 'necesarias' | 'liberadas'>): string {
  const faltan = a.meta - a.liberadas
  const lado = a.liberadas >= a.necesarias ? 'Vas sobre lo necesario' : 'Vas bajo lo necesario'
  return `${lado}: a las ${a.registro} llevas ${a.liberadas} de ${a.meta} y se necesitaban ${a.necesarias} para llegar a ${a.meta} a las ${a.hasta}. ${faltan <= 0 ? 'No queda ninguna por liberar.' : `Quedan ${faltan}, las que tienen ítems abiertos.`}`
}

/** Pantalla donde se trabaja cada tipo de caso de la cola. */
const DESTINO: Record<ItemCola['tipo'], { tg: string; href: string }> = {
  reconciliation_break: { tg: 'Conciliación', href: '/bpo/conciliacion' },
  mapping_required: { tg: 'Equivalencias', href: '/bpo/equivalencias' },
  mapping_ambiguous: { tg: 'Equivalencias', href: '/bpo/equivalencias' },
  price_stale_over_policy: { tg: 'QA', href: '/bpo/qa' },
  quality_control_failed: { tg: 'QA', href: '/bpo/qa' },
  valuation_blocked: { tg: 'QA', href: '/bpo/qa' },
  file_missing: { tg: 'Flujo', href: '/bpo/flujo' },
  client_question: { tg: 'Proceso', href: '/bpo/proceso' },
  client_data_request: { tg: 'Proceso', href: '/bpo/proceso' },
}

export interface PendienteDia {
  /** claveGlobal(firmaId, código): la misma clave de RESOLUCIONES_CASO. */
  clave: string
  firmaId: string
  firma: string
  codigo: string
  t: string
  s: string
  tg: string
  href: string
}

/**
 * Lo que varenne deja a la persona de la sesión: casos asignados y abiertos con cuenta-día, primero los que traen
 * propuesta. Con varias firmas, `porFirma` de cada una (el bosque primero); con una, hasta `soloUna`.
 */
export function pendientesDe(ids: readonly string[], porFirma = 2, soloUna = 5): PendienteDia[] {
  const n = ids.length > 1 ? porFirma : soloUna
  return ids.flatMap((id) => {
    const d = datosDe(id)
    const f = FIRMAS.find((x) => x.id === id)
    const items = opDe(id).items as Record<string, { propuesta?: unknown } | undefined>
    const tienePropuesta = (i: ItemCola) => i.propuesta !== null || !!items[i.codigo]?.propuesta
    return d.cola
      .filter((i) => i.asignadoA === SESION_BPO && i.estado !== 'resuelto' && i.cuentaDia !== null)
      .sort((a, b) => Number(tienePropuesta(b)) - Number(tienePropuesta(a)))
      .slice(0, n)
      .map((i) => ({
        clave: claveGlobal(id, i.codigo),
        firmaId: id,
        firma: f?.corto ?? id,
        codigo: i.codigo,
        t: i.titulo,
        s: `${d.familias.find((x) => x.id === i.familiaId)?.nombre ?? ''} · ${i.detalle}`,
        ...DESTINO[i.tipo],
      }))
  })
}

const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']

/** «12 familias», «20 clientes» o, con varias firmas, «72 familias y clientes»: sale de las firmas visibles. */
export function perimetroDe(ids: readonly string[]): string {
  const n = ids.reduce((a, id) => a + datosDe(id).familias.length, 0)
  const plurales = [...new Set(ids.map((id) => FIRMAS.find((f) => f.id === id)?.perimetro.plural ?? 'familias'))]
  return `${n} ${plurales.length === 1 ? plurales[0] : 'familias y clientes'}`
}

const NUM_PERIMETRO = /\d+ (familias|clientes)/

/** Hitos del cierre de las firmas visibles (las fechas son comunes); el envío de informes cuenta todas las familias. */
export function hitosDe(ids: readonly string[]): { d: string; m: string; iso: string; t: string; s: string }[] {
  const base = ids[0] ? opDe(ids[0]).hitos : []
  const per = perimetroDe(ids)
  return base.map((h) => ({
    d: h.fecha.slice(8, 10),
    m: MES_CORTO[Number(h.fecha.slice(5, 7)) - 1] ?? '',
    iso: h.fecha,
    t: h.titulo,
    s: h.sub.replace(NUM_PERIMETRO, per),
  }))
}

/** Agenda del día de las firmas visibles (las horas son comunes); los envíos cuentan las familias de esas firmas. */
export function agendaDe(ids: readonly string[]): { hora: string; titulo: string; sub: string; clave: boolean }[] {
  const base = ids[0] ? opDe(ids[0]).agenda : []
  const per = perimetroDe(ids)
  return base.map((e) => ({ ...e, sub: e.sub.replace(NUM_PERIMETRO, per) }))
}
