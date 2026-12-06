import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as KeyboardEventReact, type MouseEvent as MouseEventReact } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Lado, Pregunta, Respuesta } from '@/datos/asistente'
import AsistenteGraficos from './AsistenteGraficos'
import { firmaActiva, firmaCatalogo } from '@/datos/firma-seleccion'
import './Asistente.css'

// Ask varenne: panel de preguntas libres sobre la información de Quillay, sin backend. Se abre con cualquier [data-ask] o .gask-b
// de la barra superior (en cliente son enlaces a Home: se impide esa navegación) o con abrirAsistente(pregunta).
// Las respuestas las arma src/datos/asistente.ts con los mismos selectores que las pantallas; se carga al abrir.

type Modulo = typeof import('@/datos/asistente')
interface Turno {
  id: number
  pregunta: string
  respuesta: Respuesta
}

const EVENTO = 'asistente:abrir'

/** Abre el asistente; con `pregunta`, la responde al abrir. */
export function abrirAsistente(pregunta = '') {
  window.dispatchEvent(new CustomEvent<string>(EVENTO, { detail: pregunta }))
}

const ENFOCABLES = 'a[href],button:not([disabled]),input:not([disabled]),summary'

/** Con bloques: las primeras líneas, los gráficos y el resto del texto plegado (el texto completo sigue en la respuesta). */
function Cuerpo({ respuesta }: { respuesta: Respuesta }) {
  const { lineas, bloques } = respuesta
  if (!bloques?.length) return lineas.map((l, i) => <p key={i}>{l}</p>)
  const n = respuesta.resumen ?? 1
  return (
    <>
      {lineas.slice(0, n).map((l, i) => (
        <p key={i}>{l}</p>
      ))}
      <AsistenteGraficos bloques={bloques} />
      {lineas.length > n ? (
        <details className="vasis-texto">
          <summary>Detalle en texto</summary>
          {lineas.slice(n).map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </details>
      ) : null}
    </>
  )
}

export default function Asistente() {
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const lado: Lado = pathname.startsWith('/bpo') ? 'bpo' : 'cliente'
  const [abierto, setAbierto] = useState(false)
  const [mod, setMod] = useState<Modulo | null>(null)
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [texto, setTexto] = useState('')
  const [porPreguntar, setPorPreguntar] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const entrada = useRef<HTMLInputElement>(null)
  const cuerpo = useRef<HTMLDivElement>(null)
  const volverA = useRef<HTMLElement | null>(null)

  // Cada lado tiene su propia conversación.
  useEffect(() => setTurnos([]), [lado])

  useEffect(() => {
    const abrir = (pregunta: string, origen: Element | null) => {
      volverA.current = origen instanceof HTMLElement ? origen : null
      setPorPreguntar(pregunta.trim())
      setAbierto(true)
      import('@/datos/asistente').then(setMod)
    }
    // Captura en window: corre antes que React (onClick de las pantallas), gn.js y la navegación de enlaces internos.
    const alClic = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-ask],.gask-b')
      if (!el || el.closest('.vasis')) return
      e.preventDefault()
      e.stopPropagation()
      // En /cliente/home la barra lleva a la conversación de la propia pantalla: su cuadro de pregunta, no el panel.
      if (!el.matches('[data-ask]') && /\/cliente\/home\/?$/.test(window.location.pathname)) {
        const propio = document.querySelector<HTMLInputElement>('#ask2, #ask')
        propio?.scrollIntoView({ block: 'center' })
        propio?.focus()
        return
      }
      abrir('', el)
    }
    const alEvento = (e: Event) => abrir((e as CustomEvent<string>).detail ?? '', document.activeElement)
    window.addEventListener('click', alClic, true)
    window.addEventListener(EVENTO, alEvento)
    return () => {
      window.removeEventListener('click', alClic, true)
      window.removeEventListener(EVENTO, alEvento)
    }
  }, [])

  const cerrar = (devolverFoco = true) => {
    setAbierto(false)
    if (devolverFoco) volverA.current?.focus()
  }

  // Esc cierra (antes que los atajos de gn.js).
  useEffect(() => {
    if (!abierto) return
    const alTecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setAbierto(false)
      volverA.current?.focus()
    }
    window.addEventListener('keydown', alTecla, true)
    entrada.current?.focus()
    return () => window.removeEventListener('keydown', alTecla, true)
  }, [abierto])

  const preguntar = (m: Modulo, pregunta: string, sugerida?: Pregunta) => {
    const respuesta = sugerida ? sugerida.responder() : m.responder(lado, pregunta)
    setTurnos((xs) => [...xs, { id: (xs[xs.length - 1]?.id ?? 0) + 1, pregunta, respuesta }])
    setTexto('')
  }

  // Pregunta que llegó con la apertura (p. ej. la barra de Home): se responde cuando el módulo está cargado.
  useEffect(() => {
    if (!abierto || !mod || !porPreguntar) return
    preguntar(mod, porPreguntar)
    setPorPreguntar('')
  }, [abierto, mod, porPreguntar])

  useEffect(() => {
    const ultimo = cuerpo.current?.querySelector('.vasis-turno:last-of-type')
    ultimo?.scrollIntoView?.({ block: 'start' })
  }, [turnos])

  if (!abierto) return null

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (mod && texto.trim()) preguntar(mod, texto.trim())
  }

  // Foco atrapado en el diálogo (aria-modal).
  const alTab = (e: KeyboardEventReact) => {
    if (e.key !== 'Tab' || !panel.current) return
    const xs = Array.from(panel.current.querySelectorAll<HTMLElement>(ENFOCABLES))
    const primero = xs[0]
    const ultimo = xs[xs.length - 1]
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault()
      ultimo?.focus()
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault()
      primero?.focus()
    }
  }

  const ir = (ruta: string) => (e: MouseEventReact) => {
    e.preventDefault()
    cerrar(false)
    navegar(ruta)
  }

  const sugeridas = mod?.PREGUNTAS[lado] ?? []
  const listaSugeridas = (
    <ul className="vasis-sug">
      {sugeridas.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => mod && preguntar(mod, p.texto, p)}>
            {p.texto}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="vasis">
      <div className="vasis-velo" onClick={() => cerrar()} aria-hidden="true" />
      <div ref={panel} className="vasis-panel" role="dialog" aria-modal="true" aria-labelledby="vasis-titulo" onKeyDown={alTab}>
        <header className="vasis-cab">
          <div>
            <h2 id="vasis-titulo">Ask varenne</h2>
            <p>
              {lado === 'bpo' ? 'Equipo' : 'Cliente'} · {firmaCatalogo(firmaActiva())?.nombre}
            </p>
          </div>
          <button type="button" className="vasis-cerrar" aria-label="Cerrar Ask varenne" onClick={() => cerrar()}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </header>
        <div ref={cuerpo} className="vasis-cuerpo">
          {turnos.length === 0 ? (
            <div className="vasis-intro">
              <p>Pregunta lo que quieras sobre el corte 30-11-2026: familias, carteras, cuentas, instrumentos, precios, movimientos. Respondo con las mismas cifras que ves en las pantallas y te digo dónde verlas.</p>
              {mod ? listaSugeridas : <p className="vasis-mudo">Cargando…</p>}
            </div>
          ) : null}
          <div aria-live="polite" aria-relevant="additions">
            {turnos.map((t) => (
              <section key={t.id} className="vasis-turno">
                <p className="vasis-preg">{t.pregunta}</p>
                <div className="vasis-resp">
                  <Cuerpo respuesta={t.respuesta} />
                  {t.respuesta.enlace ? (
                    <p className="vasis-donde">
                      Dónde verlo:{' '}
                      <a href={t.respuesta.enlace.ruta} onClick={ir(t.respuesta.enlace.ruta)}>
                        {t.respuesta.enlace.etiqueta}
                      </a>
                    </p>
                  ) : null}
                  <p className="vasis-corte">{t.respuesta.corte}</p>
                </div>
                {t.respuesta.enlace === null ? listaSugeridas : null}
              </section>
            ))}
          </div>
          {turnos.length > 0 && turnos[turnos.length - 1]!.respuesta.enlace !== null ? (
            <details className="vasis-mas">
              <summary>Otras preguntas</summary>
              {listaSugeridas}
            </details>
          ) : null}
        </div>
        <form className="vasis-pie" onSubmit={enviar}>
          <label className="vasis-sr" htmlFor="vasis-entrada">
            Pregunta a varenne
          </label>
          <input
            ref={entrada}
            id="vasis-entrada"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Pregunta a varenne"
            autoComplete="off"
          />
          <button type="submit" className="vasis-enviar" aria-label="Enviar pregunta" disabled={!mod}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 15V5M5.5 9.5L10 5l4.5 4.5" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
