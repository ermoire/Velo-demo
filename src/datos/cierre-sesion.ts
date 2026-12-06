// «Cierre de hoy» con lo que la firma hizo en la sesión: respuestas a preguntas (RESPUESTAS_PREGUNTAS) y decisiones
// sobre casos sin pregunta abierta (DECISIONES_CIERRE). Funciones puras: reciben los dos mapas y devuelven la vista
// de origen con los cambios encima. Las usan /cliente/main, /cliente/operacion, /cliente/cierresla, el menú y la
// barra, para que «por revisar» y «esperan tu respuesta» digan lo mismo en todas partes. No guarda contadores.
import type { DecisionCierre, RespuestaPregunta } from '@/comp/sesion'
import { pendientesDeLaFirma } from '@/varenne/lectura'
import type { ItemCola } from '@/varenne/tipos'
import { conEstado, conteos, filas, ordenarFilas, preguntas, type FilaCliente, type PreguntaTarjeta } from './vistas-main'

export interface SesionCierre {
  respuestas: Readonly<Record<string, RespuestaPregunta>>
  decisiones: Readonly<Record<string, DecisionCierre>>
}
export const SIN_SESION: SesionCierre = { respuestas: {}, decisiones: {} }

export const ESTADO_RESPONDIDA = 'Respondida · varenne la revisa'

/** Lo que la firma puede responder (pregunta o dato) y sigue abierto, de una familia. */
const abiertasCliente = (familiaId: string): ItemCola[] => pendientesDeLaFirma().filter((i) => i.familiaId === familiaId)

/** Un ítem de la cola es una pregunta que la firma todavía debe responder (y no respondió en la sesión). */
export function preguntaAbierta(codigo: string, s: SesionCierre): boolean {
  if (s.respuestas[codigo]) return false
  return pendientesDeLaFirma().some((i) => i.codigo === codigo)
}

/**
 * Estado del cierre de un cliente con la sesión encima. Una decisión sobre su caso lo devuelve a «En proceso»;
 * si esperaba respuesta y la firma respondió todo lo abierto, también.
 */
export function filaConSesion(f: FilaCliente, s: SesionCierre): FilaCliente {
  if (!f.accion) return f
  if (s.decisiones[f.familiaId]) return conEstado(f, 'proc')
  if (f.estado === 'wait') {
    const abiertas = abiertasCliente(f.familiaId)
    if (abiertas.length > 0 && abiertas.every((i) => s.respuestas[i.codigo])) return conEstado(f, 'proc')
  }
  return f
}

export const filasConSesion = (s: SesionCierre): FilaCliente[] => ordenarFilas(filas().map((f) => filaConSesion(f, s)))

/** Tarjetas de «Preguntas de varenne»: las respondidas en la sesión pasan a «Respondida · varenne la revisa». */
export function preguntasConSesion(s: SesionCierre, cuando: (en: number) => string): PreguntaTarjeta[] {
  return preguntas().map((p) => {
    const r = s.respuestas[p.codigo]
    if (!r || !p.abierta) return p
    return { ...p, abierta: false, estado: ESTADO_RESPONDIDA, chip: 'c-proc', tinte: 't-proc', vence: `Tú respondiste · ${cuando(r.en)}` }
  })
}

/** Lo que espera a la firma, sin lo respondido en la sesión: la cifra del menú, la barra, Main, Operación y SLA. */
export const pendientesConSesion = (s: SesionCierre): ItemCola[] => pendientesDeLaFirma().filter((i) => !s.respuestas[i.codigo])

/** Números del menú que dependen de la sesión. */
export function contadoresConSesion(s: SesionCierre): { porRevisar: number; tickets: number } {
  return { porRevisar: conteos(filasConSesion(s)).accion, tickets: pendientesConSesion(s).length }
}

/** Texto de la decisión, para el panel y la actividad («Tú confirmaste la explicación de varenne · ahora»). */
export function textoDecision(d: Pick<DecisionCierre, 'accion'>): string {
  switch (d.accion) {
    case 'confirmar':
      return 'Tú confirmaste la explicación de varenne'
    case 'cliente':
      return 'Tú registraste que la familia confirmó'
    case 'enviar':
      return 'Tú enviaste la pregunta al canal de la familia'
    default:
      return 'Tú respondiste con información'
  }
}

/** Texto que queda como respuesta cuando la decisión cierra una pregunta abierta. */
export function respuestaDeDecision(accion: DecisionCierre['accion'], texto = ''): string {
  switch (accion) {
    case 'confirmar':
      return 'Confirmo la explicación de varenne.'
    case 'cliente':
      return 'La familia lo confirmó por otro canal (correo o llamada).'
    case 'enviar':
      return 'Envié la pregunta al canal de la familia en Mensajes; espero su respuesta.'
    default:
      return texto.trim()
  }
}
