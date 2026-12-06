// Pastilla «Enviado · ahora» / «Aprobado · hace 3 min» para mostrar en la fila o el panel lo que se hizo en la
// sesión. Se renueva sola cada 30 s. Usa las clases .chip de vk-components.css, así que toma el estilo de cada pantalla.
import { haceCuanto, useAhora, useHistorial } from './sesion'

export interface PropsEstadoAccion {
  /** Rótulo corto en participio: «Enviada», «Aprobado», «Pedido al proveedor». */
  texto: string
  /** Hora (ms) de la acción. Si no se da, se toma la última acción vigente sobre `clave`/`entidad`. */
  en?: number
  clave?: string
  entidad?: string
  /** Clase de color de .chip (c-ok, c-wait, c-resp, c-none…). Por omisión, neutra. */
  tono?: string
  className?: string
}

/** Pastilla de estado de una acción de la sesión. No pinta nada si no hay hora ni acción registrada. */
export default function EstadoAccion({
  texto,
  en,
  clave,
  entidad,
  tono = '',
  className = '',
}: PropsEstadoAccion) {
  const ahora = useAhora()
  const historial = useHistorial(clave ?? '', entidad)
  const hora = en ?? (clave ? historial[0]?.en : undefined)
  if (hora === undefined) return null
  return (
    <span className={`chip ${tono} ${className}`.trim()} role="status">
      {texto} · {haceCuanto(hora, ahora)}
    </span>
  )
}
