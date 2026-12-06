// Operación del cierre: lo que Quillay no trae y la operación necesita (meta y serie horaria de liberación, agenda,
// hitos, indicadores de mercado, saldos de caja por cuenta-día, plazos y propuestas de la cola, umbral de movimiento
// grande, estado de cada familia por día, repositorio de reglas de equivalencia).
// Única fuente: src/datos/extra/operacion.json, que escribe scripts/generar-operacion.mjs (determinista). Las cifras
// llegan calculadas; aquí solo se busca, se cuenta y se da formato.
import type OPERACION_JSON from '@/datos/extra/operacion.json'
import { extraActiva } from '@/datos/firma-activa'
import { DATOS, nombrePersona } from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, ItemCola, Veredicto } from '@/varenne/tipos'

// Extra de la firma activa (docs/DATOS-FIRMAS.md).
const OP = await extraActiva<typeof OPERACION_JSON>('operacion')

export interface PuntoLiberacion {
  hora: string
  liberadas: number
}
export interface MetaLiberacion {
  meta: number
  desde: string
  hasta: string
  registro: string
  necesariasAlRegistro: number
  serie: PuntoLiberacion[]
}
export interface EventoAgenda {
  hora: string
  titulo: string
  sub: string
  clave: boolean
}
export interface Hito {
  fecha: string
  titulo: string
  sub: string
}
export interface Indicador {
  id: string
  nombre: string
  sub: string
  decimales: number
  unidad: string
  valor: string
  variacion: string
  serie: string[]
}
export interface CajaCuentaDia {
  saldoCartola: string
  saldoLibro: string
  diferencia: string
  preliminar: boolean
  sinExplicar: string
  ajuste: { monto: string; causa: string } | null
  historial: string[]
  responsable: string
  liberadaA: string | null
  vence: string | null
}
export interface Propuesta {
  texto: string
  certeza: string
}
export interface ItemOperacion {
  vence: string
  propuesta: Propuesta | null
  importe: { monto: string; moneda: string } | null
  quedaSiSeAprueba: { monto: string; moneda: string } | null
  efectos: { instrumento: boolean; caja: boolean; comision: string } | null
  reglasCandidatas: string[] | null
}
export interface MovimientoOperacion {
  hash: string
  liquidacion: string
  precio: string | null
}
export interface ReglaEquivalencia {
  id: string
  custodioId: string
  clave: string
  descripcion: string
  canon: string
  signo: string
  instrumento: boolean
  caja: boolean
  comision: string
  precio: boolean
  vigenteDesde: string
  version: number
  hechos: number
  propuso: string
  aprobo: string
}

export const LIBERACION: MetaLiberacion = OP.liberacion
export const AGENDA: EventoAgenda[] = OP.agenda
export const HITOS: Hito[] = OP.hitos
export const MERCADO_PERIODO: string = OP.mercado.periodo
export const INDICADORES: Indicador[] = OP.mercado.indicadores
export const UMBRAL_GRANDE: Record<string, string> = OP.umbralGrande
export const PLAZO_RESPUESTA_DIAS: number = OP.plazoRespuestaDiasHabiles
export const REGLAS_EQUIVALENCIA: ReglaEquivalencia[] = OP.reglasEquivalencia

const CAJAS = OP.cuentasDia as Record<string, CajaCuentaDia>
const ITEMS = OP.items as Record<string, ItemOperacion>
const MOVS = OP.movimientos as Record<string, MovimientoOperacion>
const GRANDES = new Set<string>(OP.grandes)
const POR_DIA = OP.porDia as Record<string, Record<string, string[]>>
const FERIADOS = OP.feriados as Record<string, string>

// ───────────────────────── liberación ─────────────────────────

/** «42 a las 12:00». */
export const textoMeta = (): string => `${LIBERACION.meta} a las ${LIBERACION.hasta}`

/** «Vas sobre lo necesario: a las 09:40 llevas 34 y se necesitaban 18…». */
export function textoRitmo(liberadas: number): string {
  const { registro, necesariasAlRegistro: nec, meta, hasta } = LIBERACION
  const faltan = meta - liberadas
  const lado = liberadas >= nec ? 'Vas sobre lo necesario' : 'Vas bajo lo necesario'
  return `${lado}: a las ${registro} llevas ${liberadas} de ${meta} y se necesitaban ${nec} para llegar a ${meta} a las ${hasta}. ${faltan === 0 ? 'No queda ninguna por liberar.' : `Quedan ${faltan}, las que tienen ítems abiertos.`}`
}

// ───────────────────────── mercado ─────────────────────────

export const valorIndicador = (x: Indicador): string => `${numero(x.valor, x.decimales)}${x.unidad ? ` ${x.unidad}` : ''}`
/** Variación con signo: «+0,49 %» o «−1,38 %». Para tasas, en puntos: «0,00 pp». */
export const variacionIndicador = (x: Indicador): string => `${numero(x.variacion, 2, true)} %`

