// Acciones en sesión: lo que la persona aprueba, responde, envía o guarda cambia la pantalla y queda guardado
// en sessionStorage mientras dure la pestaña. Al navegar a otra pantalla el cambio sigue ahí, y otra pantalla
// que lea la misma clave lo ve (p. ej. una pregunta respondida en el cliente se ve respondida en el BPO).
// Cada acción muestra un aviso en pasado con «Deshacer». Guía y claves compartidas: docs/ACCIONES.md.
//
// Regla de firma (docs/ACCIONES.md § «Sesión por firma»): todo lo guardado se separa por la firma activa
// («varenne:<clave>@ORG-EJ-02»), así lo hecho en Quillay no aparece en Arrayán (F01, CTA-001… se repiten entre
// firmas). Las únicas excepciones son las claves globales: las del BPO (prefijo «bpo.» o `definirMapa(…, { global:
// true })`), que guardan cada entidad por claveGlobal(firmaId, id), y las del mercado (ids de instrumento).
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { firmaActiva } from '@/datos/firma-seleccion'

import type { RegistroCambio } from '@/datos/estructura-edicion'

// ───────────────────────── almacén ─────────────────────────

/** Lo mínimo de `Storage` que usa el almacén (sessionStorage en el navegador; un Map en pruebas). */
export interface Almacen {
  getItem(clave: string): string | null
  setItem(clave: string, valor: string): void
  removeItem(clave: string): void
}

const PREFIJO = 'varenne:'

function almacenEnMemoria(): Almacen {
  const m = new Map<string, string>()
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  }
}

function almacenPorDefecto(): Almacen {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) return window.sessionStorage
  } catch {
    // sessionStorage bloqueado (modo privado estricto): la sesión vive en memoria.
  }
  return almacenEnMemoria()
}

let almacen: Almacen = almacenPorDefecto()
// La caché va por clave del almacén (ya con la firma), los oyentes por clave lógica.
const cache = new Map<string, unknown>()
const oyentes = new Map<string, Set<() => void>>()

/** Cambia el almacén (pruebas). Sin argumento usa uno nuevo en memoria. Limpia la caché. */
export function usarAlmacen(a: Almacen = almacenEnMemoria()): void {
  almacen = a
  cache.clear()
  deshacedores.clear()
}

// ───────────────────────── alcance: firma activa o global ─────────────────────────

const GLOBALES = new Set<string>()

/** Marca `clave` como global (no se separa por firma). Úsalo solo para claves del BPO o del mercado. */
export function marcarGlobal(clave: string): void {
  GLOBALES.add(clave)
}

/** ¿`clave` es global? Lo son las del BPO («bpo.…») y las marcadas con `marcarGlobal` / `definirMapa(…, { global })`. */
export const esGlobal = (clave: string): boolean => clave.startsWith('bpo.') || GLOBALES.has(clave)

/** Clave real en el almacén: «<clave>@<firma activa>» salvo que sea global. */
export const claveAlmacen = (clave: string): string =>
  esGlobal(clave) ? clave : `${clave}@${firmaActiva()}`

function avisar(clave: string): void {
  oyentes.get(clave)?.forEach((fn) => fn())
}

/** Valor guardado en la sesión para `clave`, o `undefined` si nadie lo cambió. Identidad estable entre lecturas. */
export function leerSesion<T>(clave: string): T | undefined {
  const k = claveAlmacen(clave)
  if (cache.has(k)) return cache.get(k) as T | undefined
  let valor: T | undefined
  try {
    const crudo = almacen.getItem(PREFIJO + k)
    valor = crudo === null ? undefined : (JSON.parse(crudo) as T)
  } catch {
    valor = undefined
  }
  cache.set(k, valor)
  return valor
}

/** Guarda `valor` (debe ser JSON). `undefined` borra la clave: la pantalla vuelve a sus datos de origen. */
export function escribirSesion<T>(clave: string, valor: T | undefined): void {
  const k = claveAlmacen(clave)
  try {
    if (valor === undefined) almacen.removeItem(PREFIJO + k)
    else almacen.setItem(PREFIJO + k, JSON.stringify(valor))
  } catch {
    // Sin espacio o sin almacén: el cambio queda solo en memoria.
  }
  cache.set(k, valor)
  avisar(clave)
}

/** Llama a `fn` cada vez que cambia `clave`. Devuelve la función para dejar de escuchar. */
export function suscribirSesion(clave: string, fn: () => void): () => void {
  let s = oyentes.get(clave)
  if (!s) oyentes.set(clave, (s = new Set()))
  s.add(fn)
  return () => {
    s.delete(fn)
  }
}

// ───────────────────────── registro de acciones ─────────────────────────

/** Una acción hecha en la sesión. `en` es la hora real (ms) en que se hizo. */
export interface Hecho {
  id: string
  texto: string
  /** Clave del almacén que cambió (si la hay) y entidad dentro de ella (p. ej. el código de la pregunta). */
  clave?: string
  entidad?: string
  en: number
}

// Dos registros: el de la firma activa (acciones sobre claves por firma) y el global del BPO (sobre claves globales).
const CLAVE_REGISTRO = '_registro'
const CLAVE_REGISTRO_GLOBAL = 'bpo._registro'
const registroDe = (clave: string | undefined): string =>
  clave !== undefined && esGlobal(clave) ? CLAVE_REGISTRO_GLOBAL : CLAVE_REGISTRO
