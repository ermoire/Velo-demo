// Flujo de ingesta · entregas del corte leídas de Quillay Patrimonial (una por cuenta, tipo de archivo y período).
// La ventana de entrega (inicio, hora límite, hora de corte) sale de @/datos/ventanas (única fuente, dato propio).
// La duración de cada etapa sale de src/datos/operacion.ts. Nada se calcula aquí: solo se busca, se filtra, se ordena y se da formato.
import { DATOS, cuenta, custodio, nombreCustodio, nombreFamilia } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import { DIA_VENTANA, ROTULO_VENTANAS, ventanaDe, ventanaFuente } from '@/datos/ventanas'
import { ENTREGAS_PRECIO, historialRecepcion, type RecepcionPasada } from '@/datos/ingesta'
import type { Entrega } from '@/varenne/tipos'

export const CORTE: string = DATOS.firma.corte

export type FlujoId = 'mov' | 'sal' | 'pre'
export type RecepcionVista = 'ok' | 'late' | 'miss' | 'pend' | 'idle' | 'nocfg'
export type ProcesoVista = 'ok' | 'err' | 'none'

export interface ArchivoEsperado {
  fl: FlujoId
  id: string
  /** Id de la entrega («ENT-…»), para buscar su historial. */
  entregaId: string
  /** Canal de entrega (SFTP, correo, API, descarga). */
  canal: string
  /** Calendario de días hábiles de la fuente. */
  calendario: string
  /** Hitos de la ventana: inicio, hora límite y hora de corte («HH:MM»), o null si no está declarada. */
  ventana: { ini: string; lim: string; cor: string } | null
  /** Recepción en los cierres anteriores, del más reciente al más antiguo. */
  historial: RecepcionPasada[]
  cli: string
  cus: string
  custodioId: string
  nombre: string
  fmt: string
  archivo: string | null
  cuentaRef: string
  periodo: string
  /** Día de recepción (AAAA-MM-DD) tal como viene en `recibidoEn`, o null si no llegó. */
  dia: string | null
  /** Hora de recepción «HH:MM», o null. */
  hora: string | null
  /** Hora de recepción en minutos desde medianoche, solo para ubicar el marcador en el eje. */
  min: number | null
  rec: RecepcionVista
  proc: ProcesoVista
  version: number | null
  filas: number | null
  sha: string | null
  controles: Entrega['controles']
  itemId: string | null
}

export const REC_ETIQUETA: Record<RecepcionVista, { l: string; c: string; corta: string }> = {
  ok: { l: 'Recibido a tiempo', c: 'c-ok', corta: 'Recibido' },
  late: { l: 'Recibido tarde', c: 'c-wait', corta: 'Recibido tarde' },
  miss: { l: 'No recibido', c: 'c-err', corta: 'No recibido' },
  pend: { l: 'Pendiente', c: 'c-pend', corta: 'Pendiente' },
  idle: { l: 'Sin actividad', c: 'c-pend', corta: 'Sin actividad' },
  nocfg: { l: 'Sin configurar', c: 'c-pend', corta: 'Sin configurar' },
}

export const PRC_ETIQUETA: Record<ProcesoVista, { l: string; c: string }> = {
  ok: { l: 'Controles sin falla', c: 'c-ok' },
  err: { l: 'Control con falla', c: 'c-err' },
  none: { l: 'Sin ejecución', c: 'c-pend' },
}

const REC: Record<Entrega['recepcion'], RecepcionVista> = {
  a_tiempo: 'ok',
  tarde: 'late',
  faltante: 'miss',
  pendiente: 'pend',
  sin_actividad: 'idle',
  sin_configurar: 'nocfg',
}

const TIPO: Record<Entrega['tipoArchivo'], { fl: FlujoId; rotulo: string }> = {
  movimientos: { fl: 'mov', rotulo: 'Movimientos' },
  saldos: { fl: 'sal', rotulo: 'Saldos y posiciones' },
  precios: { fl: 'pre', rotulo: 'Precios' },
}

function minutos(iso: string | null): number | null {
  if (iso === null) return null
  const h = /T(\d{2}):(\d{2})/.exec(iso)
  return h ? Number(h[1]) * 60 + Number(h[2]) : null
}

function procesoDe(e: Entrega): ProcesoVista {
  if (e.archivo === null) return 'none'
  return e.controles.some((c) => c.resultado === 'falla') ? 'err' : 'ok'
}

const DE_QUILLAY: ArchivoEsperado[] = DATOS.entregas.map((e) => {
  const cta = cuenta(e.cuentaId)
  const tipo = TIPO[e.tipoArchivo]
  const ref = cta?.referencia ?? e.cuentaId
  const v = ventanaDe(e.custodioId)
  return {
    fl: tipo.fl,
    id: e.id.replace('ENT-', ''),
    entregaId: e.id,
    canal: v?.canal ?? '—',
    calendario: custodio(e.custodioId)?.calendario ?? '—',
    ventana: v ? { ini: v.desde, lim: v.hasta, cor: v.corte } : null,
    historial: historialRecepcion(e.id),
    cli: nombreFamilia(cta?.familiaId ?? null),
    cus: nombreCustodio(e.custodioId),
    custodioId: e.custodioId,
    nombre: `${tipo.rotulo} · cuenta ${ref}`,
    fmt: e.archivo ? (e.archivo.nombre.split('.').pop() ?? '').toUpperCase() : '—',
    archivo: e.archivo?.nombre ?? null,
    cuentaRef: ref,
    periodo: e.periodo,
    dia: e.recibidoEn ? e.recibidoEn.slice(0, 10) : null,
    hora: e.recibidoEn ? e.recibidoEn.slice(11, 16) : null,
    min: minutos(e.recibidoEn),
    rec: REC[e.recepcion],
    proc: procesoDe(e),
    version: e.archivo?.version ?? null,
    filas: e.archivo?.filas ?? null,
    sha: e.archivo?.sha256 ?? null,
    controles: e.controles,
    itemId: e.itemId,
  }
})

