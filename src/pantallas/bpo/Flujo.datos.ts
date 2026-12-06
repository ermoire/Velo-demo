// Flujo de ingesta · la jornada de hoy para los clientes del BPO, segundo a segundo.
// Única fuente: src/datos/extra/jornada-ingesta.json (scripts/generar-jornada-ingesta.mjs, determinista): llegada de
// cada archivo, cola de control y resultado y duración de cada control de QA. Las ventanas salen de @/datos/ventanas.
// Aquí solo hay selectores puros: dado un instante `t` de la jornada (segundos desde medianoche) y lo hecho en la
// sesión, dicen en qué estado está cada archivo y cada control. Nada se inventa ni se calcula con float sobre montos.
import JORNADA from '@/datos/extra/jornada-ingesta.json'
import CATALOGO_FIRMAS from '@/datos/extra/firmas/catalogo.json'
import { ventanaDeFirma, ventanaFuente } from '@/datos/ventanas'
import { fecha, montoConMoneda } from '@/varenne/formato'

// ───────── tipos de los datos ─────────
export type TipoArchivo = 'saldos' | 'movimientos' | 'precios'
export type ResultadoControl = 'pasa' | 'falla' | 'no_aplica'
export type EtapaControl = 'recepcion' | 'lectura' | 'normalizacion' | 'validacion' | 'liberacion'

export interface FilaFalla {
  linea: number
  clave: string
  esperado: string
  recibido: string
  diferencia: string
  moneda: string | null
  monto?: string
  tolerancia?: string | null
  crudo: string
  encabezado: string
  artefacto: string
  corrida: string
  sha: string | null
  etapa: EtapaControl
  regla: string
  destino: string | null
  estado: 'retenido' | 'provisional' | 'sin_resolver' | 'promovido'
  caso: string | null
}
export interface ArchivoJornada {
  id: string
  firmaId: string | null
  entregaId: string
  tipo: TipoArchivo
  origenId: string
  origen: string
  cuentaId: string | null
  cuentaRef: string | null
  familiaId: string | null
  familia: string
  archivo: string
  sha: string | null
  filas: number
  llega: number | null
  intento: number
  historial: string
  controles: [string, ResultadoControl, number][]
  fallas: Record<string, { detalle: string; filas: FilaFalla[] }>
  corrida?: string
  inicio?: number
  bloqueado?: boolean
}
export interface ControlCatalogo {
  nombre: string
  etapa: EtapaControl
  regla: string
  fuente: string
  tolerancia: string
  pasa: string
  bloquea: boolean
  enlace: 'conciliacion' | 'precios' | 'equivalencias' | null
  resumen: string | null
}

const J = JORNADA as unknown as {
  corte: string
  fecha: string
  inicio: number
  fin: number
  ahora: number
  motores: number
  orden: Record<TipoArchivo, string[]>
  catalogo: Record<string, ControlCatalogo>
  archivos: ArchivoJornada[]
}

export const CORTE = J.corte
export const FECHA_JORNADA = J.fecha
/** Inicio y fin de la jornada, y el «ahora» de la jornada (segundos desde medianoche). */
export const INICIO = J.inicio
export const FIN = J.fin
export const AHORA = J.ahora
export const MOTORES = J.motores
export const CATALOGO: Readonly<Record<string, ControlCatalogo>> = J.catalogo
export const ARCHIVOS: readonly ArchivoJornada[] = J.archivos

export const ETAPA: Record<EtapaControl, string> = {
  recepcion: 'Recepción',
  lectura: 'Lectura',
  normalizacion: 'Normalización',
  validacion: 'Validación',
  liberacion: 'Liberación',
}
export const TIPO: Record<TipoArchivo, { l: string; pl: string }> = {
  saldos: { l: 'Saldos y posiciones', pl: 'Saldos y posiciones' },
  movimientos: { l: 'Movimientos', pl: 'Movimientos' },
  precios: { l: 'Precios', pl: 'Fuentes de precio' },
}
export const ENLACE: Record<
  'conciliacion' | 'precios' | 'equivalencias',
  { l: string; href: string }
> = {
  conciliacion: { l: 'Abrir en Conciliación', href: '/bpo/conciliacion' },
  precios: { l: 'Abrir en Precios', href: '/bpo/precios' },
  equivalencias: { l: 'Abrir en Equivalencias', href: '/bpo/equivalencias' },
}