const MAX_REGISTRO = 200
const SIN_HECHOS: readonly Hecho[] = []
// Las funciones para deshacer no se pueden guardar en sessionStorage: viven en memoria mientras la pestaña esté abierta.
const deshacedores = new Map<string, () => void>()
let secuencia = 0

/** Todas las acciones de la sesión, la más reciente primero. */
let unido:
  { local: readonly Hecho[]; global: readonly Hecho[]; todos: readonly Hecho[] } | undefined
export function registroSesion(): readonly Hecho[] {
  const local = leerSesion<Hecho[]>(CLAVE_REGISTRO) ?? SIN_HECHOS
  const global = leerSesion<Hecho[]>(CLAVE_REGISTRO_GLOBAL) ?? SIN_HECHOS
  if (!global.length) return local
  if (!local.length) return global
  // Identidad estable mientras no cambien (useSyncExternalStore la compara).
  if (unido?.local !== local || unido.global !== global)
    unido = { local, global, todos: [...local, ...global].sort((a, b) => b.en - a.en) }
  return unido.todos
}

/** La última acción sobre `clave` (y `entidad`, si se da) que sigue vigente (no deshecha). */
export function ultimoHecho(clave: string, entidad?: string): Hecho | undefined {
  return registroSesion().find(
    (h) => h.clave === clave && (entidad === undefined || h.entidad === entidad),
  )
}

/** Cómo se muestra el aviso. Por omisión, un toast de sonner; las pruebas lo cambian. */
export interface Mostrador {
  (texto: string, opciones: { detalle?: string; deshacer?: () => void }): void
}

const mostrarConSonner: Mostrador = (texto, { detalle, deshacer }) => {
  toast(texto, {
    description: detalle,
    duration: deshacer ? 7000 : 3600,
    action: deshacer ? { label: 'Deshacer', onClick: deshacer } : undefined,
  })
}
let mostrar: Mostrador = mostrarConSonner

/** Cambia cómo se muestran los avisos (pruebas). Sin argumento vuelve a sonner. */
export function usarMostrador(m: Mostrador = mostrarConSonner): void {
  mostrar = m
}

export interface Accion {
  /** Lo que pasó, en pasado y concreto: «Precio aprobado», «Respuesta enviada a la familia Arancibia». */
  texto: string
  /** Una línea más de contexto bajo el texto (opcional): «Un analista la revisa antes de cerrar». */
  detalle?: string
  /** Hace el cambio. Debe escribir en el almacén (no solo en estado local) para que sobreviva a la navegación. */
  aplicar: () => void
  /** Revierte exactamente lo que hizo `aplicar`. Sin ella el aviso no ofrece «Deshacer». */
  deshacer?: () => void
  /** Para el historial: qué clave y qué entidad cambió (lo lee <EstadoAccion> y `ultimoHecho`). */
  clave?: string
  entidad?: string
  /** Texto del aviso al deshacer. Por omisión «Deshecho: <texto en minúscula>». */
  textoDeshecho?: string
}

/** Aplica la acción, la anota en el registro y muestra el aviso con «Deshacer». */
export function hacer(a: Accion): Hecho {
  a.aplicar()
  const h: Hecho = {
    id: `${Date.now().toString(36)}-${(++secuencia).toString(36)}`,
    texto: a.texto,
    en: Date.now(),
    ...(a.clave !== undefined ? { clave: a.clave } : {}),
    ...(a.entidad !== undefined ? { entidad: a.entidad } : {}),
  }
  const reg = registroDe(a.clave)
  escribirSesion(reg, [h, ...(leerSesion<Hecho[]>(reg) ?? SIN_HECHOS)].slice(0, MAX_REGISTRO))
  const fn = a.deshacer
  if (fn) {
    deshacedores.set(h.id, () => {
      fn()
      mostrar(a.textoDeshecho ?? `Deshecho: ${minusculaInicial(a.texto)}`, {})
    })
  }
  mostrar(a.texto, { detalle: a.detalle, deshacer: fn ? () => deshacerHecho(h.id) : undefined })
  return h
}

/** Deshace una acción por su id (una sola vez). Devuelve `false` si ya no se puede. */
export function deshacerHecho(id: string): boolean {
  const fn = deshacedores.get(id)
  if (!fn) return false
  deshacedores.delete(id)
  for (const reg of [CLAVE_REGISTRO, CLAVE_REGISTRO_GLOBAL]) {
    const lista = leerSesion<Hecho[]>(reg) ?? SIN_HECHOS
    if (lista.some((h) => h.id === id))
      escribirSesion(
        reg,
        lista.filter((h) => h.id !== id),
      )
  }
  fn()
  return true
}

/** Aviso sin cambio de datos (p. ej. «Enlace copiado», «Excel descargado»). No ofrece «Deshacer». */
export function accionHecha(texto: string, opciones: { detalle?: string } = {}): void {
  mostrar(texto, { detalle: opciones.detalle })
}

function minusculaInicial(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1)
}

/** Borra todo lo guardado en la sesión por estas funciones (no toca otras claves de sessionStorage). */
export function limpiarSesion(claves: readonly string[]): void {
  for (const c of [...claves, CLAVE_REGISTRO, CLAVE_REGISTRO_GLOBAL]) escribirSesion(c, undefined)
  deshacedores.clear()
}

