import { useEffect } from 'react'
import { Toaster, toast } from 'sonner'

// Las acciones que no están disponibles se ven y responden con este aviso;
// nunca simulan éxito. Se dispara con el evento global `proto:accion`.
export const MENSAJE_ACCION = 'Esta acción no está disponible'

export function avisarAccion() {
  window.dispatchEvent(new CustomEvent('proto:accion'))
}

export default function Aviso() {
  useEffect(() => {
    // id fijo: pulsar varias veces actualiza el mismo aviso en vez de apilar copias.
    const alAvisar = () => toast(MENSAJE_ACCION, { id: 'proto-accion' })
    window.addEventListener('proto:accion', alAvisar)
    return () => window.removeEventListener('proto:accion', alAvisar)
  }, [])
  return (
    <Toaster
      position="bottom-center"
      duration={2600}
      offset={44}
      toastOptions={{ style: { font: "500 15px/1.3 'Inter Tight', system-ui, sans-serif" } }}
    />
  )
}
