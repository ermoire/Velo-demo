import { useEffect, useState } from 'react'

// «Prototipo: esta acción no hace nada». Las acciones se ven y responden con este aviso;
// nunca simulan éxito. Se dispara con el evento global `proto:accion`.
export const MENSAJE_ACCION = 'Prototipo: esta acción no hace nada'

export function avisarAccion() {
  window.dispatchEvent(new CustomEvent('proto:accion'))
}

export default function Aviso() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let t: number | undefined
    const alAvisar = () => {
      setVisible(true)
      window.clearTimeout(t)
      t = window.setTimeout(() => setVisible(false), 2600)
    }
    window.addEventListener('proto:accion', alAvisar)
    return () => {
      window.removeEventListener('proto:accion', alAvisar)
      window.clearTimeout(t)
    }
  }, [])
  if (!visible) return null
  return (
    <div className="proto-aviso" role="status" aria-live="polite">
      <i aria-hidden="true" />
      {MENSAJE_ACCION}
    </div>
  )
}