// ───────────────────────── valores y mapas por clave ─────────────────────────

/**
 * Cambia el valor completo de `clave` como acción: aviso con «Deshacer», que devuelve el valor anterior.
 * Para colecciones por entidad usa `mapa.hacer` (deshace solo esa entidad).
 */
export function cambiarSesion<T>(
  clave: string,
  inicial: T,
  siguiente: T | ((antes: T) => T),
  texto: string,
  opciones: Pick<Accion, 'detalle' | 'entidad' | 'textoDeshecho'> = {},
): Hecho {
  const antes = leerSesion<T>(clave)
  const nuevo =
    typeof siguiente === 'function'
      ? (siguiente as (a: T) => T)(antes === undefined ? inicial : antes)
      : siguiente
  return hacer({
    ...opciones,
    texto,
    clave,
    aplicar: () => escribirSesion(clave, nuevo),
    deshacer: () => escribirSesion(clave, antes),
  })
}

/** Colección de la sesión indexada por id de entidad (código de pregunta, id de instrumento…). */
export interface MapaSesion<V> {
  readonly clave: string
  /** Todas las entradas cambiadas en la sesión. */
  todos(): Readonly<Record<string, V>>
  /** La entrada de `id`, o `undefined` si sigue como en los datos de origen. */
  get(id: string): V | undefined
  /** Cambia una entrada sin aviso (estado que debe persistir pero no es una acción). `undefined` la borra. */
  poner(id: string, valor: V | undefined): void
  /** Cambia una entrada como acción: aviso en pasado y «Deshacer» que restaura solo esa entrada. */
  hacer(
    id: string,
    valor: V | undefined,
    texto: string,
    opciones?: Pick<Accion, 'detalle' | 'textoDeshecho'>,
  ): Hecho
}

const VACIO: Readonly<Record<string, never>> = Object.freeze({})

/**
 * Declara una colección compartida. Declárala una sola vez (en este archivo si la leen varias pantallas).
 * Se guarda por firma activa; `{ global: true }` solo para mapas del BPO con claves claveGlobal(firmaId, id) o del
 * mercado (ids de instrumento). Las claves «bpo.…» ya son globales.
 */
export function definirMapa<V>(clave: string, opciones: { global?: boolean } = {}): MapaSesion<V> {
  if (opciones.global) marcarGlobal(clave)
  const todos = (): Readonly<Record<string, V>> => leerSesion<Record<string, V>>(clave) ?? VACIO
  const poner = (id: string, valor: V | undefined) => {
    const sig: Record<string, V> = { ...todos() }
    if (valor === undefined) delete sig[id]
    else sig[id] = valor
    escribirSesion(clave, Object.keys(sig).length ? sig : undefined)
  }
  return {
    clave,
    todos,
    get: (id) => todos()[id],
    poner,
    hacer(id, valor, texto, opciones = {}) {
      const antes = todos()[id]
      return hacer({
        ...opciones,
        texto,
        clave,
        entidad: id,
        aplicar: () => poner(id, valor),
        deshacer: () => poner(id, antes),
      })
    },
  }
}

// ───────────────────────── hooks ─────────────────────────

/**
 * Valor de la sesión para `clave` con su setter y su historial. Se vuelve a pintar cuando cualquier pantalla
 * o acción lo cambia. `inicial` es lo que hay si nadie lo cambió (no se guarda).
 *
 *   const { valor, set, hacer, ultimo } = useSesion('cubo.guardado', false)
 *   hacer(true, 'Cubo guardado')          // aviso + Deshacer
 */
export function useSesion<T>(clave: string, inicial: T) {
  const guardado = useSyncExternalStore(
    (fn) => suscribirSesion(clave, fn),
    () => leerSesion<T>(clave),
    () => undefined,
  )
  const valor = guardado === undefined ? inicial : guardado
  const set = useCallback(
    (v: T | ((antes: T) => T)) => {
      const antes = leerSesion<T>(clave)
      const base = antes === undefined ? inicial : antes
      escribirSesion(clave, typeof v === 'function' ? (v as (a: T) => T)(base) : v)
    },
    // `inicial` suele ser un literal: no debe recrear el setter en cada render.
    [clave],
  )
  const historial = useHistorial(clave)
  return {
    valor,
    set,
    /** Cambia el valor como acción (aviso en pasado + Deshacer). */
    hacer: (
      siguiente: T | ((antes: T) => T),
      texto: string,
      opciones?: Pick<Accion, 'detalle' | 'entidad' | 'textoDeshecho'>,
    ) => cambiarSesion(clave, inicial, siguiente, texto, opciones),
    /** Acciones vigentes sobre esta clave, la más reciente primero. */
    historial,
    ultimo: historial[0],
  }
}

/** Entradas vigentes de un mapa compartido; se vuelve a pintar cuando cambian. */
export function useMapa<V>(mapa: MapaSesion<V>): Readonly<Record<string, V>> {
  const v = useSyncExternalStore(
    (fn) => suscribirSesion(mapa.clave, fn),
    () => leerSesion<Record<string, V>>(mapa.clave),
    () => undefined,
  )
  return v ?? VACIO
}