export const nombreFirma = (id: string | null): string =>
  id === null ? 'Fuentes de precio' : (CATALOGO_FIRMAS.find((f) => f.id === id)?.nombre ?? id)

// ───────── sesión (lo hecho por la persona, se superpone a los datos) ─────────
export interface MarcaPersona {
  personaId: string
  en: number
}
export interface Aprobacion extends MarcaPersona {
  texto: string
}
export interface Reintento extends MarcaPersona {
  /** Instante de la jornada (s) en que se pidió: el control vuelve a correr desde ahí. */
  t: number
}
export interface SesionFlujo {
  aprobados: Readonly<Record<string, Aprobacion>>
  reenvios: Readonly<Record<string, MarcaPersona>>
  revisados: Readonly<Record<string, MarcaPersona>>
  /** Clave `<archivo>|<control>`. */
  reintentos: Readonly<Record<string, Reintento>>
}
export const SESION_VACIA: SesionFlujo = {
  aprobados: {},
  reenvios: {},
  revisados: {},
  reintentos: {},
}
export const claveReintento = (archivoId: string, codigo: string): string =>
  `${archivoId}|${codigo}`

// ───────── formato de horas y duraciones ─────────
const dos = (n: number) => String(n).padStart(2, '0')
/** «09:05» */
export const hhmm = (s: number): string =>
  `${dos(Math.floor(s / 3600))}:${dos(Math.floor((s % 3600) / 60))}`
/** «09:05:14» */
export const hhmmss = (s: number): string => `${hhmm(s)}:${dos(Math.floor(s % 60))}`
/** «2 min 14 s», «48 s», «1 h 05 min». */
export function duracion(s: number): string {
  const n = Math.max(0, Math.round(s))
  if (n < 60) return `${n} s`
  if (n < 3600) return `${Math.floor(n / 60)} min ${dos(n % 60)} s`
  return `${Math.floor(n / 3600)} h ${dos(Math.floor((n % 3600) / 60))} min`
}
const minutos = (s: number) => Math.max(1, Math.floor(s / 60))

// ───────── ventana ─────────
export interface VentanaArchivo {
  canal: string
  desde: string
  hasta: string
  corte: string
}
const seg = (h: string) => Number(h.slice(0, 2)) * 3600 + Number(h.slice(3, 5)) * 60
export function ventanaArchivo(a: ArchivoJornada): VentanaArchivo | null {
  const v = a.firmaId === null ? ventanaFuente(a.origenId) : ventanaDeFirma(a.firmaId, a.origenId)
  return v ? { canal: v.canal, desde: v.desde, hasta: v.hasta, corte: v.corte } : null
}

// ───────── estado en el instante t ─────────
export type EstadoArchivo =
  'aprobado' | 'alerta' | 'bloqueado' | 'control' | 'fila' | 'esperado' | 'atrasado'
export type EstadoControl = ResultadoControl | 'corriendo' | 'pendiente' | 'omitido'

export const ESTADO: Record<EstadoArchivo, { l: string; chip: string; orden: number }> = {
  bloqueado: { l: 'Bloqueado', chip: 'c-err', orden: 0 },
  atrasado: { l: 'Atrasado', chip: 'c-err', orden: 1 },
  alerta: { l: 'Con alerta', chip: 'c-wait', orden: 2 },
  control: { l: 'En control', chip: 'st-run', orden: 3 },
  fila: { l: 'En fila de control', chip: 'st-run', orden: 4 },
  esperado: { l: 'En cola', chip: 'c-pend', orden: 5 },
  aprobado: { l: 'Recibido y aprobado', chip: 'c-ok', orden: 6 },
}
export const RES_CONTROL: Record<EstadoControl, { l: string; chip: string }> = {
  pasa: { l: 'Pasa', chip: 'c-ok' },
  falla: { l: 'Falla', chip: 'c-err' },
  no_aplica: { l: 'No aplica', chip: 'c-pend' },
  corriendo: { l: 'En ejecución', chip: 'st-run' },
  pendiente: { l: 'En cola', chip: 'c-pend' },
  omitido: { l: 'No se ejecuta', chip: 'c-pend' },
}

export interface ControlEnT {
  codigo: string
  cat: ControlCatalogo
  estado: EstadoControl
  /** Resultado al terminar (aunque aún no haya terminado). */
  resultado: ResultadoControl | null
  inicio: number | null
  fin: number | null
  dur: number | null
  detalle: string
  filas: FilaFalla[]
  reintento: Reintento | null
}

