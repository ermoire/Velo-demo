// Mi día (BPO) · lecturas de Quillay Patrimonial. Solo busca, filtra, cuenta y da formato; no suma importes ni
// convierte monedas. Lo que el JSON no trae (hitos con hora, agenda, serie horaria de liberaciones, índices de mercado)
// queda en «Sin dato».
import { DATOS, cartera, nombreCustodio, nombreFamilia, nombrePersona, persona } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, decimalesDe, numero } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'
import { modeloCaso } from '@/datos/vistas-cartola-bpo'
import { conteoCuadre } from '@/datos/vistas-bpo'
import type { CuentaDia, EstadoItem, ItemCola } from '@/varenne/tipos'

export const SESION = 'P-01'
export const NOMBRE_SESION: string = persona(SESION)?.nombre ?? SIN_DATO
export const CORTE: string = DATOS.firma.corte

type Tono = 'ok' | 'warn' | 'err' | 'run' | ''

export interface FilaCartola {
  id: string
  dia: string
  diaSub: string
  tab: 'res' | 'esp' | 'lib'
  p: number
  acc: string
  cust: string
  cli: string
  port: string
  pipe: Tono[]
  j: string
  q: string
  v: string
  vCls: string
  who: string
  mine: boolean
}

export interface FilaCola {
  tipo: string
  t: string
  r: string
  cid: string
  m: string
  st: string
  sc: Tono
  who: string
  mine: boolean
}

export interface Accion {
  cid: string
  /** Pantalla donde se trabaja el caso, según su tipo. */
  destino: { tg: string; href: string }
  t: string
  d: string
  why: string[]
  ba: { k: string; v: string }[]
  cli: string
  v: string
}

export interface Cerrado {
  cid: string
  t: string
  cli: string
  s: string
}

const TRAMO_A_TONO: Record<string, Tono> = { done: 'ok', run: 'run', warn: 'warn', err: 'err', todo: '' }
const ESTADO_ITEM: Record<EstadoItem, [string, Tono]> = {
  abierto: ['Abierto', 'err'],
  investigando: ['En curso', 'run'],
  esperando_aprobacion: ['Propuesta', 'run'],
  esperando_cliente: ['Esperando cliente', 'warn'],
  parcialmente_resuelto: ['Parcial', 'warn'],
  resuelto: ['Resuelto', 'ok'],
  borrador: ['Borrador', ''],
}
const ESPERA = new Set<EstadoItem>(['esperando_cliente', 'esperando_aprobacion'])

const quien = (id: string | null): string => (id === SESION ? 'Tú' : nombrePersona(id))
const itemsDe = (cd: CuentaDia): ItemCola[] => DATOS.cola.filter((i) => cd.itemIds.includes(i.codigo))
const abiertos = (xs: ItemCola[]): ItemCola[] => xs.filter((i) => i.estado !== 'resuelto')

function importe(m: { monto: string; moneda: string }): string {
  return `${numero(m.monto, decimalesDe(m.moneda), true)} ${etiquetaMoneda(m.moneda)}`
}

function filaDe(cd: CuentaDia): FilaCartola {
  const mc = modeloCaso(cd)
  const items = itemsDe(cd)
  const ab = abiertos(items)
  const tab: FilaCartola['tab'] = ab.length === 0 ? 'lib' : ab.every((i) => ESPERA.has(i.estado)) ? 'esp' : 'res'
  const dif =
    cd.diferencia === null
      ? cd.veredicto === 'DESCUADRA'
        ? SIN_DATO
        : 'Sin diferencia'
      : importe({ monto: cd.diferencia, moneda: cd.moneda })
  const propuestas = ab.filter((i) => i.propuesta !== null).length
  return {
    id: cd.id,
    dia: fecha(cd.corte),
    diaSub: 'corte del ejemplo',
    tab,
    p: mc.prio,
    acc: mc.acc,
    cust: nombreCustodio(cd.custodioId),
    cli: mc.cli,
    port: mc.port,
    pipe: mc.stages.map((s) => TRAMO_A_TONO[s.cls] ?? ''),
    j:
      ab.length === 0
        ? 'sin ítems abiertos'
        : `${ab.length} ${ab.length === 1 ? 'ítem abierto' : 'ítems abiertos'}${propuestas ? ` · ${propuestas} con propuesta` : ''}`,
    q: dif,
    v: SIN_DATO,
    vCls: dif.startsWith('−') ? 'neg' : '',
    who: ab.length ? quien(ab.find((i) => i.asignadoA !== null)?.asignadoA ?? null) : '—',
    mine: items.some((i) => i.asignadoA === SESION),
  }
}