// ───────────────────────── cuentas-día ─────────────────────────

export const cajaDe = (cuentaDiaId: string): CajaCuentaDia | undefined => CAJAS[cuentaDiaId]

const montoCd = (valor: string, moneda: string, signo = false): string => `${numero(valor, decimalesDe(moneda), signo)} ${etiquetaMoneda(moneda)}`

/** Diferencia cartola − libro con signo y moneda. Quillay manda; si no la trae, la del cuadre preliminar. */
export function diferenciaCuentaDia(cd: CuentaDia): string {
  const v = cd.diferencia ?? CAJAS[cd.id]?.diferencia ?? '0'
  return montoCd(v, cd.moneda, true)
}
/** Igual que la anterior, con «(preliminar)» cuando la cuenta aún no se evalúa. */
export function diferenciaConEstado(cd: CuentaDia): string {
  const c = CAJAS[cd.id]
  return `${diferenciaCuentaDia(cd)}${c?.preliminar ? ' (preliminar)' : ''}`
}
export const saldoCartolaTexto = (cd: CuentaDia): string => montoCd(CAJAS[cd.id]?.saldoCartola ?? '0', cd.moneda)
export const saldoLibroTexto = (cd: CuentaDia): string => montoCd(CAJAS[cd.id]?.saldoLibro ?? '0', cd.moneda)
export const sinExplicarTexto = (cd: CuentaDia): string => montoCd(CAJAS[cd.id]?.sinExplicar ?? '0', cd.moneda, true)

/** Responsable de la cuenta-día: quien tiene el primer ítem asignado o, si no hay, el de la familia. */
export const responsableCuentaDia = (cd: CuentaDia): string => nombrePersona(CAJAS[cd.id]?.responsable ?? null)

/** «liberada 08:34» o «vence 11:00». */
export function horaCuentaDia(cd: CuentaDia): string {
  const c = CAJAS[cd.id]
  if (!c) return '—'
  return c.liberadaA ? `liberada ${c.liberadaA}` : `vence ${c.vence ?? LIBERACION.hasta}`
}
/** Solo la hora límite: «11:00» (o la de la meta si ya se liberó). */
export const venceCuentaDia = (cd: CuentaDia): string => CAJAS[cd.id]?.vence ?? LIBERACION.hasta

/** Causa del ajuste en las cuentas que cuadran con ajuste. */
export const causaAjuste = (cd: CuentaDia): string | null => CAJAS[cd.id]?.ajuste?.causa ?? null

const VEREDICTO_OK = new Set<string>(['CUADRA_SIN_TOQUE', 'CUADRA_CON_TOQUE', 'CON_RESIDUAL_ACEPTADO'])
/** Veredictos de los cinco cierres anteriores, del más antiguo al más reciente, con su fecha de cierre. */
export function historialCuentaDia(cd: CuentaDia): { corte: string; veredicto: Veredicto }[] {
  const h = CAJAS[cd.id]?.historial ?? []
  const cortes = DATOS.firma.cierres.slice(1, 1 + h.length).reverse()
  return h.map((v, k) => ({ corte: cortes[k] ?? '', veredicto: v as Veredicto }))
}
/** «No se repitió en los últimos 5 cierres» o «Sí · 1 de los últimos 5 cierres (31-08-2026)». */
export function seRepite(cd: CuentaDia): string {
  const h = historialCuentaDia(cd)
  const malos = h.filter((x) => !VEREDICTO_OK.has(x.veredicto))
  if (malos.length === 0) return `No se repitió en los últimos ${h.length} cierres`
  return `Sí · ${malos.length} de los últimos ${h.length} cierres (${malos.map((x) => fecha(x.corte)).join(', ')})`
}

// ───────────────────────── cola ─────────────────────────

export const itemOperacion = (codigo: string): ItemOperacion | undefined => ITEMS[codigo]
/** Propuesta de varenne: la de Quillay o, si no trae, la que preparó el equipo. */
export const propuestaDe = (i: ItemCola): Propuesta | null => i.propuesta ?? ITEMS[i.codigo]?.propuesta ?? null
export const textoPropuesta = (i: ItemCola): string => {
  const p = propuestaDe(i)
  return p ? `${p.texto} (certeza ${p.certeza})` : 'Sin propuesta: el caso se resuelve a mano.'
}
/** Plazo del ítem: «02-12-2026 09:10». */
export const venceItem = (i: ItemCola): string => {
  const v = ITEMS[i.codigo]?.vence
  return v ? fechaHora(v) : fechaHora(i.abiertoEn)
}
/** Fecha límite de respuesta de una pregunta a la familia: «04-12-2026». */
export const venceRespuesta = (codigo: string): string => {
  const v = ITEMS[codigo]?.vence
  return v ? fecha(v.slice(0, 10)) : '—'
}
/** Importe del ítem: el residual de Quillay o el importe asociado; con signo y moneda. */
export function importeItem(i: ItemCola): string {
  const m = i.residual ?? ITEMS[i.codigo]?.importe ?? null
  return m ? montoCd(m.monto, m.moneda, true) : 'No aplica'
}
export function quedaSiSeAprueba(i: ItemCola): string {
  const q = ITEMS[i.codigo]?.quedaSiSeAprueba
  return q ? montoCd(q.monto, q.moneda, true) : 'No aplica'
}

