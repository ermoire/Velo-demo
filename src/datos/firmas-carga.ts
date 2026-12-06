// Carga perezosa (un chunk por archivo) de los datos y los extras de cada firma. Sin estado global salvo una caché.
import type { DatosApex } from '@/varenne/tipos'
import { FIRMA_POR_DEFECTO, esFirma } from './firma-seleccion'

type Cargador = () => Promise<unknown>

const DATOS: Record<string, Cargador> = {
  [FIRMA_POR_DEFECTO]: () => import('@/datos/quillay.json').then((m) => m.default),
  ...Object.fromEntries(
    Object.entries(import.meta.glob('./extra/firmas/ORG-*.json', { import: 'default' })).map(([ruta, f]) => [ruta.replace(/^.*\/(ORG-[\w-]+)\.json$/, '$1'), f]),
  ),
}

/** Extras de Quillay en ./extra/<nombre>.json; de las otras firmas en ./extra/firmas/<ID>/<nombre>.json. */
const EXTRAS_QUILLAY = import.meta.glob('./extra/*.json', { import: 'default' })
const EXTRAS_FIRMAS = import.meta.glob('./extra/firmas/*/*.json', { import: 'default' })

const rutaExtra = (id: string, nombre: string) => (id === FIRMA_POR_DEFECTO ? `./extra/${nombre}.json` : `./extra/firmas/${id}/${nombre}.json`)

/** Nombres de extras disponibles para una firma (sin extensión), en orden alfabético. */
export function extrasDisponibles(id: string): string[] {
  const fuente = id === FIRMA_POR_DEFECTO ? EXTRAS_QUILLAY : EXTRAS_FIRMAS
  const prefijo = id === FIRMA_POR_DEFECTO ? './extra/' : `./extra/firmas/${id}/`
  return Object.keys(fuente)
    .filter((r) => r.startsWith(prefijo) && !r.slice(prefijo.length).includes('/'))
    .map((r) => r.slice(prefijo.length, -'.json'.length))
    .filter((n) => n !== 'estructura')
    .sort()
}

const cacheDatos = new Map<string, DatosApex>()
const cacheExtras = new Map<string, unknown>()

export async function cargarDatos(id: string): Promise<DatosApex> {
  if (!esFirma(id)) throw new Error(`Firma desconocida: ${id}`)
  const enCache = cacheDatos.get(id)
  if (enCache) return enCache
  const cargar = DATOS[id]
  if (!cargar) throw new Error(`Sin datos para la firma ${id}`)
  const d = (await cargar()) as DatosApex
  cacheDatos.set(id, d)
  return d
}

export async function cargarExtra<T = unknown>(id: string, nombre: string): Promise<T> {
  if (!esFirma(id)) throw new Error(`Firma desconocida: ${id}`)
  const clave = `${id}/${nombre}`
  if (cacheExtras.has(clave)) return cacheExtras.get(clave) as T
  const ruta = rutaExtra(id, nombre)
  const cargar = (id === FIRMA_POR_DEFECTO ? EXTRAS_QUILLAY : EXTRAS_FIRMAS)[ruta]
  if (!cargar) throw new Error(`La firma ${id} no tiene el extra «${nombre}» (${ruta})`)
  const x = await cargar()
  cacheExtras.set(clave, x)
  return x as T
}

/** Lectura síncrona de lo ya cargado (null si todavía no se cargó). */
export const datosEnCache = (id: string): DatosApex | null => cacheDatos.get(id) ?? null
export const extraEnCache = <T = unknown>(id: string, nombre: string): T | null => (cacheExtras.get(`${id}/${nombre}`) as T | undefined) ?? null