/** Acciones vigentes (no deshechas) sobre `clave` (o todas si no se da), la más reciente primero. */
export function useHistorial(clave?: string, entidad?: string): readonly Hecho[] {
  const todos = useSyncExternalStore(
    (fn) => {
      const a = suscribirSesion(CLAVE_REGISTRO, fn)
      const b = suscribirSesion(CLAVE_REGISTRO_GLOBAL, fn)
      return () => {
        a()
        b()
      }
    },
    registroSesion,
    () => SIN_HECHOS,
  )
  if (clave === undefined) return todos
  return todos.filter((h) => h.clave === clave && (entidad === undefined || h.entidad === entidad))
}

// ───────────────────────── hora relativa ─────────────────────────

/** «ahora», «hace 2 min», «hace 3 h»; pasado un día, la fecha y hora es-CL («06-12-2026 14:05»). */
export function haceCuanto(en: number, ahora: number = Date.now()): string {
  const s = Math.max(0, Math.round((ahora - en) / 1000))
  if (s < 45) return 'ahora'
  const min = Math.round(s / 60)
  if (min < 60) return `hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = new Date(en)
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)}-${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`
}

/** Hora actual que se renueva cada `cadaMs` (para que «ahora» pase a «hace 1 min» sin recargar). */
export function useAhora(cadaMs = 30_000): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAhora(Date.now()), cadaMs)
    return () => window.clearInterval(t)
  }, [cadaMs])
  return ahora
}

// ───────────────────────── claves compartidas ─────────────────────────
// Toda clave que lean dos pantallas o más se declara aquí, con su tipo, y se lista en docs/ACCIONES.md.
// Las claves de una sola pantalla pueden vivir en esa pantalla con el prefijo de su ruta («cliente.cubo.…»).

/** Respuesta de la firma a una pregunta de la cola de validación. */
export interface RespuestaPregunta {
  /** Texto tal como se envió («Sí, confirmo. Detalle…»). */
  texto: string
  /** Persona que respondió (id de `personas`, p. ej. la administradora de la firma). Cada lado la muestra a su modo («Tú» en el cliente). */
  personaId: string
  en: number
}
/** Por código de pregunta (p. ej. «Q-1042»). Escribe /cliente/clivalidar; leen las vistas de preguntas del cliente y del BPO. */
export const RESPUESTAS_PREGUNTAS = definirMapa<RespuestaPregunta>('preguntas.respuestas')

/** Decisión del Head del BPO sobre un ajuste de precio propuesto (cuatro ojos). */
export interface DecisionAjuste {
  estado: 'Aprobado' | 'Rechazado'
  /** Quien decide (id de `personas`; el Head del BPO). */
  personaId: string
  motivo?: string
  en: number
}
/** Por id de instrumento. Escribe /bpo/precios; lo ven /cliente/precios y /bpo/precios (cuerpo compartido), QA y Activos. */
export const DECISIONES_AJUSTE = definirMapa<DecisionAjuste>('precios.ajustes', { global: true })

/** Pedido de precio al proveedor de un instrumento. */
export interface PedidoPrecio {
  proveedor: string
  /** Quien lo pidió (id de `personas`: el equipo BPO o la administradora de la firma). */
  personaId: string
  en: number
}
/** Por id de instrumento. Escribe Precios (los dos lados); lo pueden leer QA y Activos. */
export const PEDIDOS_PRECIO = definirMapa<PedidoPrecio>('precios.pedidos', { global: true })

/** Ticket o solicitud abierta desde una pantalla. */
export interface TicketSesion {
  numero: string
  titulo: string
  /** Lo que se pide, tal como se escribió en el formulario. */
  detalle?: string
  urgente?: boolean
  /** Ruta desde la que se abrió («/bpo/precios»). */
  origen: string
  /** Entidades a las que se refiere (ids de instrumento, códigos de movimiento…). */
  referencias: readonly string[]
  lado: 'cliente' | 'bpo'
  en: number
  /** Familia a la que se refiere, tal como se eligió en el formulario («Todas las familias», «Familia Beltrán»). Opcional. */
  familia?: string
  /** Tipo de solicitud del cliente (Consulta, Dato, Soporte, Mejora). Opcional: sin él, CliSolic la muestra como «Dato». */
  tipo?: string
}
/** Por número de ticket. Escriben las pantallas con «Abrir ticket» / «Pedir ticket a varenne»; leen CliSolic y Proceso. */
export const TICKETS = definirMapa<TicketSesion>('tickets')

/** Número del próximo ticket de la sesión («T-0419», «T-0420», …). */
export function siguienteTicket(): string {
  const usados = Object.keys(TICKETS.todos())
    .map((k) => Number(k.replace(/\D/g, '')))
    .filter((n) => Number.isFinite(n))
  const n = usados.length ? Math.max(...usados) + 1 : 419
  return `T-${String(n).padStart(4, '0')}`
}

/** Decisión de la firma sobre el caso abierto de un cliente en «Cierre de hoy» (/cliente/main). */
export interface DecisionCierre {
  /** confirmar: acepta la explicación de varenne · cliente: la familia confirmó por otro canal ·
   *  enviar: la pregunta sale al canal de la familia en Mensajes · responder: respuesta con información. */
  accion: 'confirmar' | 'cliente' | 'enviar' | 'responder'
  /** Código del ítem de la cola que se decidió (INC-…). */
  codigo: string
  /** Texto de la respuesta, si la hubo. */
  texto?: string
  /** Quien decide (id de `personas`: la administradora de la firma). */
  personaId: string
  en: number
}
/** Por id de familia. Escribe /cliente/main (casos sin pregunta abierta); leen Main, el menú (cierres por revisar),
 *  /cliente/operacion y /cliente/cierresla. Las preguntas abiertas se responden en RESPUESTAS_PREGUNTAS. */