export interface VistaArchivo {
  a: ArchivoJornada
  estado: EstadoArchivo
  texto: string
  controles: ControlEnT[]
  hechos: number
  total: number
  /** Duración del control del archivo (de inicio a fin, o hasta t si sigue corriendo). */
  dur: number | null
  retraso: number | null
  ventana: VentanaArchivo | null
  fin: number | null
  /** El primer control que falla (ya ejecutado), si hay. */
  falla: ControlEnT | null
  excepcion: Aprobacion | null
  reenvio: MarcaPersona | null
  revisado: MarcaPersona | null
  /** Recién cambió (llegó o terminó hace menos de `RECIENTE` s de jornada): para la animación sobria. */
  reciente: boolean
}
export const RECIENTE = 20

export function vistaArchivo(
  a: ArchivoJornada,
  t: number,
  s: SesionFlujo = SESION_VACIA,
): VistaArchivo {
  const ventana = ventanaArchivo(a)
  const orden = a.tipo === 'precios' ? a.controles.map((c) => c[0]) : J.orden[a.tipo]
  const ejecuta = new Map(a.controles.map((c) => [c[0], c]))
  const llego = a.llega !== null && a.llega <= t
  let cursor = a.inicio ?? null
  const controles: ControlEnT[] = orden.map((codigo) => {
    const cat = CATALOGO[codigo]
    const c = ejecuta.get(codigo)
    const f = a.fallas[codigo]
    const reintento = s.reintentos[claveReintento(a.id, codigo)] ?? null
    if (!c) {
      return {
        codigo,
        cat,
        estado: llego ? 'omitido' : 'pendiente',
        resultado: null,
        inicio: null,
        fin: null,
        dur: null,
        detalle: '',
        filas: [],
        reintento,
      }
    }
    const [, res, dur] = c
    const ini = cursor
    const fin = ini === null ? null : ini + dur
    cursor = fin
    let estado: EstadoControl = 'pendiente'
    if (llego && ini !== null && fin !== null) {
      if (t >= fin) estado = res
      else if (t >= ini) estado = 'corriendo'
    }
    // Reintento pedido en la sesión: el control vuelve a correr `dur` segundos desde el instante en que se pidió.
    if (reintento && fin !== null && t >= fin && t < reintento.t + dur && t >= reintento.t)
      estado = 'corriendo'
    const detalle = res === 'pasa' ? cat.pasa : (f?.detalle ?? cat.pasa)
    return {
      codigo,
      cat,
      estado,
      resultado: res,
      inicio: ini,
      fin,
      dur,
      detalle,
      filas: res === 'falla' ? (f?.filas ?? []) : [],
      reintento,
    }
  })
  const total = controles.length
  const hechos = controles.filter(
    (c) => c.estado === 'pasa' || c.estado === 'falla' || c.estado === 'no_aplica',
  ).length
  const finArchivo =
    a.inicio === undefined ? null : a.inicio + a.controles.reduce((x, c) => x + c[2], 0)
  const falla = controles.find((c) => c.estado === 'falla') ?? null
  const excepcion = s.aprobados[a.id] ?? null
  const reenvio = s.reenvios[a.id] ?? null
  const revisado = s.revisados[a.id] ?? null

  let estado: EstadoArchivo
  let texto: string
  let dur: number | null = null
  let retraso: number | null = null
  const corriendo = controles.some((c) => c.estado === 'corriendo')
  if (!llego) {
    const hasta = ventana ? seg(ventana.hasta) : FIN
    const corte = ventana ? seg(ventana.corte) : FIN
    if (t < hasta) {
      estado = 'esperado'
      texto = ventana ? `En cola · ventana hasta ${ventana.hasta}` : 'En cola'
    } else {
      estado = 'atrasado'
      retraso = t - hasta
      texto =
        t >= corte && ventana
          ? `Sin archivo al corte de las ${ventana.corte}`
          : `Atrasado ${minutos(retraso)} min`
    }
  } else if (a.inicio !== undefined && t < a.inicio) {
    estado = 'fila'
    texto = `En fila de control · llegó ${hhmm(a.llega as number)}`
  } else if (corriendo || (finArchivo !== null && t < finArchivo)) {
    estado = 'control'
    dur = t - (a.inicio as number)
    texto = `En control · ${hechos}/${total}`
  } else {
    dur = finArchivo !== null && a.inicio !== undefined ? finArchivo - a.inicio : null
    if (falla && a.bloqueado) {
      estado = 'bloqueado'
      texto = `Bloqueado: ${falla.cat.resumen ?? falla.cat.nombre.toLowerCase()}`
    } else if (falla) {
      estado = 'alerta'
      texto = `Alerta: ${falla.cat.resumen ?? falla.cat.nombre.toLowerCase()}`
    } else {
      estado = 'aprobado'
      texto = `✓ ${duracion(dur ?? 0)}`
    }
  }
  if (excepcion && (estado === 'alerta' || estado === 'bloqueado')) {
    estado = 'aprobado'
    texto = '✓ Aprobado con justificación'
  }
  const cambio = !llego
    ? null
    : estado === 'fila' || estado === 'control'
      ? (a.llega as number)
      : finArchivo
  const reciente = cambio !== null && t >= cambio && t - cambio < RECIENTE
  return {
    a,
    estado,
    texto,
    controles,
    hechos,
    total,
    dur,
    retraso,
    ventana,
    fin: finArchivo,
    falla,
    excepcion,
    reenvio,
    revisado,
    reciente,
  }
}

