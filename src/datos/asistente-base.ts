// Piezas comunes de Ask varenne: tipos, normalización de texto, rótulo de corte y armado de una respuesta.
import { fecha } from '@/varenne/formato'
import { CORTE } from './vistas'

export type Lado = 'cliente' | 'bpo'

export interface Respuesta {
  /** Párrafos o líneas de la respuesta. */
  lineas: string[]
  /** Dónde verlo; null solo cuando no se reconoció la pregunta. */
  enlace: { ruta: string; etiqueta: string } | null
  corte: string
}

export const ROTULO_CORTE = `corte ${fecha(CORTE)}`

/** Minúsculas, sin acentos ni signos: «¿Cuántas?» → «cuantas». */
export const normalizar = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9•\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Quita las marcas «(ejemplo)» / «de ejemplo» que traen algunos textos del JSON: el panel no las muestra. */
export const limpiar = (s: string): string =>
  s
    .replace(/\s*·\s*datos? de ejemplo/gi, '')
    .replace(/\s*\((de )?ejemplo\)/gi, '')
    .replace(/ de ejemplo\b/gi, '')
    .replace(/\s{2,}/g, ' ')

export const r = (lineas: string[], ruta: string, etiqueta: string): Respuesta => ({
  lineas: lineas.filter((l) => l !== '').map(limpiar),
  enlace: { ruta, etiqueta },
  corte: ROTULO_CORTE,
})
