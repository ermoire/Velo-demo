// Datos de Mensajes (canales por familia y automatizaciones). Propios de la pantalla y coherentes con
// Quillay Patrimonial: familias F01–F12, personas P-xx y los ítems de la cola. Ninguna cifra se calcula.
import type PREGUNTAS from '@/datos/extra/preguntas.json'
import { extraActiva } from '@/datos/firma-activa'
import { nombreFamilia } from '@/varenne/lectura'

// Extra de la firma activa (Quillay: src/datos/extra/preguntas.json; las demás: extra/firmas/<ID>/preguntas.json).
const datos = await extraActiva<typeof PREGUNTAS>('preguntas')

export interface MensajeDia {
  dia: string
}
export interface MensajeTexto {
  quien: string
  iniciales: string
  tinte: string
  hora: string
  texto: string
  auto?: boolean
  regla?: string
  adjunto?: string
  tarjeta?: { id: string; codigo: string; titulo: string; detalle: string; boton: string }
}
export type Mensaje = MensajeDia | MensajeTexto

export interface Canal {
  id: string
  familiaId: string
  nombre: string
  iniciales: string
  tinte: string
  meta: string
  ultimo: string
  pendientes: number
  mensajes: Mensaje[]
}

export interface Automatizacion {
  id: string
  titulo: string
  descripcion: string
  cuando: string
  que: string
  como: string
  envios: string
  familias: string
  tinte: string
  activa: boolean
  icono: string
}

export const ROTULO = datos.rotulo
export const CANALES = datos.canales as Canal[]
/** Canal interno de la firma con varenne (sin familia): su propio hilo. */
export interface CanalInterno {
  nombre: string
  ultimo: string
  meta: string
  mensajes: Mensaje[]
}
export const INTERNOS = datos.internos as CanalInterno[]
export const AUTOMATIZACIONES = datos.automatizaciones as Automatizacion[]
export const USUARIO_INICIALES = datos.usuario.iniciales

/** Mes de los envíos de las automatizaciones: el del corte de la firma (p. ej. «nov 2026»). */
export const PERIODO_ENVIOS = (() => {
  const [a, m] = datos.corte.split('-').map(Number)
  const mes = new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString('es-CL', { month: 'short', timeZone: 'UTC' })
  return `${mes.replace('.', '')} ${a}`
})()

/** El nombre del canal sale de la firma (Quillay); si no existe la familia, se conserva el del ejemplo. */
export const nombreCanal = (c: Canal): string => {
  const n = nombreFamilia(c.familiaId)
  return n.includes('no encontrada') ? c.nombre : n
}

/** Canales con algo sin responder, para el contador del menú. */
export const canalesSinResponder = (): number => CANALES.filter((c) => c.pendientes > 0).length

export const COLOR_TINTE: Record<string, { fondo: string; tinta: string }> = {
  neutro: { fondo: 'surface-2', tinta: 'fg-muted' },
  acento: { fondo: 'accent-weak', tinta: 'accent-ink' },
  sage: { fondo: 'sage-tint', tinta: 'sage-ink' },
  slate: { fondo: 'slate-tint', tinta: 'slate-ink' },
  clay: { fondo: 'clay-tint', tinta: 'clay-ink' },
  ochre: { fondo: 'ochre-tint', tinta: 'ochre-ink' },
  petrol: { fondo: 'petrol-tint', tinta: 'petrol-ink' },
  plum: { fondo: 'plum-tint', tinta: 'plum-ink' },
}

export const ICONOS: Record<string, string> = {
  cal: 'M4 5h12v11H4zM4 9h12M8 3v3M12 3v3',
  doc: 'M5 3h7l3 3v11H5zM12 3v3h3M8 10h5M8 13h5',
  ring: 'M10 3.5a6.5 6.5 0 1 0 6.5 6.5M10 3.5V10h6.5',
  line: 'M3 14l4-5 3 3 4-6 3 4',
  coin: 'M10 3v14M6.5 7a3.5 2.5 0 0 1 7 0c0 3-7 2-7 5a3.5 2.5 0 0 0 7 0',
  chat: 'M4 5.5h12v8H9.5L6 16v-2.5H4z',
}
