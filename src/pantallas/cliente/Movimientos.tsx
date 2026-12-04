// Origen: Movimientos.dc.html (D3 · Datos · movimientos)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Movimientos.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import RawSelect from '@/comp/RawSelect'
import { Fragment } from 'react'
import Component from './Movimientos.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Movimientos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Movimientos(props: any) {
  const dc_ = useDC(Component, props)
  const {
    accts,
    clearFilters,
    clients,
    close,
    clsOpts,
    empty,
    emptyClear,
    emptyMsg,
    f,
    fAll,
    fBig,
    fOpen,
    fQ,
    fUncl,
    fl,
    goFlujo,
    goHist,
    goLista,
    groups,
    hasSel,
    hasToast,
    headline,
    ht,
    isFlujo,
    isHist,
    isLista,
    markPend,
    meta,
    notHist,
    notify,
    onAcct,
    onClient,
    onCls,
    pills,
    pillsLabel,
    rangeShort,
    register,
    remind,
    sel,
    tAll,
    tBig,
    tOpen,
    tQ,
    tUncl,
    toast,
    toastUndo,
    togglePills,
    types,
    typesAll,
    typesAllOn,
    undo,
    vFlujo,
    vHist,
    vLista,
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
              <div className="vk-list" style={{ '--y0': '529px' }}>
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
                  className="vk-r vk-c cur"
                  href="/cliente/movimientos"
                  aria-current="page"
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
            {'Operación › Datos › '}
            <b>Movimientos</b>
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
                  <b>Familia Rojas</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Fundación Lirquén</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Aliaga</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Undurraga</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Inversiones Pehuén</b>
                  <span>Cartera</span>
                </a>
                <div className="gh">Cuentas</div>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>ACC-4471</b>
                  <span>Familia Aliaga · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>ACC-2210</b>
                  <span>Fundación Lirquén · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>ACC-3310</b>
                  <span>Inversiones Pehuén · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="cuentas">
                  <b>ACC-1180-02</b>
                  <span>Caja disponible</span>
                </a>
                <div className="gh">Activos</div>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Bono BCU-0300-01-28</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>FIP CHL Infraestructura</b>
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
                  <span>Familia Aliaga · vence hoy 18:00</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>VAL-0206 · Dos movimientos con la misma referencia</b>
                  <span>Inversiones Pehuén · vence mañana 18:00</span>
                </a>
                <div className="gh">Solicitudes</div>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>SUP-0417 · Precio del FIP CHL Infraestructura con atraso</b>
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
                <div className="gres-f">Resultados de ejemplo · corte 21 sep 2026</div>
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
                      <b>Familia Aliaga</b>
                      <span>Pregunta de varenne · vence hoy 18:00</span>
                    </span>
                    <span className="gp-s">
                      <b>Inversiones Pehuén</b>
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
                  <span className="gp-ft">Datos de ejemplo · corte 21 sep 2026</span>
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
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="seg" role="group" aria-label="Vista">
                <button type="button" aria-pressed={vLista} onClick={goLista}>
                  Lista
                </button>
                <button type="button" aria-pressed={vFlujo} onClick={goFlujo}>
                  Flujo de caja
                </button>
                <button type="button" aria-pressed={vHist} onClick={goHist}>
                  Histórico
                </button>
              </div>{' '}
              {notHist ? (
                <>
                  <RawSelect className="mv-sel" aria-label="Cliente" onChange={onClient}>
                    {(clients ?? []).map((c: any, i133: number) => (
                      <option key={i133} value={c?.v} data-sel={c?.sel || undefined}>
                        {c?.name}
                      </option>
                    ))}
                  </RawSelect>
                  <RawSelect className="mv-sel" aria-label="Cuenta" onChange={onAcct}>
                    {(accts ?? []).map((c: any, i134: number) => (
                      <option key={i134} value={c?.v} data-sel={c?.sel || undefined}>
                        {c?.name}
                      </option>
                    ))}
                  </RawSelect>
                  <button className="btn btn-ghost" type="button" onClick={togglePills}>
                    {pillsLabel}
                  </button>
                </>
              ) : null}
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt cli por dt" />{' '}
          {pills ? (
            <div className="mv-tiles">
              <button className="mv-tile" type="button" aria-pressed={f?.all} onClick={fAll}>
                <b>
                  <i className="sq ok" />
                  {tAll?.t}
                </b>
                <span className="s">{tAll?.s}</span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={f?.uncl} onClick={fUncl}>
                <b>
                  <i className="sq resp" />
                  {tUncl?.t}
                </b>
                <span className="s">{tUncl?.s}</span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={f?.q} onClick={fQ}>
                <b>
                  <i className="sq wait" />
                  {tQ?.t}
                </b>
                <span className="s">{tQ?.s}</span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={f?.open} onClick={fOpen}>
                <b>
                  <i className="sq err" />
                  {tOpen?.t}
                </b>
                <span className="s">{tOpen?.s}</span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={f?.big} onClick={fBig}>
                <b>
                  <i className="sq dif" />
                  {tBig?.t}
                </b>
                <span className="s">{tBig?.s}</span>
              </button>
            </div>
          ) : null}{' '}
          {isHist ? (
            <section className="hx" aria-label={ht?.title}>
              <div className="hx-top">
                <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                  <h2>{ht?.title}</h2>
                  <p>{ht?.sub}</p>
                </div>{' '}
                <div className="hx-acts">
                  {ht?.hasClear ? (
                    <button className="btn btn-ghost" type="button" onClick={ht?.clear}>
                      Quitar filtros
                    </button>
                  ) : null}
                  <button className="btn btn-secondary" type="button" onClick={ht?.exp}>
                    Exportar
                  </button>
                </div>
              </div>{' '}
              <div className="hx-fb" role="group" aria-label="Filtros del histórico">
                {ht?.hasDates ? (
                  <>
                    <label className="hx-f">
                      <span>Desde</span>
                      <input
                        className="input"
                        type="date"
                        value={ht?.from}
                        min={ht?.min}
                        max={ht?.max}
                        onChange={ht?.onFrom}
                      />
                    </label>
                    <label className="hx-f">
                      <span>Hasta</span>
                      <input
                        className="input"
                        type="date"
                        value={ht?.to}
                        min={ht?.min}
                        max={ht?.max}
                        onChange={ht?.onTo}
                      />
                    </label>
                  </>
                ) : null}{' '}
                {(ht?.sels ?? []).map((fl: any, i135: number) => (
                  <label key={i135} className="hx-f">
                    <span>{fl?.label}</span>
                    <RawSelect className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i136: number) => (
                        <option key={i136} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.n}
                        </option>
                      ))}
                    </RawSelect>
                  </label>
                ))}{' '}
                {ht?.hasQ ? (
                  <label className="hx-f hx-q">
                    <span>Buscar</span>
                    <input
                      className="input"
                      type="search"
                      value={ht?.q}
                      placeholder={ht?.qph}
                      onChange={ht?.onQ}
                    />
                  </label>
                ) : null}
              </div>{' '}
              <div className="hx-sum" role="status">
                <b>{ht?.count}</b>
                <span>{ht?.order}</span>
                <span className="hx-tip">
                  Clic en el título de una columna para ordenar; otro clic invierte el orden.
                </span>
              </div>{' '}
              <div className="hx-box">
                <div className="vk-w" data-vk-w="ux-movimientos-1">
                  <div className="vk-tt" data-vk-for="ux-movimientos-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label={ht?.title}
                    data-vk="ux-movimientos-1"
                    data-vk-name={ht?.title}
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {(ht?.cols ?? []).map((c: any, i137: number) => (
                        <div key={i137} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
                          <button
                            className="hx-sb"
                            type="button"
                            title={c?.title}
                            onClick={c?.sort}
                          >
                            {c?.label}
                            <i className="hx-ar" aria-hidden="true">
                              {c?.ar}
                            </i>
                          </button>
                        </div>
                      ))}
                    </div>{' '}
                    {(ht?.rows ?? []).map((r: any, i138: number) => (
                      <div key={i138} className={`hx-r ${r?.cls ?? ''}`} role="row">
                        {(r?.c ?? []).map((c: any, i139: number) => (
                          <div key={i139} className={c?.cls} role="cell">
                            {c?.isChip ? (
                              <span className={`hx-chip ${c?.chip ?? ''}`}>{c?.t}</span>
                            ) : null}
                            {c?.isTxt ? <span className="hx-v">{c?.t}</span> : null}
                            {c?.hasS ? <span className="hx-sub">{c?.s}</span> : null}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>{' '}
                {ht?.empty ? (
                  <div className="hx-empty">
                    <span>Ningún registro coincide con estos filtros.</span>
                    <button className="btn btn-secondary" type="button" onClick={ht?.clear}>
                      Quitar filtros
                    </button>
                  </div>
                ) : null}
              </div>{' '}
              <div className="hx-pg">
                <label>
                  Filas
                  <RawSelect className="input" aria-label="Filas por página" onChange={ht?.onSize}>
                    {(ht?.sizes ?? []).map((o: any, i140: number) => (
                      <option key={i140} value={o?.v} data-sel={o?.sel || undefined}>
                        {o?.n}
                      </option>
                    ))}
                  </RawSelect>
                </label>{' '}
                <span>
                  {ht?.pageTxt}
                  {' · '}
                  {ht?.pgOf}
                </span>{' '}
                <div className="hx-nav">
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={ht?.noPrev}
                    onClick={ht?.first}
                  >
                    Primera
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={ht?.noPrev}
                    onClick={ht?.prev}
                  >
                    Anterior
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={ht?.noNext}
                    onClick={ht?.next}
                  >
                    Siguiente
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={ht?.noNext}
                    onClick={ht?.last}
                  >
                    Última
                  </button>
                </div>
              </div>
            </section>
          ) : null}{' '}
          {isLista ? (
            <>
              <div className="mv-lg" aria-label="Leyenda de estados">
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  Estados de un movimiento
                </span>{' '}
                <ul>
                  <li>
                    <i className="sq ok" />
                    <span>
                      <b>Cuadrado</b>: registrado y cuadra con la cartola.
                    </span>
                  </li>
                  <li>
                    <i className="sq resp" />
                    <span>
                      <b>Por clasificar</b>: entró de la cartola y falta definir qué es; varenne
                      propone, tú registras.
                    </span>
                  </li>
                  <li>
                    <i className="sq wait" />
                    <span>
                      <b>En pregunta</b>: varenne preguntó y espera la respuesta.
                    </span>
                  </li>
                  <li>
                    <i className="sq err" />
                    <span>
                      <b>No cuadra con la cartola</b>: falta el movimiento de caja equivalente.
                    </span>
                  </li>
                  <li>
                    <i className="sq pend" />
                    <span>
                      <b>Por liquidar</b>: operado; liquida después del corte del 21 sep.
                    </span>
                  </li>
                  <li>
                    <i className="sq dif" />
                    <span>
                      <b>Grande</b>: sobre 20 M CLP, firma otra persona. Es solo informativo.
                    </span>
                  </li>
                </ul>
              </div>{' '}
              <div className="mv-ty" role="group" aria-label="Filtrar por tipo de movimiento">
                <button
                  className="mv-pill ghost"
                  type="button"
                  aria-pressed={typesAllOn}
                  onClick={typesAll}
                >
                  Todos los tipos
                </button>{' '}
                {(types ?? []).map((t: any, i141: number) => (
                  <button
                    key={i141}
                    className="mv-pill"
                    type="button"
                    aria-pressed={t?.onStr}
                    onClick={t?.toggle}
                  >
                    {t?.name}
                  </button>
                ))}
              </div>{' '}
              <div className="vk-w" data-vk-w="mv-t">
                <div className="vk-tt" data-vk-for="mv-t" />
                <div
                  className="mv-t"
                  role="table"
                  aria-label="Movimientos del período"
                  data-vk="mv-t"
                  data-vk-name="Movimientos del período"
                  data-vk-h=".mv-h"
                  data-vk-r=".mv-r"
                  data-vk-skip=".mv-dh"
                >
                  <div className="mv-h">
                    <span>Fecha</span>
                    <span>Cuenta · titular · cliente</span>
                    <span>Tipo</span>
                    <span>Instrumento</span>
                    <span className="n">Cantidad</span>
                    <span className="n">Monto, M CLP</span>
                    <span>Mon.</span>
                    <span>Estado</span>
                  </div>{' '}
                  {(groups ?? []).map((g: any, i142: number) => (
                    <Fragment key={i142}>
                      <div className="mv-dh">
                        {g?.day}
                        {' · '}
                        {g?.n}
                        {' · neto '}
                        {g?.net}
                        {' M CLP'}
                      </div>{' '}
                      {(g?.rows ?? []).map((r: any, i143: number) => (
                        <button
                          key={i143}
                          className="mv-r"
                          type="button"
                          aria-selected={r?.selStr}
                          onClick={r?.pick}
                        >
                          <span>
                            {r?.date}
                            <span className="sub">{r?.cust}</span>
                          </span>
                          <span>
                            {r?.acc}
                            <span className="sub">{r?.client}</span>
                          </span>
                          <span>
                            {r?.type}
                            <span className="sub">{r?.typeSub}</span>
                          </span>
                          <span>
                            {r?.inst}
                            <span className="sub">{r?.ids}</span>
                          </span>
                          <span className="n">{r?.qty}</span>
                          <span className={`n ${r?.amtCls ?? ''}`}>{r?.amt}</span>
                          <span>{r?.ccy}</span>
                          <span>
                            <span className="mv-st">
                              <i className={`sq ${r?.sq ?? ''}`} />
                              {r?.state}
                            </span>
                            {r?.big ? (
                              <span className="mv-big" data-vk-sub="">
                                <i className="sq dif" />
                                Grande · sobre 20 M
                              </span>
                            ) : null}
                          </span>
                        </button>
                      ))}
                    </Fragment>
                  ))}{' '}
                  {empty ? (
                    <div className="mv-empty">
                      <span>{emptyMsg}</span>
                      {emptyClear ? (
                        <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                          Quitar filtros
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}{' '}
          {isFlujo ? (
            <div className="mv-fl">
              <section className="panel" style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <h2 style={{ margin: '0', font: '500 16px/1.5 var(--font-sans)' }}>
                    {fl?.title}
                  </h2>
                  <span className="pg-meta">
                    {rangeShort}
                    {' · M CLP'}
                  </span>
                </div>{' '}
                <div className="lg" aria-label="Leyenda del flujo">
                  <span>
                    <i className="sq mv-sqb" />
                    Gris = entra caja
                  </span>
                  <span>
                    <i className="sq err" />
                    Rojo = sale caja
                  </span>
                  <span>
                    <i className="sq resp" />
                    Ciruela = por clasificar (aparte)
                  </span>
                  <span>
                    <i className="sq mv-sqn" />
                    Negro = saldo de caja
                  </span>
                </div>{' '}
                <div className="wf mv-wf">
                  {(fl?.rows ?? []).map((w: any, i144: number) => (
                    <div key={i144} className={`wf-row ${w?.cls ?? ''}`}>
                      <span>{w?.label}</span>
                      <span className="track">
                        <span
                          className="wf-bar"
                          style={{ left: `${w?.left ?? ''}%`, width: `${w?.width ?? ''}%` }}
                        />
                      </span>
                      <span className="v">{w?.v}</span>
                    </div>
                  ))}
                </div>{' '}
                <span className="mini">{fl?.note}</span>
              </section>{' '}
              <section className="panel" style={{ padding: '20px', display: 'grid', gap: '10px' }}>
                <h2 style={{ margin: '0', font: '500 16px/1.5 var(--font-sans)' }}>
                  Próximos 30 días: entran 1.574,1 M y salen 245,0 M.
                </h2>{' '}
                <div className="mv-ev">
                  <span className="d">25 sep</span>
                  <span>Cupón BCU-0300-01-28 · 6 carteras</span>
                  <span className="v">+18,4</span>
                  <span className="d">30 sep</span>
                  <span>Retiro programado · Sucesión Lagos</span>
                  <span className="v neg">−25,0</span>
                  <span className="d">1 oct</span>
                  <span>Cupón BTP-0450-03-30 · 4 carteras</span>
                  <span className="v">+24,9</span>
                  <span className="d">2 oct</span>
                  <span>Vencimiento DPF Banco Estado · Lirquén</span>
                  <span className="v">+1.509,5</span>
                  <span className="d">7 oct</span>
                  <span>Llamado de capital FIP CHL · Rojas, Aliaga</span>
                  <span className="v neg">−140,0</span>
                  <span className="d">15 oct</span>
                  <span>Dividendo Banco de Chile · 3 carteras</span>
                  <span className="v">+21,3</span>
                  <span className="d">20 oct</span>
                  <span>Retiro programado · Familia Aliaga</span>
                  <span className="v neg">−80,0</span>
                </div>{' '}
                <span className="mini">
                  Desde hoy, 22 sep. Eventos conocidos por mandato, tabla de desarrollo y calendario
                  del fondo · M CLP · dato de ejemplo. No depende del período elegido.
                </span>
              </section>
            </div>
          ) : null}
        </div>{' '}
        {hasSel ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className="dr mv-dr" aria-label="Detalle del movimiento">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                  >
                    <span className="tag">{sel?.acc}</span>
                    <span className={`chip ${sel?.chip ?? ''}`}>{sel?.state}</span>
                    {sel?.big ? <span className="chip c-dif">Grande</span> : null}
                  </div>
                  <button className="icon-btn" type="button" aria-label="Cerrar" onClick={close}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>{sel?.title}</h3>{' '}
                <span className="pg-meta">
                  {sel?.client}
                  {' · '}
                  {sel?.dateFull}
                </span>{' '}
                {sel?.isUncl ? (
                  <div className="dr-acts">
                    <button className="btn btn-accent" type="button" onClick={register}>
                      Registrar
                    </button>
                    <a className="btn btn-secondary" href="#mensajes">
                      Preguntar al cliente
                    </a>
                  </div>
                ) : null}{' '}
                {sel?.isOpen ? (
                  <div className="dr-acts">
                    <a className="btn btn-accent" href="#mensajes">
                      Preguntar al custodio
                    </a>
                    <button className="btn btn-secondary" type="button" onClick={markPend}>
                      Marcar por liquidar
                    </button>
                  </div>
                ) : null}{' '}
                {sel?.isQ ? (
                  <div className="dr-acts">
                    <a className="btn btn-accent" href="#mensajes">
                      Ver la pregunta
                    </a>
                    <button className="btn btn-secondary" type="button" onClick={remind}>
                      Recordar a la firma
                    </button>
                  </div>
                ) : null}{' '}
                {sel?.isPend ? (
                  <div className="dr-acts">
                    <button className="btn btn-accent" type="button" onClick={notify}>
                      Avisarme si no llega
                    </button>
                    <a className="btn btn-secondary" href="/cliente/cartola">
                      Ver en la cartola
                    </a>
                  </div>
                ) : null}{' '}
                {sel?.isDone ? (
                  <div className="dr-acts">
                    <a className="btn btn-secondary" href="/cliente/activos">
                      Abrir el activo
                    </a>
                    <a className="btn btn-ghost" href="/cliente/cartola">
                      Ver en la cartola
                    </a>
                  </div>
                ) : null}
              </div>{' '}
              <div className="dr-body">
                <div className="mv-kv">
                  <span>Fecha operación · fecha valor</span>
                  <span className="v">
                    {sel?.date}
                    {' · '}
                    {sel?.vdate}
                  </span>
                  <span>Instrumento</span>
                  <span className="v">{sel?.inst}</span>
                  <span>Cantidad × precio</span>
                  <span className="v">
                    {sel?.qty}
                    {' × '}
                    {sel?.px}
                  </span>
                  <span>Monto</span>
                  <span className="v">
                    {sel?.amt}
                    {' M CLP'}
                  </span>
                  <span>Custodio · cartola · línea</span>
                  <span className="v">
                    {sel?.cust}
                    {' · '}
                    {sel?.line}
                  </span>
                  <span>Huella</span>
                  <span className="v tag-code" style={{ fontSize: '12px' }}>
                    {sel?.hash}
                  </span>
                </div>{' '}
                {sel?.isUncl ? (
                  <>
                    <div className="mv-note resp">
                      <span className="chip c-resp" style={{ justifySelf: 'start' }}>
                        Falta definir qué es
                      </span>
                      <span>
                        {'varenne propone: '}
                        <b style={{ fontWeight: '500' }}>{sel?.proposal}</b>
                        {'. '}
                        {sel?.why}
                      </span>
                    </div>{' '}
                    <div className="mv-fld">
                      <label htmlFor="mvCls">Registrar como</label>
                      <RawSelect id="mvCls" className="mv-sl" onChange={onCls}>
                        {(clsOpts ?? []).map((o: any, i145: number) => (
                          <option key={i145} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.n}
                          </option>
                        ))}
                      </RawSelect>
                    </div>
                  </>
                ) : null}{' '}
                {sel?.isOpen ? (
                  <div className="mv-note err">
                    <span className="chip c-err" style={{ justifySelf: 'start' }}>
                      No cuadra con la cartola
                    </span>
                    <span>{sel?.why}</span>
                  </div>
                ) : null}{' '}
                {sel?.isQ ? (
                  <div className="mv-note wait">
                    <span className="chip c-wait" style={{ justifySelf: 'start' }}>
                      varenne espera respuesta
                    </span>
                    <span>{sel?.why}</span>
                  </div>
                ) : null}{' '}
                {sel?.isPend ? (
                  <div className="mv-note pend">
                    <span className="chip c-pend" style={{ justifySelf: 'start' }}>
                      Por liquidar
                    </span>
                    <span>{sel?.why}</span>
                  </div>
                ) : null}{' '}
                {sel?.isDone ? (
                  <div className="mv-note" style={{ background: 'var(--ok-bg)' }}>
                    <span className="chip c-ok" style={{ justifySelf: 'start' }}>
                      Cuadrado
                    </span>
                    <span>{sel?.why}</span>
                  </div>
                ) : null}{' '}
                {sel?.big ? (
                  <div className="mv-note dif">
                    <span className="chip c-dif" style={{ justifySelf: 'start' }}>
                      Grande · informativo
                    </span>
                    <span>
                      Supera los 20 M CLP del umbral de la firma: la registra una persona y la firma
                      otra. No es un error.
                    </span>
                  </div>
                ) : null}{' '}
                <span className="mini">Todo registro queda en la bitácora con autor y fecha.</span>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className="toast" role="status">
            <div className="snackbar">
              {toast}
              {toastUndo ? (
                <button type="button" onClick={undo}>
                  Deshacer
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
