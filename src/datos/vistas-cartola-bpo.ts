// Vista de la «Slide de cartola» del lado BPO: un caso es una cuenta-día (cuenta × corte) con sus ítems de la cola,
// la entrega del custodio y sus movimientos. Solo busca y da formato: no calcula diferencias ni saldos.
// Los dos saldos que originan la diferencia, lo que queda sin explicar y las propuestas que Quillay no trae salen de
// src/datos/operacion.
import { DATOS, SIN_DATO, conDato } from '@/datos/vistas'
import {
  cartera,
  cuenta,
  custodio,
  familia,
  instrumento,
  movimientosDe,
  nombrePersona,
  precioDe,
} from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, fechaHora, numero, precio } from '@/varenne/formato'
import type { CuentaDia, EstadoItem, ItemCola, Movimiento } from '@/varenne/tipos'
import { cajaDe, importeItem, propuestaDe, quedaSiSeAprueba, textoPropuesta } from '@/datos/operacion'

/** Casos que el equipo trabaja hoy: todas las cuentas-día que no cuadran «sin toque», en el orden del modelo. */
export function casosCartola(): readonly CuentaDia[] {
  return DATOS.cuentasDia.filter((c) => c.veredicto !== 'CUADRA_SIN_TOQUE')
}

/** Acepta un id de cuenta-día o el índice heredado «ctN» (1 = primer caso). Sin id → el primero. */
export function casoDe(cid: string | undefined): CuentaDia | undefined {
  const casos = casosCartola()
  if (!cid) return casos[0]
  const directo = DATOS.cuentasDia.find((c) => c.id === cid)
  if (directo) return directo
  const m = /^ct(\d+)$/.exec(cid)
  return m ? casos[Number(m[1]) - 1] : casos[0]
}

export type Tono = 'ok' | 'warn' | 'err' | 'run' | 'mut'

const ESTADO_ITEM: Record<EstadoItem, [string, Tono]> = {
  abierto: ['Abierto', 'err'],
  investigando: ['En curso', 'run'],
  esperando_aprobacion: ['Propuesta', 'run'],
  esperando_cliente: ['Esperando cliente', 'mut'],
  parcialmente_resuelto: ['Parcial', 'warn'],
  resuelto: ['Resuelto', 'ok'],
  borrador: ['Borrador', 'mut'],
}

const VEREDICTO: Record<CuentaDia['veredicto'], string> = {
  CUADRA_SIN_TOQUE: 'Cuadra',
  CUADRA_CON_TOQUE: 'Cuadra con ajuste',
  DESCUADRA: 'No cuadra',
  SIN_EVALUAR: 'Sin evaluar',
  CON_RESIDUAL_ACEPTADO: 'Residual aceptado',
}

const CATEGORIA: Record<string, string> = {
  OK: 'Precio al día',
  SIN_PRECIO: 'Sin precio',
  INCOHERENTE: 'Precio incoherente',
  DESFASADO: 'Precio desfasado',
  ARRASTRADO: 'Precio arrastrado',
  SIN_TESTIGO: 'Sin testigo',
}

const ETAPAS = ['Recepción', 'Lectura y controles', 'Equivalencias', 'Conciliación', 'Valorización', 'QA', 'Certificación']
const ETAPA_DE_TRAMO: Record<string, number> = { Recibida: 0, Validada: 1, Homologada: 2, Cuadrada: 3, Valorizada: 4, Liberada: 6 }

export interface FilaArchivo {
  f: string
  a: string
  cod: string
  d: string
  m: string
  mon: string
  cls: string
}

export interface Justificacion {
  id: string
  t: string
  det: string
  tipo: string
  amtF: string
  /** Lo que queda de la diferencia si se aprueba esta justificación. */
  queda: string
  stL: string
  sc: Tono
  who: string
  can: boolean
  actL: string
}

export interface FilaPendiente {
  key: string
  kind: 'rev' | 'sel'
  t: string
  tipo: string
  st: string
  who: string
  sc: Tono
}

