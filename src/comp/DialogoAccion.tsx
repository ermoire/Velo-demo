// Diálogo modal pequeño para acciones con formulario («Enviar al cliente», «Guardar vista»): <dialog> nativo con
// showModal (foco atrapado, Esc cierra, fondo inerte). El envío valida antes de llamar a `onEnviar`; el aviso y el
// Deshacer los pone `hacer` (src/comp/sesion.ts). Estilos propios, montados al abrir (no dependen de la pantalla).
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import EstilosPantalla from '@/comp/EstilosPantalla'
import css from './DialogoAccion.css?inline'

const HOJAS: string[] = []

export interface PropsDialogoAccion {
  titulo: string
  sub?: ReactNode
  /** Texto del botón principal («Enviar», «Guardar vista»). */
  textoEnviar: string
  /** Error de validación que se muestra al intentar enviar; `null` = se puede enviar. */
  error: string | null
  /** Se llama solo si `error` es null. */
  onEnviar: () => void
  onCerrar: () => void
  children: ReactNode
}

export default function DialogoAccion({ titulo, sub, textoEnviar, error, onEnviar, onCerrar, children }: PropsDialogoAccion) {
  const ref = useRef<HTMLDialogElement>(null)
  const cerrarRef = useRef(onCerrar)
  cerrarRef.current = onCerrar

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (!d.open) d.showModal()
    const alCerrar = () => cerrarRef.current()
    d.addEventListener('close', alCerrar)
    return () => d.removeEventListener('close', alCerrar)
  }, [])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (error) {
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      ref.current?.setAttribute('data-intentado', '')
      return
    }
    onEnviar()
    ref.current?.close()
  }

  return (
    <dialog ref={ref} className="dla" aria-labelledby="dla-t" onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <EstilosPantalla hojas={HOJAS} css={css} />
      <form className="dla-f" onSubmit={enviar} noValidate>
        <header className="dla-h">
          <h2 id="dla-t">{titulo}</h2>
          {sub ? <p>{sub}</p> : null}
          <button className="dla-x" type="button" aria-label="Cerrar" onClick={() => ref.current?.close()}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
            </svg>
          </button>
        </header>
        <div className="dla-b">{children}</div>
        {error ? (
          <p className="dla-err" role="alert" aria-live="polite">
            {error}
          </p>
        ) : null}
        <footer className="dla-ft">
          <button className="btn btn-secondary" type="button" onClick={() => ref.current?.close()}>
            Cancelar
          </button>
          <button className="btn btn-primary" type="submit">
            {textoEnviar}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
