// Origen: Posiciones.dc.html (O4 · Operación · Cartolas · Posiciones)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Posiciones.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Posiciones.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Posiciones.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Posiciones(props: any) {
  const dc_ = useDC(Component, props)
  const {
    exportXls,
    fb,
    fbClose,
    fbOnQ,
    fbQ,
    gc,
    groups,
    grpTabs,
    hasToast,
    head,
    headline,
    here,
    kidWord,
    kpis,
    meta,
    minW,
    none,
    onQ,
    path,
    q,
    setLbl,
    setTabs,
    tblSub,
    tblTitle,
    toast,
    toastOff,
    tot,
    totSub,
    viewTabs,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
        <div className="gbar">
          <div className="gb-l">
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
              <div className="vk-list" style={{ '--y0': '319px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a
                  data-i="0"
                  style={{ '--i': '0' }}
                  className="vk-r"
                  href="/cliente/operacion"
                  data-n="1"
                >
                  <span className="vk-l">Cierre</span>
                  <span className="vk-s vk-d">cómo trabaja varenne Ops</span>
                </a>
                <a
                  data-i="1"
                  style={{ '--i': '1' }}
                  className="vk-r vk-c"
                  href="/cliente/operacion"
                >
                  <span className="vk-l">Operación en vivo</span>
                  <span className="vk-s vk-d">hoy, paso a paso</span>
                </a>
                <a
                  data-i="2"
                  style={{ '--i': '2' }}
                  className="vk-r vk-c"
                  href="/cliente/cierresla"
                >
                  <span className="vk-l">Calidad y SLA</span>
                </a>
                <a data-i="3" style={{ '--i': '3' }} className="vk-r vk-c" href="/cliente/main">
                  <span className="vk-l">Cierre de hoy</span>
                  <span className="vk-s">
                    <b>3</b>
                    {' por revisar'}
                  </span>
                </a>
                <a
                  data-i="4"
                  style={{ '--i': '4' }}
                  className="vk-r vk-c"
                  href="/cliente/clivalidar"
                >
                  <span className="vk-l">Tickets</span>
                  <span className="vk-s">
                    <b>2</b>
                    {' esperan tu respuesta'}
                  </span>
                </a>
                <a
                  data-i="5"
                  style={{ '--i': '5' }}
                  className="vk-r"
                  href="/cliente/cartola"
                  data-n="2"
                >
                  <span className="vk-l">Cartolas</span>
                  <span className="vk-s vk-d">reporting de clientes</span>
                </a>
                <a data-i="6" style={{ '--i': '6' }} className="vk-r vk-c" href="/cliente/cartola">
                  <span className="vk-l">Cartola 360</span>
                </a>
                <a
                  data-i="7"
                  style={{ '--i': '7' }}
                  className="vk-r vk-c cur"
                  href="/cliente/posiciones"
                  aria-current="page"
                >
                  <span className="vk-l">Posiciones</span>
                </a>
                <a data-i="8" style={{ '--i': '8' }} className="vk-r vk-c" href="/cliente/carteras">
                  <span className="vk-l">Carteras</span>
                </a>
                <a
                  data-i="9"
                  style={{ '--i': '9' }}
                  className="vk-r"
                  href="/cliente/precios"
                  data-n="3"
                >
                  <span className="vk-l">Datos</span>
                  <span className="vk-s vk-d">lo que varenne recibe</span>
                </a>
                <a
                  data-i="10"
                  style={{ '--i': '10' }}
                  className="vk-r vk-c"
                  href="/cliente/precios"
                >
                  <span className="vk-l">Precios</span>
                </a>
                <a
                  data-i="11"
                  style={{ '--i': '11' }}
                  className="vk-r vk-c"
                  href="/cliente/activos"
                >
                  <span className="vk-l">Activos</span>
                </a>
                <a
                  data-i="12"
                  style={{ '--i': '12' }}
                  className="vk-r vk-c"
                  href="/cliente/movimientos"
                >
                  <span className="vk-l">Movimientos</span>
                </a>
                <a
                  data-i="13"
                  style={{ '--i': '13' }}
                  className="vk-r"
                  href="/cliente/cuboops"
                  data-n="4"
                >
                  <span className="vk-l">Cubo</span>
                </a>
                <a
                  data-i="14"
                  style={{ '--i': '14' }}
                  className="vk-r"
                  href="/cliente/clisolic"
                  data-n="5"
                >
                  <span className="vk-l">Soporte</span>
                  <span className="vk-s vk-d">tus pedidos a varenne</span>
                </a>
              </div>
              <div className="vk-f">
                <a href="/cliente/ajustes">Ajustes</a>
                <a href="#ayuda">Ayuda</a>
                <span className="vk-h">Teclas 1 a 5 abren una opción</span>
              </div>
            </nav>
          </div>
          <div className="crumbs gx">
            {'Operación › Cartolas › '}
            <b>Posiciones</b>
          </div>
          <i className="gsp" />
          <div className="gb-r gx-keep">
            <div className="gi gask">
              <a
                className="gdp gask-b"
                href="/cliente/home"
                aria-label="Ask varenne: pregúntale a varenne"
              >
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
                  <circle className="d" cx="10" cy="8.5" r="1.1" />
                </svg>
                <span>Ask varenne</span>
              </a>
            </div>
            <div className="gi gs">
              <label className="gl" htmlFor="gq" aria-label="Buscar">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" />
                  <path d="M13 13l4 4" />
                </svg>
              </label>
              <input
                id="gq"
                className="gq"
                type="search"
                placeholder="Buscar cliente, cuenta, activo o movimiento"
                autoComplete="off"
                aria-label="Buscar cliente, cuenta, activo o movimiento"
              />
              <kbd className="gk">esc</kbd>
              <div className="gp gp-R">
                <span className="gp-h">
                  <i className="gp-p" style={{ '--tn': 'var(--p-d-4)' }}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="9" cy="9" r="5" />
                      <path d="M13 13l4 4" />
                    </svg>
                  </i>
                  <b>Buscar</b>
                  <em>⌘ K</em>
                </span>
                <span className="gp-d">
                  Escribe un cliente, una cuenta, un activo o un movimiento. Toca el ícono y empieza
                  a teclear.
                </span>
              </div>
              <div className="gres" role="listbox" aria-label="Resultados">
                <div className="gh">Pantallas</div>
                <a className="gr" href="/cliente/cierresla" data-k="pantallas ir a">
                  <b>Cierre</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cierresla" data-k="pantallas ir a">
                  <b>Calidad y SLA</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="pantallas ir a">
                  <b>Cierre de hoy</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="pantallas ir a">
                  <b>Tickets</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cartola" data-k="pantallas ir a">
                  <b>Cartolas</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cartola" data-k="pantallas ir a">
                  <b>Cartola 360</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/posiciones" data-k="pantallas ir a">
                  <b>Posiciones</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="pantallas ir a">
                  <b>Carteras</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/precios" data-k="pantallas ir a">
                  <b>Datos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/precios" data-k="pantallas ir a">
                  <b>Precios</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="pantallas ir a">
                  <b>Activos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/movimientos" data-k="pantallas ir a">
                  <b>Movimientos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cuboops" data-k="pantallas ir a">
                  <b>Cubo</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="pantallas ir a">
                  <b>Soporte</b>
                  <span>Pantalla</span>
                </a>
                <a
                  className="gr"
                  href="/cliente/ajustes"
                  data-k="pantallas ajustes apariencia color"
                >
                  <b>Ajustes</b>
                  <span>Tu cuenta y tu color</span>
                </a>
                <div className="gh">Clientes</div>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Cifuentes</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Donoso</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Garcés</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Beltrán</b>
                  <span>Cartera</span>
                </a>
                <div className="gh">Cuentas</div>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-013</b>
                  <span>Familia Donoso · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-009</b>
                  <span>Familia Cifuentes · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-005</b>
                  <span>Familia Beltrán · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="cuentas">
                  <b>CTA-002</b>
                  <span>Altamira · Largo plazo</span>
                </a>
                <div className="gh">Activos</div>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Bono Tesorería UF 2030</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo privado infraestructura</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo de inversión rentas inmobiliarias</b>
                  <span>Ficha del activo</span>
                </a>
                <div className="gh">Movimientos</div>
                <a className="gr" href="/cliente/movimientos" data-k="movimientos">
                  <b>Transferencias entre custodios</b>
                  <span>Por clasificar</span>
                </a>
                <a className="gr" href="/cliente/movimientos" data-k="movimientos">
                  <b>Comisiones</b>
                  <span>Por clasificar</span>
                </a>
                <div className="gh">Tickets</div>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>INC-20261202-0011 · ¿El abono del 27-11 es un aporte del titular?</b>
                  <span>Familia Beltrán · esperamos tu respuesta</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>INC-20261201-0012 · ¿Qué es el abono «ABONO VARIOS REF 4471»?</b>
                  <span>Familia Donoso · esperamos tu respuesta</span>
                </a>
                <div className="gh">Solicitudes</div>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261202-0013 · Cartola de movimientos de noviembre de Puerto Valores</b>
                  <span>Dato · esperamos tu respuesta</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261128-0014 · ¿El dividendo de Minera Cumbre se reinvirtió?</b>
                  <span>Pregunta · en revisión</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261120-0015 · Cambio de custodio de la Familia Garcés</b>
                  <span>Pregunta · resuelta</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con un cliente, una cuenta o un ISIN.
                </div>
                <div className="gres-f">Resultados · corte 30-11-2026</div>
              </div>
            </div>
            <div className="gi gmore">
              <button
                className="gl"
                type="button"
                data-vk-more="1"
                aria-haspopup="true"
                aria-expanded="false"
                aria-controls="gmo"
                aria-label="Más controles"
                title="Más"
              >
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="5" cy="10" r="1.2" />
                  <circle cx="10" cy="10" r="1.2" />
                  <circle cx="15" cy="10" r="1.2" />
                </svg>
              </button>
            </div>
            <div className="gmo" id="gmo" role="group" aria-label="Más controles">
              <div className="gun" data-vk-un-host="1" />
              <div className="gi gdt" data-vk-fb-host="1" data-vk-fb-skip="cli por cus ccy" />
              <div className="gi gnt" data-vk-notes-host="1" />
              <div className="gi gxp">
                <button
                  className="gl"
                  type="button"
                  data-vk-pgx="1"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Exportar esta pantalla"
                  title="Exportar"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 3.5v9M6.5 9l3.5 3.5L13.5 9M4 15.5h12" />
                  </svg>
                </button>
              </div>
              <div className="gi gwd">
                <button
                  className="gl"
                  type="button"
                  data-vk-wide-t="1"
                  aria-pressed="false"
                  aria-label="Pantalla completa (E)"
                  title="Pantalla completa"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                  </svg>
                </button>
              </div>
              <div className="gi gw">
                <button
                  className="gl"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Pendientes, 3 esperan tu respuesta"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="6.5" />
                    <path d="M10 6.5V10l2.2 1.6" />
                  </svg>
                  <span className="gb">3</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Pendientes</b>
                    <em>3 esperan tu respuesta</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>Familia Donoso</b>
                      <span>Pregunta de varenne · esperamos tu respuesta</span>
                    </span>
                    <span className="gp-s">
                      <b>Familia Beltrán</b>
                      <span>Pregunta de varenne · esperamos tu respuesta</span>
                    </span>
                    <span className="gp-s">
                      <b>INC-20261202-0013 · Cartola de Puerto Valores</b>
                      <span>varenne espera tu respuesta desde el 02-12-2026</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/cliente/clivalidar">
                    Abrir Tickets
                  </a>
                  <span className="gp-ft">Datos al corte 30-11-2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Carla Ibáñez · Banquera · menú de tu cuenta"
              >
                <span className="gm">CI</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Carla Ibáñez · Banquera</b>
                  </span>
                  <span className="gp-d">
                    Ves el cierre y los datos de toda la firma.
                  </span>
                </div>
                <div className="gp-list">
                  <a className="gp-s" role="menuitem" href="/cliente/ajustes">
                    <b>Ajustes</b>
                    <span>Tu cuenta, avisos, idioma y seguridad.</span>
                  </a>
                  <a className="gp-s" role="menuitem" href="/cliente/ajustes">
                    <b>Apariencia</b>
                    <span>Tu color. Se aplica en todas las pantallas.</span>
                  </a>
                  <button className="gp-s" type="button" role="menuitem" data-vk-keys="1">
                    <b>Atajos de teclado</b>
                    <span>⌘K buscar · E expandir · ? ver todos</span>
                  </button>
                  <a className="gp-s" role="menuitem" href="#ayuda">
                    <b>Ayuda</b>
                    <span>Guías y contacto con el equipo de varenne.</span>
                  </a>
                  <button className="gp-s gp-out" type="button" role="menuitem" data-vk-logout="1">
                    <b>Cerrar sesión</b>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>{' '}
        <div className="pg">
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>{headline}</h1> <div className="pg-meta">{meta}</div>
            </div>
          </div>{' '}
          <div className="vx-fb" role="toolbar" aria-label="Filtros">
            {(fb ?? []).map((f: any, i146: number) => (
              <div key={i146} className="vx-f">
                <button
                  className="vx-fbtn"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={f?.openStr}
                  onClick={f?.toggle}
                >
                  <span>{f?.label}</span>
                  <b>{f?.value}</b>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M6 8l4 4 4-4" />
                  </svg>
                </button>{' '}
                {f?.open ? (
                  <>
                    <div className="vx-veil" onClick={fbClose} />{' '}
                    <div className="vx-pop" role="listbox" aria-label={f?.label}>
                      {f?.search ? (
                        <input
                          className="vx-q"
                          type="search"
                          placeholder="Buscar grupo, familia o cartera"
                          aria-label="Buscar en el alcance"
                          value={fbQ}
                          onChange={fbOnQ}
                        />
                      ) : null}{' '}
                      {(f?.groups ?? []).map((g: any, i147: number) => (
                        <Fragment key={i147}>
                          <div className="vx-ph">{g?.label}</div>
                          {(g?.items ?? []).map((o: any, i148: number) => (
                            <button
                              key={i148}
                              className={`vx-opt ${o?.lvl ?? ''}`}
                              type="button"
                              role="option"
                              aria-pressed={o?.onStr}
                              onClick={o?.pick}
                            >
                              <span>
                                {o?.name}
                                <small>{o?.sub}</small>
                              </span>
                              <span className="m">{o?.meta}</span>
                            </button>
                          ))}
                        </Fragment>
                      ))}{' '}
                      {f?.empty ? (
                        <div className="vx-none">Nada coincide con esa búsqueda.</div>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            ))}{' '}
            <span className="vx-fsp" />{' '}
            <div className="vx-act">
              <a className="vx-ib" href="/cliente/cartola">
                Ver la cartola 360
              </a>
              <button className="btn btn-secondary" type="button" onClick={exportXls}>
                Exportar a Excel
              </button>
            </div>
          </div>{' '}
          <div className="vx-path" aria-label="Dónde estás">
            {(path ?? []).map((p: any, i149: number) => (
              <Fragment key={i149}>
                <button type="button" onClick={p?.go}>
                  {p?.name}
                </button>
                <span aria-hidden="true">›</span>
              </Fragment>
            ))}
            <b>{here}</b>{' '}
            <span className="hint">
              {'Clic en una posición la abre por '}
              {kidWord}.
            </span>
          </div>{' '}
          <div className="vx-k" style={{ borderTop: '0' }}>
            {(kpis ?? []).map((k: any, i150: number) => (
              <div key={i150}>
                <span className="l">{k?.l}</span>
                <span className={`v ${k?.cls ?? ''}`}>
                  {k?.v}
                  <small>{k?.u}</small>
                </span>
                <span className="s">{k?.s}</span>
              </div>
            ))}
          </div>{' '}
          <section className="vx-s" aria-labelledby="p-t">
            <div className="vx-sh">
              <div>
                <h2 id="p-t">{tblTitle}</h2>
                <p>{tblSub}</p>
              </div>{' '}
              <div>
                <label
                  className="vx-lbl"
                  htmlFor="p-q"
                  style={{ position: 'absolute', left: '-9999px' }}
                >
                  Buscar instrumento
                </label>
                <input
                  id="p-q"
                  className="vx-inp"
                  type="search"
                  placeholder="Buscar instrumento o identificador"
                  value={q}
                  onChange={onQ}
                />
              </div>
            </div>{' '}
            <div className="vx-tools" style={{ gap: '14px 32px' }}>
              <span className="vx-tools">
                <span className="vx-lbl">Vista</span>
                <span className="seg" role="group" aria-label="Vista">
                  {(viewTabs ?? []).map((t: any, i151: number) => (
                    <button key={i151} type="button" aria-pressed={t?.onStr} onClick={t?.pick}>
                      {t?.name}
                    </button>
                  ))}
                </span>
              </span>{' '}
              <span className="vx-tools">
                <span className="vx-lbl">Agrupar por</span>
                <span className="seg" role="group" aria-label="Agrupar por">
                  {(grpTabs ?? []).map((t: any, i152: number) => (
                    <button key={i152} type="button" aria-pressed={t?.onStr} onClick={t?.pick}>
                      {t?.name}
                    </button>
                  ))}
                </span>
              </span>{' '}
              <span className="vx-tools">
                <span className="vx-lbl">{setLbl}</span>
                <span className="seg" role="group" aria-label={setLbl}>
                  {(setTabs ?? []).map((t: any, i153: number) => (
                    <button key={i153} type="button" aria-pressed={t?.onStr} onClick={t?.pick}>
                      {t?.name}
                    </button>
                  ))}
                </span>
              </span>
            </div>{' '}
            <div className="vk-w" data-vk-w="ux-posiciones-1">
              <div className="vk-tt" data-vk-for="ux-posiciones-1" />
              <div className="vx-ox">
                <div
                  className="vx-g"
                  style={{ minWidth: minW }}
                  data-vk="ux-posiciones-1"
                  data-vk-name={tblTitle}
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  data-vk-off="sort"
                  role="table"
                  aria-label={tblTitle}
                >
                  <div className="vx-r h" style={{ gridTemplateColumns: gc }}>
                    <span>Instrumento</span>
                    {(head ?? []).map((h: any, i154: number) => (
                      <span key={i154} className="n">
                        {h?.l}
                        <small>{h?.s}</small>
                      </span>
                    ))}
                  </div>{' '}
                  {(groups ?? []).map((g: any, i155: number) => (
                    <Fragment key={i155}>
                      {g?.show ? (
                        <div className="vx-r g" style={{ gridTemplateColumns: gc }}>
                          <span>
                            {g?.name}
                            <small>{g?.sub}</small>
                          </span>
                          {(g?.c ?? []).map((c: any, i156: number) => (
                            <span key={i156} className={`n ${c?.cls ?? ''}`}>
                              {c?.v}
                            </span>
                          ))}
                        </div>
                      ) : null}{' '}
                      {(g?.rows ?? []).map((r: any, i157: number) => (
                        <Fragment key={i157}>
                          <button
                            className={`vx-r ${r?.cls ?? ''}`}
                            type="button"
                            aria-expanded={r?.openStr}
                            onClick={r?.toggle}
                            style={{ gridTemplateColumns: gc }}
                          >
                            <span className="vx-nm">
                              <svg className="vx-cv" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M8 5l5 5-5 5" />
                              </svg>
                              <span>
                                {r?.name}
                                <small>{r?.sub}</small>
                              </span>
                            </span>
                            {(r?.c ?? []).map((c: any, i158: number) => (
                              <span key={i158} className={`n ${c?.cls ?? ''}`}>
                                {c?.v}
                              </span>
                            ))}
                          </button>{' '}
                          {r?.open ? (
                            <div className="vx-det">
                              <div className="vx-lbl">{r?.detLbl}</div>{' '}
                              <div className="vx-g" style={{ maxWidth: '900px' }}>
                                <div
                                  className="vx-r h"
                                  style={{
                                    gridTemplateColumns:
                                      'minmax(200px,2fr) repeat(5,minmax(0,1fr))',
                                  }}
                                >
                                  <span>{r?.detFirst}</span>
                                  <span className="n">Valor</span>
                                  <span className="n">Peso en la cartera</span>
                                  <span className="n">Costo</span>
                                  <span className="n">No realizado</span>
                                  <span className="n">Variación de precio</span>
                                </div>{' '}
                                {(r?.det ?? []).map((d: any, i159: number) => (
                                  <div
                                    key={i159}
                                    className="vx-r"
                                    style={{
                                      gridTemplateColumns:
                                        'minmax(200px,2fr) repeat(5,minmax(0,1fr))',
                                    }}
                                  >
                                    <span>
                                      {d?.name}
                                      <small>{d?.sub}</small>
                                    </span>
                                    <span className="n">{d?.v}</span>
                                    <span className="n">{d?.p}</span>
                                    <span className="n">{d?.cost}</span>
                                    <span className={`n ${d?.uCls ?? ''}`}>{d?.un}</span>
                                    <span className={`n ${d?.rCls ?? ''}`}>{d?.r}</span>
                                  </div>
                                ))}
                              </div>{' '}
                              <div className="vx-tools">
                                <a className="vx-ib" href="/cliente/movimientos">
                                  Ver sus movimientos
                                </a>
                                <a className="vx-ib" href="/cliente/precios">
                                  Ver su precio
                                </a>
                                <a className="vx-ib" href="/cliente/activos">
                                  Ficha del activo
                                </a>
                              </div>
                            </div>
                          ) : null}
                        </Fragment>
                      ))}
                    </Fragment>
                  ))}{' '}
                  {none ? (
                    <div className="vx-none">Ninguna posición coincide con estos filtros.</div>
                  ) : null}{' '}
                  <div className="vx-r t" style={{ gridTemplateColumns: gc }}>
                    <span>
                      Total de la selección<small>{totSub}</small>
                    </span>
                    {(tot ?? []).map((c: any, i160: number) => (
                      <span key={i160} className={`n ${c?.cls ?? ''}`}>
                        {c?.v}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>{' '}
          <p className="vx-note">
            Valor de mercado al corte, en la moneda base de cada cartera: el peso chileno y el dólar no se
            suman. Costo: costo de adquisición. No realizado: valor menos costo. Los subtotales y el
            total son los del cierre; si el cierre no trae uno para la combinación de filtros, la celda
            muestra «—». Realizado: utilidad o pérdida de las ventas desde enero. Rentabilidad: TWR
            neta de gastos, junto a la referencia del perfil.
          </p>{' '}
          {hasToast ? (
            <div className="toast">
              <div className="snackbar">
                {toast}
                <button type="button" onClick={toastOff}>
                  Cerrar
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
