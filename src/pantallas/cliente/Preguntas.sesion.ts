// Mensajes con lo hecho en la sesión: mensajes enviados por canal, canales internos nuevos, interruptores de
// las automatizaciones y las preguntas de varenne respondidas desde la tarjeta del canal (esas van a la clave
// compartida RESPUESTAS_PREGUNTAS, la misma de /cliente/clivalidar). Guía: docs/ACCIONES.md.
import { definirMapa, type RespuestaPregunta } from '@/comp/sesion'
import type { Automatizacion, Canal, MensajeTexto } from './Preguntas.datos'

/** Un mensaje que la persona usuaria envió a un canal. */
export interface MensajeEnviado {
  texto: string
  /** Nombre del archivo adjunto, si lo hay. */
  adjunto?: string
  en: number
}
/** Por id de canal (familia «beltran», interno «int:ops-cierres», nuevo «nuevo:directorio»). Solo Mensajes. */
export const MENSAJES_ENVIADOS = definirMapa<MensajeEnviado[]>('cliente.mensajes.enviados')

/** Canal interno creado en la sesión con «Nuevo canal». */
export interface CanalNuevo {
  nombre: string
  en: number
}
/** Por id de canal («nuevo:<nombre>»). Solo Mensajes. */
export const CANALES_NUEVOS = definirMapa<CanalNuevo>('cliente.mensajes.canales')

/** Por id de automatización: `true` encendida, `false` apagada (sin entrada = como en los datos). Solo Mensajes. */
export const AUTOMATIZACIONES_SESION = definirMapa<boolean>('cliente.mensajes.automatizaciones')

/** Códigos de pregunta con tarjeta en el canal. */
export const codigosDeCanal = (c: Pick<Canal, 'mensajes'>): string[] =>
  c.mensajes.flatMap((m) => ('tarjeta' in m && m.tarjeta ? [m.tarjeta.codigo] : []))

/** Lo que sigue sin responder en el canal: lo de los datos menos las tarjetas ya respondidas en la sesión. */
export function pendientesCanal(
  c: Pick<Canal, 'mensajes' | 'pendientes'>,
  respuestas: Readonly<Record<string, RespuestaPregunta>>,
): number {
  const respondidas = codigosDeCanal(c).filter((k) => respuestas[k]).length
  return Math.max(0, c.pendientes - respondidas)
}

/** Canales de familia con algo sin responder (contador del menú). */
export function canalesConPendientes(
  canales: readonly Pick<Canal, 'mensajes' | 'pendientes'>[],
  respuestas: Readonly<Record<string, RespuestaPregunta>>,
): number {
  return canales.filter((c) => pendientesCanal(c, respuestas) > 0).length
}

/** Vista previa del canal en la lista: el último mensaje enviado en la sesión, o el de los datos. */
export function ultimoDelCanal(
  ultimoDatos: string,
  enviados: readonly MensajeEnviado[] | undefined,
  quien: string,
): string {
  const m = enviados?.[enviados.length - 1]
  if (!m) return ultimoDatos
  const t = m.texto || (m.adjunto ? `adjuntó ${m.adjunto}` : '')
  const corto = t.length > 34 ? t.slice(0, 33).trimEnd() + '…' : t
  return `${quien}: ${corto}`
}

/** Si la automatización está encendida: lo elegido en la sesión o, si no, lo de los datos. */
export function automatizacionActiva(
  a: Pick<Automatizacion, 'id' | 'activa'>,
  sesion: Readonly<Record<string, boolean>>,
): boolean {
  const v = sesion[a.id]
  return v === undefined ? a.activa : v
}

/** Nombre de canal interno a partir de lo escrito: minúsculas, sin tildes ni «#», guiones en vez de espacios. */
export function nombreCanalInterno(escrito: string): string {
  return escrito
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^#+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

/** Mensaje de un canal interno de los datos (sin tarjeta). */
export type MensajeInterno =
  { dia: string } | Pick<MensajeTexto, 'quien' | 'iniciales' | 'tinte' | 'hora' | 'texto'>
