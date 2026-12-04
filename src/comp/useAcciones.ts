import { useEffect } from 'react'
import { avisarAccion } from './Aviso'

// Regla del prototipo: aprobar, enviar, exportar y Ask varenne se ven y responden con el aviso
// «Prototipo: esta acción no hace nada»; nunca simulan éxito. gn.js (sin editar) genera descargas y su propio
// diálogo de Ask varenne: se interceptan en fase de captura, antes de que gn.js los atienda.
const EXPORTA = /^(csv|excel|pdf|copiar|descargar|exportar (a|en|como|la|el|todo|esta|selecci))/i
const ASK = /ask varenne/i

export function esAccionDePrototipo(el: Element): boolean {
  const accion = el.closest('[data-vk-a]')?.getAttribute('data-vk-a')
  if (accion && /^(csv|csvsel|xlsx|xlsxsel|book)$/.test(accion)) return true
  // Menú «Exportar esta pantalla» de gn.js: Excel, PDF y copiar enlace.
  if (el.closest('[data-pm]')) return true
  const ask = el.closest('button,a:not([href^="/"]),[role=button]')
  if (ask && (ASK.test(ask.getAttribute('aria-label') ?? '') || ASK.test(ask.textContent ?? '')) && !ask.closest('[role=dialog]') && !ask.closest('.aj-n'))
    return true
  const item = el.closest('[role=menuitem]')
  if (item && EXPORTA.test((item.textContent ?? '').trim())) return true
  return false
}

export function useAcciones() {
  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      const el = e.target as Element | null
      if (!el?.closest || !esAccionDePrototipo(el)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      avisarAccion()
    }
    // En window y en captura: corre antes que el listener de captura que gn.js pone en document.
    window.addEventListener('click', alClic, true)
    return () => window.removeEventListener('click', alClic, true)
  }, [])
}