export interface Tramo {
  k: string
  s: string
  cls: 'done' | 'run' | 'warn' | 'err' | 'todo'
}

export interface ModeloCaso {
  id: string
  prio: number
  cust: string
  acc: string
  cli: string
  port: string
  who: string
  meta: string
  why: string[]
  stages: Tramo[]
  sec: {
    k: string
    unit: string
    infF: string
    espF: string
    espSrc: string
    diffF: string
    js: Justificacion[]
    resSt: string
    resSc: Tono
    appF: string
    note: string
  }
  vals: { id: string; t: string; tipo: string; eff: string; stL: string; sc: Tono; who: string }[]
  todo: FilaPendiente[]
  pendN: number
  file: string
  fileM: string
  controles: string[]
  lines: FilaArchivo[]
  hist: { t: string; at: string }[]
  /** Evidencia por ítem (líneas del archivo que lo originaron). */
  evidencia: Record<string, FilaArchivo[]>
  /** Historial por ítem. */
  histItem: Record<string, { t: string; at: string }[]>
  esc: { checks: string[]; hip: string; ask: string }
}

const fila = (m: Movimiento, referencia: string): FilaArchivo => ({
  f: fecha(m.fecha),
  a: referencia,
  cod: m.id,
  d: m.glosaOrigen,
  m: numero(m.monto, decimalesDe(m.moneda)),
  mon: etiquetaMoneda(m.moneda),
  cls: m.itemId ? 'hit' : '',
})