/** Archivos de precios del corte: Quillay no los trae; salen de @/datos/ingesta (una entrega por fuente de precio). */
const DE_PRECIOS: ArchivoEsperado[] = ENTREGAS_PRECIO.map((e) => {
  const v = ventanaFuente(e.fuenteId)
  return {
    fl: 'pre',
    id: e.id.replace('ENT-', ''),
    entregaId: e.id,
    canal: v?.canal ?? '—',
    calendario: 'Días hábiles de Chile, hora de Santiago',
    ventana: v ? { ini: v.desde, lim: v.hasta, cor: v.corte } : null,
    historial: historialRecepcion(e.id),
    cli: 'Fuente común',
    cus: v?.nombre ?? e.fuenteId,
    custodioId: e.fuenteId,
    nombre: e.nombre,
    fmt: e.archivo ? (e.archivo.nombre.split('.').pop() ?? '').toUpperCase() : '—',
    archivo: e.archivo?.nombre ?? null,
    cuentaRef: '—',
    periodo: e.periodo,
    dia: e.recibidoEn ? e.recibidoEn.slice(0, 10) : null,
    hora: e.recibidoEn ? e.recibidoEn.slice(11, 16) : null,
    min: minutos(e.recibidoEn),
    rec: REC[e.recepcion],
    proc: e.archivo === null ? 'none' : e.controles.some((c) => c.resultado === 'falla') ? 'err' : 'ok',
    version: e.archivo?.version ?? null,
    filas: e.archivo?.filas ?? null,
    sha: e.archivo?.sha256 ?? null,
    controles: e.controles,
    itemId: e.itemId,
  }
})

export const ARCHIVOS: ArchivoEsperado[] = [...DE_QUILLAY, ...DE_PRECIOS]

/** Días en que llegó al menos un archivo, en orden. */
export const DIAS: string[] = Array.from(new Set(ARCHIVOS.flatMap((a) => (a.dia ? [a.dia] : [])))).sort()

export const FLUJO_NOMBRE: Record<FlujoId, string> = {
  mov: 'movimientos',
  sal: 'saldos y posiciones',
  pre: 'precios',
}

/** «01-12-2026 06:10». */
export const llegada = (a: ArchivoEsperado): string => (a.dia && a.hora ? `${fecha(a.dia)} ${a.hora}` : '—')

export function esRevisar(a: ArchivoEsperado): boolean {
  return a.rec === 'late' || a.rec === 'miss' || a.proc === 'err'
}
export const esEspera = (a: ArchivoEsperado): boolean => a.rec === 'pend'
export const esAlDia = (a: ArchivoEsperado): boolean => a.rec === 'ok' && a.proc === 'ok'

/** Texto de estado de la fila: combina recepción y resultado de los controles. */
export function estadoFila(a: ArchivoEsperado): { lbl: string; cls: string } {
  const r = REC_ETIQUETA[a.rec]
  if (a.archivo !== null && a.proc === 'err') {
    return { lbl: a.rec === 'ok' ? 'Recibido con falla en un control' : `${r.corta} y con falla en un control`, cls: 'c-err' }
  }
  return { lbl: r.corta, cls: r.c }
}

export const resultadoControl: Record<Entrega['controles'][number]['resultado'], { l: string; c: string }> = {
  pasa: { l: 'Pasa', c: 'c-ok' },
  falla: { l: 'Falla', c: 'c-err' },
  no_aplica: { l: 'No aplica', c: 'c-pend' },
  sin_configurar: { l: 'Sin configurar', c: 'c-pend' },
  pendiente_datos: { l: 'Pendiente de datos', c: 'c-pend' },
}

/** Frase que resume el flujo; solo cuenta y nombra lo que dice el JSON. */
export function resumenFlujo(base: ArchivoEsperado[], fl: FlujoId): { s: string; sub: string } {
  if (base.length === 0) {
    return {
      s: `No hay archivos de ${FLUJO_NOMBRE[fl]} en este corte.`,
      sub: `Corte ${fecha(CORTE)}.`,
    }
  }
  const llegaron = base.filter((a) => a.archivo !== null).length
  const faltan = base.filter((a) => a.rec === 'miss')
  const tarde = base.filter((a) => a.rec === 'late')
  const fallas = base.filter((a) => a.proc === 'err')
  const partes: string[] = []
  if (faltan.length) partes.push(`${faltan.map((a) => `${a.cus} · ${a.nombre}`).join(', ')} ${faltan.length > 1 ? 'no llegaron' : 'no llegó'}`)
  if (tarde.length) partes.push(`${tarde.length} ${tarde.length > 1 ? 'llegaron tarde' : 'llegó tarde'}`)
  if (fallas.length) partes.push(`${fallas.length} con falla en un control`)
  const s = `Llegaron ${llegaron} de ${base.length} archivos de ${FLUJO_NOMBRE[fl]} del período ${base[0]?.periodo ?? '—'}.${partes.length ? ` ${partes.join('; ')}.` : ' Todos llegaron a tiempo y sin falla en los controles.'}`
  return {
    s,
    sub: `Corte ${fecha(CORTE)}. ${ROTULO_VENTANAS}, ${DIA_VENTANA}.`,
  }
}
