// Origen: Posiciones.dc.html (D5 · Datos · Posiciones)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Posiciones.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Posiciones.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Posiciones.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Posiciones(props: any) {
  const dc_ = useDC(Component, props)
  const {
    ac,
    ccys,
    ch,
    chTitle,
    clear,
    custs,
    exp,
    firms,
    from,
    goCta,
    goDet,
    goDia,
    goPort,
    hasClear,
    hasToast,
    headline,
    ht,
    isCta,
    isDet,
    isDia,
    lv,
    meta,
    metrics,
    mx,
    onCcy,
    onCust,
    onFirm,
    onFrom,
    onQ,
    onTo,
    onType,
    pers,
    pf,
    q,
    tiles,
    to,
    toast,
    types,
    vw,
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
              <div className="vk-list" style={{ '--y0': '655px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a className="vk-r" href="/bpo/main" data-i="0" data-n="1" style={{ '--i': '0' }}>
                  <span className="vk-l">Mi día</span>
                  <span className="vk-s">
                    <b>10</b>
                    {' abiertos'}
                  </span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/gerencial"
                  data-i="1"
                  data-n="2"
                  style={{ '--i': '1' }}
                >
                  <span className="vk-l">Monitor</span>
                  <span className="vk-s">
                    <b>2</b>
                    {' por aprobar'}
                  </span>
                </a>
                <a className="vk-r" href="/bpo/flujo" data-i="2" data-n="3" style={{ '--i': '2' }}>
                  <span className="vk-l">Cierre</span>
                  <span className="vk-s vk-d">del día al mes</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/flujo"
                  data-i="3"
                  data-n="4"
                  style={{ '--i': '3' }}
                >
                  <span className="vk-l">Flujo de ingesta</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/proceso"
                  data-i="4"
                  data-n="5"
                  style={{ '--i': '4' }}
                >
                  <span className="vk-l">Proceso del día</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/conciliacion"
                  data-i="5"
                  data-n="6"
                  style={{ '--i': '5' }}
                >
                  <span className="vk-l">Conciliación</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/qa"
                  data-i="6"
                  data-n="7"
                  style={{ '--i': '6' }}
                >
                  <span className="vk-l">QA</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/carteras"
                  data-i="7"
                  data-n="8"
                  style={{ '--i': '7' }}
                >
                  <span className="vk-l">Carteras</span>
                  <span className="vk-s vk-d">vista del cliente</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/carteras"
                  data-i="8"
                  data-n="9"
                  style={{ '--i': '8' }}
                >
                  <span className="vk-l">Carteras y cartola</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/cartola360"
                  data-i="9"
                  data-n="10"
                  style={{ '--i': '9' }}
                >
                  <span className="vk-l">Cartola 360</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/cartola"
                  data-i="10"
                  data-n="11"
                  style={{ '--i': '10' }}
                >
                  <span className="vk-l">Slide de cartola</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/precios"
                  data-i="11"
                  data-n="12"
                  style={{ '--i': '11' }}
                >
                  <span className="vk-l">Datos</span>
                  <span className="vk-s vk-d">lo que varenne recibe</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/precios"
                  data-i="12"
                  data-n="13"
                  style={{ '--i': '12' }}
                >
                  <span className="vk-l">Precios</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/activos"
                  data-i="13"
                  data-n="14"
                  style={{ '--i': '13' }}
                >
                  <span className="vk-l">Activos</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/movimientos"
                  data-i="14"
                  data-n="15"
                  style={{ '--i': '14' }}
                >
                  <span className="vk-l">Movimientos</span>
                </a>
                <a
                  className="vk-r vk-c cur"
                  href="/bpo/posiciones"
                  aria-current="page"
                  data-i="15"
                  data-n="16"
                  style={{ '--i': '15' }}
                >
                  <span className="vk-l">Posiciones</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/equivalencias"
                  data-i="16"
                  data-n="17"
                  style={{ '--i': '16' }}
                >
                  <span className="vk-l">Equivalencias</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/riesgos"
                  data-i="17"
                  data-n="18"
                  style={{ '--i': '17' }}
                >
                  <span className="vk-l">Gerencial</span>
                  <span className="vk-s vk-d">riesgos e insights</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/cubo"
                  data-i="18"
                  data-n="19"
                  style={{ '--i': '18' }}
                >
                  <span className="vk-l">Cubo</span>
                  <span className="vk-s vk-d">explorar los datos</span>
                </a>
              </div>
              <div className="vk-f">
                <a href="/bpo/ajustes">Ajustes</a>
                <a href="#ayuda">Ayuda</a>
                <span className="vk-h">Teclas 1 a 6 abren una opción</span>
              </div>
            </nav>
          </div>
          <div className="crumbs gx">
            {'Equipo › Datos › '}
            <b>Posiciones</b>
          </div>
          <i className="gsp" />
          <div className="gb-r gx-keep">
            <div className="gi gask">
              <button className="gdp gask-b" type="button" data-ask="1" aria-haspopup="dialog">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
                  <circle className="d" cx="10" cy="8.5" r="1.1" />
                </svg>
                <span>Ask varenne</span>
              </button>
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
                placeholder="Buscar cartola, cliente, archivo o activo"
                autoComplete="off"
                aria-label="Buscar cartola, cliente, archivo o activo"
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
                  Escribe una cartola, un cliente, un archivo o un activo. Toca el ícono y empieza a
                  teclear.
                </span>
              </div>
              <div className="gres" role="listbox" aria-label="Resultados">
                <div className="gh">Pantallas</div>
                <a className="gr" href="/bpo/main" data-k="pantallas ir a">
                  <b>Mi día</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/gerencial" data-k="pantallas ir a">
                  <b>Monitor</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="pantallas ir a">
                  <b>Cierre</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="pantallas ir a">
                  <b>Flujo de ingesta</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/proceso" data-k="pantallas ir a">
                  <b>Proceso del día</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/conciliacion" data-k="pantallas ir a">
                  <b>Conciliación</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/qa" data-k="pantallas ir a">
                  <b>QA</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="pantallas ir a">
                  <b>Carteras</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="pantallas ir a">
                  <b>Carteras y cartola</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cartola360" data-k="pantallas ir a">
                  <b>Cartola 360</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cartola" data-k="pantallas ir a">
                  <b>Slide de cartola</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/precios" data-k="pantallas ir a">
                  <b>Datos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/precios" data-k="pantallas ir a">
                  <b>Precios</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/activos" data-k="pantallas ir a">
                  <b>Activos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/movimientos" data-k="pantallas ir a">
                  <b>Movimientos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/posiciones" data-k="pantallas ir a">
                  <b>Posiciones</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="pantallas ir a">
                  <b>Equivalencias</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/riesgos" data-k="pantallas ir a">
                  <b>Gerencial</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cubo" data-k="pantallas ir a">
                  <b>Cubo</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/ajustes" data-k="pantallas ajustes apariencia color">
                  <b>Ajustes</b>
                  <span>Tu cuenta y tu color</span>
                </a>
                <div className="gh">Cartolas</div>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261201-0001 · Atlas Global Custody</b>
                  <span>Familia Altamira · la caja no cuadra con el libro</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261202-0002 · Familia Cifuentes</b>
                  <span>Espera la aprobación del Head del BPO</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261203-0003 · Atlas Global Custody</b>
                  <span>Familia Altamira · −96,30 USD sin causa</span>
                </a>
                <div className="gh">Clientes</div>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>3 carteras · 2 con diferencias abiertas</span>
                </a>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Familia Beltrán</b>
                  <span>Puerto Valores no envió la cartola de noviembre</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="carteras">
                  <b>Carteras y cartola</b>
                  <span>Vista del cliente de operaciones</span>
                </a>
                <div className="gh">Archivos</div>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Cartola de movimientos de Puerto Valores</b>
                  <span>No recibida · noviembre</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Saldos de Puerto Valores</b>
                  <span>Recibido con retraso · 02-12-2026</span>
                </a>
                <div className="gh">Datos</div>
                <a className="gr" href="/bpo/precios" data-k="precios">
                  <b>Fondo de inversión rentas inmobiliarias</b>
                  <span>Precio desfasado · último 30-09</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>«DIV ETF DIVID GLOB»</b>
                  <span>Calza con dos reglas · abierto</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>«ABONO VARIOS REF 4471»</b>
                  <span>Sin clasificar · espera al cliente</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con una cartola, un cliente, un archivo o un ISIN.
                </div>
                <div className="gres-f">Resultados de ejemplo · corte 30-11-2026</div>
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
              <div className="gi gmeta" data-vk-meta-host="1" />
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
                  aria-label="Por aprobar, 2 casos esperan al Head del BPO"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3.5 6.5h13v2.2a1.3 1.3 0 0 0 0 2.6v2.2h-13v-2.2a1.3 1.3 0 0 0 0-2.6z" />
                    <path d="M8.5 7.2v5.6" />
                  </svg>
                  <span className="gb">2</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Por aprobar</b>
                    <em>2 casos esperan al Head del BPO</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>INC-20261201-0001 · caja de Altamira</b>
                      <span>La caja no cuadra con el libro</span>
                    </span>
                    <span className="gp-s">
                      <b>INC-20261202-0002 · Familia Cifuentes</b>
                      <span>Espera la aprobación del Head del BPO</span>
                    </span>
                    <span className="gp-s">
                      <b>Cartola de movimientos de Puerto Valores</b>
                      <span>No llegó · retiene a Beltrán · Largo plazo</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/bpo/main">
                    Abrir mi día
                  </a>
                  <span className="gp-ft">Datos de ejemplo · corte 30-11-2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Analista 03 · Asistente de inversiones · menú de tu cuenta"
              >
                <span className="gm">A3</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Analista 03 · Asistente de inversiones</b>
                  </span>
                  <span className="gp-d">Sesión de ejemplo.</span>
                </div>
                <div className="gp-list">
                  <a className="gp-s" role="menuitem" href="/bpo/ajustes">
                    <b>Ajustes</b>
                    <span>Tu cuenta, avisos, idioma y seguridad.</span>
                  </a>
                  <a className="gp-s" role="menuitem" href="/bpo/ajustes">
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
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="seg" role="group" aria-label="Vista">
                <button type="button" aria-pressed={vw?.d} onClick={goDia}>
                  Día a día
                </button>
                <button type="button" aria-pressed={vw?.t} onClick={goDet}>
                  Detalle
                </button>
              </div>{' '}
              <button className="btn btn-secondary" type="button" onClick={exp}>
                Exportar
              </button>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="cli cus dt por" />{' '}
          <div className="hx-fb ps-fb" role="group" aria-label="Qué mirar">
            <div className="ps-row">
              <div className="hx-f">
                <span>Ver por</span>
                <div className="seg" role="group" aria-label="Ver por">
                  <button type="button" aria-pressed={lv?.p} onClick={goPort}>
                    Portafolio
                  </button>
                  <button type="button" aria-pressed={lv?.c} onClick={goCta}>
                    Cuenta
                  </button>
                </div>
              </div>{' '}
              <div className="hx-f">
                <span>Rango</span>
                <div className="ps-chips" role="group" aria-label="Rango de fechas">
                  {(pers ?? []).map((p: any, i281: number) => (
                    <button
                      key={i281}
                      className="ps-tg"
                      type="button"
                      aria-pressed={p?.on}
                      onClick={p?.pick}
                    >
                      {p?.n}
                    </button>
                  ))}
                </div>
              </div>{' '}
              <label className="hx-f">
                <span>Desde</span>
                <input
                  className="input"
                  type="date"
                  value={from}
                  min="2025-01-02"
                  max="2026-09-21"
                  onChange={onFrom}
                />
              </label>{' '}
              <label className="hx-f">
                <span>Hasta</span>
                <input
                  className="input"
                  type="date"
                  value={to}
                  min="2025-01-02"
                  max="2026-09-21"
                  onChange={onTo}
                />
              </label>
            </div>{' '}
            <div className="ps-row">
              <label className="hx-f">
                <span>Cliente</span>
                <select className="input" onChange={onFirm}>
                  {(firms ?? []).map((o: any, i282: number) => (
                    <option key={i282} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.n}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <div className="hx-f">
                <span>Portafolios</span>{' '}
                <details className="ms">
                  <summary className="input ms-sum" aria-label="Elegir portafolios">
                    {pf?.sum}
                  </summary>{' '}
                  <div className="ms-pop" role="group" aria-label="Portafolios">
                    <input
                      className="input ms-q"
                      type="search"
                      placeholder="Buscar portafolio"
                      aria-label="Buscar portafolio"
                      value={pf?.q}
                      onChange={pf?.onQ}
                    />{' '}
                    <div className="ms-acts">
                      <button className="btn btn-ghost" type="button" onClick={pf?.all}>
                        Todos
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={pf?.none}>
                        Ninguno
                      </button>
                    </div>{' '}
                    {(pf?.opts ?? []).map((o: any, i283: number) => (
                      <button
                        key={i283}
                        className="ms-o"
                        type="button"
                        role="checkbox"
                        aria-checked={o?.on}
                        onClick={o?.pick}
                      >
                        <i className="ms-cb" aria-hidden="true" />
                        <span>
                          <b>{o?.n}</b>
                          <small>{o?.s}</small>
                        </span>
                      </button>
                    ))}{' '}
                    {pf?.empty ? (
                      <span className="mini" style={{ padding: '8px 10px' }}>
                        Ningún portafolio coincide.
                      </span>
                    ) : null}
                  </div>
                </details>
              </div>{' '}
              {isCta ? (
                <div className="hx-f">
                  <span>Cuentas</span>{' '}
                  <details className="ms">
                    <summary className="input ms-sum" aria-label="Elegir cuentas">
                      {ac?.sum}
                    </summary>{' '}
                    <div className="ms-pop" role="group" aria-label="Cuentas">
                      <input
                        className="input ms-q"
                        type="search"
                        placeholder="Buscar cuenta o custodio"
                        aria-label="Buscar cuenta"
                        value={ac?.q}
                        onChange={ac?.onQ}
                      />{' '}
                      <div className="ms-acts">
                        <button className="btn btn-ghost" type="button" onClick={ac?.all}>
                          Todas
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={ac?.none}>
                          Ninguna
                        </button>
                      </div>{' '}
                      {(ac?.opts ?? []).map((o: any, i284: number) => (
                        <button
                          key={i284}
                          className="ms-o"
                          type="button"
                          role="checkbox"
                          aria-checked={o?.on}
                          onClick={o?.pick}
                        >
                          <i className="ms-cb" aria-hidden="true" />
                          <span>
                            <b>{o?.n}</b>
                            <small>{o?.s}</small>
                          </span>
                        </button>
                      ))}{' '}
                      {ac?.empty ? (
                        <span className="mini" style={{ padding: '8px 10px' }}>
                          Elige primero uno o más portafolios.
                        </span>
                      ) : null}
                    </div>
                  </details>
                </div>
              ) : null}{' '}
              <div className="ps-chips ps-tags" aria-label="Portafolios elegidos">
                {(pf?.tags ?? []).map((t: any, i285: number) => (
                  <button
                    key={i285}
                    className="ps-tg"
                    type="button"
                    aria-pressed="true"
                    onClick={t?.rm}
                    aria-label={`Quitar ${t?.n ?? ''}`}
                  >
                    {t?.n}
                    <span
                      aria-hidden="true"
                      style={{ marginLeft: '2px', color: 'var(--fg-muted)' }}
                    >
                      ×
                    </span>
                  </button>
                ))}
              </div>
            </div>{' '}
            <div className="ps-row">
              <label className="hx-f">
                <span>Tipo de instrumento</span>
                <select className="input" onChange={onType}>
                  {(types ?? []).map((o: any, i286: number) => (
                    <option key={i286} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.n}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <label className="hx-f">
                <span>Moneda del instrumento</span>
                <select className="input" onChange={onCcy}>
                  {(ccys ?? []).map((o: any, i287: number) => (
                    <option key={i287} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.n}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <label className="hx-f">
                <span>Custodio</span>
                <select className="input" onChange={onCust}>
                  {(custs ?? []).map((o: any, i288: number) => (
                    <option key={i288} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.n}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <label className="hx-f hx-q">
                <span>Buscar instrumento</span>
                <input
                  className="input"
                  type="search"
                  value={q}
                  placeholder="Nemotécnico o nombre"
                  onChange={onQ}
                />
              </label>{' '}
              {hasClear ? (
                <button className="btn btn-ghost" type="button" onClick={clear}>
                  Quitar filtros
                </button>
              ) : null}
            </div>
          </div>{' '}
          <div className="ps-tiles">
            {(tiles ?? []).map((t: any, i289: number) => (
              <div key={i289} className="ps-tile">
                <span className="ps-k">{t?.k}</span>
                <span className="ps-v">
                  {t?.v}
                  <small>{t?.u}</small>
                </span>
                <span className="ps-s">{t?.s}</span>
              </div>
            ))}
          </div>{' '}
          {ch?.has ? (
            <figure className="ps-ch">
              <figcaption>{chTitle}</figcaption>{' '}
              <div className="ps-plot">
                <svg viewBox="0 0 1200 172" role="img" aria-label={chTitle}>
                  {(ch?.grid ?? []).map((g: any, i290: number) => (
                    <line key={i290} x1="64" x2="1180" y1={g?.y} y2={g?.y} className="ps-gl" />
                  ))}
                  <path d={ch?.area} className="ps-ar" />
                  <path d={ch?.path} className="ps-ln" />
                </svg>{' '}
                {(ch?.grid ?? []).map((g: any, i291: number) => (
                  <span key={i291} className="ps-yl" style={{ top: `${g?.pct ?? ''}%` }}>
                    {g?.l}
                  </span>
                ))}
              </div>{' '}
              <div className="ps-xl">
                <span>{ch?.x0}</span>
                <span>{ch?.xm}</span>
                <span>{ch?.x1}</span>
              </div>
            </figure>
          ) : null}{' '}
          {isDia ? (
            <section className="hx" aria-label="Posiciones día a día">
              <div className="hx-top">
                <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                  <h2>Posiciones día a día</h2>
                  <p>
                    {mx?.unitNote}
                    {
                      ' El punto azul marca el día en que cambió la cantidad. Clic en un día para ordenar por ese día.'
                    }
                  </p>
                </div>{' '}
                <div className="seg" role="group" aria-label="Qué mostrar en cada día">
                  {(metrics ?? []).map((m: any, i292: number) => (
                    <button key={i292} type="button" aria-pressed={m?.on} onClick={m?.pick}>
                      {m?.n}
                    </button>
                  ))}
                </div>
              </div>{' '}
              <div className="hx-pg">
                <span>{mx?.pgTxt}</span>{' '}
                <div className="hx-nav">
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={mx?.noNew}
                    onClick={mx?.newest}
                  >
                    Más nuevos
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={mx?.noNew}
                    onClick={mx?.newer}
                  >
                    ← 10 días
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={mx?.noOld}
                    onClick={mx?.older}
                  >
                    10 días →
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={mx?.noOld}
                    onClick={mx?.oldest}
                  >
                    Más antiguos
                  </button>
                </div>
              </div>{' '}
              <div className="hx-box">
                <div className="vk-w" data-vk-w="ux-posiciones-1">
                  <div className="vk-tt" data-vk-for="ux-posiciones-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label="Posiciones día a día"
                    data-vk="ux-posiciones-1"
                    data-vk-name="Posiciones día a día"
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {(mx?.cols ?? []).map((c: any, i293: number) => (
                        <div key={i293} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
                          <button className="hx-sb" type="button" onClick={c?.sort}>
                            <span>
                              {c?.label}
                              <small>{c?.sub}</small>
                            </span>
                            <i className="hx-ar" aria-hidden="true">
                              {c?.ar}
                            </i>
                          </button>
                        </div>
                      ))}
                    </div>{' '}
                    {(mx?.rows ?? []).map((r: any, i294: number) => (
                      <div key={i294} className="hx-r" role="row">
                        <div className="hx-c w4 stk b" role="rowheader">
                          <span className="hx-v">{r?.pos}</span>
                          <span className="hx-sub">{r?.posSub}</span>
                        </div>{' '}
                        <div className="hx-c w3" role="cell">
                          <span className="hx-v">{r?.unit}</span>
                          <span className="hx-sub">{r?.unitSub}</span>
                        </div>{' '}
                        {(r?.cs ?? []).map((c: any, i295: number) => (
                          <div key={i295} className={c?.cls} role="cell" title={c?.tip}>
                            <span className="hx-v">{c?.t}</span>
                          </div>
                        ))}
                      </div>
                    ))}{' '}
                    {mx?.hasTot ? (
                      <div className="hx-r hx-tot" role="row">
                        <div className="hx-c w4 stk b" role="rowheader">
                          <span className="hx-v">Total</span>
                          <span className="hx-sub">de la selección</span>
                        </div>{' '}
                        <div className="hx-c w3" role="cell" />{' '}
                        {(mx?.tot ?? []).map((c: any, i296: number) => (
                          <div key={i296} className={c?.cls} role="cell">
                            <span className="hx-v">{c?.t}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                {mx?.empty ? (
                  <div className="hx-empty">
                    <span>No hay posiciones para esta selección y este rango.</span>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}{' '}
          {isDet ? (
            <section className="hx" aria-label="Detalle de posiciones">
              <div className="hx-top">
                <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                  <h2>Detalle: una fila por posición y día</h2>
                  <p>
                    Usa los filtros de arriba para el rango y la selección; aquí puedes acotar más y
                    ordenar por cualquier columna.
                  </p>
                </div>{' '}
                <div className="hx-acts">
                  {ht?.hasClear ? (
                    <button className="btn btn-ghost" type="button" onClick={ht?.clear}>
                      Quitar filtros del detalle
                    </button>
                  ) : null}
                </div>
              </div>{' '}
              <div className="hx-fb" role="group" aria-label="Filtros del detalle">
                {(ht?.sels ?? []).map((fl: any, i297: number) => (
                  <label key={i297} className="hx-f">
                    <span>{fl?.label}</span>
                    <select className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i298: number) => (
                        <option key={i298} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.n}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>{' '}
              <div className="hx-sum" role="status">
                <b>{ht?.count}</b>
                <span>{ht?.order}</span>
                <span className="hx-tip">
                  Clic en el título de una columna para ordenar; otro clic invierte el orden.
                </span>
              </div>{' '}
              <div className="hx-box">
                <div className="vk-w" data-vk-w="ux-posiciones-2">
                  <div className="vk-tt" data-vk-for="ux-posiciones-2" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label="Detalle de posiciones"
                    data-vk="ux-posiciones-2"
                    data-vk-name="Detalle: una fila por posición y día"
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {(ht?.cols ?? []).map((c: any, i299: number) => (
                        <div key={i299} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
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
                    {(ht?.rows ?? []).map((r: any, i300: number) => (
                      <div key={i300} className="hx-r" role="row">
                        {(r?.c ?? []).map((c: any, i301: number) => (
                          <div key={i301} className={c?.cls} role="cell">
                            <span className="hx-v">{c?.t}</span>
                            {c?.hasS ? <span className="hx-sub">{c?.s}</span> : null}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>{' '}
                {ht?.empty ? (
                  <div className="hx-empty">
                    <span>Ninguna fila coincide con estos filtros.</span>
                  </div>
                ) : null}
              </div>{' '}
              <div className="hx-pg">
                <label>
                  Filas
                  <select className="input" aria-label="Filas por página" onChange={ht?.onSize}>
                    {(ht?.sizes ?? []).map((o: any, i302: number) => (
                      <option key={i302} value={o?.v} data-sel={o?.sel || undefined}>
                        {o?.n}
                      </option>
                    ))}
                  </select>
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
          <p className="mini" style={{ margin: '0', maxWidth: '980px' }}>
            Por portafolio, cada instrumento se suma entre las cuentas del portafolio y se consolida
            en CLP con el dólar y la UF de cada día. Por cuenta, cada cuenta muestra su custodio y
            su propia moneda. Las posiciones son las de cierre de cada día hábil. Todo es dato de
            ejemplo con corte al 21 sep 2026.
          </p>
        </div>{' '}
        {hasToast ? (
          <div className="toast" role="status">
            <div className="snackbar">{toast}</div>
          </div>
        ) : null}
      </div>
    </>
  )
}
