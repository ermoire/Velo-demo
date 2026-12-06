// Datos de Conciliación, multi-cliente (las firmas visibles del BPO): control del proceso por cuenta-día y custodio, y
// panel de lo que impide cerrar. El resultado por posición está en ./Conciliacion.posiciones. Solo lee, filtra y da
// formato. Saldos de caja de la cartola y del libro, historial de cierres, responsables y plazos: operacion de cada
// firma (src/datos/bpo-contexto). Sin argumentos, las funciones leen la firma activa (lo usa el asistente).
import { fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, ItemCola } from '@/varenne/tipos'
import { ETIQUETA_ESTADO_ITEM, ETIQUETA_VEREDICTO, cuadra } from '@/datos/vistas-bpo'
import { ctxBpo, ctxDeClave, type CtxBpo } from '@/datos/bpo-contexto'
import { firmaActiva } from '@/datos/firma-seleccion'
import { archivosDe, conteoLineas, type DetalleLinea } from './Conciliacion.posiciones'

const n = (x: number) => numero(String(x))
const activa = (): CtxBpo[] => [ctxBpo(firmaActiva())]
const reglaDe = (i: ItemCola) => /QC-\d\d/.exec(`${i.causa} ${i.titulo}`)?.[0] ?? i.clase

const itemsDe = (x: CtxBpo, c: CuentaDia): ItemCola[] =>
  c.itemIds.map((id) => x.itemPorCodigo(id)).filter((i): i is ItemCola => i !== undefined)

export type TipoControl = 'file' | 'diff' | 'fin' | 'pend'
export interface Control {
  id: string
  kind: TipoControl
  name: string
  cli: string
  why: string
  cls: string
  lbl: string
  firmaId: string | null
  /** Familia (clave global) de la cuenta que impide cerrar. */
  familia: string | null
  cuentaId: string | null
  /** Cuenta-día (id local de la firma) cuya diferencia se abre en el panel (bloqueos). */
  cuentaDiaId: string | null
  /** La misma cuenta-día como clave global firma/id. */
  clave: string | null
  /** Custodio cuyas posiciones se filtran en la tabla (resúmenes). */
  custodioId: string | null
}

/** «−96,30 USD (preliminar)» → «−96,30 (preliminar)»: la moneda va en el rótulo de la fila. */
const sinMoneda = (t: string) => t.replace(/ (CLP|USD|UF)\b/, '')

const bloqueadaPorArchivo = (x: CtxBpo, c: CuentaDia) =>
  itemsDe(x, c).some((i) => i.tipo === 'file_missing') ||
  x.d.entregas.some((e) => e.cuentaId === c.cuentaId && e.recepcion === 'faltante')

const PESO: Record<CuentaDia['veredicto'], number> = { DESCUADRA: 0, SIN_EVALUAR: 1, CON_RESIDUAL_ACEPTADO: 2, CUADRA_CON_TOQUE: 3, CUADRA_SIN_TOQUE: 4 }

