// Reglas de la slide de cartola con lo hecho en la sesión (CARTOLAS_BPO): qué queda sin explicar después de aprobar o
// agregar justificaciones, y cómo se arma el nuevo estado de un caso para cada acción. Puro y sin cifras nuevas:
// «queda» se busca (sinExplicar de la caja, quedaSiSeAprueba del ítem aprobado) o es cero cuando una justificación
// agregada explica todo lo que faltaba, como en Cartola.dc.html.
import type { EstadoCartola } from '@/comp/sesion'
import { FIRMA_ACTIVA } from '@/datos/firma-activa'

/** Clave del caso en la sesión: única entre firmas (mismo formato que claveGlobal de src/datos/firmas.ts). */
export const claveCartola = (cuentaDiaId: string, firmaId: string = FIRMA_ACTIVA): string => `${firmaId}/${cuentaDiaId}`

/** «0», «0.00», «-0» → true. Comparación de texto: no convierte a número. */
export const esCero = (v: string | null | undefined): boolean => v !== null && v !== undefined && /^[-+]?0+(\.0+)?$/.test(v.trim())

/**
 * Lo que queda sin explicar con lo hecho en la sesión:
 * - una justificación agregada explica todo lo que faltaba → «0»;
 * - si no, la última justificación aprobada fija «queda» (su quedaSiSeAprueba, cuando el dato existe);
 * - si no, lo que trae la caja.
 */
export function quedaConSesion(sinExplicar: string | undefined, s: EstadoCartola | undefined, quedaDe: (codigo: string) => string | null): string | undefined {
  if (s?.add?.length) return '0'
  const aprobadas = Object.entries(s?.ap ?? {})
    .map(([id, a]) => ({ id, en: a.en, q: quedaDe(id) }))
    .filter((x): x is { id: string; en: number; q: string } => x.q !== null)
    .sort((a, b) => b.en - a.en)
  return aprobadas[0]?.q ?? sinExplicar
}

/** Copia del estado con `cambio` aplicado; quita las entradas vacías para que «sin cambios» sea `undefined`. */
export function conCambio(s: EstadoCartola | undefined, cambio: Partial<EstadoCartola>): EstadoCartola | undefined {
  const n: Record<string, unknown> = { ...(s ?? {}), ...cambio }
  for (const k of Object.keys(n)) {
    const v = n[k]
    if (v === undefined || (Array.isArray(v) && v.length === 0) || (typeof v === 'object' && v !== null && !Array.isArray(v) && Object.keys(v).length === 0)) delete n[k]
  }
  return Object.keys(n).length ? (n as EstadoCartola) : undefined
}

/** Hora real «14:32» (es-CL) de una acción de la sesión. */
export const horaDe = (en: number): string => new Date(en).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false })
