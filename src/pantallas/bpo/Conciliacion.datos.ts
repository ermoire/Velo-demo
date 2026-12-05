// Datos de Conciliación (Quillay Patrimonial): control del proceso por cuenta-día y custodio, y panel de lo que impide cerrar.
// El resultado por posición está en ./Conciliacion.posiciones. Solo lee, filtra y da formato.
// Saldos de caja de la cartola y del libro, historial de cierres, responsables y plazos: src/datos/operacion.
import { DATOS } from '@/varenne/lectura'
import { fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, ItemCola } from '@/varenne/tipos'
import {
  ETIQUETA_ESTADO_ITEM,
  ETIQUETA_VEREDICTO,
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
import { archivosDe, conteoLineas, type DetalleLinea } from './Conciliacion.posiciones'

const n = (x: number) => numero(String(x))
const nombreFamilia = (id: string) => DATOS.familias.find((f) => f.id === id)?.nombre ?? id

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

const itemsDe = (c: CuentaDia): ItemCola[] =>
  c.itemIds
    .map((id) => DATOS.cola.find((i) => i.codigo === id))
    .filter((i): i is ItemCola => i !== undefined)

export function filas(): FilaCon[] {
  return cuentasPorPrioridad().map((c) => {
    const its = itemsDe(c)
    const grupo: Grupo =
      c.veredicto === 'CUADRA_SIN_TOQUE' ? 'ok' : cuadra(c.veredicto) ? 'toque' : 'sin'
    const dm = diferenciaConEstado(c)
    return {
      id: c.id,
      grupo,
      resCls:
        grupo === 'ok'
          ? 'c-ok'
          : grupo === 'toque'
            ? 'c-proc'
            : c.veredicto === 'DESCUADRA'
              ? 'c-err'
              : 'c-wait',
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
      causa: its[0]
        ? its[0].causa
        : grupo === 'ok'
          ? 'Dentro de la tolerancia'
          : (causaAjuste(c) ?? 'Cuadra con un ajuste del equipo'),
      causaSub:
        its.length > 1 ? `${n(its.length)} ítems abiertos` : its[0] ? its[0].codigo : 'Sin ítems',
      etapa: c.etapa,
      dato: c.estadoDato === 'reconciled' ? 'Definitivo' : 'Provisional',
    }
  })
}

export type TipoControl = 'file' | 'diff' | 'fin' | 'pend'
export interface Control {
  id: string
  kind: TipoControl
  name: string
  cli: string
  why: string
  cls: string
  lbl: string
  /** Cuenta-día cuya diferencia se abre en el panel (bloqueos). */
  cuentaDiaId: string | null
  /** Custodio cuyas posiciones se filtran en la tabla (resúmenes). */
  custodioId: string | null
}

/** «−96,30 USD (preliminar)» → «−96,30 (preliminar)»: la moneda va en el rótulo de la fila. */
const sinMoneda = (t: string) => t.replace(/ (CLP|USD|UF)\b/, '')

const bloqueadaPorArchivo = (c: CuentaDia) =>
  itemsDe(c).some((i) => i.tipo === 'file_missing') ||
  DATOS.entregas.some((e) => e.cuentaId === c.cuentaId && e.recepcion === 'faltante')

/** Control del proceso: primero lo que impide cerrar (cuentas sin cuadrar), luego cada custodio con lo conciliado. */
export function controles(): Control[] {
  const sin = cuentasPorPrioridad()
    .filter((c) => !cuadra(c.veredicto))
    .map((c): Control => {
      const its = itemsDe(c)
      const causa = its[0]
        ? `${its[0].causa}. ${its[0].titulo}.`
        : 'No hay un ítem que explique la diferencia.'
      const archivo = bloqueadaPorArchivo(c)
      return {
        id: c.id,
        kind: archivo ? 'file' : 'diff',
        name: etiquetaCuenta(c.cuentaId),
        cli: `${nombreFamilia(c.familiaId)} · ${nombreCartera(c.carteraId)}`,
        why: archivo
          ? `${causa} Falta un archivo procesado; diferencia ${diferenciaConEstado(c)}. La conciliación no se declara completa ni se completa con cero.`
          : `${causa} Diferencia ${diferenciaConEstado(c)}, tolerancia ${toleranciaTexto(c)}. Se repite: ${seRepite(c).toLowerCase()}. No se asigna una glosa ni se marca como justificada: la conciliación no se finaliza.`,
        cls: archivo || c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
        lbl: archivo
          ? 'Bloqueada por archivo'
          : c.veredicto === 'DESCUADRA'
            ? 'No finalizada · no cuadra'
            : 'No finalizada · sin evaluar',
        cuentaDiaId: c.id,
        custodioId: null,
      }
    })
  const resumen = listaCustodios().map((cu): Control => {
    const cds = DATOS.cuentasDia.filter((c) => c.custodioId === cu.id)
    const ok = cds.filter((c) => cuadra(c.veredicto)).length
    const k = conteoLineas(cu.id)
    const completo = ok === cds.length
    return {
      id: cu.id,
      kind: completo ? 'fin' : 'pend',
      name: cu.nombre,
      cli: `${n(cds.length)} cuentas · posiciones al ${fecha(DATOS.firma.corte)}`,
      why: `${n(ok)} de ${n(cds.length)} cuentas conciliadas: ${n(k.n)} posiciones, ${n(k.c)} ${k.c === 1 ? 'cuadrada' : 'cuadradas'} y ${n(k.j)} ${k.j === 1 ? 'justificada' : 'justificadas'}.${completo ? ' Queda conciliada; aprobar y publicar son pasos aparte.' : ` ${n(cds.length - ok)} ${cds.length - ok === 1 ? 'cuenta sigue' : 'cuentas siguen'} en el control de arriba.`}`,
      cls: completo ? 'c-ok' : 'c-wait',
      lbl: completo ? 'Finalizada' : 'Finalizada en parte',
      cuentaDiaId: null,
      custodioId: cu.id,
    }
  })
  return [...sin, ...resumen]
}

/** Frase de cabecera: qué se concilió y qué impide cerrar. */
export function titular(): { sum: string; sub: string } {
  const k = conteoCuadre()
  const L = conteoLineas()
  const ctl = controles()
  const archivo = ctl.filter((c) => c.kind === 'file')
  const dif = ctl.filter((c) => c.kind === 'diff')
  const lst = (a: string[]) =>
    a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`
  let s = `Se conciliaron ${n(k.cuadran)} de ${n(k.total)} cuentas: ${n(L.n)} posiciones, ${n(L.c)} cuadradas y ${n(L.j)} justificadas.`
  if (archivo.length)
    s += ` ${lst(archivo.map((c) => c.name))} ${archivo.length > 1 ? 'no pueden cerrarse' : 'no puede cerrarse'}: falta un archivo procesado.`
  if (dif.length)
    s += ` ${n(dif.length)} ${dif.length > 1 ? 'cuentas no pueden cerrarse' : 'cuenta no puede cerrarse'}: la diferencia de caja no tiene causa sustentada.`
  return {
    sum: s,
    sub: 'Delta = custodio − varenne. «Justificado» quiere decir que la diferencia tiene causa y evidencia; no que se haya hecho un ajuste.',
  }
}

/** Panel de una cuenta que impide cerrar: la diferencia sin causa sustentada (o el archivo que falta). Nunca es una fila de resultados. */
export function detalle(id: string): (DetalleLinea & { hasAsk: boolean }) | null {
  const c = DATOS.cuentasDia.find((x) => x.id === id)
  if (!c || cuadra(c.veredicto)) return null
  const its = itemsDe(c)
  const it = its[0]
  const dm = diferenciaConEstado(c)
  const archivo = bloqueadaPorArchivo(c)
  const movs = DATOS.movimientos.filter(
    (m) => m.cuentaId === c.cuentaId && m.fecha.startsWith(DATOS.firma.periodo),
  )
  const files = archivosDe(c.cuentaId)
  const corte = DATOS.firma.corte
  const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
  const px = c.preciosRetenidos
    .map((pid) => precioDeInstrumento(pid))
    .filter((p): p is NonNullable<typeof p> => p !== undefined && p !== null)
    .map((p) => ({
      k: `Precio retenido · ${DATOS.instrumentos.find((i) => i.id === p.instrumentoId)?.nombre ?? p.instrumentoId}`,
      side: 'varenne',
      v: `${numero(p.precio, 4)} ${p.moneda === 'CLF' ? 'UF' : p.moneda}`,
      d: fecha(p.fecha),
      src: `${p.fuente} · ${p.categoria}`,
    }))
  return {
    cli: nombreFamilia(c.familiaId),
    resCls: archivo || c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
    resLbl: archivo ? 'Bloqueada por archivo' : 'Sin sustento',
    hasCode: false,
    code: '',
    title: `${etiquetaCuenta(c.cuentaId)} · ${archivo ? 'falta un archivo procesado' : 'diferencia sin causa sustentada'}`,
    meta: `${nombreCustodio(c.custodioId)} · ${nombreCartera(c.carteraId)} · ${referenciaCuenta(c.cuentaId)} · posiciones al ${ddmm(corte)} · corrida ${DATOS.snapshot.runId}`,
    lead: `La conciliación de esta cuenta no se finaliza. ${archivo ? 'Sin el archivo no hay cifras que comparar: varenne no completa los saldos con valores inventados.' : 'Ninguna causa del catálogo se sustenta todavía con evidencia, así que no se asigna una glosa ni se marca la línea como justificada.'} Este caso se resuelve en el control del proceso y nunca aparece como una fila de resultados.`,
    cmp: [
      {
        k: `Saldo de caja, ${c.moneda}`,
        c: sinMoneda(saldoCartolaTexto(c)),
        v: sinMoneda(saldoLibroTexto(c)),
        d: sinMoneda(dm),
        cls: dm.startsWith('−') ? 'neg' : '',
      },
      {
        k: `Tolerancia del contrato, ${c.moneda}`,
        c: sinMoneda(toleranciaTexto(c)),
        v: sinMoneda(toleranciaTexto(c)),
        d: 'igual',
        cls: '',
      },
    ],
    head: it ? `${it.causa}.` : 'Diferencia sin causa sustentada.',
    hasExpl: true,
    expl: `${it ? `${it.titulo}. ${it.detalle} ` : ''}Diferencia sin explicar: ${sinExplicarTexto(c)}.`,
    rule: it ? reglaDe(it) : 'QC-03 · Cuadre de caja',
    hasRuleNote: true,
    ruleNote: 'Mientras la causa no tenga evidencia, no hay glosa: la regla queda abierta.',
    evid: [
      { k: 'Etapa del proceso', v: c.etapa },
      { k: 'Estado del dato', v: 'Provisional · no se concilia' },
      {
        k: 'Importe',
        v: it ? (it.residual ? residualTexto(it) : importeItem(it)) : diferenciaTexto(c),
      },
      { k: 'Propuesta de varenne', v: it ? textoPropuesta(it) : 'No hay propuesta' },
      { k: 'Se repite', v: seRepite(c) },
      {
        k: 'Responsable',
        v: it && it.asignadoA ? nombrePersona(it.asignadoA) : responsableCuentaDia(c),
      },
      {
        k: 'Estado del ítem',
        v: it
          ? `${ETIQUETA_ESTADO_ITEM[it.estado]} · ${it.codigo}${its.length > 1 ? ` y ${n(its.length - 1)} más` : ''}`
          : 'Sin ítems abiertos',
      },
    ],
    hasNote: true,
    note: archivo
      ? 'Qué sigue: pedir el archivo al custodio. Cuando llegue se procesa y se concilia; esta versión se conserva.'
      : 'Qué sigue: aclarar la diferencia con el custodio. Cuando llegue la corrección se reprocesa; se crea una versión nueva y esta se conserva.',
    hasAsk: its.some((i) => i.tipo === 'client_question' || i.tipo === 'client_data_request'),
    kv: [
      { k: 'Corrida', v: DATOS.snapshot.runId },
      { k: 'Snapshot', v: DATOS.snapshot.id },
      { k: 'Fecha de posición', v: fecha(corte) },
      { k: 'Generada', v: fechaHora(DATOS.snapshot.generadoEn) },
      { k: 'Tolerancia', v: `±${toleranciaTexto(c)} por cuenta · sale del contrato del custodio` },
      { k: 'Estado del dato', v: 'Provisional · no se concilia' },
    ],
    movSub: movs.length
      ? `${n(Math.min(movs.length, 8))} de ${n(movs.length)} movimientos del período`
      : 'ninguno',
    mov: movs
      .slice(0, 8)
      .map((m) => ({
        f: fecha(m.fecha),
        t: m.glosaOrigen,
        q: `${numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true)} ${m.moneda}`,
        ref: m.id,
        e: `liquida ${fecha(liquidacionDe(m.id, m.fecha))}`,
      })),
    noMov: movs.length === 0,
    noMovMsg: 'No hay movimientos de la cuenta en el período.',
    pxSub: 'precios retenidos de la cuenta',
    px,
    noPx: px.length === 0,
    noPxMsg: 'La cuenta no tiene precios retenidos: la diferencia es de caja.',
    filesSub: `los que alimentaron la corrida ${DATOS.snapshot.runId}`,
    files,
    noFiles: files.length === 0,
    histSub: 'misma cuenta, últimos 5 cierres',
    hist: [
      ...historialCuentaDia(c).map((h) => ({
        d: ddmm(h.corte),
        cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : cuadra(h.veredicto) ? 'j' : 'n',
        cur: '',
        tip: `${fecha(h.corte)}: ${ETIQUETA_VEREDICTO[h.veredicto]}`,
      })),
      {
        d: ddmm(corte),
        cls: 'n',
        cur: 'cur',
        tip: `${ddmm(corte)}: sin resultado, la conciliación no se finalizó`,
      },
    ],
    rep: [],
    noRep: true,
    noRepMsg: 'Todavía no hay reprocesos de esta cuenta.',
  }
}

export const opcionesFamilia = () => listaFamilias()
export const opcionesCustodio = () => listaCustodios()
