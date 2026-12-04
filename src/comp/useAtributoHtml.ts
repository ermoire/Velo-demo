import { useLayoutEffect } from 'react'

type GnTema = { __vkTheme?: { apply?: () => void } }
const aplicarTema = () => (window as unknown as GnTema).__vkTheme?.apply?.()

// Atributos de <html> que una pantalla trae de su documento original (p. ej. el tema forzado del acceso).
export function useAtributoHtml(nombre: string, valor: string) {
  useLayoutEffect(() => {
    const h = document.documentElement
    const antes = h.getAttribute(nombre)
    h.setAttribute(nombre, valor)
    aplicarTema()
    return () => {
      if (antes === null) h.removeAttribute(nombre)
      else h.setAttribute(nombre, antes)
      aplicarTema()
    }
  }, [nombre, valor])
}