/** Control del proceso: primero lo que impide cerrar (cuentas sin cuadrar), luego cada custodio con lo conciliado. */
export function controles(xs: readonly CtxBpo[] = activa()): Control[] {
  const varias = xs.length > 1
  const sin = xs
    .flatMap((x) => x.d.cuentasDia.filter((c) => !cuadra(c.veredicto)).map((c) => ({ x, c })))
    .sort((a, b) => PESO[a.c.veredicto] - PESO[b.c.veredicto])
    .map(({ x, c }): Control => {
      const its = itemsDe(x, c)
      const causa = its[0] ? `${its[0].causa}. ${its[0].titulo}.` : 'No hay un ítem que explique la diferencia.'
      const archivo = bloqueadaPorArchivo(x, c)
      return {
        id: x.clave(c.id),
        kind: archivo ? 'file' : 'diff',
        name: x.etiquetaCuenta(c.cuentaId),
        cli: `${x.nombreFamilia(c.familiaId)}${varias ? ` · ${x.firma.corto}` : ''} · ${x.nombreCartera(c.carteraId)}`,
        why: archivo
          ? `${causa} Falta un archivo procesado; diferencia ${x.diferenciaConEstado(c)}. La conciliación no se declara completa ni se completa con cero.`
          : `${causa} Diferencia ${x.diferenciaConEstado(c)}, tolerancia ${x.toleranciaTexto(c)}. Se repite: ${x.seRepite(c).toLowerCase()}. No se asigna una glosa ni se marca como justificada: la conciliación no se finaliza.`,
        cls: archivo || c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
        lbl: archivo ? 'Bloqueada por archivo' : c.veredicto === 'DESCUADRA' ? 'No finalizada · no cuadra' : 'No finalizada · sin evaluar',
        firmaId: x.firmaId,
        familia: x.clave(c.familiaId),
        cuentaId: c.cuentaId,
        cuentaDiaId: c.id,
        clave: x.clave(c.id),
        custodioId: c.custodioId,
      }
    })
  const custodios = new Map<string, string>()
  for (const x of xs) for (const cu of x.d.custodios) if (!custodios.has(cu.id)) custodios.set(cu.id, cu.nombre)
  const corte = xs[0]?.corte ?? ''
  const resumen = [...custodios.entries()].map(([id, nombre]): Control => {
    const cds = xs.flatMap((x) => x.d.cuentasDia.filter((c) => c.custodioId === id))
    const ok = cds.filter((c) => cuadra(c.veredicto)).length
    const k = conteoLineas(xs, id)
    const completo = ok === cds.length
    return {
      id,
      kind: completo ? 'fin' : 'pend',
      name: nombre,
      cli: `${n(cds.length)} cuentas · posiciones al ${fecha(corte)}`,
      why: `${n(ok)} de ${n(cds.length)} cuentas conciliadas: ${n(k.n)} posiciones, ${n(k.c)} ${k.c === 1 ? 'cuadrada' : 'cuadradas'} y ${n(k.j)} ${k.j === 1 ? 'justificada' : 'justificadas'}.${completo ? ' Queda conciliada; aprobar y publicar son pasos aparte.' : ` ${n(cds.length - ok)} ${cds.length - ok === 1 ? 'cuenta sigue' : 'cuentas siguen'} en el control de arriba.`}`,
      cls: completo ? 'c-ok' : 'c-wait',
      lbl: completo ? 'Finalizada' : 'Finalizada en parte',
      firmaId: null,
      familia: null,
      cuentaId: null,
      cuentaDiaId: null,
      clave: null,
      custodioId: id,
    }
  })
  return [...sin, ...resumen]
}