/** Archivos de los clientes elegidos más las fuentes de precio, que son comunes a todos. */
export function archivosDe(firmas: readonly string[]): ArchivoJornada[] {
  return ARCHIVOS.filter((a) => a.firmaId === null || firmas.includes(a.firmaId))
}

export const vistas = (
  archivos: readonly ArchivoJornada[],
  t: number,
  s: SesionFlujo = SESION_VACIA,
): VistaArchivo[] => archivos.map((a) => vistaArchivo(a, t, s))

// ───────── bosque ─────────
export interface Resumen {
  total: number
  procesados: number
  aprobados: number
  alertas: number
  bloqueados: number
  atrasados: number
  cola: number
  enControl: number
  enFila: number
  recibidos: number
  controlesHechos: number
  controlesTotal: number
  controlesFallan: number
  /** Duración media de control de los archivos terminados (s), o null. */
  medio: number | null
  porEstado: Record<EstadoArchivo, number>
}
export function resumen(vs: readonly VistaArchivo[]): Resumen {
  const porEstado = {
    aprobado: 0,
    alerta: 0,
    bloqueado: 0,
    control: 0,
    fila: 0,
    esperado: 0,
    atrasado: 0,
  } as Record<EstadoArchivo, number>
  let controlesHechos = 0
  let controlesTotal = 0
  let controlesFallan = 0
  let sumaDur = 0
  let nDur = 0
  for (const v of vs) {
    porEstado[v.estado]++
    controlesHechos += v.hechos
    controlesTotal += v.total
    controlesFallan += v.controles.filter((c) => c.estado === 'falla').length
    if (
      (v.estado === 'aprobado' || v.estado === 'alerta' || v.estado === 'bloqueado') &&
      v.dur !== null
    ) {
      sumaDur += v.dur
      nDur++
    }
  }
  const procesados = porEstado.aprobado + porEstado.alerta + porEstado.bloqueado
  return {
    total: vs.length,
    procesados,
    aprobados: porEstado.aprobado,
    alertas: porEstado.alerta,
    bloqueados: porEstado.bloqueado,
    atrasados: porEstado.atrasado,
    cola: porEstado.esperado + porEstado.fila,
    enControl: porEstado.control,
    enFila: porEstado.fila,
    recibidos: vs.length - porEstado.esperado - porEstado.atrasado,
    controlesHechos,
    controlesTotal,
    controlesFallan,
    medio: nDur ? Math.round(sumaDur / nDur) : null,
    porEstado,
  }
}

const pl = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
/** «112 de 168 archivos procesados · 3 con alertas · 2 bloqueados · 5 en control · 9 en cola · 4 atrasados».
 *  «En control» suma los que corren y los que esperan motor; «en cola», los que aún no llegan dentro de su ventana. */
