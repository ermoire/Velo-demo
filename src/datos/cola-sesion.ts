// Estado de un ítem de la cola con lo que el equipo BPO hizo en la sesión (RESOLUCIONES_CASO, src/comp/sesion.ts).
// Puro: no lee la sesión, recibe la resolución. Lo usan Proceso del día y Mi día.
import type { ResolucionCaso } from '@/comp/sesion'
import type { EstadoItem } from '@/varenne/tipos'

/** Estado que se muestra: justificado → resuelto; tarea → en curso; escalado a la familia o al supervisor → en espera. */
export function estadoEfectivo(estado: EstadoItem, r: ResolucionCaso | undefined): EstadoItem {
  if (!r) return estado
  if (r.modo === 'justificado') return 'resuelto'
  if (r.modo === 'tarea') return 'investigando'
  return r.destino === 'familia' ? 'esperando_cliente' : 'esperando_aprobacion'
}

/** Rótulo de la resolución para pastillas e historial. */
export function rotuloResolucion(r: ResolucionCaso): string {
  if (r.modo === 'justificado') return 'Justificado'
  if (r.modo === 'tarea') return 'Tarea creada'
  if (r.destino === 'familia') return 'Escalado a la familia'
  return r.destino === 'ambos' ? 'Escalado al supervisor y a la familia' : 'Escalado al supervisor'
}

/** Mapa codigo → resolución de una firma, desde el mapa global de la sesión (claves «firmaId/código»). */
export function resolucionesDeFirma(
  todas: Readonly<Record<string, ResolucionCaso>>,
  firmaId: string,
): Record<string, ResolucionCaso> {
  const pre = `${firmaId}/`
  const out: Record<string, ResolucionCaso> = {}
  for (const [k, v] of Object.entries(todas)) if (k.startsWith(pre)) out[k.slice(pre.length)] = v
  return out
}
