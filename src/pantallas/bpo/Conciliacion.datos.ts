// Datos de Conciliación: una fila por cuenta-día del corte (Quillay Patrimonial). Solo lee, filtra y da formato.
// Saldos de caja de la cartola y del libro, historial de cierres, responsables y plazos: src/datos/operacion.
import { DATOS } from '@/varenne/lectura'
import { fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, ItemCola } from '@/varenne/tipos'
import {
  ETIQUETA_ESTADO_ITEM,
  ETIQUETA_VEREDICTO,
  SIN_DATO,
  conteoCuadre,
  cuadra,
  cuentasPorPrioridad,
  diferenciaTexto,
  etiquetaCuenta,
  listaCustodios,
  listaFamilias,
  nombreCartera,
  nombreCustodio,
  nombrePersona,
  precioDeInstrumento,
  referenciaCuenta,
  reglaDe,
  residualTexto,
  toleranciaTexto,
} from '@/datos/vistas-bpo'
import {
  causaAjuste,
  diferenciaConEstado,
  historialCuentaDia,
  importeItem,
  liquidacionDe,
  responsableCuentaDia,
  saldoCartolaTexto,
  saldoLibroTexto,
  seRepite,
  sinExplicarTexto,
  textoPropuesta,
} from '@/datos/operacion'

const n = (x: number) => numero(String(x))
const nombreFamilia = (id: string) => DATOS.familias.find((f) => f.id === id)?.nombre ?? SIN_DATO

export type Grupo = 'sin' | 'toque' | 'ok'
export interface FilaCon {
  id: string
  grupo: Grupo
  resCls: string
  resLbl: string
  cliId: string
  cusId: string
  cli: string
  cus: string
  cuenta: string
  port: string
  ccy: string
  dm: string
  dmNeg: boolean
  tol: string
  causa: string
  causaSub: string
  etapa: string
  dato: string
}

const itemsDe = (c: CuentaDia): ItemCola[] => c.itemIds.map((id) => DATOS.cola.find((i) => i.codigo === id)).filter((i): i is ItemCola => i !== undefined)

export function filas(): FilaCon[] {
  return cuentasPorPrioridad().map((c) => {
    const its = itemsDe(c)
    const grupo: Grupo = c.veredicto === 'CUADRA_SIN_TOQUE' ? 'ok' : cuadra(c.veredicto) ? 'toque' : 'sin'
    const dm = diferenciaConEstado(c)
    return {
      id: c.id,
      grupo,
      resCls: grupo === 'ok' ? 'c-ok' : grupo === 'toque' ? 'c-proc' : c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
      resLbl: ETIQUETA_VEREDICTO[c.veredicto],
      cliId: c.familiaId,
      cusId: c.custodioId,
      cli: nombreFamilia(c.familiaId),
      cus: nombreCustodio(c.custodioId),
      cuenta: referenciaCuenta(c.cuentaId),
      port: nombreCartera(c.carteraId),
      ccy: c.moneda,
      dm,
      dmNeg: dm.startsWith('−'),
      tol: toleranciaTexto(c),
      causa: its[0] ? its[0].causa : grupo === 'ok' ? 'Dentro de la tolerancia' : (causaAjuste(c) ?? 'Cuadra con un ajuste del equipo'),
      causaSub: its.length > 1 ? `${n(its.length)} ítems abiertos` : its[0] ? its[0].codigo : 'Sin ítems',
      etapa: c.etapa,
      dato: c.estadoDato === 'reconciled' ? 'Definitivo' : 'Provisional',
    }
  })
}

export interface Control {
  id: string
  name: string
  cli: string
  why: string
  cls: string
  lbl: string
  cuentaDiaId: string | null
}

