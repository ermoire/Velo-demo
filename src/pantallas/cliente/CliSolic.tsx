// Origen: CliSolic.dc.html (O8 · Ops · Mis solicitudes)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./CliSolic.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import RawSelect from '@/comp/RawSelect'
import Component from './CliSolic.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './CliSolic.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function CliSolic(props: any) {
  const dc_ = useDC(Component, props)
  const {
    canUndo,
    clearF,
    closeDr,
    dAria,
    dCrumb,
    dMeta,
    dTag,
    dTitle,
    drNew,
    drT,
    errReply,
    errReplyStr,
    fullCls,
    hasDr,
    hasF,
    hasRows,
    hasToast,
    heads,
    infoTxt,
    mineStr,
    nf,
    noRes,
    nvBody,
    nvFam,
    nvSend,
    nvTitle,
    onQ,
    onReply,
    onTyp,
    openNew,
    q,
    reopen,
    reply,
    rows,
    sel,
    sendReply,
    tiles,
    toast,
    toggleFull,
    toggleMine,
    typOpts,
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
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '613px' }}>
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
                  className="vk-r cur"
                  href="/cliente/clisolic"
                  data-n="5"
                  aria-current="page"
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
            {'Operación › Soporte › '}
            <b>Mis solicitudes</b>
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
                aria-label="Carla Ibáñez · Operaciones · menú de tu cuenta"
              >
                <span className="gm">CI</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Carla Ibáñez · Operaciones</b>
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
            <div style={{ minWidth: '0' }}>
              <h1>Mis solicitudes</h1>{' '}
              <p className="tk-sub">
                Lo que le has pedido a varenne: consultas, datos que no cuadran, cosas que no
                funcionan y mejoras. Aquí ves en qué está cada una, a quién le toca y cuánto queda
                del plazo.
              </p>
            </div>{' '}
            <button className="btn btn-primary" type="button" onClick={openNew}>
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 4.5v11M4.5 10h11" />
              </svg>
              Nueva solicitud
            </button>
          </div>{' '}
          <div className="tk-sum" role="group" aria-label="Solicitudes por estado">
            {(tiles ?? []).map((t: any, i86: number) => (
              <button
                key={i86}
                className={`tk-st tt-${t?.sq ?? ''}`}
                type="button"
                aria-pressed={t?.onStr}
                title={t?.title}
                onClick={t?.pick}
              >
                <span className="k">
                  <i className={`sq ${t?.sq ?? ''}`} />
                  {t?.name}
                </span>
                <span className="v">{t?.n}</span>
              </button>
            ))}
          </div>{' '}
          <div className="tk-bar">
            <div className="tk-search">
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="9" cy="9" r="5" />
                <path d="M13 13l4 4" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={onQ}
                placeholder="Buscar por título, número o familia"
                aria-label="Buscar"
              />
            </div>{' '}
            <RawSelect className="tk-sel" aria-label="Tipo" onChange={onTyp}>
              {(typOpts ?? []).map((o: any, i87: number) => (
                <option key={i87} value={o?.v} data-sel={o?.sel || undefined}>
                  {o?.l}
                </option>
              ))}
            </RawSelect>{' '}
            <button className="tk-tg" type="button" aria-pressed={mineStr} onClick={toggleMine}>
              Esperan mi respuesta
            </button>{' '}
            {hasF ? (
              <button className="btn btn-ghost" type="button" onClick={clearF}>
                Limpiar filtros
              </button>
            ) : null}
          </div>{' '}
          <div className="tk-info">{infoTxt}</div>{' '}
          {noRes ? (
            <div className="tk-nores">
              <span>Ninguna solicitud coincide con estos filtros.</span>
              <button className="btn btn-secondary tk-sm" type="button" onClick={clearF}>
                Limpiar filtros
              </button>
            </div>
          ) : null}{' '}
          {hasRows ? (
            <div className="vk-w" data-vk-w="cli-sol">
              <div className="vk-tt" data-vk-for="cli-sol" />{' '}
              <div
                className="eqt"
                style={{ '--cols': '84px minmax(0,1.7fr) 204px 150px 200px', '--w': '980px' }}
                role="table"
                aria-label="Mis solicitudes"
                data-vk="cli-sol"
                data-vk-name="Mis solicitudes"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
                data-vk-off="sort"
              >
                <div className="eqh" role="row">
                  {(heads ?? []).map((h: any, i88: number) => (
                    <span key={i88} role="columnheader" aria-sort={h?.sort}>
                      <button className={`tk-hb ${h?.cls ?? ''}`} type="button" onClick={h?.pick}>
                        {h?.label}
                        {h?.on ? (
                          <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                            <path d={h?.car} />
                          </svg>
                        ) : null}
                      </button>
                    </span>
                  ))}
                </div>{' '}
                {(rows ?? []).map((r: any, i89: number) => (
                  <button
                    key={i89}
                    className="eqr"
                    type="button"
                    role="row"
                    aria-selected={r?.selStr}
                    onClick={r?.open}
                  >
                    <span className="tk-id">{r?.id}</span>{' '}
                    <span>
                      <span
                        style={{
                          fontWeight: '500',
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {r?.title}
                      </span>
                      <span className="sub">
                        {r?.typ}
                        {' · '}
                        {r?.fam}
                      </span>
                    </span>{' '}
                    <span>
                      <span className={`chip ${r?.ch ?? ''}`}>{r?.stName}</span>
                    </span>{' '}
                    <span>
                      <span className="pdt">
                        <i className={`sq ${r?.turnSq ?? ''}`} />
                        {r?.turn}
                      </span>
                      <span className="sub">{r?.turnSub}</span>
                    </span>{' '}
                    <span className="sl-w">
                      <span className="sla">
                        <i className={`sq ${r?.pSq ?? ''}`} />
                        {r?.pTxt}
                      </span>
                      {r?.hasBar ? (
                        <span className={`slab ${r?.barCls ?? ''}`}>
                          <i style={{ width: `${r?.pct ?? ''}%` }} />
                        </span>
                      ) : null}
                      <span className="sub">{r?.pSub}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}{' '}
          <div className="tk-note">
            Los plazos cuentan horas hábiles de lunes a viernes, de 09:00 a 18:00, y se detienen
            mientras varenne espera una respuesta tuya. Datos de ejemplo, 30 nov 2026 · 10:42.
          </div>
        </div>{' '}
        {hasDr ? (
          <>
            <div className="dv" onClick={closeDr} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label={dAria}>
              <div className="dr-head">
                <div className="top">
                  <div className="tk-dh">
                    <span className="tag tag-code">{dTag}</span>
                    {drT ? <span className={`chip ${sel?.ch ?? ''}`}>{sel?.stName}</span> : null}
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
                        <path d="M5 5l10 10M15 5L5 15" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">
                  {'Operación › Soporte › Mis solicitudes › '}
                  {dCrumb}
                </span>{' '}
                <h3>{dTitle}</h3> <span className="pg-meta">{dMeta}</span>
              </div>{' '}
              <div className="dr-body">
                {drT ? (
                  <>
                    <div className="tk-props">
                      <div className="tk-pl">
                        <span>Estado</span>
                        <div className="val">
                          <span className={`chip ${sel?.ch ?? ''}`}>{sel?.stName}</span>
                        </div>
                      </div>{' '}
                      <div className="tk-pl">
                        <span>Tipo</span>
                        <div className="val">{sel?.typ}</div>
                      </div>{' '}
                      <div className="tk-pl">
                        <span>Familia</span>
                        <div className="val">{sel?.fam}</div>
                      </div>{' '}
                      <div className="tk-pl">
                        <span>Prioridad</span>
                        <div className="val">{sel?.prio}</div>
                      </div>{' '}
                      <div className="tk-pl">
                        <span>Le toca a</span>
                        <div className="val">
                          <i className={`sq ${sel?.turnSq ?? ''}`} />
                          {sel?.turn}
                        </div>
                      </div>
                    </div>{' '}
                    <div className="tk-dg">
                      <div
                        style={{
                          display: 'grid',
                          gap: '24px',
                          alignContent: 'start',
                          minWidth: '0',
                        }}
                      >
                        <div className="vl-pv">
                          <div className="h">
                            <span className="eyebrow" style={{ fontSize: '12px' }}>
                              Lo que pediste
                            </span>
                            <span className="mini">{sel?.createdTxt}</span>
                          </div>{' '}
                          <span className="q">{sel?.need}</span>
                        </div>{' '}
                        {sel?.waiting ? (
                          <div className="cs-wait">
                            <b>varenne espera tu respuesta</b>
                            <span>
                              {sel?.waitTxt}
                              {
                                ' El plazo de varenne está en pausa y vuelve a correr cuando respondas.'
                              }
                            </span>
                          </div>
                        ) : null}{' '}
                        <div className="tk-form" style={{ maxWidth: 'none' }}>
                          {sel?.closed ? (
                            <>
                              <span className="mini">
                                Resuelta. Si algo sigue mal, puedes reabrirla y varenne retoma el
                                plazo.
                              </span>{' '}
                              <div>
                                <button
                                  className="btn btn-secondary tk-sm"
                                  type="button"
                                  onClick={reopen}
                                >
                                  Reabrir la solicitud
                                </button>
                              </div>
                            </>
                          ) : null}{' '}
                          {sel?.canReply ? (
                            <>
                              <div className="tk-fh">
                                <label htmlFor="csR">{sel?.replyLabel}</label>
                                <textarea
                                  id="csR"
                                  className="ta"
                                  value={reply}
                                  onChange={onReply}
                                  aria-invalid={errReplyStr}
                                  placeholder="Escribe aquí"
                                />
                                {errReply ? (
                                  <span className="er">
                                    Escribe un mensaje para poder enviarlo.
                                  </span>
                                ) : null}
                              </div>{' '}
                              <div>
                                <button
                                  className={`btn ${sel?.replyBtn ?? ''} tk-sm`}
                                  type="button"
                                  onClick={sendReply}
                                >
                                  {sel?.replyCta}
                                </button>
                              </div>
                            </>
                          ) : null}
                        </div>{' '}
                        <div className="tk-sec">
                          <span className="eyebrow" style={{ fontSize: '12px' }}>
                            Plazos del servicio
                          </span>{' '}
                          <div className="cs-obj">
                            <div>
                              <span>Primera respuesta</span>
                              <b>{sel?.o1}</b>
                            </div>
                            <div>
                              <span>Resolución</span>
                              <b>{sel?.o2}</b>
                            </div>
                          </div>{' '}
                          <span className="mini">{sel?.pNote}</span>
                        </div>
                      </div>{' '}
                      <div className="tk-sec" style={{ gap: '14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'baseline',
                            justifyContent: 'space-between',
                            gap: '8px',
                          }}
                        >
                          <span className="eyebrow" style={{ fontSize: '12px' }}>
                            Actividad
                          </span>
                          <span className="mini">lo más reciente, primero</span>
                        </div>{' '}
                        <div className="tk-tl">
                          {(sel?.acts ?? []).map((a: any, i90: number) => (
                            <div key={i90} className="tk-act">
                              <span className="tk-dot">
                                {a?.isSt ? <i className={`sq ${a?.sq ?? ''}`} /> : null}
                                {a?.isCm ? (
                                  <span className={`tk-av ${a?.avCls ?? ''}`}>{a?.ini}</span>
                                ) : null}
                                {a?.isOt ? <i className="ring" /> : null}
                              </span>{' '}
                              <div className="tk-ab">
                                <span>
                                  <b>{a?.who}</b> {a?.text}
                                </span>
                                <span className="t">{a?.when}</span>
                                {a?.hasBody ? <div className="tk-bub">{a?.body}</div> : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}{' '}
                {drNew ? (
                  <div className="tk-dg">
                    <div className="tk-form">
                      <div className="tk-fh">
                        <label htmlFor="nvF">Familia</label>
                        <RawSelect
                          id="nvF"
                          className="tk-sel"
                          style={{
                            width: '100%',
                            height: '44px',
                            borderRadius: 'var(--r-md)',
                            borderColor: 'var(--control-border)',
                          }}
                          onChange={nvFam}
                        >
                          {(nf?.famOpts ?? []).map((o: any, i91: number) => (
                            <option key={i91} value={o?.v} data-sel={o?.sel || undefined}>
                              {o?.l}
                            </option>
                          ))}
                        </RawSelect>
                      </div>{' '}
                      <div className="tk-fh">
                        <label>Qué necesitas</label>
                        <div>
                          <div className="seg" role="group" aria-label="Tipo">
                            {(nf?.typs ?? []).map((g: any, i92: number) => (
                              <button
                                key={i92}
                                type="button"
                                aria-pressed={g?.on}
                                onClick={g?.pick}
                              >
                                {g?.name}
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="hint">{nf?.typHint}</span>
                      </div>{' '}
                      <div className="tk-fh">
                        <label htmlFor="nvT">Título</label>
                        <input
                          id="nvT"
                          className="tk-in"
                          type="text"
                          value={nf?.title}
                          onChange={nvTitle}
                          aria-invalid={nf?.errTStr}
                          placeholder="Una frase que resuma lo que pides"
                        />
                        {nf?.errT ? <span className="er">Escribe un título.</span> : null}
                      </div>{' '}
                      <div className="tk-fh">
                        <label htmlFor="nvD">Detalle</label>
                        <textarea
                          id="nvD"
                          className="ta"
                          value={nf?.body}
                          onChange={nvBody}
                          aria-invalid={nf?.errDStr}
                          placeholder="Qué ves, desde cuándo y qué esperabas ver"
                        />
                        {nf?.errD ? (
                          <span className="er">
                            Cuéntanos el detalle para que podamos ayudarte.
                          </span>
                        ) : null}
                      </div>{' '}
                      <div className="tk-fh">
                        <label>Urgencia</label>
                        <div>
                          <div className="seg" role="group" aria-label="Urgencia">
                            {(nf?.urgs ?? []).map((g: any, i93: number) => (
                              <button
                                key={i93}
                                type="button"
                                aria-pressed={g?.on}
                                onClick={g?.pick}
                              >
                                {g?.name}
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="hint">
                          varenne define la prioridad final cuando la recibe y te la muestra aquí.
                        </span>
                      </div>{' '}
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" type="button" onClick={nvSend}>
                          Enviar solicitud
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={closeDr}>
                          Cancelar
                        </button>
                      </div>
                    </div>{' '}
                    <div className="tk-aside">
                      <div className="tk-plan">
                        <span className="eyebrow" style={{ fontSize: '12px' }}>
                          Qué pasa después
                        </span>{' '}
                        <ol className="tk-steps">
                          <li>
                            <i>1</i>
                            <span>varenne la recibe y se la asigna a una persona.</span>
                          </li>
                          <li>
                            <i>2</i>
                            <span>
                              Si falta un dato tuyo, te lo pide aquí y el plazo se detiene mientras
                              esperas.
                            </span>
                          </li>
                          <li>
                            <i>3</i>
                            <span>Otra persona la verifica antes de darla por resuelta.</span>
                          </li>
                        </ol>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className="toast">
            <div className="snackbar">
              {toast}
              {canUndo ? (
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
