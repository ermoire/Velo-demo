// Catálogo liviano de las firmas que atiende el BPO y firma activa de la sesión (localStorage 'varenne:firma').
// No carga datos: lo importan firma-activa.ts (que carga solo la firma activa) y firmas.ts (que carga todas).
import catalogo from '@/datos/extra/firmas/catalogo.json'

export type TipoFirma = 'family_office' | 'wealth_manager'

export interface FirmaCatalogo {
  /** Id de organización: el mismo que `DatosApex.firma.id` (ORG-EJ-01 … ORG-EJ-04). */
  id: string
  nombre: string
  /** Primera palabra del nombre («Quillay», «Arrayán»…), para chips y migas. */
  corto: string
  tipo: TipoFirma
  descripcion: string
  /** Cómo llama la firma a su perímetro: familia/familias o cliente/clientes. */
  perimetro: { singular: string; plural: string }
  familias: number
  carteras: number
  cuentas: number
  posiciones: number
  custodios: string[]
  monedas: string[]
  /** Archivo de datos (DatosApex) de la firma, relativo a la raíz del repositorio. */
  archivo: string
}

export const CLAVE_FIRMA = 'varenne:firma'
export const FIRMA_POR_DEFECTO = 'ORG-EJ-01'

export const FIRMAS: readonly FirmaCatalogo[] = (catalogo as Omit<FirmaCatalogo, 'corto'>[]).map((f) => ({
  ...f,
  tipo: f.tipo as TipoFirma,
  corto: f.nombre.split(' ')[0] ?? f.nombre,
}))

export const esFirma = (id: string | null | undefined): id is string => !!id && FIRMAS.some((f) => f.id === id)
export const firmaCatalogo = (id: string): FirmaCatalogo | undefined => FIRMAS.find((f) => f.id === id)

/** Firma activa de la sesión: la guardada en localStorage si es válida; si no, Quillay. Sin navegador, Quillay. */
export function firmaActiva(): string {
  try {
    const v = globalThis.localStorage?.getItem(CLAVE_FIRMA)
    if (esFirma(v)) return v
  } catch {
    // localStorage bloqueado: se usa la firma por defecto
  }
  return FIRMA_POR_DEFECTO
}

/**
 * Cambia la firma activa y recarga la página: todos los módulos que leen la firma activa (lectura.ts,
 * firma-activa.ts) se evalúan una sola vez por carga. `recargar: false` solo guarda (útil en pruebas).
 */
export function elegirFirma(id: string, opciones: { recargar?: boolean } = {}): void {
  if (!esFirma(id)) throw new Error(`Firma desconocida: ${id}`)
  try {
    globalThis.localStorage?.setItem(CLAVE_FIRMA, id)
  } catch {
    // sin almacenamiento no hay cambio persistente
  }
  if (opciones.recargar !== false && typeof window !== 'undefined') window.location.reload()
}
