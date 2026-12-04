// Origen: Main.dc.html (O1 · Ops · Hoy)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Main.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Main.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Main.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Main(props: any) {
  const dc_ = useDC(Component, props)
  const {
    cartTot,
    cliLine,
    closeDr,
    confirmClient,
    confirmSel,
    custs,
    dayHead,
    daySub,
    dayTitle,
    drCrumb,
    drMeta,
    drTag,
    drTitle,
    empty,
    emptyMsg,
    f,
    fAccion,
    fFaltan,
    fOk,
    fProceso,
    fTodos,
    fullCls,
    goClientes,
    goFaltan,
    grid,
    hasCase,
    hasDr,
    hasToast,
    headline,
    legend,
    legendDay,
    mgCls,
    monSub,
    monTitle,
    months,
    nAction,
    nFalta,
    nOk,
    nProceso,
    noCase,
    onReply,
    qNext,
    qNextOff,
    qPos,
    qPrev,
    qPrevOff,
    qRange,
    qSub,
    qs,
    reply,
    replyLabel,
    replying,
    rows,
    sel,
    sendClient,
    tblSub,
    toast,
    toggleFull,
    toggleReply,
    undo,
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
              <div className="vk-list" style={{ '--y0': '151px' }}>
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
                <a
                  data-i="3"
                  style={{ '--i': '3' }}
                  className="vk-r vk-c cur"
                  href="/cliente/main"
                  aria-current="page"
                >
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
            <b>Cierre de hoy</b>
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
              <h1>{headline}</h1>{' '}
              <div className="pg-meta">Corrida 2026-09-22-A · 09:30 · datos de ejemplo</div>
            </div>
          </div>{' '}
          <div className="hy">
            <section className="card" aria-label="Cierre de septiembre">
              <div className="card-h">
                <div>
                  <div className="card-t">{monTitle}</div>
                  <div className="card-s">{monSub}</div>
                </div>{' '}
                <div className="mchips" role="group" aria-label="Mes">
                  {(months ?? []).map((m: any, i123: number) => (
                    <button
                      key={i123}
                      className="mchip"
                      type="button"
                      aria-pressed={m?.onStr}
                      onClick={m?.pick}
                    >
                      {m?.name}
                      <small>{m?.sub}</small>
                    </button>
                  ))}
                </div>
              </div>{' '}
              <div
                className={`mg ${mgCls ?? ''}`}
                role="table"
                aria-label="Estado de cada cliente por día"
              >
                <span />{' '}
                {(dayHead ?? []).map((d: any, i124: number) => (
                  <span key={i124} className={`md ${d?.cls ?? ''}`}>
                    {d?.n}
                  </span>
                ))}{' '}
                {(grid ?? []).map((r: any, i125: number) => (
                  <Fragment key={i125}>
                    <button className="ml" type="button" title={r?.name} onClick={r?.pick}>
                      {r?.name}
                    </button>{' '}
                    {(r?.cells ?? []).map((c: any, i126: number) => (
                      <span key={i126} className={`sq ${c?.cls ?? ''}`} title={c?.title} />
                    ))}
                  </Fragment>
                ))}
              </div>
            </section>{' '}
            <section className="card" aria-label="Cierre de hoy">
              <div className="card-h">
                <div>
                  <div className="card-t">{dayTitle}</div>
                  <div className="card-s">{daySub}</div>
                </div>
              </div>{' '}
              <div className="cu-wrap">
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  {'Cómo llegaron los custodios · '}
                  {cartTot}
                </span>{' '}
                <div className="cu-list">
                  {(custs ?? []).map((u: any, i127: number) => (
                    <div key={i127} className="cu">
                      <span className="cu-n">
                        {u?.name}
                        {u?.lk ? (
                          <button
                            className="cu-lk"
                            type="button"
                            title="Ver en la tabla de clientes los que no entregaron"
                            onClick={goFaltan}
                          >
                            {u?.sub}
                          </button>
                        ) : null}
                        {u?.noLk ? <span className="mini">{u?.sub}</span> : null}
                      </span>
                      <span className="cu-s">
                        {(u?.sq ?? []).map((q: any, i128: number) => (
                          <i key={i128} className={`sq ${q?.cls ?? ''}`} />
                        ))}
                      </span>
                      <span className="cu-c">{u?.cnt}</span>
                    </div>
                  ))}
                </div>{' '}
                <div className="cu-ft">
                  <span>{cliLine}</span>
                  <button className="cu-lk" type="button" onClick={goClientes}>
                    Ver la tabla de clientes
                  </button>
                </div>
              </div>
            </section>
          </div>{' '}
          <div className="lg" role="list" aria-label="Leyenda de estados">
            <span className="muted">{legendDay}</span>{' '}
            {(legend ?? []).map((g: any, i129: number) => (
              <span key={i129} role="listitem">
                <i className={`sq ${g?.cls ?? ''}`} />
                {g?.label}
                <b style={{ fontWeight: '500', color: 'var(--fg)' }}>{g?.n}</b>
              </span>
            ))}
          </div>{' '}
          <section className="card" aria-label="Preguntas de varenne">
            <div className="card-h">
              <div>
                <div className="card-t">Preguntas de varenne</div>
                <div className="card-s">{qSub}</div>
              </div>{' '}
              <div className="qa">
                <span className="mini">{qRange}</span>
                <button type="button" aria-label="Anteriores" onClick={qPrev} disabled={qPrevOff}>
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M12 5l-5 5 5 5" />
                  </svg>
                </button>
                <button type="button" aria-label="Siguientes" onClick={qNext} disabled={qNextOff}>
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M8 5l5 5-5 5" />
                  </svg>
                </button>
              </div>
            </div>{' '}
            <div className="qs-v">
              <div className={`qs-t ${qPos ?? ''}`}>
                {(qs ?? []).map((q: any, i130: number) => (
                  <button
                    key={i130}
                    className={`qc ${q?.tint ?? ''}`}
                    type="button"
                    onClick={q?.pick}
                  >
                    <span className="qc-h">
                      <span className={`chip ${q?.chipCls ?? ''}`}>{q?.state}</span>
                      <span className="mini">{q?.due}</span>
                    </span>
                    <b>{q?.who}</b>
                    <span className="qc-t">{q?.text}</span>
                    <span className="mini">{q?.meta}</span>
                  </button>
                ))}
              </div>
            </div>{' '}
            <div className="mini">
              Solo preguntas del equipo de operaciones de varenne. Los mensajes de clientes viven en
              Gerencial › Mensajes. Al responder, el cierre vuelve a «En proceso»; si sigue
              descuadrado, la pregunta queda en «Respondida · sigue descuadrado».
            </div>
          </section>{' '}
          <section id="clientes" style={{ display: 'grid', gap: '14px' }} aria-label="Clientes">
            <div className="tbh">
              <div>
                <div className="card-t">Clientes</div>
                <div className="card-s">{tblSub}</div>
              </div>{' '}
              <div
                style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}
                role="group"
                aria-label="Filtro rápido"
              >
                <button
                  className="vk-chip"
                  type="button"
                  aria-selected={f?.accion}
                  onClick={fAccion}
                >
                  Requieren acción<span className="n">{nAction}</span>
                </button>{' '}
                <button
                  className="vk-chip"
                  type="button"
                  aria-selected={f?.faltan}
                  onClick={fFaltan}
                >
                  Faltan cartolas<span className="n">{nFalta}</span>
                </button>{' '}
                <button
                  className="vk-chip"
                  type="button"
                  aria-selected={f?.proceso}
                  onClick={fProceso}
                >
                  En proceso<span className="n">{nProceso}</span>
                </button>{' '}
                <button className="vk-chip" type="button" aria-selected={f?.ok} onClick={fOk}>
                  Conciliados<span className="n">{nOk}</span>
                </button>{' '}
                <button className="vk-chip" type="button" aria-selected={f?.todos} onClick={fTodos}>
                  Todos<span className="n">12</span>
                </button>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="clientes">
              <div className="vk-tt" data-vk-for="clientes" />{' '}
              <div
                className="tb"
                role="table"
                aria-label="Clientes: cierre, cartolas y entregas"
                data-vk="clientes"
                data-vk-name="Clientes · cierre, cartolas y entregas"
                data-vk-h=".tb-h"
                data-vk-r=".tb-r"
              >
                <div className="tb-h">
                  <span>Cliente</span>
                  <span>Cierre</span>
                  <span>Cartolas de hoy</span>
                  <span className="n">Cuentas</span>
                  <span className="n">Dif.</span>
                  <span className="n">Monto, M CLP</span>
                  <span>Precios</span>
                  <span>Entrega de ago</span>
                  <span>Informe mensual</span>
                  <span>Actualizado</span>
                </div>{' '}
                {(rows ?? []).map((r: any, i131: number) => (
                  <button
                    key={i131}
                    className="tb-r"
                    type="button"
                    aria-selected={r?.selStr}
                    onClick={r?.pick}
                  >
                    <span>
                      {r?.name}
                      <span className="sub">
                        {r?.acc}
                        {' · '}
                        {r?.aum}
                        {' M CLP'}
                      </span>
                    </span>
                    <span>
                      <span className={`chip ${r?.chipCls ?? ''}`}>{r?.label}</span>
                    </span>
                    <span>
                      <span className="pdt">
                        <i className={`sq ${r?.cartDot ?? ''}`} />
                        {r?.cartLabel}
                      </span>
                      <span className="sub">{r?.cartSub}</span>
                    </span>
                    <span className="n">{r?.accounts}</span>
                    <span className="n">{r?.diffs}</span>
                    <span className={`n ${r?.amtCls ?? ''}`}>{r?.amount}</span>
                    <span className="pdt">
                      <i className={`sq ${r?.pdot ?? ''}`} />
                      {r?.prices}
                    </span>
                    <span>
                      <span className={`chip ${r?.delCls ?? ''}`}>{r?.delLabel}</span>
                      <span className="sub">{r?.delSub}</span>
                    </span>
                    <span>
                      <span className={`chip ${r?.repCls ?? ''}`}>{r?.repLabel}</span>
                    </span>
                    <span style={{ color: 'var(--fg-muted)' }}>{r?.updated}</span>
                  </button>
                ))}{' '}
                {empty ? (
                  <div
                    style={{
                      padding: '28px 20px',
                      font: '400 14px/1.5 var(--font-sans)',
                      color: 'var(--fg-muted)',
                    }}
                  >
                    {emptyMsg}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </div>{' '}
        {hasDr ? (
          <>
            <div className="dv" onClick={closeDr} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Panel">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="tag">{drTag}</span>
                    <span className={`chip ${sel?.chipCls ?? ''}`}>{sel?.label}</span>
                  </div>{' '}
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Ampliar o restaurar"
                      onClick={toggleFull}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                      </svg>
                    </button>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Cerrar"
                      onClick={closeDr}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">
                  {'Operación › Hoy › '}
                  {drCrumb}
                </span>{' '}
                <h3>{drTitle}</h3> <span className="pg-meta">{drMeta}</span>{' '}
                <div className="dr-acts">
                  <button className="btn btn-accent" type="button" onClick={confirmSel}>
                    Confirmar varenne
                  </button>{' '}
                  <button className="btn btn-secondary" type="button" onClick={confirmClient}>
                    Confirmar cliente
                  </button>{' '}
                  <button className="btn btn-secondary" type="button" onClick={sendClient}>
                    Enviar al cliente
                  </button>{' '}
                  <button className="btn btn-ghost" type="button" onClick={toggleReply}>
                    {replyLabel}
                  </button>{' '}
                  <a className="btn btn-ghost" href="/cliente/carteras">
                    Ver la cartera
                  </a>
                </div>
              </div>{' '}
              <div className="dr-body">
                {hasCase ? (
                  <>
                    <p
                      style={{
                        margin: '0',
                        font: '400 15px/1.55 var(--font-sans)',
                        color: 'var(--fg-body)',
                        maxWidth: '72ch',
                      }}
                    >
                      {sel?.case?.text}
                    </p>{' '}
                    <div className="drawer-grid">
                      <div
                        className="panel-tonal"
                        style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                      >
                        <span className="pg-meta">{sel?.case?.beforeK}</span>
                        <span
                          style={{
                            font: '400 24px/1.33 var(--font-sans)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {sel?.case?.before}
                        </span>
                      </div>{' '}
                      <div
                        className="panel-tonal"
                        style={{
                          borderRadius: 'var(--r-md)',
                          display: 'grid',
                          gap: '2px',
                          background: 'var(--surface-2)',
                        }}
                      >
                        <span className="pg-meta">{sel?.case?.afterK}</span>
                        <span
                          style={{
                            font: '400 24px/1.33 var(--font-sans)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {sel?.case?.after}
                        </span>
                      </div>{' '}
                      <div
                        className="panel-tonal"
                        style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                      >
                        <span className="pg-meta">Diferencia, M CLP</span>
                        <span
                          style={{
                            font: '400 24px/1.33 var(--font-sans)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {sel?.case?.delta}
                        </span>
                      </div>
                    </div>{' '}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                      <div className="detail-sec">
                        <span className="eyebrow" style={{ fontSize: '12px' }}>
                          Evidencia
                        </span>{' '}
                        {(sel?.case?.ev ?? []).map((e: any, i132: number) => (
                          <div key={i132} className="doc-row">
                            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                              <rect x="4" y="3" width="12" height="14" rx="2" />
                              <path d="M7 8h6M7 11h6" />
                            </svg>
                            {e?.name}
                            <span className="tag tag-code">{e?.hash}</span>
                          </div>
                        ))}
                      </div>{' '}
                      <div className="detail-sec">
                        <span className="eyebrow" style={{ fontSize: '12px' }}>
                          Pregunta preparada por varenne
                        </span>{' '}
                        <div className={`qb ${sel?.case?.qb ?? ''}`}>
                          <span
                            className={`chip ${sel?.case?.qCls ?? ''}`}
                            style={{ marginBottom: '8px' }}
                          >
                            {sel?.case?.qState}
                          </span>
                          <br />
                          {sel?.case?.q}
                        </div>{' '}
                        {replying ? (
                          <textarea
                            className="ta"
                            value={reply}
                            onChange={onReply}
                            placeholder="Qué pasó y qué adjuntas"
                          />
                        ) : null}
                      </div>
                    </div>{' '}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                        gap: '10px',
                        font: '400 12px/1.4 var(--font-sans)',
                        color: 'var(--fg-muted)',
                      }}
                    >
                      <span>
                        <b style={{ fontWeight: '500', color: 'var(--fg)' }}>Confirmar varenne</b>
                        {' · aceptas la explicación de varenne y el cierre vuelve a En proceso.'}
                      </span>{' '}
                      <span>
                        <b style={{ fontWeight: '500', color: 'var(--fg)' }}>Confirmar cliente</b>
                        {
                          ' · registras que la familia ya confirmó por otro canal (correo o llamada).'
                        }
                      </span>{' '}
                      <span>
                        <b style={{ fontWeight: '500', color: 'var(--fg)' }}>Enviar al cliente</b>
                        {
                          ' · la pregunta sale al canal de la familia en Mensajes y el caso queda esperando respuesta.'
                        }
                      </span>
                    </div>{' '}
                    <div style={{ display: 'flex' }}>
                      <span className="pg-meta" style={{ marginLeft: 'auto' }}>
                        La decisión es tuya. Sobre el umbral, firma otra persona.
                      </span>
                    </div>
                  </>
                ) : null}{' '}
                {noCase ? (
                  <>
                    <p
                      style={{
                        margin: '0',
                        font: '400 15px/1.55 var(--font-sans)',
                        color: 'var(--fg-body)',
                      }}
                    >
                      {sel?.noText}
                    </p>{' '}
                    <div className="drawer-grid">
                      <div
                        className="panel-tonal"
                        style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                      >
                        <span className="pg-meta">Cuentas conciliadas</span>
                        <span style={{ font: '400 24px/1.33 var(--font-sans)' }}>
                          {sel?.accounts}
                        </span>
                      </div>{' '}
                      <div
                        className="panel-tonal"
                        style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                      >
                        <span className="pg-meta">AUM, M CLP</span>
                        <span style={{ font: '400 24px/1.33 var(--font-sans)' }}>{sel?.aum}</span>
                      </div>{' '}
                      <div
                        className="panel-tonal"
                        style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                      >
                        <span className="pg-meta">Precios</span>
                        <span style={{ font: '400 16px/1.5 var(--font-sans)' }}>{sel?.prices}</span>
                      </div>
                    </div>{' '}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <a className="btn btn-secondary" href="/cliente/carteras">
                        Abrir la cartera
                      </a>
                      <a className="btn btn-ghost" href="/cliente/precios">
                        Ver precios
                      </a>
                    </div>
                  </>
                ) : null}
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className="toast">
            <div className="snackbar">
              {toast}
              <button type="button" onClick={undo}>
                Deshacer
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
