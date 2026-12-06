import { Toaster } from 'sonner'
import { accionHecha } from './sesion'

// Avisos de las acciones de la sesión (src/comp/sesion.ts): un solo <Toaster> para toda la app, con el
// aspecto del «snackbar» de los .dc.html (fondo tinta, texto claro, «Deshacer» subrayado).
// Para acciones nuevas usa `hacer`/`mapa.hacer` de '@/comp/sesion' (cambian datos y ofrecen Deshacer) o
// `accionHecha(texto)` (solo aviso). Ver docs/ACCIONES.md.

export { accionHecha }

/** Texto por omisión de `avisarAccion()` sin argumentos (compatibilidad). */
export const MENSAJE_ACCION = 'Listo'

/**
 * Compatibilidad con las pantallas aún sin migrar: `onClick={avisarAccion}` avisa «Listo · <texto del botón>».
 * No cambia datos ni ofrece Deshacer: migra a `hacer(...)` (ver docs/ACCIONES.md, «Migrar avisarAccion»).
 * @deprecated usa `hacer` o `accionHecha` de '@/comp/sesion'.
 */
export function avisarAccion(texto?: unknown, opciones: { detalle?: string } = {}): void {
  if (typeof texto === 'string') {
    accionHecha(texto, opciones)
    return
  }
  // Llamada como manejador de clic: el texto del botón dice qué se hizo.
  const ev = texto as { currentTarget?: unknown } | undefined
  const el = ev?.currentTarget
  const rotulo =
    typeof Element !== 'undefined' && el instanceof Element
      ? (el.textContent ?? '').replace(/\s+/g, ' ').trim()
      : ''
  accionHecha(MENSAJE_ACCION, rotulo ? { detalle: rotulo } : opciones)
}

export default function Aviso() {
  return (
    <Toaster
      position="bottom-center"
      offset={44}
      visibleToasts={3}
      theme="dark"
      toastOptions={{
        style: {
          font: "400 14px/1.43 'Inter Tight', system-ui, sans-serif",
          background: 'var(--fg, #1b1b19)',
          color: 'var(--bg, #fbfaf7)',
          border: '0',
          borderRadius: 'var(--r-sm, 10px)',
          gap: '16px',
        },
        actionButtonStyle: {
          background: 'none',
          color: 'inherit',
          font: "500 14px/1 'Inter Tight', system-ui, sans-serif",
          textDecoration: 'underline',
          padding: '0',
          height: 'auto',
        },
      }}
    />
  )
}