export const DECISIONES_CIERRE = definirMapa<DecisionCierre>('cierre.decisiones')

// ───────────────────────── cubo y movimientos (cliente) ─────────────────────────
// Los ids (CTA-001, MOV-…) son locales a cada firma (docs/DATOS-FIRMAS.md): como toda clave no global, se guardan
// por firma activa («varenne:movimientos.gestion@ORG-EJ-02»).

/** Cómo quedó armado un cubo: lo mínimo para volver a abrirlo igual. */
export interface ConfigCubo {
  /** Moneda base de las carteras ('CLP' | 'USD'). */
  cur: string
  /** Qué muestran las celdas: 'val' valores, 'pct' % del total, 'var' variación. */
  mode: string
  /** Dimensión en filas y en columnas (claves de las dimensiones del cubo). */
  rd: string
  cd: string
  /** Métricas agregadas ('pos', 'dur'). */
  extra: readonly string[]
  /** Id del período del cubo. */
  per: string
}
/** Cubo guardado (o reporte en borrador hecho desde un cubo). */
export interface CuboGuardado {
  nombre: string
  config: ConfigCubo
  /** Ruta desde la que se guardó («/cliente/cubo» o «/cliente/cuboops»). */
  origen: string
  personaId: string
  en: number
}
/** Por id («CB-001»…). Escriben /cliente/cubo y /cliente/cuboops (mismos datos de renta fija); los dos los listan. */
export const CUBOS_GUARDADOS = definirMapa<CuboGuardado>('cubo.guardados')
/** Por id («RP-001»…). «Convertir en reporte» en los dos cubos; debería leerlo Reporting (/cliente/cartola). */
export const REPORTES_CUBO = definirMapa<CuboGuardado>('cubo.reportes')

/** Siguiente id libre de un mapa con ids «XX-001»: `siguienteId(CUBOS_GUARDADOS, 'CB')` → «CB-001», «CB-002»… */
export function siguienteId(mapa: Pick<MapaSesion<unknown>, 'todos'>, prefijo: string): string {
  const usados = Object.keys(mapa.todos())
    .filter((k) => k.startsWith(`${prefijo}-`))
    .map((k) => Number(k.slice(prefijo.length + 1)))
    .filter((n) => Number.isFinite(n))
  const n = usados.length ? Math.max(...usados) + 1 : 1
  return `${prefijo}-${String(n).padStart(3, '0')}`
}

/** Lo que la firma hizo con un movimiento en la sesión (encima del estado que traen los datos). */
export interface GestionMovimiento {
  /** Nuevo estado: 'done' registrado y cuadrado, 'pend' por liquidar, 'q' en pregunta. Sin él, el de los datos. */
  estado?: 'done' | 'pend' | 'q'
  /** Tipo con que se registró (clave de TipoMovimiento: 'aporte', 'retiro'…). */
  tipo?: string
  /** Pregunta enviada desde la ficha del movimiento. */
  pregunta?: { a: 'cliente' | 'custodio'; texto: string; en: number }
  justificacion?: { texto: string; en: number }
  /** Horas (ms) de «Marcar revisado», «Recordar» y «Avisarme si no llega». */
  revisado?: number
  recordado?: number
  aviso?: number
  personaId: string
  en: number
}
/** Por id de movimiento. Escribe /cliente/movimientos; deberían leerlo /bpo/movimientos, /bpo/qa y el cierre. */
export const GESTION_MOVIMIENTOS = definirMapa<GestionMovimiento>('movimientos.gestion')

/** Un paso del cliente sobre una solicitud ya abierta: responder a varenne, escribirle o reabrirla. */
export interface PasoSolicitud {
  tipo: 'respuesta' | 'mensaje' | 'reabrir'
  /** Texto enviado (respuesta o mensaje); vacío al reabrir. */
  texto?: string
  en: number
}
/** Lo que el cliente hizo en la sesión sobre una solicitud, en orden. */
export interface SeguimientoSolicitud {
  pasos: readonly PasoSolicitud[]
}
/**
 * Por id de solicitud («SUP-0414», «T-0419»). Escribe /cliente/clisolic (responder, escribir, reabrir); lo lee
 * /cliente/cliestado (abiertas, las que esperan tu respuesta). Deshacer quita solo el último paso.
 */
export const SEGUIMIENTO_SOLICITUDES = definirMapa<SeguimientoSolicitud>('solicitudes.seguimiento')

// ── CRM y Propuestas (cliente · Gerencial) ──

/** Prospecto creado en la sesión desde /cliente/crm («Nuevo prospecto»). Monto en pesos, string decimal. */
export interface ProspectoSesion {
  nombre: string
  nota: string
  origen: 'referida' | 'evento' | 'web' | 'otro'
  monto: string
  banqueroId: string | null
  /** Etapa en que se creó (id de etapa del embudo: primer, diagnostico, propuesta, cierre). */
  etapa: string
  personaId: string
  en: number
}
/** Por id de prospecto («crm-n-…»). Escribe /cliente/crm; lo lee /cliente/propuestas (a quién va una propuesta nueva). */
export const PROSPECTOS_CRM = definirMapa<ProspectoSesion>('crm.prospectos')