/** Frase de cabecera: qué se concilió y qué impide cerrar. */
export function titular(xs: readonly CtxBpo[] = activa()): { sum: string; sub: string } {
  const k = xs.reduce((a, x) => {
    const c = x.conteoCuadre()
    return { cuadran: a.cuadran + c.cuadran, total: a.total + c.total }
  }, { cuadran: 0, total: 0 })
  const L = conteoLineas(xs)
  const ctl = controles(xs)
  const archivo = ctl.filter((c) => c.kind === 'file')
  const dif = ctl.filter((c) => c.kind === 'diff')
  const lst = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`)
  const donde = xs.length > 1 ? ` en ${n(xs.length)} clientes del BPO` : ''
  let s = `Se conciliaron ${n(k.cuadran)} de ${n(k.total)} cuentas${donde}: ${n(L.n)} posiciones, ${n(L.c)} cuadradas y ${n(L.j)} justificadas.`
  if (archivo.length > 3) s += ` ${n(archivo.length)} cuentas no pueden cerrarse: falta un archivo procesado.`
  else if (archivo.length) s += ` ${lst(archivo.map((c) => c.name))} ${archivo.length > 1 ? 'no pueden cerrarse' : 'no puede cerrarse'}: falta un archivo procesado.`
  if (dif.length) s += ` ${n(dif.length)} ${dif.length > 1 ? 'cuentas no pueden cerrarse' : 'cuenta no puede cerrarse'}: la diferencia de caja no tiene causa sustentada.`
  return {
    sum: s,
    sub: 'Delta = custodio − varenne. «Justificado» quiere decir que la diferencia tiene causa y evidencia; no que se haya hecho un ajuste.',
  }
}

/** Panel de una cuenta que impide cerrar (clave global firma/cuenta-día): la diferencia sin causa sustentada o el archivo que falta. */
export function detalle(clave: string): (DetalleLinea & { hasAsk: boolean; firmaId: string; familia: string; cuentaId: string; firma: string }) | null {
  const kk = ctxDeClave(clave)
  if (!kk) return null
  const x = kk.ctx
  const DATOS = x.d
  const c = DATOS.cuentasDia.find((y) => y.id === kk.id)
  if (!c || cuadra(c.veredicto)) return null
  const its = itemsDe(x, c)
  const it = its[0]
  const dm = x.diferenciaConEstado(c)
  const archivo = bloqueadaPorArchivo(x, c)
  const movs = DATOS.movimientos.filter((m) => m.cuentaId === c.cuentaId && m.fecha.startsWith(DATOS.firma.periodo))
  const files = archivosDe(x, c.cuentaId)
  const corte = DATOS.firma.corte
  const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
  const px = c.preciosRetenidos
    .map((pid) => x.precioDe(pid))
    .filter((p): p is NonNullable<typeof p> => p !== undefined && p !== null)
    .map((p) => ({
      k: `Precio retenido · ${x.instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId}`,
      side: 'varenne',
      v: `${numero(p.precio, 4)} ${p.moneda === 'CLF' ? 'UF' : p.moneda}`,
      d: fecha(p.fecha),
      src: `${p.fuente} · ${p.categoria}`,
    }))
  return {
    firmaId: x.firmaId,
    firma: x.firma.nombre,
    familia: x.clave(c.familiaId),
    cuentaId: c.cuentaId,
    cli: `${x.nombreFamilia(c.familiaId)} · ${x.firma.nombre}`,
    resCls: archivo || c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
    resLbl: archivo ? 'Bloqueada por archivo' : 'Sin sustento',
    hasCode: false,
    code: '',
    title: `${x.etiquetaCuenta(c.cuentaId)} · ${archivo ? 'falta un archivo procesado' : 'diferencia sin causa sustentada'}`,
    meta: `${x.nombreCustodio(c.custodioId)} · ${x.nombreCartera(c.carteraId)} · ${x.referenciaCuenta(c.cuentaId)} · posiciones al ${ddmm(corte)} · corrida ${DATOS.snapshot.runId}`,
    lead: `La conciliación de esta cuenta no se finaliza. ${archivo ? 'Sin el archivo no hay cifras que comparar: varenne no completa los saldos con valores inventados.' : 'Ninguna causa del catálogo se sustenta todavía con evidencia, así que no se asigna una glosa ni se marca la línea como justificada.'} Este caso se resuelve en el control del proceso y nunca aparece como una fila de resultados.`,
    cmp: [
      { k: `Saldo de caja, ${c.moneda}`, c: sinMoneda(x.saldoCartolaTexto(c)), v: sinMoneda(x.saldoLibroTexto(c)), d: sinMoneda(dm), cls: dm.startsWith('−') ? 'neg' : '' },
      { k: `Tolerancia del contrato, ${c.moneda}`, c: sinMoneda(x.toleranciaTexto(c)), v: sinMoneda(x.toleranciaTexto(c)), d: 'igual', cls: '' },
    ],
    head: it ? `${it.causa}.` : 'Diferencia sin causa sustentada.',
    hasExpl: true,
    expl: `${it ? `${it.titulo}. ${it.detalle} ` : ''}Diferencia sin explicar: ${x.sinExplicarTexto(c)}.`,
    rule: it ? reglaDe(it) : 'QC-03 · Cuadre de caja',
    hasRuleNote: true,
    ruleNote: 'Mientras la causa no tenga evidencia, no hay glosa: la regla queda abierta.',
    evid: [
      { k: 'Etapa del proceso', v: c.etapa },
      { k: 'Estado del dato', v: 'Provisional · no se concilia' },
      { k: 'Importe', v: it ? (it.residual ? x.residualTexto(it) : x.importeItem(it)) : x.diferenciaTexto(c) },
      { k: 'Propuesta de varenne', v: it ? x.textoPropuesta(it) : 'No hay propuesta' },
      { k: 'Se repite', v: x.seRepite(c) },
      { k: 'Responsable', v: it && it.asignadoA ? x.nombrePersona(it.asignadoA) : x.responsableCuentaDia(c) },
      { k: 'Estado del ítem', v: it ? `${ETIQUETA_ESTADO_ITEM[it.estado]} · ${it.codigo}${its.length > 1 ? ` y ${n(its.length - 1)} más` : ''}` : 'Sin ítems abiertos' },
    ],
    hasNote: true,
    note: archivo
      ? 'Qué sigue: pedir el archivo al custodio. Cuando llegue se procesa y se concilia; esta versión se conserva.'
      : 'Qué sigue: aclarar la diferencia con el custodio o con la firma. Cuando llegue la corrección se reprocesa; se crea una versión nueva y esta se conserva.',
    hasAsk: true,
    kv: [
      { k: 'Cliente del BPO', v: x.firma.nombre },
      { k: 'Corrida', v: DATOS.snapshot.runId },
      { k: 'Snapshot', v: DATOS.snapshot.id },
      { k: 'Fecha de posición', v: fecha(corte) },
      { k: 'Generada', v: fechaHora(DATOS.snapshot.generadoEn) },
      { k: 'Tolerancia', v: `±${x.toleranciaTexto(c)} por cuenta · sale del contrato del custodio` },
      { k: 'Estado del dato', v: 'Provisional · no se concilia' },
    ],
    movSub: movs.length ? `${n(Math.min(movs.length, 8))} de ${n(movs.length)} movimientos del período` : 'ninguno',
    mov: movs.slice(0, 8).map((m) => ({
      f: fecha(m.fecha),
      t: m.glosaOrigen,
      q: `${numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true)} ${m.moneda}`,
      ref: m.id,
      e: `liquida ${fecha(x.liquidacionDe(m.id, m.fecha))}`,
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
      ...x.historialCuentaDia(c).map((h) => ({
        d: ddmm(h.corte),
        cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : cuadra(h.veredicto) ? 'j' : 'n',
        cur: '',
        tip: `${fecha(h.corte)}: ${ETIQUETA_VEREDICTO[h.veredicto]}`,
      })),
      { d: ddmm(corte), cls: 'n', cur: 'cur', tip: `${ddmm(corte)}: sin resultado, la conciliación no se finalizó` },
    ],
    rep: [],
    noRep: true,
    noRepMsg: 'Todavía no hay reprocesos de esta cuenta.',
  }
}

/** Bosque: una línea por firma con lo conciliado y lo que impide cerrar (para elegir el cliente). */
export function resumenPorFirma(xs: readonly CtxBpo[]): { id: string; nombre: string; txt: string; tono: string }[] {
  return xs.map((x) => {
    const k = x.conteoCuadre()
    return {
      id: x.firmaId,
      nombre: x.firma.nombre,
      txt: `${n(k.cuadran)} de ${n(k.total)} conciliadas${k.porRevisar ? ` · ${n(k.porRevisar)} impiden cerrar` : ''}`,
      tono: k.noCuadran > 0 ? 'err' : k.porRevisar > 0 ? 'wait' : 'ok',
    }
  })
}

/** Familias de las firmas dadas, agrupadas por firma (clave global). */
export const opcionesFamilia = (xs: readonly CtxBpo[] = activa()) =>
  xs.map((x) => ({ firma: x.firma.nombre, familias: x.d.familias.map((f) => ({ id: x.clave(f.id), nombre: f.nombre })) }))
/** Custodios de las firmas dadas, sin repetir. */
export function opcionesCustodio(xs: readonly CtxBpo[] = activa()): { id: string; nombre: string }[] {
  const m = new Map<string, string>()
  for (const x of xs) for (const c of x.d.custodios) if (!m.has(c.id)) m.set(c.id, c.nombre)
  return [...m.entries()].map(([id, nombre]) => ({ id, nombre }))
}
/** Cuentas de las firmas dadas (filtro «Cuenta»), por clave global firma/cuenta. */
export const opcionesCuenta = (xs: readonly CtxBpo[], familia: string | null) =>
  xs.flatMap((x) => x.d.cuentas.filter((c) => familia === null || x.clave(c.familiaId) === familia).map((c) => ({ id: x.clave(c.id), nombre: x.etiquetaCuenta(c.id) })))