export const CARTOLAS: FilaCartola[] = [...DATOS.cuentasDia]
  .map(filaDe)
  .sort((a, b) => Number(a.tab === 'lib') - Number(b.tab === 'lib') || a.p - b.p)

export const COLA: FilaCola[] = DATOS.cola
  .filter((i) => i.ownerSide === 'bpo' && i.estado !== 'resuelto')
  .map((i) => ({
    tipo: i.clase,
    t: i.titulo,
    r: `${i.codigo} · ${i.causa}`,
    cid: i.cuentaDia ?? '',
    m: i.residual ? importe(i.residual) : '',
    st: ESTADO_ITEM[i.estado][0],
    sc: ESTADO_ITEM[i.estado][1],
    who: quien(i.asignadoA),
    mine: i.asignadoA === SESION,
  }))

/** Pantalla donde se trabaja cada tipo de caso de la cola. */
const DESTINO: Record<ItemCola['tipo'], { tg: string; href: string }> = {
  reconciliation_break: { tg: 'Conciliación', href: '/bpo/conciliacion' },
  mapping_required: { tg: 'Equivalencias', href: '/bpo/equivalencias' },
  mapping_ambiguous: { tg: 'Equivalencias', href: '/bpo/equivalencias' },
  price_stale_over_policy: { tg: 'QA', href: '/bpo/qa' },
  quality_control_failed: { tg: 'QA', href: '/bpo/qa' },
  valuation_blocked: { tg: 'QA', href: '/bpo/qa' },
  file_missing: { tg: 'Flujo', href: '/bpo/flujo' },
  client_question: { tg: 'Preguntas', href: '/bpo/proceso' },
  client_data_request: { tg: 'Preguntas', href: '/bpo/proceso' },
}
export const destinoDe = (tipo: ItemCola['tipo']): { tg: string; href: string } => DESTINO[tipo]

const accionDe = (i: ItemCola): Accion => ({
  cid: i.cuentaDia ?? '',
  destino: destinoDe(i.tipo),
  t: i.titulo,
  d: i.detalle,
  why: [
    `${nombreFamilia(i.familiaId)} · ${cartera(i.carteraId ?? '')?.codigo ?? SIN_DATO}`,
    `Cola ${i.codigo}`,
    i.residual ? `Residual ${importe(i.residual)}` : 'Sin residual informado',
    i.propuesta ? 'Propuesta lista' : 'Sin propuesta',
  ],
  ba: [
    { k: 'Propuesta de varenne', v: i.propuesta?.texto ?? SIN_DATO },
    { k: 'Certeza', v: i.propuesta?.certeza ?? SIN_DATO },
    { k: 'Estado', v: ESTADO_ITEM[i.estado][0] },
  ],
  cli: nombreFamilia(i.familiaId),
  v: SIN_DATO,
})

/** Siguiente mejor acción: ítems abiertos de la persona de la sesión, primero los que traen propuesta. */
export const ACCIONES: Accion[] = DATOS.cola
  .filter((i) => i.asignadoA === SESION && i.estado !== 'resuelto' && i.cuentaDia !== null)
  .sort((a, b) => Number(b.propuesta !== null) - Number(a.propuesta !== null))
  .map(accionDe)