export function titular(r: Resumen): string {
  const partes = [`${r.procesados} de ${pl(r.total, 'archivo procesado', 'archivos procesados')}`]
  if (r.alertas) partes.push(`${r.alertas} con ${r.alertas === 1 ? 'alerta' : 'alertas'}`)
  if (r.bloqueados) partes.push(pl(r.bloqueados, 'bloqueado', 'bloqueados'))
  if (r.enControl + r.enFila) partes.push(`${r.enControl + r.enFila} en control`)
  if (r.porEstado.esperado) partes.push(`${r.porEstado.esperado} en cola`)
  if (r.atrasados) partes.push(pl(r.atrasados, 'atrasado', 'atrasados'))
  return partes.join(' · ')
}

export type Agrupacion = 'cliente' | 'origen' | 'tipo'
export const AGRUPACIONES: { id: Agrupacion; l: string }[] = [
  { id: 'cliente', l: 'Cliente' },
  { id: 'origen', l: 'Custodio o fuente' },
  { id: 'tipo', l: 'Tipo de archivo' },
]
export interface Grupo {
  id: string
  nombre: string
  sub: string
  vistas: VistaArchivo[]
  resumen: Resumen
}
const ORDEN_FIRMA = (id: string | null) =>
  id === null ? 99 : CATALOGO_FIRMAS.findIndex((f) => f.id === id)

/** Agrupa en el orden de la jornada (clientes por catálogo, fuentes de precio al final). Cada grupo va por prioridad. */
export function agrupar(
  vs: readonly VistaArchivo[],
  por: Agrupacion,
  orden: Orden = 'prioridad',
): Grupo[] {
  const mapa = new Map<
    string,
    { nombre: string; sub: string; clave: number | string; vistas: VistaArchivo[] }
  >()
  for (const v of vs) {
    const a = v.a
    let id: string
    let nombre: string
    let sub: string
    let clave: number | string
    if (por === 'cliente') {
      id = a.firmaId ?? 'precios'
      nombre = nombreFirma(a.firmaId)
      sub =
        a.firmaId === null
          ? 'Comunes a todos los clientes'
          : 'Saldos y movimientos de sus custodios'
      clave = ORDEN_FIRMA(a.firmaId)
    } else if (por === 'origen') {
      id = a.origenId
      nombre = a.origen
      const w = v.ventana
      sub = w ? `${w.canal} · ventana ${w.desde} a ${w.hasta} · corte ${w.corte}` : ''
      clave = `${a.firmaId === null ? 1 : 0}${a.origen}`
    } else {
      id = a.tipo
      nombre = TIPO[a.tipo].pl
      sub = a.tipo === 'precios' ? 'Comunes a todos los clientes' : 'Un archivo por cuenta'
      clave = ['saldos', 'movimientos', 'precios'].indexOf(a.tipo)
    }
    const g = mapa.get(id) ?? { nombre, sub, clave, vistas: [] }
    g.vistas.push(v)
    mapa.set(id, g)
  }
  return [...mapa.entries()]
    .sort((x, y) => (x[1].clave < y[1].clave ? -1 : x[1].clave > y[1].clave ? 1 : 0))
    .map(([id, g]) => ({
      id,
      nombre: g.nombre,
      sub: g.sub,
      vistas: ordenar(g.vistas, orden),
      resumen: resumen(g.vistas),
    }))
}

export type Orden = 'prioridad' | 'llegada'
/** Prioridad: bloqueados, atrasados (más atraso primero), alertas, en control, en fila, en cola y aprobados (primero los
 *  aprobados con justificación en la sesión, luego los que terminaron más recién). */
export function ordenar(vs: readonly VistaArchivo[], orden: Orden = 'prioridad'): VistaArchivo[] {
  const llegada = (v: VistaArchivo) => v.a.llega ?? Number.MAX_SAFE_INTEGER
  return [...vs].sort((x, y) => {
    if (orden === 'prioridad') {
      const d = ESTADO[x.estado].orden - ESTADO[y.estado].orden
      if (d) return d
      if (x.estado === 'atrasado')
        return (y.retraso ?? 0) - (x.retraso ?? 0) || (x.a.id < y.a.id ? -1 : 1)
      if (x.estado === 'aprobado')
        return (
          (x.excepcion ? 0 : 1) - (y.excepcion ? 0 : 1) ||
          (y.fin ?? 0) - (x.fin ?? 0) ||
          (x.a.id < y.a.id ? -1 : 1)
        )
    }
    return llegada(x) - llegada(y) || (x.a.id < y.a.id ? -1 : 1)
  })
}