/** Control del proceso: primero lo que impide cerrar (cuentas sin cuadrar), luego un resumen por custodio. */
export function controles(): Control[] {
  const sin = cuentasPorPrioridad()
    .filter((c) => !cuadra(c.veredicto))
    .map((c): Control => {
      const its = itemsDe(c)
      const causa = its[0] ? `${its[0].causa}. ${its[0].titulo}.` : 'Sin ítem asociado.'
      return {
        id: c.id,
        name: etiquetaCuenta(c.cuentaId),
        cli: `${nombreFamilia(c.familiaId)} · ${nombreCartera(c.carteraId)}`,
        why: `${causa} Diferencia ${diferenciaConEstado(c)}, tolerancia ${toleranciaTexto(c)}. Se repite: ${seRepite(c).toLowerCase()}. No se declara cuadrada ni se completa con cero.`,
        cls: c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
        lbl: c.veredicto === 'DESCUADRA' ? 'No cuadra' : 'Sin evaluar',
        cuentaDiaId: c.id,
      }
    })
  const resumen = listaCustodios().map((cu): Control => {
    const cds = DATOS.cuentasDia.filter((c) => c.custodioId === cu.id)
    const ok = cds.filter((c) => cuadra(c.veredicto)).length
    const ents = DATOS.entregas.filter((e) => e.custodioId === cu.id)
    const tardes = ents.filter((e) => e.recepcion === 'tarde').length
    const faltan = ents.filter((e) => e.recepcion === 'faltante').length
    const completo = ok === cds.length && faltan === 0
    return {
      id: cu.id,
      name: cu.nombre,
      cli: `${n(cds.length)} cuentas · corte ${fecha(DATOS.firma.corte)}`,
      why: `${n(ok)} de ${n(cds.length)} cuentas cuadran. Archivos: ${n(ents.length)} esperados, ${n(faltan)} sin recibir, ${n(tardes)} con retraso.`,
      cls: completo ? 'c-ok' : 'c-wait',
      lbl: completo ? 'Cuadrada' : 'Con pendientes',
      cuentaDiaId: null,
    }
  })
  return [...sin, ...resumen]
}

export function titular(): { sum: string; sub: string } {
  const k = conteoCuadre()
  return {
    sum: `${n(k.cuadran)} de ${n(k.total)} cuentas cuadran contra la cartola del custodio (${n(k.sinAjuste)} sin ajuste y ${n(k.conAjuste)} con ajuste). ${n(k.porRevisar)} por revisar: ${n(k.noCuadran)} no cuadran y ${n(k.sinEvaluar)} aún no se evalúan.`,
    sub: 'Diferencia = cartola del custodio − libro, en la moneda de la cuenta. «Cuadra con ajuste» cuenta como cuadrada, pero no borra la diferencia: sigue con su causa y evidencia.',
  }
}

export interface DetalleCon {
  cli: string
  resCls: string
  resLbl: string
  code: string
  title: string
  meta: string
  lead: string
  cmp: { k: string; c: string; v: string; d: string; cls: string }[]
  head: string
  expl: string
  rule: string
  evid: { k: string; v: string }[]
  note: string
  kv: { k: string; v: string }[]
  movSub: string
  mov: { f: string; t: string; q: string; ref: string; e: string }[]
  pxSub: string
  px: { k: string; side: string; v: string; d: string; src: string }[]
  filesSub: string
  files: { n: string; v: string; r: string; h: string }[]
  hist: { d: string; cls: string; cur: string; tip: string }[]
  rep: { k: string; v: string }[]
}

