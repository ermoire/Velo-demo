// Origen: CierreSLA.dc.html (O0 · Operación · Cierre · Calidad y SLA)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./CierreSLA.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './CierreSLA.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './CierreSLA.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function CierreSLA(props: any) {
  const dc_ = useDC(Component, props)
  const {
    calTitle,
    causes,
    cells,
    day,
    fb,
    fbClose,
    fbOnQ,
    fbQ,
    headline,
    kpis,
    meta,
    perName,
    qNote,
    qTitle,
    slaCols,
    slaTitle,
    slas,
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
              <img src="/recursos/wordmark-negro.svg" alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '109px' }}>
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
                  className="vk-r vk-c cur"
                  href="/cliente/cierresla"
                  aria-current="page"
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
                  className="vk-r vk-c"
                  href="/cliente/posiciones"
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
            {'Operación › Cierre › '}
            <b>Calidad y SLA</b>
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
                  <b>Familia Beltrán</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Cifuentes</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Garcés</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Donoso</b>
                  <span>Cartera</span>
                </a>
                <div className="gh">Cuentas</div>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-009</b>
                  <span>Familia Cifuentes · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-001</b>
                  <span>Familia Altamira · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-013</b>
                  <span>Familia Donoso · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="cuentas">
                  <b>CTA-005-02</b>
                  <span>Caja disponible</span>
                </a>
                <div className="gh">Activos</div>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Bono BCU-0300-01-28</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo privado infraestructura</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo Inmobiliario Rentas IV</b>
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
                  <b>VAL-0205 · Movimiento sin clasificar del 16 sep</b>
                  <span>Familia Cifuentes · vence hoy 18:00</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>VAL-0206 · Dos movimientos con la misma referencia</b>
                  <span>Familia Donoso · vence mañana 18:00</span>
                </a>
                <div className="gh">Solicitudes</div>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>SUP-0417 · Precio del Fondo privado infraestructura con atraso</b>
                  <span>Dato · en curso</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>SUP-0414 · Benchmark con IPSA total return</b>
                  <span>Mejora · esperamos tu respuesta</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>SUP-0412 · Base de días de los bonos chilenos</b>
                  <span>Consulta · esperamos tu respuesta</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con un cliente, una cuenta o un ISIN.
                </div>
                <div className="gres-f">Resultados de ejemplo · corte 30 nov 2026</div>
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
                  aria-label="Pendientes, 4 esperan tu respuesta"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="6.5" />
                    <path d="M10 6.5V10l2.2 1.6" />
                  </svg>
                  <span className="gb">4</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Pendientes</b>
                    <em>4 esperan tu respuesta</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>Familia Cifuentes</b>
                      <span>Pregunta de varenne · vence hoy 18:00</span>
                    </span>
                    <span className="gp-s">
                      <b>Familia Donoso</b>
                      <span>Pregunta de varenne · vence mañana 18:00</span>
                    </span>
                    <span className="gp-s">
                      <b>SUP-0414 · Benchmark IPSA</b>
                      <span>varenne espera tu respuesta desde el 18 sep</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/cliente/clivalidar">
                    Abrir Tickets
                  </a>
                  <span className="gp-ft">Datos de ejemplo · corte 30 nov 2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Macarena Vial · Operaciones · menú de tu cuenta"
              >
                <span className="gm">MV</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Macarena Vial · Operaciones</b>
                  </span>
                  <span className="gp-d">
                    Sesión de ejemplo. Ves el cierre y los datos de toda la firma.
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
            {(fb ?? []).map((f: any, i72: number) => (
              <div key={i72} className="vx-f">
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
                      {(f?.groups ?? []).map((g: any, i73: number) => (
                        <Fragment key={i73}>
                          <div className="vx-ph">{g?.label}</div>
                          {(g?.items ?? []).map((o: any, i74: number) => (
                            <button
                              key={i74}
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
              <button
                data-vk-pgx="1"
                aria-haspopup="menu"
                aria-expanded="false"
                className="btn btn-secondary"
                type="button"
              >
                Exportar informe
              </button>
            </div>
          </div>{' '}
          <div className="vx-k" style={{ borderTop: '0' }}>
            {(kpis ?? []).map((k: any, i75: number) => (
              <div key={i75}>
                <span className="l">{k?.l}</span>
                <span className={`v ${k?.cls ?? ''}`}>
                  {k?.v}
                  <small>{k?.u}</small>
                </span>
                <span className="s">{k?.s}</span>
              </div>
            ))}
          </div>{' '}
          <div className="vx-2">
            <section className="vx-s" aria-labelledby="c-cal">
              <div className="vx-sh">
                <div>
                  <h2 id="c-cal">{calTitle}</h2>
                  <p>
                    Cada día muestra a qué hora se publicó el cierre y qué quedó abierto · clic en
                    un día para ver qué hizo varenne Ops
                  </p>
                </div>
              </div>{' '}
              <div className="cs-cal" role="group" aria-label="Días del mes">
                <span className="cs-w">lun</span>
                <span className="cs-w">mar</span>
                <span className="cs-w">mié</span>
                <span className="cs-w">jue</span>
                <span className="cs-w">vie</span>
                <span className="cs-w">sáb</span>
                <span className="cs-w">dom</span>{' '}
                {(cells ?? []).map((c: any, i76: number) => (
                  <Fragment key={i76}>
                    {c?.btn ? (
                      <button
                        className={`cs-d ${c?.cls ?? ''}`}
                        type="button"
                        aria-pressed={c?.onStr}
                        onClick={c?.pick}
                      >
                        <span className="cs-n">
                          {c?.n}
                          <i className="cs-m" aria-hidden="true" />
                        </span>
                        <b>{c?.t}</b>
                        <small>{c?.s}</small>
                      </button>
                    ) : null}{' '}
                    {c?.flat ? (
                      <span className={`cs-d ${c?.cls ?? ''}`}>
                        <span className="cs-n">{c?.n}</span>
                        <small>{c?.s}</small>
                      </span>
                    ) : null}
                  </Fragment>
                ))}
              </div>{' '}
              <div className="vx-lg">
                <span>
                  <i style={{ background: 'var(--s-ok,var(--p-d-2))' }} />A tiempo y completo
                </span>
                <span>
                  <i style={{ background: 'var(--s-ok2,var(--p-d-5))' }} />A tiempo, con
                  observaciones
                </span>
                <span>
                  <i style={{ background: 'var(--s-wait,var(--p-st-warn))' }} />
                  Publicado tarde
                </span>
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  En curso
                </span>
                <span>
                  <i
                    style={{
                      background: 'transparent',
                      boxShadow: 'inset 0 0 0 1.5px var(--sv-pend,var(--p-n-400))',
                    }}
                  />
                  Aún no ocurre
                </span>
              </div>
            </section>{' '}
            <section className="vx-s" aria-labelledby="c-day">
              <div className="vx-sh">
                <div>
                  <h2 id="c-day">{day?.title}</h2>
                  <p>{day?.sub}</p>
                </div>
                <span className={`vx-tag ${day?.tagCls ?? ''}`}>{day?.tag}</span>
              </div>{' '}
              <div className="vx-lbl">Lo que hizo varenne Ops</div>{' '}
              <div className="cs-steps">
                {(day?.steps ?? []).map((p: any, i77: number) => (
                  <div key={i77} className={`cs-st ${p?.cls ?? ''}`}>
                    <i className="cs-dot" aria-hidden="true" />
                    <span className="cs-h">{p?.h}</span>
                    <span>
                      {p?.name}
                      <small>{p?.d}</small>
                    </span>
                    <span className="cs-who">{p?.who}</span>
                  </div>
                ))}
              </div>{' '}
              <div className="vx-lbl">{day?.openLbl}</div>{' '}
              <div className="vx-g">
                {(day?.open ?? []).map((o: any, i78: number) => (
                  <a
                    key={i78}
                    className="vx-r"
                    href={o?.href}
                    style={{
                      gridTemplateColumns: 'minmax(0,1fr) auto',
                      textDecoration: 'none',
                      alignItems: 'start',
                      padding: '10px 8px',
                    }}
                  >
                    <span style={{ whiteSpace: 'normal' }}>
                      {o?.t}
                      <small style={{ whiteSpace: 'normal' }}>{o?.d}</small>
                    </span>
                    <span className={`vx-tag ${o?.cls ?? ''}`}>{o?.tag}</span>
                  </a>
                ))}{' '}
                {day?.clean ? (
                  <div className="vx-none">
                    Nada quedó pendiente ese día: todas las carteras cuadraron y el cierre se
                    publicó completo.
                  </div>
                ) : null}
              </div>{' '}
              <div className="vx-tools">
                <a className="vx-ib" href="/cliente/main">
                  Abrir el cierre de hoy
                </a>
                <a className="vx-ib" href="/cliente/clivalidar">
                  Ver tickets abiertos
                </a>
              </div>
            </section>
          </div>{' '}
          <section className="vx-s" aria-labelledby="c-sla">
            <div className="vx-sh">
              <div>
                <h2 id="c-sla">{slaTitle}</h2>
                <p>
                  {'Compromisos del servicio · '}
                  {perName}
                  {' · la tendencia son los últimos seis meses, el último es el mes elegido'}
                </p>
              </div>
              <a className="vx-ib" href="/cliente/cliestado">
                Ver plazos de soporte
              </a>
            </div>{' '}
            <div className="vk-w" data-vk-w="ux-cierresla-2">
              <div className="vk-tt" data-vk-for="ux-cierresla-2" />
              <div className="vx-ox">
                <div
                  className="vx-g"
                  style={{ minWidth: '980px' }}
                  data-vk="ux-cierresla-2"
                  data-vk-name={slaTitle}
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label={slaTitle}
                >
                  <div className="vx-r h" style={{ gridTemplateColumns: slaCols }}>
                    <span>Compromiso</span>
                    <span className="n">Meta</span>
                    <span className="n">Resultado</span>
                    <span>Cumplimiento</span>
                    <span>Seis meses</span>
                    <span>Por qué</span>
                  </div>{' '}
                  {(slas ?? []).map((r: any, i79: number) => (
                    <div key={i79} className="vx-r" style={{ gridTemplateColumns: slaCols }}>
                      <span>
                        {r?.name}
                        <small>{r?.sub}</small>
                      </span>
                      <span className="n">{r?.meta}</span>
                      <span className={`n ${r?.cls ?? ''}`}>
                        {r?.res}
                        <small>{r?.det}</small>
                      </span>
                      <span>
                        <span className={`vx-tag ${r?.tagCls ?? ''}`}>{r?.tag}</span>
                      </span>
                      <span className="cs-tr" aria-label={r?.trLbl}>
                        {(r?.tr ?? []).map((t: any, i80: number) => (
                          <i key={i80} className={t?.cls} style={{ height: t?.h }} />
                        ))}
                      </span>
                      <span
                        style={{
                          whiteSpace: 'normal',
                          fontSize: '12.5px',
                          color: 'var(--fg-body)',
                        }}
                      >
                        {r?.why}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>{' '}
          <div className="vx-2e">
            <section className="vx-s" aria-labelledby="c-q">
              <div className="vx-sh">
                <div>
                  <h2 id="c-q">{qTitle}</h2>
                  <p>
                    Diferencias de conciliación detectadas en el mes, por causa y por quién las
                    origina
                  </p>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="ux-cierresla-3">
                <div className="vk-tt" data-vk-for="ux-cierresla-3" />
                <div
                  className="vx-g"
                  data-vk="ux-cierresla-3"
                  data-vk-name={qTitle}
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label={qTitle}
                >
                  <div
                    className="vx-r h"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.5fr) minmax(60px,1fr) 44px 92px 84px',
                    }}
                  >
                    <span>Causa</span>
                    <span />
                    <span className="n">Casos</span>
                    <span>Origen</span>
                    <span className="n">Resueltas</span>
                  </div>{' '}
                  {(causes ?? []).map((r: any, i81: number) => (
                    <div
                      key={i81}
                      className="vx-r"
                      style={{
                        gridTemplateColumns: 'minmax(0,1.5fr) minmax(60px,1fr) 44px 92px 84px',
                      }}
                    >
                      <span>
                        {r?.name}
                        <small>{r?.sub}</small>
                      </span>
                      <span className="vx-bar">
                        <i className={r?.barCls} style={{ width: r?.bar }} />
                      </span>
                      <span className="n">{r?.n}</span>
                      <span>
                        <span className="vx-tag">{r?.src}</span>
                      </span>
                      <span className="n">{r?.done}</span>
                    </div>
                  ))}
                </div>
              </div>{' '}
              <p className="vx-note">{qNote}</p>
            </section>{' '}
            <section className="vx-s" aria-labelledby="c-t">
              <div className="vx-sh">
                <div>
                  <h2 id="c-t">4 tickets esperan a tu equipo; uno vence hoy a las 18:00.</h2>
                  <p>Lo que varenne Ops necesita de Quillay para terminar de cerrar</p>
                </div>
                <a className="vx-ib" href="/cliente/clivalidar">
                  Responder tickets
                </a>
              </div>{' '}
              <div className="vk-w" data-vk-w="ux-cierresla-4">
                <div className="vk-tt" data-vk-for="ux-cierresla-4" />
                <div
                  className="vx-g"
                  data-vk="ux-cierresla-4"
                  data-vk-name="4 tickets esperan a tu equipo; uno vence hoy a las 18:00."
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label="4 tickets esperan a tu equipo; uno vence hoy a las 18:00."
                >
                  <div
                    className="vx-r h"
                    style={{ gridTemplateColumns: '86px minmax(0,1fr) 120px' }}
                  >
                    <span>Ticket</span>
                    <span>Qué necesita varenne</span>
                    <span>Vence</span>
                  </div>{' '}
                  <a
                    className="vx-r"
                    href="/cliente/clivalidar"
                    style={{
                      gridTemplateColumns: '86px minmax(0,1fr) 120px',
                      textDecoration: 'none',
                    }}
                  >
                    <span>VAL-0205</span>
                    <span>
                      Movimiento sin clasificar del 16 sep
                      <small>Familia Cifuentes · frena la publicación de la familia</small>
                    </span>
                    <span className="vx-warn">hoy 18:00</span>
                  </a>{' '}
                  <a
                    className="vx-r"
                    href="/cliente/clivalidar"
                    style={{
                      gridTemplateColumns: '86px minmax(0,1fr) 120px',
                      textDecoration: 'none',
                    }}
                  >
                    <span>VAL-0206</span>
                    <span>
                      Dos movimientos con la misma referencia
                      <small>Familia Donoso · la diferencia queda sin explicar</small>
                    </span>
                    <span>mañana 18:00</span>
                  </a>{' '}
                  <a
                    className="vx-r"
                    href="/cliente/clisolic"
                    style={{
                      gridTemplateColumns: '86px minmax(0,1fr) 120px',
                      textDecoration: 'none',
                    }}
                  >
                    <span>SUP-0414</span>
                    <span>
                      Benchmark con IPSA total return
                      <small>Mejora · varenne espera tu respuesta desde el 18 sep</small>
                    </span>
                    <span>sin límite</span>
                  </a>{' '}
                  <a
                    className="vx-r"
                    href="/cliente/clisolic"
                    style={{
                      gridTemplateColumns: '86px minmax(0,1fr) 120px',
                      textDecoration: 'none',
                    }}
                  >
                    <span>SUP-0412</span>
                    <span>
                      Base de días de los bonos chilenos
                      <small>Consulta · varenne espera tu respuesta</small>
                    </span>
                    <span>sin límite</span>
                  </a>
                </div>
              </div>{' '}
              <p className="vx-note">
                Tu equipo responde en 1,4 días hábiles en promedio. Mientras un ticket espera, el
                plazo de varenne se detiene y la familia queda fuera del cierre publicado.
              </p>
            </section>
          </div>{' '}
          <p className="vx-note">
            Datos de ejemplo de Quillay, 22 sep 2026 · 10:42. El cierre diario compromete publicar
            antes de las 09:30 de cada día hábil. El 18 sep fue feriado en Chile.
          </p>
        </div>
      </div>
    </>
  )
}