export type Filtro = 'todos' | 'revisar' | 'curso' | 'cola' | 'aprobados'
export const FILTROS: { id: Filtro; l: string; estados: EstadoArchivo[] }[] = [
  {
    id: 'todos',
    l: 'Todos',
    estados: ['aprobado', 'alerta', 'bloqueado', 'control', 'fila', 'esperado', 'atrasado'],
  },
  { id: 'revisar', l: 'Para revisar', estados: ['bloqueado', 'atrasado', 'alerta'] },
  { id: 'curso', l: 'En control', estados: ['control', 'fila'] },
  { id: 'cola', l: 'En cola', estados: ['esperado'] },
  { id: 'aprobados', l: 'Aprobados', estados: ['aprobado'] },
]
export const filtrar = (vs: readonly VistaArchivo[], f: Filtro): VistaArchivo[] => {
  const est = FILTROS.find((x) => x.id === f)?.estados ?? []
  return vs.filter((v) => est.includes(v.estado))
}

// ───────── textos de fila ─────────
export function nombreArchivo(a: ArchivoJornada): string {
  return a.tipo === 'precios' ? a.familia : `${TIPO[a.tipo].l} · cuenta ${a.cuentaRef}`
}
export function subArchivo(a: ArchivoJornada): string {
  return a.firmaId === null
    ? `${a.origen} · común a todos los clientes`
    : `${a.familia} · ${a.origen}`
}

/** Valor esperado o recibido tal como se ve: montos con su moneda en es-CL, textos tal cual. */
export function valorFila(v: string, moneda: string | null): string {
  return moneda && /^-?\d+(\.\d+)?$/.test(v) ? montoConMoneda(v, moneda) : v
}

export const ESTADO_REGISTRO: Record<FilaFalla['estado'], string> = {
  retenido: 'Retenido: no avanza',
  provisional: 'Provisional: bloquea su cartera',
  sin_resolver: 'Sin resolver: abre un caso',
  promovido: 'Promovido',
}

/** Recepción en los cierres anteriores («a» a tiempo, «t» tarde, «f» faltó), del más reciente al más antiguo. */
export function historialTexto(h: string): { aTiempo: number; tarde: number; falto: number } {
  return {
    aTiempo: [...h].filter((c) => c === 'a').length,
    tarde: [...h].filter((c) => c === 't').length,
    falto: [...h].filter((c) => c === 'f').length,
  }
}

// ───────── log de la jornada (exportar) ─────────
export interface EventoLog {
  t: number
  hora: string
  cliente: string
  origen: string
  archivo: string
  evento: string
  control: string
  resultado: string
  duracion: string
}
/** Todo lo que pasó hasta `t` en los archivos dados, en orden de hora: llegadas, controles terminados y atrasos. */
export function logJornada(vs: readonly VistaArchivo[], t: number): EventoLog[] {
  const ev: EventoLog[] = []
  for (const v of vs) {
    const a = v.a
    const base = {
      cliente: nombreFirma(a.firmaId),
      origen: a.origen,
      archivo: `${nombreArchivo(a)} · ${a.archivo}`,
    }
    if (a.llega !== null && a.llega <= t)
      ev.push({
        t: a.llega,
        hora: hhmmss(a.llega),
        ...base,
        evento: 'Llegó',
        control: '',
        resultado: `sha256 ${a.sha?.slice(0, 12) ?? ''}`,
        duracion: '',
      })
    for (const c of v.controles) {
      if (
        c.fin !== null &&
        c.fin <= t &&
        (c.estado === 'pasa' || c.estado === 'falla' || c.estado === 'no_aplica')
      )
        ev.push({
          t: c.fin,
          hora: hhmmss(c.fin),
          ...base,
          evento: 'Control terminado',
          control: `${c.codigo} · ${c.cat.nombre}`,
          resultado: RES_CONTROL[c.estado].l,
          duracion: duracion(c.dur ?? 0),
        })
    }
    if (v.estado === 'atrasado' && v.ventana) {
      const h = seg(v.ventana.hasta)
      ev.push({
        t: h,
        hora: hhmmss(h),
        ...base,
        evento: 'Pasó la hora límite sin archivo',
        control: '',
        resultado: v.texto,
        duracion: '',
      })
    }
  }
  return ev.sort((x, y) => x.t - y.t || (x.archivo < y.archivo ? -1 : 1))
}

export const rotuloJornada = (): string =>
  `Jornada del ${fecha(FECHA_JORNADA)} · corte ${fecha(CORTE)}`