export const CERRADOS: Cerrado[] = DATOS.cola
  .filter((i) => i.estado === 'resuelto')
  .map((i) => ({ cid: i.cuentaDia ?? '', t: `Se resolvió «${i.titulo}».`, cli: nombreFamilia(i.familiaId), s: `${i.codigo} · cerrado` }))

export interface AvanceCliente {
  n: string
  liberadas: number
  enProceso: number
  total: number
}

/** Avance por familia: cuentas-día del corte (se cuentan, no se suman importes). */
export const AVANCE: AvanceCliente[] = Array.from(new Set(DATOS.cuentasDia.map((c) => c.familiaId)))
  .map((fid) => {
    const xs = DATOS.cuentasDia.filter((c) => c.familiaId === fid)
    return {
      n: nombreFamilia(fid),
      liberadas: xs.filter((c) => abiertos(itemsDe(c)).length === 0).length,
      enProceso: xs.filter((c) => abiertos(itemsDe(c)).length > 0).length,
      total: xs.length,
    }
  })
  .filter((x) => x.total > 0)

export const TOTAL_CUENTAS = DATOS.cuentasDia.length
export const LIBERADAS = CARTOLAS.filter((c) => c.tab === 'lib').length
export const FAMILIAS_DEL_CORTE = new Set(DATOS.cuentasDia.map((c) => c.familiaId)).size
export const RECIBIDAS = DATOS.entregas.filter((e) => e.recepcion === 'a_tiempo' || e.recepcion === 'tarde').length
export const ESPERADAS = DATOS.entregas.length
export const SIN_RECIBIR = DATOS.entregas.filter((e) => e.recepcion === 'faltante')
export const MAPEOS_PENDIENTES = DATOS.cola.filter(
  (i) => (i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous') && i.estado !== 'resuelto',
).length
export const CUSTODIOS_SIN_ARCHIVO: string = Array.from(new Set(SIN_RECIBIR.map((e) => nombreCustodio(e.custodioId)))).join(', ')
export const ROTULO_CORTE = `corte ${fecha(CORTE)} · dato de ejemplo`

/** Mercado: solo lo que trae el JSON (USD/CLP y UF al cierre del corte). */
export interface Mercado {
  id: string
  n: string
  s: string
  v: string
}
const fx = (par: string): string => {
  const x = DATOS.tiposDeCambio
    .filter((t) => t.par === par && t.fecha <= CORTE)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]
  return x ? numero(x.valor, 2) : SIN_DATO
}
export const MERCADO: Mercado[] = [
  { id: 'usd', n: 'Dólar observado', s: 'USD/CLP', v: fx('USD/CLP') },
  { id: 'uf', n: 'UF', s: 'CLP', v: fx('UF/CLP') },
  { id: 'eur', n: 'Euro', s: 'EUR/CLP', v: SIN_DATO },
  { id: 'ipsa', n: 'IPSA', s: 'Bolsa de Santiago', v: SIN_DATO },
  { id: 'spx', n: 'S&P 500', s: 'EE. UU.', v: SIN_DATO },
  { id: 'cu', n: 'Cobre', s: 'USD por libra', v: SIN_DATO },
  { id: 'tpm', n: 'Tasa de política', s: 'Banco Central', v: SIN_DATO },
  { id: 'btp', n: 'BTP 10 años', s: 'tasa', v: SIN_DATO },
]

export const MAPEOS_TOTAL = DATOS.cola.filter((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous').length
/** Cuadre al corte con la definición compartida (conteoCuadre): cuadran = sin ajuste + con ajuste. */
export const POR_CONCILIAR = conteoCuadre().porRevisar
export const CONCILIADAS = conteoCuadre().cuadran
export const MIS_CARTOLAS = CARTOLAS.filter((c) => c.mine).length
export const MIS_FAMILIAS = new Set(CARTOLAS.filter((c) => c.mine).map((c) => c.cli)).size
