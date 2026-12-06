// Acciones de /cliente/movimientos en la sesión: registrar (clasificar), preguntar al cliente o al custodio, marcar por
// liquidar, justificar, marcar revisado, recordar y avisarme si no llega. Se guardan en GESTION_MOVIMIENTOS
// (src/comp/sesion.ts) y la pantalla las pinta encima de los datos con `ajustarCon`: las fichas, la lista, el detalle
// y el histórico cuentan, filtran y ordenan con el estado nuevo. Ninguna acción cambia montos. Guía: docs/ACCIONES.md.
import { GESTION_MOVIMIENTOS, type GestionMovimiento } from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { ETIQUETA_TIPO, type AjusteMov } from '@/datos/vistas-movimientos'
import type { EstadoMovimiento, TipoMovimiento } from '@/varenne/tipos'

type Gestiones = Readonly<Record<string, GestionMovimiento>>

const ESTADO: Record<NonNullable<GestionMovimiento['estado']>, EstadoMovimiento> = {
  done: 'confirmado',
  pend: 'en_proceso',
  q: 'pendiente_confirmar',
}
const TIPOS_VALIDOS = new Set(Object.keys(ETIQUETA_TIPO))

/** Ajuste para las vistas de movimientos: estado y tipo de la sesión encima de los datos. */
export function ajustarCon(g: Gestiones): AjusteMov {
  return (m) => {
    const x = g[m.id]
    if (!x || (!x.estado && !x.tipo)) return m
    return {
      ...m,
      ...(x.estado ? { estado: ESTADO[x.estado] } : {}),
      ...(x.tipo && TIPOS_VALIDOS.has(x.tipo) ? { tipo: x.tipo as TipoMovimiento } : {}),
    }
  }
}

/** Cuántos movimientos de `ids` tienen cada marca de la sesión (para las fichas). */
export function conteosSesion(g: Gestiones, ids: readonly string[]): { revisados: number; justificados: number; registrados: number } {
  let revisados = 0
  let justificados = 0
  let registrados = 0
  for (const id of ids) {
    const x = g[id]
    if (!x) continue
    if (x.revisado) revisados++
    if (x.justificacion) justificados++
    if (x.tipo) registrados++
  }
  return { revisados, justificados, registrados }
}

export const MIN_TEXTO = 10

/** Error de validación de una pregunta o justificación (como el .dc.html: no vacía y con contenido), o null. */
export function errorTexto(texto: string, que: 'pregunta' | 'justificación'): string | null {
  const t = texto.trim()
  if (!t) return que === 'pregunta' ? 'Escribe la pregunta.' : 'Escribe la justificación.'
  if (t.length < MIN_TEXTO) return `Escribe al menos ${MIN_TEXTO} caracteres.`
  return null
}

function gestionar(id: string, cambio: Partial<GestionMovimiento>, texto: string, detalle?: string): void {
  const antes = GESTION_MOVIMIENTOS.get(id)
  const sig: GestionMovimiento = { ...antes, ...cambio, personaId: USUARIO_ID, en: Date.now() }
  // Quitar una marca = borrar el campo (JSON no guarda undefined, pero el objeto tampoco debe llevarlo).
  for (const k of Object.keys(sig) as (keyof GestionMovimiento)[]) if (sig[k] === undefined) delete sig[k]
  GESTION_MOVIMIENTOS.hacer(id, sig, texto, detalle ? { detalle } : {})
}

const tipoTexto = (t: TipoMovimiento) => ETIQUETA_TIPO[t].toLowerCase()

/** Registrar un movimiento por clasificar con el tipo elegido: pasa a «Cuadrado». */
export function registrar(id: string, nombre: string, tipo: TipoMovimiento): void {
  gestionar(id, { estado: 'done', tipo }, `${nombre} · registrado como ${tipoTexto(tipo)}`, 'Queda en la bitácora y entra a la corrida siguiente.')
}

/** «Marcar por liquidar» una compra que no cuadra con la cartola. */
export function marcarPorLiquidar(id: string, nombre: string): void {
  gestionar(id, { estado: 'pend' }, `${nombre} · marcada como por liquidar`, 'varenne la vuelve a revisar con la próxima cartola.')
}

/** Preguntar al cliente o al custodio desde la ficha: el movimiento pasa a «En pregunta». */
export function preguntar(id: string, nombre: string, a: 'cliente' | 'custodio', texto: string): void {
  gestionar(
    id,
    { estado: 'q', pregunta: { a, texto: texto.trim(), en: Date.now() } },
    `Pregunta enviada ${a === 'cliente' ? 'al cliente' : 'al custodio'} · ${nombre}`,
    'El movimiento queda «En pregunta» hasta que respondan.',
  )
}

export function justificar(id: string, nombre: string, texto: string): void {
  gestionar(id, { justificacion: { texto: texto.trim(), en: Date.now() } }, `Justificación guardada · ${nombre}`, 'La ve varenne al revisar el cierre.')
}
export function quitarJustificacion(id: string, nombre: string): void {
  gestionar(id, { justificacion: undefined }, `Justificación retirada · ${nombre}`)
}

export function marcarRevisado(id: string, nombre: string, revisado: boolean): void {
  gestionar(
    id,
    { revisado: revisado ? Date.now() : undefined },
    revisado ? `${nombre} · marcado como revisado` : `${nombre} · ya no figura como revisado`,
  )
}

/** «Recordar a la firma» (o a quien se preguntó). */
export function recordar(id: string, nombre: string, aQuien: string): void {
  gestionar(id, { recordado: Date.now() }, `Recordatorio enviado ${aQuien}`, nombre)
}

/** «Avisarme si no llega»: aviso si la salida de caja no aparece en la cartola de la fecha valor. */
export function avisarSiNoLlega(id: string, fechaValor: string, activo: boolean): void {
  gestionar(
    id,
    { aviso: activo ? Date.now() : undefined },
    activo ? 'Aviso activado' : 'Aviso quitado',
    activo ? `varenne te avisa si la salida de caja no aparece en la cartola del ${fechaValor}.` : undefined,
  )
}