/** Etapa a la que se movió un prospecto (de los datos o de la sesión). */
export interface EtapaProspecto {
  etapa: string
  personaId: string
  en: number
}
/** Por id de prospecto. Escribe /cliente/crm («Mover a…»); lo puede leer /cliente/propuestas. */
export const ETAPAS_PROSPECTO = definirMapa<EtapaProspecto>('crm.etapas')

// ───────────── Cartola, Carteras y Head (cliente) · auditoría de cartera (cliente y BPO) ─────────────
// Estas claves guardan cada entidad con el id «ORG-EJ-02/C01» (el mismo formato que `claveGlobal` de
// src/datos/firmas.ts) y cada pantalla lee solo las de su firma con `deFirma`. Desde que el almacén separa por firma
// activa, en las claves del cliente el prefijo es redundante (se mantiene por compatibilidad); en las globales
// (auditoria.senales, que escribe también el BPO con otra firma) sigue siendo lo que las separa.

/** Id de una entidad dentro de una firma: «ORG-EJ-02/C01». */
export const idEnFirma = (firmaId: string, id: string): string => `${firmaId}/${id}`

/** Las entradas de una firma, con su id local («C01»). */
export function deFirma<V>(mapa: Readonly<Record<string, V>>, firmaId: string): Record<string, V> {
  const p = `${firmaId}/`
  const out: Record<string, V> = {}
  for (const [k, v] of Object.entries(mapa)) if (k.startsWith(p)) out[k.slice(p.length)] = v
  return out
}

/** Ids locales de una lista de ids globales que son de esa firma (p. ej. las favoritas). */
export const idsDeFirma = (ids: readonly string[], firmaId: string): string[] =>
  ids.filter((k) => k.startsWith(`${firmaId}/`)).map((k) => k.slice(firmaId.length + 1))

/** Envío de una cartola a la familia desde /cliente/cartola («Enviar al cliente»). */
export interface EnvioCartola {
  /** Alcance enviado («cartera:C01», «familia:F01») y su nombre visible. */
  alcance: string
  nombre: string
  /** Familia que la recibe y correo al que se envió (lo escribe la persona en el formulario). */
  familia: string
  correo: string
  /** Período y moneda de la vista enviada (etiquetas visibles). */
  periodo: string
  moneda: string
  mensaje?: string
  /** Formatos adjuntos: «PDF», «Excel». */
  formatos: readonly string[]
  personaId: string
  en: number
}
/** Por alcance en la firma («ORG-EJ-01/cartera:C01»). Escribe /cliente/cartola; lo pueden leer CRM y Head («cartola enviada»). */
export const ENVIOS_CARTOLA = definirMapa<EnvioCartola>('cartola.envios')

/** Publicación de un cierre: lo aprueba quien firma en la firma. */
export interface PublicacionCierre {
  /** Corrida publicada («VAL-20261130-1») y mes visible («noviembre»). */
  corrida: string
  mes: string
  personaId: string
  en: number
}
/** Por corrida en la firma («ORG-EJ-01/VAL-20261130-1»). Escribe /cliente/head («Aprobar y publicar»); lo leen Head y Cartola. */
export const CIERRES_PUBLICADOS = definirMapa<PublicacionCierre>('cierres.publicados')

/** Clave de las carteras marcadas con estrella (`string[]` de ids globales «ORG-EJ-01/C05»; `idsDeFirma` las filtra). Escribe /cliente/carteras; lee /cliente/cartola. */
export const CLAVE_CARTERAS_FAVORITAS = 'carteras.favoritas'

/** Decisión sobre una señal de varenne en la auditoría de una cartera. */
export interface DecisionSenal {
  tipo: 'justificada' | 'excepcion'
  /** Justificación o motivo, tal como se escribió (mínimo 10 caracteres). */
  texto: string
  /** Texto de la señal al decidir (para el historial y la evidencia). */
  senal: string
  carteraId: string
  personaId: string
  lado: 'cliente' | 'bpo'
  en: number
}
/** Por id de posición en la firma («ORG-EJ-01/POS-0001»). Escribe la auditoría (src/comp/AuditoriaCartera.tsx) en /cliente/carteras y /bpo/carteras; la ven las dos. */
export const DECISIONES_SENAL = definirMapa<DecisionSenal>('auditoria.senales', { global: true })

/** Decisión del equipo BPO sobre un movimiento (registrarlo con un tipo, marcarlo por liquidar o preguntar qué es). */
export interface DecisionMovimiento {
  accion: 'registrado' | 'por_liquidar' | 'pregunta'
  /** Tipo con que se registró («aporte», «dividendo»…), solo en «registrado». */
  tipo?: string
  /** A quién se preguntó y qué, solo en «pregunta». */
  destino?: 'cliente' | 'custodio'
  texto?: string
  /** Quien decide (id de `personas`: el equipo BPO, P-01..P-03). */
  personaId: string
  en: number
}
/**
 * Por clave global de movimiento, `claveGlobal(firmaId, movId)` («ORG-EJ-02/MOV-0123»): los ids se repiten entre firmas.
 * Escribe /bpo/movimientos; lo puede leer /cliente/movimientos con `claveGlobal(firmaActiva(), id)`.
 */