export function detalle(id: string): DetalleCon | null {
  const c = DATOS.cuentasDia.find((x) => x.id === id)
  if (!c) return null
  const its = itemsDe(c)
  const it = its[0]
  const dm = diferenciaConEstado(c)
  const grupo = c.veredicto === 'CUADRA_SIN_TOQUE' ? 'ok' : cuadra(c.veredicto) ? 'toque' : 'sin'
  const movs = DATOS.movimientos.filter((m) => m.cuentaId === c.cuentaId && m.fecha.startsWith(DATOS.firma.periodo))
  const ents = DATOS.entregas.filter((e) => e.cuentaId === c.cuentaId)
  return {
    cli: nombreFamilia(c.familiaId),
    resCls: grupo === 'ok' ? 'c-ok' : grupo === 'toque' ? 'c-proc' : c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
    resLbl: ETIQUETA_VEREDICTO[c.veredicto],
    code: c.id,
    title: `${etiquetaCuenta(c.cuentaId)} · ${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()}`,
    meta: `${nombreCartera(c.carteraId)} · ${nombreCustodio(c.custodioId)} · corte ${fecha(c.corte)}`,
    lead: it ? `${it.causa}. ${it.detalle}` : grupo === 'ok' ? 'El saldo de caja de la cartola coincide con el libro dentro de la tolerancia del contrato.' : `Cuadra con un ajuste del equipo: ${(causaAjuste(c) ?? 'ajuste manual').toLowerCase()}.`,
    cmp: [
      { k: `Saldo de caja (${c.moneda})`, c: saldoCartolaTexto(c), v: saldoLibroTexto(c), d: dm, cls: dm.startsWith('−') ? 'neg' : '' },
      { k: 'Tolerancia del contrato', c: '', v: '', d: toleranciaTexto(c), cls: '' },
    ],
    head: it ? it.causa : grupo === 'toque' ? (causaAjuste(c) ?? 'Ajuste del equipo') : 'Sin diferencia que explicar',
    expl: it ? it.detalle : '',
    rule: it ? reglaDe(it) : 'QC-03 · Cuadre de caja',
    evid: [
      { k: 'Etapa del proceso', v: c.etapa },
      { k: 'Estado del dato', v: c.estadoDato === 'reconciled' ? 'Definitivo' : 'Provisional' },
      { k: 'Importe residual', v: it ? (it.residual ? residualTexto(it) : importeItem(it)) : 'No aplica' },
      { k: 'Queda sin explicar', v: sinExplicarTexto(c) },
      { k: 'Propuesta de varenne', v: it ? textoPropuesta(it) : 'No aplica: no hay ítem abierto' },
      { k: 'Se repite', v: seRepite(c) },
      { k: 'Responsable', v: it && it.asignadoA ? nombrePersona(it.asignadoA) : responsableCuentaDia(c) },
      { k: 'Estado del ítem', v: it ? ETIQUETA_ESTADO_ITEM[it.estado] : 'Sin ítems abiertos' },
    ],
    note: it ? `Ítem ${it.codigo}${its.length > 1 ? ` y ${n(its.length - 1)} más` : ''}.` : '',
    kv: [
      { k: 'Corrida', v: DATOS.snapshot.runId },
      { k: 'Snapshot', v: DATOS.snapshot.id },
      { k: 'Estado del cierre', v: DATOS.snapshot.estado === 'reconciled' ? 'Preliminar · no aprobado' : DATOS.snapshot.estado },
      { k: 'Motor', v: DATOS.snapshot.motor },
    ],
    movSub: `movimientos de la cuenta en ${DATOS.firma.periodo}`,
    mov: movs.slice(0, 8).map((m) => ({ f: fecha(m.fecha), t: m.glosaOrigen, q: `${numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true)} ${m.moneda}`, ref: m.id, e: `liquida ${fecha(liquidacionDe(m.id, m.fecha))}` })),
    pxSub: 'precios retenidos de la cuenta-día',
    px: c.preciosRetenidos.map((pid) => {
      const p = precioDeInstrumento(pid)
      return { k: 'Precio retenido', side: 'Libro', v: p ? `${numero(p.precio, 4)} ${p.moneda === 'CLF' ? 'UF' : p.moneda}` : SIN_DATO, d: p ? fecha(p.fecha) : SIN_DATO, src: p ? `${p.fuente} · ${p.categoria}` : SIN_DATO }
    }),
    filesSub: 'archivos del custodio de esta cuenta',
    files: ents.filter((e) => e.archivo).map((e) => ({ n: e.archivo?.nombre ?? '', v: `v${e.archivo?.version ?? ''}`, r: e.recibidoEn ? fechaHora(e.recibidoEn) : SIN_DATO, h: `${(e.archivo?.sha256 ?? '').slice(0, 14)}…` })),
    hist: [
      ...historialCuentaDia(c).map((h) => ({ d: fecha(h.corte), cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : 'j', cur: '', tip: ETIQUETA_VEREDICTO[h.veredicto] })),
      { d: fecha(c.corte), cls: grupo === 'ok' ? '' : 'j', cur: 'cur', tip: ETIQUETA_VEREDICTO[c.veredicto] },
    ],
    rep: [{ k: DATOS.snapshot.runId, v: `generado ${fechaHora(DATOS.snapshot.generadoEn)}` }],
  }
}

export const opcionesFamilia = () => listaFamilias()
export const opcionesCustodio = () => listaCustodios()
