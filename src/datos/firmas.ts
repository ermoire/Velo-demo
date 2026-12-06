// API de lectura multi-firma: las 4 firmas que atiende el BPO (Quillay, Arrayán, Canelo, Peumo).
//
//   FIRMAS                  catálogo (id, nombre, corto, tipo, perímetro, conteos…)
//   datosDe(id)             DatosApex completo de una firma (misma forma e invariantes que quillay.json)
//   estructuraDe(id)        estructura ADR-058 de la firma (partes, grupos, libros, titularidad…)
//   cargarExtra(id, nombre) extra de una firma (Promise); extraDe(id, nombre) síncrono tras precargarExtras
//   universo()              las 4 firmas con sus datos, para el BPO
//   firmaActiva() / elegirFirma(id)   firma de la sesión (localStorage 'varenne:firma'; elegir recarga)
//
// Este módulo carga los DatosApex de las 4 firmas (await de nivel superior; un chunk por firma). Para leer solo la
// firma activa usa '@/datos/firma-activa' (o lectura.ts, que ya lee la firma activa). Ver docs/DATOS-FIRMAS.md.
import type { DatosApex } from '@/varenne/tipos'
import estructuraJson from '@/datos/extra/estructura.json'
import type { ArchivoEstructura, EstructuraFirma } from './estructura-tipos'
import { FIRMAS, type FirmaCatalogo, esFirma, firmaCatalogo } from './firma-seleccion'
import { cargarDatos, cargarExtra, extraEnCache, extrasDisponibles } from './firmas-carga'

export { CLAVE_FIRMA, FIRMAS, FIRMA_POR_DEFECTO, elegirFirma, esFirma, firmaActiva, firmaCatalogo } from './firma-seleccion'
export type { FirmaCatalogo, TipoFirma } from './firma-seleccion'
export { cargarDatos, cargarExtra, extrasDisponibles } from './firmas-carga'

const ESTRUCTURA = estructuraJson as unknown as ArchivoEstructura

const TODAS: ReadonlyMap<string, DatosApex> = new Map(await Promise.all(FIRMAS.map(async (f) => [f.id, await cargarDatos(f.id)] as const)))

export function datosDe(id: string): DatosApex {
  const d = TODAS.get(id)
  if (!d) throw new Error(`Firma desconocida: ${id}`)
  return d
}

export function estructuraDe(id: string): EstructuraFirma {
  const e = ESTRUCTURA.firmas[id]
  if (!e) throw new Error(`Sin estructura para la firma ${id}`)
  return e
}

/** Carga a la caché los extras indicados (o todos los de la firma) para leerlos luego con extraDe. */
export async function precargarExtras(id: string, nombres: readonly string[] = extrasDisponibles(id)): Promise<void> {
  await Promise.all(nombres.map((n) => cargarExtra(id, n)))
}

/** Extra ya cargado (con cargarExtra o precargarExtras). Lanza si no se cargó: es un error de programación. */
export function extraDe<T = unknown>(id: string, nombre: string): T {
  const x = extraEnCache<T>(id, nombre)
  if (x === null) throw new Error(`El extra «${nombre}» de ${id} no está cargado: usa await cargarExtra(id, nombre) o precargarExtras(id)`)
  return x
}

export interface FirmaConDatos {
  firma: FirmaCatalogo
  datos: DatosApex
  estructura: EstructuraFirma
}

/** Las 4 firmas del BPO, en el orden del catálogo. */
export function universo(): FirmaConDatos[] {
  return FIRMAS.map((firma) => ({ firma, datos: datosDe(firma.id), estructura: estructuraDe(firma.id) }))
}

/**
 * Clave global de un objeto de una firma: los ids (F01, C01, CTA-001, POS-…) son locales a cada firma y se repiten
 * entre firmas. En vistas del BPO que mezclan firmas, usa `claveGlobal(firmaId, id)` como key de React o de mapas.
 */
export const claveGlobal = (firmaId: string, id: string): string => `${firmaId}/${id}`
export function leerClaveGlobal(clave: string): { firmaId: string; id: string } | null {
  const i = clave.indexOf('/')
  if (i < 0) return null
  const firmaId = clave.slice(0, i)
  return esFirma(firmaId) ? { firmaId, id: clave.slice(i + 1) } : null
}

export const nombreFirma = (id: string): string => firmaCatalogo(id)?.nombre ?? id