export function modeloCaso(cd: CuentaDia): ModeloCaso {
  const prio = casosCartola().findIndex((c) => c.id === cd.id) + 1
  const cta = cuenta(cd.cuentaId)
  const cus = custodio(cd.custodioId)
  const cart = cartera(cd.carteraId)
  const fam = familia(cd.familiaId)
  const items = cd.itemIds.map((i) => DATOS.cola.find((c) => c.codigo === i)).filter((i): i is ItemCola => i !== undefined)
  const referencia = cta?.referencia ?? SIN_DATO
  const periodo = cd.corte.slice(0, 7)
  const entregas = DATOS.entregas.filter((e) => e.cuentaId === cd.cuentaId && e.periodo === periodo)
  const eSaldos = entregas.find((e) => e.tipoArchivo === 'saldos')
  const eMov = entregas.find((e) => e.tipoArchivo === 'movimientos')

  const quien = items.find((i) => i.asignadoA !== null)?.asignadoA ?? null
  const who = nombrePersona(quien)
  const abiertos = items.filter((i) => i.estado !== 'resuelto')
  const retenidos = cd.preciosRetenidos
  const pendN = abiertos.length + retenidos.length

  const caja = cajaDe(cd.id)
  const dif = cd.diferencia ?? caja?.diferencia ?? null
  const dec = decimalesDe(cd.moneda)
  const why: string[] = [
    `Etapa: ${cd.etapa}`,
    `Cuadre: ${VEREDICTO[cd.veredicto].toLowerCase()}`,
    dif !== null ? `Diferencia ${numero(dif, dec, true)} ${etiquetaMoneda(cd.moneda)}${caja?.preliminar ? ' (preliminar)' : ''}` : 'Diferencia sin calcular',
    ...(retenidos.length > 0 ? [`${numero(String(retenidos.length))} ${retenidos.length === 1 ? 'precio retenido' : 'precios retenidos'}`] : []),
  ]

  const idxEtapa = ETAPAS.indexOf(cd.etapa)
  const hayControlFalla = (eSaldos?.controles ?? []).filter((c) => c.resultado === 'falla')
  const hayMap = items.some((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous')
  const tramo = (k: string, s: string, alerta?: 'warn' | 'err'): Tramo => {
    const i = ETAPA_DE_TRAMO[k] ?? 0
    const base = i < idxEtapa ? 'done' : i === idxEtapa ? 'run' : 'todo'
    return { k, s, cls: alerta ?? base }
  }
  const recibida =
    eSaldos?.recepcion === 'faltante' || eMov?.recepcion === 'faltante'
      ? tramo('Recibida', 'cartola de movimientos sin recibir', 'err')
      : eSaldos?.recibidoEn
        ? tramo('Recibida', `${eSaldos.recepcion === 'tarde' ? 'con retraso · ' : ''}${fechaHora(eSaldos.recibidoEn)}`, eSaldos.recepcion === 'tarde' ? 'warn' : undefined)
        : tramo('Recibida', SIN_DATO)
  const stages: Tramo[] = [
    recibida,
    tramo('Validada', hayControlFalla.length > 0 ? `${hayControlFalla.map((c) => c.qc).join(', ')} con alerta` : 'controles sin alertas', hayControlFalla.length > 0 ? 'warn' : undefined),
    tramo('Homologada', hayMap ? 'con equivalencias por resolver' : 'al día', hayMap ? 'err' : undefined),
    tramo('Cuadrada', dif !== null ? `diferencia ${numero(dif, dec, true)} ${etiquetaMoneda(cd.moneda)}` : VEREDICTO[cd.veredicto].toLowerCase(), cd.veredicto === 'DESCUADRA' ? 'warn' : undefined),
    tramo('Valorizada', retenidos.length > 0 ? `${numero(String(retenidos.length))} ${retenidos.length === 1 ? 'precio retenido' : 'precios retenidos'}` : 'precios al día', retenidos.length > 0 ? 'warn' : undefined),
    tramo('Liberada', pendN > 0 ? 'con casos por resolver' : 'lista para liberar'),
  ]

  const tipoDe = (i: ItemCola) => i.clase
  const js: Justificacion[] = items.map((i) => {
    const [stL, sc] = ESTADO_ITEM[i.estado]
    return {
      id: i.codigo,
      t: i.titulo,
      det: `${i.codigo} · ${i.causa}${propuestaDe(i) ? ` · varenne propone, certeza ${propuestaDe(i)?.certeza ?? ''}` : ''}`,
      tipo: tipoDe(i),
      amtF: i.residual ? `${numero(i.residual.monto, decimalesDe(i.residual.moneda), true)} ${etiquetaMoneda(i.residual.moneda)}` : importeItem(i),
      queda: quedaSiSeAprueba(i),
      stL: i.asignadoA ? `${stL} · ${nombrePersona(i.asignadoA)}` : stL,
      sc,
      who: nombrePersona(i.asignadoA),
      can: i.estado === 'esperando_aprobacion',
      actL: 'Revisar y aprobar',
    }
  })

  const vals = retenidos.map((id) => {
    const p = precioDe(id)
    const it = items.find((i) => i.instrumentoId === id)
    return {
      id,
      t: instrumento(id)?.nombre ?? 'Instrumento no encontrado',
      tipo: p ? (CATEGORIA[p.categoria] ?? p.categoria) : SIN_DATO,
      eff: p ? `${precio(p.precio, p.moneda)} · del ${fecha(p.fecha)} · ${p.fuente} · retenido hasta que se libere` : SIN_DATO,
      stL: it ? ESTADO_ITEM[it.estado][0] : 'Retenido',
      sc: (it ? ESTADO_ITEM[it.estado][1] : 'warn') as Tono,
      who: nombrePersona(it?.asignadoA ?? null),
    }
  })

  const todo: FilaPendiente[] = [
    ...js.map((j) => ({ key: j.id, kind: (j.can ? 'rev' : 'sel') as 'rev' | 'sel', t: j.t, tipo: j.tipo, st: j.stL.split(' · ')[0] ?? j.stL, who: j.who, sc: j.sc })),
    ...vals.map((v) => ({ key: v.id, kind: 'sel' as const, t: v.t, tipo: v.tipo, st: v.stL, who: v.who, sc: v.sc })),
  ]

  const unidad = etiquetaMoneda(cd.moneda)
  const sec = {
    k: 'Caja',
    unit: unidad,
    infF: caja ? numero(caja.saldoCartola, dec) : '—',
    espF: caja ? numero(caja.saldoLibro, dec) : '—',
    espSrc: 'libro al corte',
    diffF: conDato(dif, (x) => numero(x, dec, true)),
    js,
    resSt: VEREDICTO[cd.veredicto],
    resSc: (cd.veredicto === 'DESCUADRA' ? 'warn' : cd.veredicto === 'SIN_EVALUAR' ? 'mut' : 'ok') as Tono,
    appF: caja ? `${numero(caja.sinExplicar, dec, true)} ${unidad}` : '—',
    note:
      cd.veredicto === 'SIN_EVALUAR'
        ? `El cuadre de esta cuenta todavía no se evalúa: la diferencia es preliminar. Tolerancia del contrato de la fuente: ${numero(cd.tolerancia, dec)} ${unidad}.`
        : `Tolerancia del contrato de la fuente: ${numero(cd.tolerancia, dec)} ${unidad}. «Queda» es la diferencia menos las justificaciones ya aplicadas.`,
  }

  const movs = movimientosDe({ carteraIds: [cd.carteraId], mes: periodo }).filter((m) => m.cuentaId === cd.cuentaId)
  const lines = movs.map((m) => fila(m, referencia))
  const evidencia: Record<string, FilaArchivo[]> = {}
  const histItem: Record<string, { t: string; at: string }[]> = {}
  for (const i of items) {
    evidencia[i.codigo] = movs.filter((m) => m.itemId === i.codigo).map((m) => fila(m, referencia))
    histItem[i.codigo] = i.actividad.map((a) => ({ t: `${a.quien}: ${a.que}`, at: fechaHora(a.en) }))
  }
  const hist = [
    ...(eSaldos?.recibidoEn ? [{ en: eSaldos.recibidoEn, t: `Llegó el archivo de saldos de ${cus?.nombre ?? 'el custodio'}` }] : []),
    ...(eMov?.recibidoEn ? [{ en: eMov.recibidoEn, t: `Llegó el archivo de movimientos de ${cus?.nombre ?? 'el custodio'}` }] : []),
    ...items.flatMap((i) => i.actividad.map((a) => ({ en: a.en, t: `${i.codigo} · ${a.quien}: ${a.que}` }))),
  ]
    .sort((x, y) => (x.en < y.en ? -1 : x.en > y.en ? 1 : 0))
    .map((h) => ({ t: h.t, at: fechaHora(h.en) }))

  const archivo = eMov?.archivo ?? eSaldos?.archivo ?? null
  const file = archivo ? archivo.nombre : `Cartola de movimientos de ${cus?.nombre ?? 'el custodio'}: sin recibir`
  const fileM = archivo
    ? `${fechaCorta(cd.corte)} · ${numero(String(archivo.filas))} filas · versión ${archivo.version}`
    : 'el archivo no llegó'

  const primero = items[0]
  const esc = {
    checks: [
      ...(primero ? [primero.detalle] : []),
      ...hayControlFalla.map((c) => `${c.qc} · ${c.nombre}: ${c.detalle}`),
    ],
    hip: primero ? textoPropuesta(primero) : 'Sin ítems abiertos.',
    ask: primero ? `Decidir cómo se resuelve «${primero.titulo}».` : '',
  }

  return {
    id: cd.id,
    prio,
    cust: cus?.nombre ?? 'Custodio no encontrado',
    acc: cd.cuentaId,
    cli: fam?.nombre ?? 'Familia no encontrada',
    port: cart?.nombre ?? 'Cartera no encontrada',
    who,
    meta: `Prioridad ${prio} · ${fam?.nombre ?? ''} · ${cart?.nombre ?? ''} · responsable ${who} · corte ${fecha(cd.corte)}`,
    why,
    stages,
    sec,
    vals,
    todo,
    pendN,
    file,
    fileM,
    controles: (eSaldos?.controles ?? []).map((c) => `${c.qc} · ${c.nombre}: ${c.resultado.replace('_', ' ')}`),
    lines,
    hist,
    evidencia,
    histItem,
    esc,
  }
}