export const DECISIONES_MOVIMIENTO = definirMapa<DecisionMovimiento>('movimientos.decisiones', {
  global: true,
})

/** Seguimiento pedido sobre un movimiento: recordatorio a la firma o aviso si la caja no llega. */
export interface SeguimientoMovimiento {
  tipo: 'recordatorio' | 'aviso'
  personaId: string
  en: number
}
/** Por `claveGlobal(firmaId, movId)` + «:recordatorio» o «:aviso». Escribe /bpo/movimientos. */
export const SEGUIMIENTOS_MOVIMIENTO = definirMapa<SeguimientoMovimiento>(
  'movimientos.seguimientos',
  { global: true },
)

// ───────────────────────── cola del cierre (BPO multi-cliente) ─────────────────────────
// Las claves van por claveGlobal(firmaId, id) («ORG-EJ-02/INC-…»): los códigos se repiten entre las firmas del BPO.

/** Cómo resolvió el equipo BPO un caso de la cola en Proceso del día. */
export interface ResolucionCaso {
  /** justificado: el caso queda resuelto · tarea: tarea interna creada · escalado: pasa a la familia o al supervisor. */
  modo: 'justificado' | 'tarea' | 'escalado'
  destino?: 'familia' | 'supervisor' | 'ambos'
  /** Clasificación con que se resolvió (la de varenne o la que eligió la persona). */
  clase: string
  causa: string
  /** Descripción, mensaje o texto de la tarea, tal como se escribió. */
  texto: string
  evidencia: string
  /** Quien resolvió (id de `personas` del equipo BPO). */
  personaId: string
  en: number
}
/** Por claveGlobal(firmaId, código de la cola). Escribe /bpo/proceso; leen /bpo/main (pendientes y bosque de clientes). */
export const RESOLUCIONES_CASO = definirMapa<ResolucionCaso>('cola.resoluciones', { global: true })

/** Solicitud publicada a la familia (o cliente) en su vista de cierre. */
export interface SolicitudFamilia {
  texto: string
  personaId: string
  en: number
}
/** Por claveGlobal(firmaId, código de la cola). Escribe /bpo/proceso («Solicitar a la familia», «Enviar a la familia»). */
export const SOLICITUDES_FAMILIA = definirMapa<SolicitudFamilia>('cola.solicitudes', {
  global: true,
})

/** Envío de las cartolas listas de una firma a valorización. */
export interface EnvioValorizacion {
  /** Ids de cuenta-día enviados. */
  cartolas: readonly string[]
  personaId: string
  en: number
}
/** Por id de firma. Escribe /bpo/proceso (paso 4); lo muestra /bpo/main en el bosque de clientes. */
export const ENVIOS_VALORIZACION = definirMapa<EnvioValorizacion>('cierre.valorizacion', {
  global: true,
})

/** Lo que el equipo BPO hizo en la sesión sobre la cartola de una cuenta-día (slide de cartola). */
export interface EstadoCartola {
  /** Justificaciones aprobadas y precios liberados, por código de ítem o id de instrumento. */
  ap?: Readonly<Record<string, { personaId: string; en: number }>>
  /** Justificaciones devueltas con su comentario. */
  dev?: Readonly<Record<string, { personaId: string; motivo: string; en: number }>>
  /** Justificaciones agregadas a mano: explican lo que quedaba sin explicar (`monto`, decimal en texto). */
  add?: readonly {
    id: string
    tipo: string
    descripcion: string
    evidencia: string
    monto: string
    personaId: string
    en: number
  }[]
  /** Escalamiento al supervisor. */
  esc?: { prioridad: string; que: string; pide: string; personaId: string; en: number }
  /** Liberación de la cartola. */
  rel?: { personaId: string; en: number }
  /** Responsable reasignado por el Head del BPO (id de `personas`). */
  resp?: { personaId: string; en: number }
}
/** Por claveGlobal(firmaId, id de cuenta-día) («ORG-EJ-02/CD-CTA-003-20261130»). Escribe la slide de cartola (/bpo/cartola
 *  y la misma slide dentro de Mi día, Proceso y Monitor); lee también la lista de casos del corte. */
export const CARTOLAS_BPO = definirMapa<EstadoCartola>('bpo.cartolas')

/** Decisión sobre una excepción de QA (sobre el estado con que la trae la corrida). */
export interface DecisionQA {
  /** jus = aceptada con justificación · fix = corregida (se recalcula) · esc = escalada al Head · open = reabierta. */
  estado: 'jus' | 'fix' | 'esc' | 'open'
  /** Justificación (aceptar) tal como se escribió. */
  motivo?: string
  /** Quien decide (id de `personas`, equipo BPO). */
  personaId: string
  en: number
}
/**
 * Por clave global de la excepción (`claveGlobal(firmaId, id)` → «ORG-EJ-01/p-INS-003»). Escribe /bpo/qa (una o
 * varias a la vez); lee /bpo/riesgos (excepciones abiertas y aceptadas por cliente).
 */
export const DECISIONES_QA = definirMapa<DecisionQA>('qa.decisiones', { global: true })

// ── Cola del equipo BPO (multi-firma: la clave es claveGlobal(firmaId, código), p. ej. «ORG-EJ-02/INC-0412») ──

