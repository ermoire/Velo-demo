// Menú del logo «varenne ▾», grupo «Pantallas» del buscador y migas del lado cliente.
// Una sola definición (./MenuCliente.datos.ts) para las 21 pantallas con barra; la fila activa sale de la ruta.
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { contadoresMenu } from '@/datos/vistas-barra'
import { DECISIONES_CIERRE, RESPUESTAS_PREGUNTAS, useMapa } from '@/comp/sesion'
import {
  ENTRADAS_MENU,
  PIE_MENU,
  entradaActiva,
  migasDe,
  teclasMenu,
  yDeFila,
} from './MenuCliente.datos'
import cssBase from './MenuCliente.css?inline'

// El punto sigue a la fila bajo el puntero: una regla por fila (el CSS de cada pantalla solo traía las primeras).
const cssPunto = ENTRADAS_MENU.map(
  (_, i) => `.vk-list:has(.vk-r[data-i='${i}']:is(:hover, :focus-visible)){--yh:${yDeFila(i)}px}`,
).join('\n')
const hojasMenu = [cssBase, cssPunto]

export default function MenuCliente() {
  const { pathname } = useLocation()
  const activa = entradaActiva(pathname)
  const iActiva = ENTRADAS_MENU.findIndex((e) => e === activa)
  // Lo respondido o decidido en la sesión baja los números del menú (mismas claves que Main, Tickets y SLA).
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const decisiones = useMapa(DECISIONES_CIERRE)
  const contadores = contadoresMenu({ respuestas, decisiones })
  const teclas = teclasMenu()
  return (
    <>
      <EstilosPantalla hojas={hojasMenu} />
      <input type="checkbox" id="gmt" className="gmt" tabIndex={-1} aria-hidden="true" />
      <label
        className="gv"
        htmlFor="gmt"
        role="button"
        tabIndex={0}
        aria-label="Abrir el menú de varenne"
      >
        <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
        <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M6 8l4 4 4-4" />
        </svg>
      </label>
      <label className="gveil" htmlFor="gmt" aria-hidden="true" />
      <nav className="vk" aria-label="Menú principal">
        <div className="vk-list" style={{ '--y0': `${yDeFila(Math.max(iActiva, 0))}px` }}>
          <i className="vk-dot" aria-hidden="true" />
          {ENTRADAS_MENU.map((e, i) => {
            const cur = i === iActiva
            return (
              <a
                key={e.id}
                className={'vk-r' + (e.hija ? ' vk-c' : '') + (cur ? ' cur' : '')}
                href={e.href}
                data-i={i}
                data-n={teclas.get(e.id)}
                style={{ '--i': String(i) }}
                aria-current={cur ? 'page' : undefined}
              >
                <span className="vk-l">{e.etiqueta}</span>
                {e.contador ? (
                  <span className="vk-s">
                    <b>{contadores[e.contador.clave]}</b>
                    {e.contador.texto}
                  </span>
                ) : e.detalle ? (
                  <span className="vk-s vk-d">{e.detalle}</span>
                ) : null}
              </a>
            )
          })}
        </div>
        <div className="vk-f">
          {PIE_MENU.map((p) => (
            <a key={p.href} href={p.href}>
              {p.etiqueta}
            </a>
          ))}
          <span className="vk-h">Teclas 1 a {teclas.size} abren una opción</span>
        </div>
      </nav>
    </>
  )
}

/** Grupo «Pantallas» del buscador de la barra (⌘K): las mismas entradas del menú, más Ajustes. */
export function PaletaPantallas() {
  return (
    <>
      <div className="gh">Pantallas</div>
      {ENTRADAS_MENU.map((e) => (
        <a key={e.id} className="gr" href={e.href} data-k="pantallas ir a">
          <b>{e.etiqueta}</b>
          <span>Pantalla</span>
        </a>
      ))}
      <a className="gr" href="/cliente/ajustes" data-k="pantallas ajustes apariencia color">
        <b>Ajustes</b>
        <span>Tu cuenta y tu color</span>
      </a>
    </>
  )
}

/** Migas de la barra: sección del menú › pantalla. `children` sigue a la última (p. ej. el canal abierto). */
export function MigasCliente({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation()
  const migas = migasDe(pathname)
  const ultima = migas.at(-1)
  return (
    <div className="crumbs gx">
      {migas.slice(0, -1).map((m) => `${m} › `)}
      <b>{ultima}</b>
      {children}
    </div>
  )
}