// ───────────────────────── movimientos ─────────────────────────

export const esGrande = (movId: string): boolean => GRANDES.has(movId)
export const textoUmbral = (moneda: string): string => montoCd(UMBRAL_GRANDE[moneda] ?? '0', moneda)
/** «20.000.000 CLP · 25.000,00 USD · 600,00 UF». */
export const textoUmbrales = (): string => Object.keys(UMBRAL_GRANDE).map(textoUmbral).join(' · ')
export const movimientoOperacion = (id: string): MovimientoOperacion | undefined => MOVS[id]
export const liquidacionDe = (id: string, fechaOperacion: string): string => MOVS[id]?.liquidacion ?? fechaOperacion
export const hashCorto = (id: string): string => {
  const h = MOVS[id]?.hash
  return h ? `${h.slice(0, 8)}…${h.slice(-4)}` : '—'
}

// ───────────────────────── estado por día del mes ─────────────────────────

/** Código del día: un estado de cliente, «corte» (lo da Quillay), «fds» o «feriado». */
export const estadoDelDia = (mes: string, familiaId: string, dia: number): string | undefined => POR_DIA[mes]?.[familiaId]?.[dia - 1]
export const feriadoDe = (iso: string): string | undefined => FERIADOS[iso]

// ───────────────────────── ingesta ─────────────────────────

const DURACION = OP.duracionControles as Record<string, string>
const FORMATO = OP.formatoArchivo as Record<string, string>
/** Duración de un paso de la ingesta: «recepcion» o un control («QC-03»). */
export const duracionPaso = (paso: string): string => DURACION[paso] ?? '1 s'
export const formatoArchivoDe = (custodioId: string): string => FORMATO[custodioId] ?? 'CSV'

// ───────────────────────── próximos 30 días ─────────────────────────

interface EventoCaja {
  fecha: string
  texto: string
  carteras: number
  moneda: string
  monto: string
}
const PROX = OP.proximos30 as { desde: string; hasta: string; eventos: EventoCaja[]; resumen: { moneda: string; entran: string; salen: string }[] }
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
/** CLP en millones con 1 decimal («+21,6 MM»); USD completo con 2 decimales («+41.698,53 USD»). */
const mm = (v: string, moneda: string, signo = false): string => {
  if (moneda !== 'CLP') return `${numero(v, 2, signo)} ${etiquetaMoneda(moneda)}`
  const neg = v.startsWith('-')
  const [ent = '0', fr = ''] = v.replace('-', '').split('.')
  const e = ent.padStart(7, '0')
  return `${numero(`${neg ? '-' : ''}${e.slice(0, -6)}.${e.slice(-6)}${fr}`, 1, signo)} MM`
}
export interface FilaProximo {
  d: string
  t: string
  v: string
  neg: boolean
}
/** Eventos de caja conocidos de los próximos 30 días, de toda la firma. Montos en MM de su moneda. */
export function proximos30(): { titulo: string; filas: FilaProximo[]; nota: string } {
  const res = PROX.resumen
    .filter((r) => !/^0*(\.0*)?$/.test(r.entran) || !/^0*(\.0*)?$/.test(r.salen))
    .map((r) => `en ${etiquetaMoneda(r.moneda)} entran ${mm(r.entran, r.moneda)} y salen ${mm(r.salen, r.moneda)}`)
  return {
    titulo: `Próximos 30 días: ${res.join('; ')}.`,
    filas: PROX.eventos.map((e) => ({
      d: `${Number(e.fecha.slice(8, 10))} ${MES_CORTO[Number(e.fecha.slice(5, 7)) - 1] ?? ''}`,
      t: `${e.texto} · ${e.carteras} ${e.carteras === 1 ? 'cartera' : 'carteras'} · ${etiquetaMoneda(e.moneda)}`,
      v: mm(e.monto, e.moneda, true),
      neg: e.monto.startsWith('-'),
    })),
    nota: `Del ${fecha(PROX.desde)} al ${fecha(PROX.hasta)}, toda la firma. Eventos conocidos por mandato, tabla de desarrollo y calendario de cada fondo · pesos en MM, dólares completos. No depende del período elegido.`,
  }
}
