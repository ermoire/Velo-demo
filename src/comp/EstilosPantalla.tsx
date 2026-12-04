import { memo, useInsertionEffect } from 'react'

// Cada pantalla era un documento aparte con sus propias hojas. En un solo sitio hay que
// montarlas al entrar y quitarlas al salir, para que no se mezclen entre pantallas ni
// entre el lado cliente y el lado BPO (sus velo.css son distintos).
function EstilosPantalla({ hojas, css }: { hojas: string[]; css?: string }) {
  useInsertionEffect(() => {
    const nodos = [...hojas, ...(css ? [css] : [])].map((texto) => {
      const el = document.createElement('style')
      el.setAttribute('data-pantalla', '')
      el.textContent = texto
      document.head.appendChild(el)
      return el
    })
    return () => nodos.forEach((n) => n.remove())
  }, [hojas, css])
  return null
}

export default memo(EstilosPantalla)