/** Decisión del Head del BPO sobre un ítem que esperaba su aprobación. */
export interface DecisionCola {
  /** Aprobada: el ítem se resuelve con la propuesta. Devuelta: vuelve al analista con la instrucción. */
  estado: 'Aprobada' | 'Devuelta'
  instruccion?: string
  /** Quien decide (id de `personas`; el Head del BPO). */
  personaId: string
  en: number
}
/** Escribe /bpo/gerencial (Monitor); deberían leerla /bpo/main, /bpo/proceso y /bpo/qa (cola del equipo). */
export const DECISIONES_COLA = definirMapa<DecisionCola>('cola.decisiones', { global: true })

/** Responsable de un ítem de la cola cambiado en la sesión («Tomar el caso», «Reasignar»). */
export interface AsignacionCola {
  /** Nuevo responsable (id de `personas` del equipo BPO). */
  personaId: string
  /** Quien lo asignó. */
  porId: string
  en: number
}
/** Escribe /bpo/gerencial (Monitor); deberían leerla /bpo/main y /bpo/proceso. */
export const ASIGNACIONES_COLA = definirMapa<AsignacionCola>('cola.asignaciones', { global: true })

/**
 * Cambio de estructura propuesto por el cliente (participación, reparto de cuenta, libro, portafolio o perímetro;
 * ADR-058 D4: cada uno es una versión nueva con vigencia y evidencia). Por claveGlobal(firma, id) → `ORG-EJ-01/EC-0001`.
 * Escribe /cliente/posiciones (editar estructura) y /bpo/posiciones (aprobar o rechazar); los dos lo superponen a la
 * estructura con estructuraConCambios (src/datos/estructura-edicion.ts).
 */
export const ESTRUCTURA_CAMBIOS = definirMapa<RegistroCambio>('estructura.cambios', {
  global: true,
})

// ───────────────────────── Activos (/bpo/activos y /cliente/activos, cuerpo compartido) ─────────────────────────
// El maestro de activos es de mercado (los ids de instrumento son los mismos en todas las firmas): estas claves van
// por id de instrumento o de propuesta, sin firma.

/** Valores de atributos de reporte puestos en la sesión sobre un activo (encima de los de activos-ficha.json). */
export interface AtributosActivoSesion {
  /** id de atributo («sector», «region», «liquidez», «esg» o uno creado en la sesión) → valor. */
  valores: Readonly<Record<string, string>>
  /** Quien los puso (nombre como se muestra: «Josefa Muñoz»). */
  quien: string
  en: number
}
/** Por id de instrumento. Escribe Activos › Atributos («Aplicar a N», un clic en la celda); lo leen la ficha y el Histórico. */
export const ATRIBUTOS_ACTIVO = definirMapa<AtributosActivoSesion>('activos.atributos', {
  global: true,
})

/** Atributo de reporte creado en la sesión («Nuevo atributo»). */
export interface AtributoDefinido {
  name: string
  tipo: 'lista' | 'texto' | 'si-no'
  opciones: readonly string[]
  quien: string
  en: number
}
/** Por id de atributo creado. Escribe Activos › Atributos («Crear atributo», «Eliminar»). */
export const ATRIBUTOS_DEFINIDOS = definirMapa<AtributoDefinido>('activos.atributos.definidos', {
  global: true,
})

/** Alta de activo o propuesta de cambio de condición creada en la sesión (borrador o por aprobar). */
export interface AltaActivoSesion {
  /** Campos del formulario de alta (o los del activo, si es un cambio). */
  f: Readonly<Record<string, string>>
  maker: string
  /** Hora local «HH:MM» con que se muestra. */
  at: string
  st: 'b' | 'p'
  hist: readonly { t: string; at: string }[]
  /** Propuesta de cambio de una condición de un activo existente. */
  chg?: {
    instrumentoId: string
    /** Rótulo de la condición en la ficha (fila de «Condiciones»). */
    rotulo: string
    ant: string
    nue: string
    vig: string
    tipo: string
    impacto: string
    ev: string
    mot: string
  }
  en: number
}
/** Por id («ALTA-28», «C-M01»). Escribe Activos (alta, «Proponer cambio» en Condiciones); lo lee «Altas y cambios». */
export const ALTAS_ACTIVO = definirMapa<AltaActivoSesion>('activos.altas', { global: true })

/** Decisión sobre una alta o un cambio (cuatro ojos: quien propone no aprueba). */
export interface DecisionAltaActivo {
  estado: 'Aprobada' | 'Rechazada' | 'Publicada' | 'Retirada'
  quien: string
  motivo?: string
  en: number
}
/** Por id de alta o cambio (los de activos-altas.json y los de la sesión). Escribe Activos › Altas y cambios. */
export const DECISIONES_ALTA = definirMapa<DecisionAltaActivo>('activos.decisiones', {
  global: true,
})

/** Documento adjuntado a un activo en la sesión («Subir documento» en la ficha). */
export interface DocumentoActivoSesion {
  nombre: string
  bytes: number
  quien: string
  en: number
}
/** Por id de instrumento: los documentos subidos en la sesión, del más nuevo al más antiguo. */
export const DOCUMENTOS_ACTIVO = definirMapa<readonly DocumentoActivoSesion[]>(
  'activos.documentos',
  { global: true },
)
