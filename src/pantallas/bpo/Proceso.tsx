// Origen: Proceso.dc.html (0 · Asistente · Proceso del día)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Proceso.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Proceso.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Proceso.css?inline'
import ImportCartola from './Cartola'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Proceso(props: any) {
  const dc_ = useDC(Component, props)
  const {
    autoRules,
    barTxt,
    bkRows,
    bkTitle,
    buckets,
    capCart,
    capCli,
    capComp,
    caps,
    cases,
    cliRows,
    close,
    comps,
    cpCid,
    cpClose,
    cpDrCls,
    cpFlow,
    cpFlowOpen,
    cpFoot,
    cpFull,
    cpNext,
    cpNextLbl,
    cpNextTip,
    cpNone,
    cpOpen,
    cpPf,
    cpRows,
    cpTabs,
    cpToggleFlow,
    cpToggleFull,
    ctNote,
    ctTitle,
    ctypes,
    drCls,
    escCase,
    escL,
    escOff,
    full,
    fullLbl,
    go3,
    goCartV,
    goCaseV,
    hasNext,
    hasPrev,
    hero,
    incRows,
    jc,
    k,
    m,
    nCarts,
    nCases,
    nav,
    next,
    nextCase,
    nextL,
    nextOff,
    notFull,
    nx,
    nxLbl,
    nxTip,
    oTask,
    open,
    opts,
    pCase,
    pMsg,
    passN,
    pn,
    prev,
    prevL,
    recF,
    reqs,
    resL,
    resOff,
    resolve,
    s1,
    s2,
    s3,
    s4,
    sendMsg,
    sent,
    stepD,
    steps,
    toCases,
    toggleFull,
    unsend,
    vCart,
    vCartS,
    vCase,
    vCaseS,
    vHint,
    vals,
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
              <div className="vk-list" style={{ '--y0': '193px' }}>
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
                  className="vk-r vk-c cur"
                  href="/bpo/proceso"
                  aria-current="page"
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
                  className="vk-r vk-c"
                  href="/bpo/posiciones"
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
            {'Equipo › Cierre › '}
            <b>Proceso del día</b>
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
                aria-label="Josefa Muñoz · Asistente de inversiones · menú de tu cuenta"
              >
                <span className="gm">JM</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Josefa Muñoz · Asistente de inversiones</b>
                  </span>
                  <span className="gp-d">
                    Sesión de ejemplo. Ves tu cartera y, en solo lectura, la del resto del equipo.
                  </span>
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
          <div className="page-head" style={{ alignItems: 'flex-end' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Proceso del día</h1>{' '}
              <div className="pg-meta">
                {'Martes 22 sep 2026 · 09:40 · paso '}
                {stepD}
                {' de 3 · tu cartera: 4 clientes, 36 cartolas'}
              </div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary tk-sm" href="/bpo/flujo">
                Abrir flujo de ingesta
              </a>
              {hasPrev ? (
                <button className="btn btn-secondary tk-sm" type="button" onClick={prev}>
                  {prevL}
                </button>
              ) : null}
              <button
                className="btn btn-primary tk-sm"
                type="button"
                onClick={next}
                disabled={nextOff}
              >
                {nextL}
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 10h11M11 6l4 4-4 4" />
                </svg>
              </button>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt" />{' '}
          <nav className="wz" aria-label="Pasos del proceso">
            {(steps ?? []).map((s: any, i334: number) => (
              <Fragment key={i334}>
                {s?.isLink ? (
                  <a
                    className={`wz-s ${s?.cls ?? ''}`}
                    href={s?.href}
                    onClick={s?.goLink}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                    title={s?.hint}
                  >
                    <span className="k">
                      <span className="vnum">{s?.dn}</span>
                      {'Paso '}
                      {s?.dn}
                    </span>
                    <span className="t">{s?.t}</span>
                    <span className="s">{s?.s}</span>
                  </a>
                ) : null}
                {s?.notLink ? (
                  <button
                    className={`wz-s ${s?.cls ?? ''}`}
                    type="button"
                    aria-current={s?.cur}
                    onClick={s?.pick}
                  >
                    <span className="k">
                      <span className="vnum">{s?.dn}</span>
                      {'Paso '}
                      {s?.dn}
                    </span>
                    <span className="t">{s?.t}</span>
                    <span className="s">{s?.s}</span>
                  </button>
                ) : null}
              </Fragment>
            ))}
          </nav>{' '}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <p className="ed-sum" style={{ margin: '0' }}>
              {hero}
            </p>{' '}
            {s1 ? (
              <div className="seg" role="group" aria-label="Ver por">
                {(caps ?? []).map((c: any, i335: number) => (
                  <button key={i335} type="button" aria-pressed={c?.on} onClick={c?.pick}>
                    {c?.lbl}
                  </button>
                ))}
              </div>
            ) : null}
          </div>{' '}
          {s1 ? (
            <>
              <section className="eq-sec" aria-label="Recepción de tus archivos">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Recepción de tus archivos de hoy
                    </h2>
                    <p className="eq-lead">
                      Dos controles independientes: si el archivo llegó en plazo (ventana, límite y
                      corte) y cómo se procesó. Un archivo que falta deja incompleta la cartola: no
                      se completa con saldo cero.
                    </p>
                  </div>{' '}
                  <a className="btn btn-ghost" href="/bpo/gerencial">
                    Ver la línea de tiempo
                  </a>
                </div>{' '}
                <div className="vk-w" data-vk-w="pr-rec">
                  <div className="vk-tt" data-vk-for="pr-rec" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.4fr) 70px 70px 70px 76px 210px 200px',
                      '--w': '1000px',
                    }}
                    role="table"
                    aria-label="Recepción de tus archivos"
                    data-vk="pr-rec"
                    data-vk-name="Recepción de archivos · cartera Analista 03"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Archivo esperado</span>
                      <span role="columnheader">Inicio</span>
                      <span role="columnheader">Límite</span>
                      <span role="columnheader">Corte</span>
                      <span role="columnheader">Llegó</span>
                      <span role="columnheader">Recepción</span>
                      <span role="columnheader">Procesamiento</span>
                    </div>{' '}
                    {(recF ?? []).map((r: any, i336: number) => (
                      <a key={i336} className="eqr" role="row" href="/bpo/gerencial">
                        <span>
                          <span className="cm">{r?.n}</span>
                          <span className="sub">{r?.cli}</span>
                        </span>
                        <span className="n">{r?.ini}</span>
                        <span className="n">{r?.lim}</span>
                        <span className="n">{r?.cor}</span>
                        <span className="n">{r?.arr}</span>
                        <span>
                          <span className={`chip ${r?.rc ?? ''}`}>{r?.rl}</span>
                          <span className="sub">{r?.rd}</span>
                        </span>
                        <span>
                          <span className={`chip ${r?.pc ?? ''}`}>{r?.pl}</span>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </section>{' '}
              {capComp ? (
                <div className="vnodes" role="group" aria-label="Completitud por tipo de dato">
                  {(comps ?? []).map((c: any, i337: number) => (
                    <div key={i337} className="vnode" style={{ cursor: 'default' }}>
                      <span className="k" style={{ justifyContent: 'space-between' }}>
                        {c?.t}
                        <span className={`chip ${c?.chip ?? ''}`}>{c?.st}</span>
                      </span>
                      <span className="v">
                        {c?.v} <small>{c?.u}</small>
                      </span>
                      <span className="s">{c?.s}</span>
                      <span className="vbar-t">
                        <i className="f" style={{ width: c?.w }} />
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}{' '}
              {capCli ? (
                <div className="vk-w" data-vk-w="pr-cli">
                  <div className="vk-tt" data-vk-for="pr-cli" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.3fr) repeat(3,minmax(0,1fr)) 110px',
                      '--w': '900px',
                    }}
                    role="table"
                    aria-label="Completitud por cliente"
                    data-vk="pr-cli"
                    data-vk-name="Completitud por cliente"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Cliente</span>
                      <span role="columnheader">Precios</span>
                      <span role="columnheader">Movimientos</span>
                      <span role="columnheader">Posiciones</span>
                      <span role="columnheader" className="n">
                        Completas
                      </span>
                    </div>{' '}
                    {(cliRows ?? []).map((r: any, i338: number) => (
                      <div key={i338} className="eqr" role="row">
                        <span>
                          <span className="cm">{r?.n}</span>
                          <span className="sub">
                            {r?.cust}
                            {' · '}
                            {r?.k}
                            {' cartolas'}
                          </span>
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.pc ?? ''}`} />
                          {r?.p}
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.mc ?? ''}`} />
                          {r?.m}
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.oc ?? ''}`} />
                          {r?.o}
                        </span>
                        <span className="n">{r?.ok}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}{' '}
              {capCart ? (
                <>
                  <div className="vk-w" data-vk-w="pr-inc">
                    <div className="vk-tt" data-vk-for="pr-inc" />{' '}
                    <div
                      className="eqt dense"
                      style={{
                        '--cols': 'minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.6fr) 170px',
                        '--w': '880px',
                      }}
                      role="table"
                      aria-label="Cartolas incompletas"
                      data-vk="pr-inc"
                      data-vk-name="Cartolas incompletas"
                      data-vk-h=".eqh"
                      data-vk-r=".eqr"
                    >
                      <div className="eqh" role="row">
                        <span role="columnheader">Cartola incompleta</span>
                        <span role="columnheader">Cliente</span>
                        <span role="columnheader">Qué falta</span>
                        <span role="columnheader">Estado</span>
                      </div>{' '}
                      {(incRows ?? []).map((r: any, i339: number) => (
                        <div key={i339} className="eqr" role="row">
                          <span className="cm">{r?.c}</span>
                          <span>{r?.cli}</span>
                          <span className="muted" style={{ whiteSpace: 'normal' }}>
                            {r?.f}
                          </span>
                          <span>
                            <span className={`chip st-${r?.sc ?? ''}`}>{r?.st}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>{' '}
                  <p className="tk-note">
                    13 de 36 cartolas incompletas · las otras 23 pasan a coherencia.
                  </p>
                </>
              ) : null}{' '}
              <section className="eq-sec" aria-label="Solicitudes al cliente">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Lo que falta se pide al cliente desde varenne
                    </h2>
                    <p className="eq-lead">
                      Se publica en la vista de cierre del cliente, con trazabilidad.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="pr-req">
                  <div className="vk-tt" data-vk-for="pr-req" />{' '}
                  <div
                    className="eqt"
                    style={{ '--cols': 'minmax(0,1.6fr) 180px 200px', '--w': '760px' }}
                    role="table"
                    aria-label="Solicitudes al cliente"
                    data-vk="pr-req"
                    data-vk-name="Solicitudes al cliente"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Solicitud</span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Acción</span>
                    </div>{' '}
                    {(reqs ?? []).map((r: any, i340: number) => (
                      <div key={i340} className="eqr" role="row">
                        <span>
                          <span className="cm">{r?.t}</span>
                          <span className="sub" style={{ whiteSpace: 'normal' }}>
                            {r?.d}
                          </span>
                        </span>
                        <span>
                          <span className={`chip st-${r?.sc ?? ''}`}>{r?.st}</span>
                        </span>
                        <span>
                          {r?.can ? (
                            <button
                              className="btn btn-secondary tk-sm"
                              type="button"
                              onClick={r?.open}
                            >
                              Solicitar al cliente
                            </button>
                          ) : null}
                          {r?.cant ? (
                            <button className="btn btn-ghost" type="button" onClick={r?.open}>
                              Ver mensaje
                            </button>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          ) : null}{' '}
          {s2 ? (
            <>
              <div className="vnote">
                varenne revisó las 23 cartolas completas sin intervención. Aquí ves solo lo que
                cambió algo: reglas que se aplicaron solas y lo que pasa a casuísticas.
              </div>{' '}
              <section className="eq-sec" aria-label="Reglas aplicadas automáticamente">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Resuelto por reglas automáticas
                    </h2>
                    <p className="eq-lead">
                      No requiere acción · queda en la trazabilidad de cada cartola.
                    </p>
                  </div>
                </div>{' '}
                <div style={{ display: 'grid', gap: '10px' }}>
                  {(autoRules ?? []).map((r: any, i341: number) => (
                    <section key={i341} className="fl-bk">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '12px',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <b style={{ fontWeight: '500' }}>{r?.t}</b>
                        <span className={`chip ${r?.chip ?? ''}`}>{r?.st}</span>
                      </div>
                      <span className="muted" style={{ fontSize: '13px' }}>
                        {r?.d}
                      </span>{' '}
                      {r?.hasCasc ? (
                        <>
                          {(r?.casc ?? []).map((c: any, i342: number) => (
                            <div key={i342} className="vwhy" style={{ alignItems: 'center' }}>
                              <b style={{ font: '500 13px/1 var(--font-sans)', minWidth: '150px' }}>
                                {c?.cli}
                              </b>
                              {(c?.lv ?? []).map((l: any, i343: number) => (
                                <span key={i343}>
                                  {l?.n}
                                  {' · '}
                                  {l?.k}
                                </span>
                              ))}
                            </div>
                          ))}
                        </>
                      ) : null}
                    </section>
                  ))}
                </div>
              </section>{' '}
              <section className="eq-sec" aria-label="Pasa a casuísticas">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Pasa a casuísticas: necesita una persona
                    </h2>
                  </div>
                  <button className="btn btn-ghost" type="button" onClick={go3}>
                    Ir a casuísticas
                  </button>
                </div>{' '}
                <div className="vk-w" data-vk-w="pr-tocase">
                  <div className="vk-tt" data-vk-for="pr-tocase" />{' '}
                  <div
                    className="eqt dense"
                    style={{ '--cols': 'minmax(0,1.3fr) 120px minmax(0,1.6fr)', '--w': '760px' }}
                    role="table"
                    aria-label="Pasa a casuísticas"
                    data-vk="pr-tocase"
                    data-vk-name="Pasa a casuísticas"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Tipo</span>
                      <span role="columnheader">Casos</span>
                      <span role="columnheader">Detalle</span>
                    </div>{' '}
                    {(toCases ?? []).map((r: any, i344: number) => (
                      <div key={i344} className="eqr" role="row">
                        <span style={{ fontWeight: '500' }}>{r?.t}</span>
                        <span>
                          <span className={`chip ${r?.chip ?? ''}`}>{r?.n}</span>
                        </span>
                        <span className="muted" style={{ whiteSpace: 'normal' }}>
                          {r?.d}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          ) : null}{' '}
          {s3 ? (
            <>
              {hasNext ? (
                <div
                  className="vai"
                  style={{ gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'center' }}
                >
                  <span>
                    {'Siguiente recomendado: '}
                    <b>{nx?.title}</b>
                    {' · '}
                    {nx?.why}
                  </span>
                  <button className="btn btn-secondary tk-sm" type="button" onClick={nx?.open}>
                    Abrir
                  </button>
                </div>
              ) : null}{' '}
              <div className="pv-seg">
                <div className="seg" role="group" aria-label="Cómo ver el trabajo">
                  <button type="button" aria-pressed={vCaseS} onClick={goCaseV}>
                    Ver por caso<span className="pv-n">{nCases}</span>
                  </button>
                  <button type="button" aria-pressed={vCartS} onClick={goCartV}>
                    Ver por cartola<span className="pv-n">{nCarts}</span>
                  </button>
                </div>
                <span className="mini">{vHint}</span>
              </div>{' '}
              {vCase ? (
                <div className="vcases">
                  <div className="vcol" role="group" aria-label="Tipo de casuística">
                    {(ctypes ?? []).map((t: any, i345: number) => (
                      <button
                        key={i345}
                        className="vnode"
                        type="button"
                        aria-pressed={t?.on}
                        onClick={t?.pick}
                      >
                        <span className="k" style={{ justifyContent: 'space-between' }}>
                          {t?.t}
                          <span className="vnum">{t?.c}</span>
                        </span>
                        <span className="s">{t?.s}</span>
                      </button>
                    ))}{' '}
                    <div className="vnode" style={{ cursor: 'default', opacity: '.7' }}>
                      <span className="k" style={{ justifyContent: 'space-between' }}>
                        Otras casuísticas<span className="vnum">0</span>
                      </span>
                      <span className="s">
                        Duplicados (QC-07), retroactivos (QC-10) y las que se validen en el SDD
                      </span>
                    </div>
                  </div>{' '}
                  <section className="eq-sec" aria-label="Casos">
                    <div className="eq-h">
                      <div>
                        <h2 className="card-t" style={{ margin: '0' }}>
                          {ctTitle}
                        </h2>
                        <p className="eq-lead">{ctNote}</p>
                      </div>
                      <a className="btn btn-ghost" href="/bpo/equivalencias">
                        Abrir equivalencias
                      </a>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="pr-cases">
                      <div className="vk-tt" data-vk-for="pr-cases" />{' '}
                      <div
                        className="eqt"
                        style={{
                          '--cols': '40px minmax(0,1.8fr) 100px 230px 140px',
                          '--w': '900px',
                        }}
                        role="table"
                        aria-label="Casos"
                        data-vk="pr-cases"
                        data-vk-name="Casuísticas"
                        data-vk-h=".eqh"
                        data-vk-r=".eqr"
                      >
                        <div className="eqh" role="row">
                          <span role="columnheader">#</span>
                          <span role="columnheader">Caso</span>
                          <span role="columnheader">Vence</span>
                          <span role="columnheader">Estado</span>
                          <span role="columnheader" className="n">
                            Certeza
                          </span>
                        </div>{' '}
                        {(cases ?? []).map((c: any, i346: number) => (
                          <button
                            key={i346}
                            className={`eqr ${c?.selCls ?? ''}`}
                            type="button"
                            role="row"
                            onClick={c?.open}
                          >
                            <span>
                              <span className={`vnum ${c?.pCls ?? ''}`}>{c?.pr}</span>
                            </span>
                            <span>
                              <span className="cm" style={{ whiteSpace: 'normal' }}>
                                {c?.title}
                              </span>
                              <span className="sub">
                                {c?.cart}
                                {' · '}
                                {c?.cli}
                                {' · '}
                                <span className="mono">{c?.regla}</span>
                              </span>
                              {c?.sib ? <span className="pv-sib">{c?.sibTxt}</span> : null}
                            </span>
                            <span>
                              <span className={c?.vCls}>{c?.v}</span>
                              <span className="sub">{c?.vSub}</span>
                            </span>
                            <span>
                              <span className={`chip st-${c?.sc ?? ''}`}>{c?.stL}</span>
                            </span>
                            <span className="n">{c?.certL}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>
              ) : null}{' '}
              {vCart ? (
                <section className="eq-sec" aria-label="Cartolas prioritarias">
                  <div className="eq-h">
                    <div>
                      <h2 className="card-t" style={{ margin: '0' }}>
                        Por cartola
                      </h2>
                      <p className="eq-lead">
                        Flujo de cada cartola: recibida · validada · homologada · cuadrada ·
                        valorizada · liberada. Incluye las que esperan archivos o a otras personas.
                        Clic en una fila abre la cartola.
                      </p>
                    </div>{' '}
                    <div className="tabs" role="tablist" aria-label="Estado de las cartolas">
                      {(cpTabs ?? []).map((t: any, i347: number) => (
                        <button
                          key={i347}
                          className="tab"
                          type="button"
                          role="tab"
                          aria-selected={t?.on}
                          onClick={t?.pick}
                        >
                          {t?.lbl}
                          <span className="n">{t?.n}</span>
                        </button>
                      ))}
                    </div>
                  </div>{' '}
                  <div className="cp-pf" role="group" aria-label="Filtrar por prioridad">
                    {(cpPf ?? []).map((f: any, i348: number) => (
                      <button
                        key={i348}
                        className="mv-pill"
                        type="button"
                        aria-pressed={f?.on}
                        onClick={f?.pick}
                      >
                        {f?.lbl}
                        <span className="cp-pf-n">{f?.n}</span>
                      </button>
                    ))}
                    <span className="mini cp-pf-h">
                      Prioridad 1 vence antes de las 11:00 · 2 hasta las 11:30 · 3 después o sin
                      plazo
                    </span>
                  </div>{' '}
                  <div className="vk-w" data-vk-w="cn-cart">
                    <div className="vk-tt" data-vk-for="cn-cart" />{' '}
                    <div
                      className="eqt"
                      style={{
                        '--cols':
                          '48px minmax(0,1.5fr) 110px 120px minmax(0,1.4fr) 130px 96px 120px',
                        '--w': '1110px',
                      }}
                      role="table"
                      aria-label="Cartolas prioritarias"
                      data-vk="cn-cart"
                      data-vk-name="Cartolas prioritarias"
                      data-vk-h=".eqh"
                      data-vk-r=".eqr"
                    >
                      <div className="eqh" role="row">
                        <span role="columnheader">#</span>
                        <span role="columnheader">Cartola</span>
                        <span role="columnheader">Día</span>
                        <span role="columnheader" className="ed-h-info">
                          Flujo
                          <span className="ed-info">
                            <button
                              className="ed-info-b ed-info-sm"
                              type="button"
                              aria-label="Qué significan los colores del flujo"
                              aria-expanded={cpFlowOpen}
                              title="Qué significan los colores"
                              onClick={cpToggleFlow}
                            >
                              <svg viewBox="0 0 20 20" aria-hidden="true">
                                <circle cx="10" cy="10" r="7.25" />
                                <path d="M10 9v4.5" />
                                <circle className="dot" cx="10" cy="6.6" r=".9" />
                              </svg>
                            </button>
                            {cpFlow ? (
                              <>
                                <span className="ed-info-v" onClick={cpToggleFlow} />
                                <span
                                  className="ed-info-p ed-leg"
                                  role="dialog"
                                  aria-label="Cómo leer el flujo"
                                >
                                  <b>Cómo leer el flujo</b>
                                  <span className="ed-leg-l">
                                    Cada cuadro es una etapa de la cartola, en este orden: recibida
                                    · validada · homologada · cuadrada · valorizada · liberada.
                                  </span>
                                  <span className="ed-leg-r">
                                    <span className="vpipe">
                                      <i className="ok" />
                                    </span>
                                    Completa
                                  </span>
                                  <span className="ed-leg-r">
                                    <span className="vpipe">
                                      <i className="run" />
                                    </span>
                                    En proceso ahora
                                  </span>
                                  <span className="ed-leg-r">
                                    <span className="vpipe">
                                      <i className="warn" />
                                    </span>
                                    Con pendientes o esperando a alguien
                                  </span>
                                  <span className="ed-leg-r">
                                    <span className="vpipe">
                                      <i className="err" />
                                    </span>
                                    Bloqueada: impide seguir hasta resolverla
                                  </span>
                                  <span className="ed-leg-r">
                                    <span className="vpipe">
                                      <i />
                                    </span>
                                    Todavía no empieza
                                  </span>
                                  <span className="ed-leg-l">
                                    Pasa el cursor por el flujo de una fila para ver el estado de
                                    cada etapa.
                                  </span>
                                </span>
                              </>
                            ) : null}
                          </span>
                        </span>
                        <span role="columnheader">Casos abiertos</span>
                        <span role="columnheader" className="n">
                          Queda
                        </span>
                        <span role="columnheader">Vence</span>
                        <span role="columnheader">Responsable</span>
                      </div>{' '}
                      {(cpRows ?? []).map((r: any, i349: number) => (
                        <button
                          key={i349}
                          className={`eqr ${r?.selCls ?? ''}`}
                          type="button"
                          role="row"
                          onClick={r?.pick}
                        >
                          <span>
                            <span className={`vnum ${r?.pCls ?? ''}`}>{r?.p}</span>
                          </span>{' '}
                          <span>
                            <span className="cm">
                              {r?.acc}
                              {' · '}
                              {r?.cust}
                            </span>
                            <span className="sub">
                              {r?.cli}
                              {' · '}
                              {r?.port}
                            </span>
                          </span>{' '}
                          <span>
                            <span className="cm">{r?.dia}</span>
                            <span className="sub">{r?.diaSub}</span>
                          </span>{' '}
                          <span>
                            <span
                              className="vpipe"
                              role="img"
                              aria-label={r?.pipeLbl}
                              title={r?.pipeLbl}
                            >
                              {(r?.pipe ?? []).map((d: any, i350: number) => (
                                <i key={i350} className={d} />
                              ))}
                            </span>
                          </span>{' '}
                          <span className="muted" style={{ whiteSpace: 'normal' }}>
                            {r?.j}
                          </span>{' '}
                          <span className="n">{r?.q}</span> <span className={r?.vCls}>{r?.v}</span>{' '}
                          <span>{r?.who}</span>
                        </button>
                      ))}{' '}
                      {cpNone ? (
                        <div className="fl-none2">
                          <span>No hay cartolas con esa prioridad en esta pestaña.</span>
                        </div>
                      ) : null}
                    </div>
                  </div>{' '}
                  <p className="tk-note">
                    {cpFoot}
                    {' · Cifras de ejemplo · cartolas de custodios del 22 sep 2026.'}
                  </p>
                </section>
              ) : null}
            </>
          ) : null}{' '}
          {s4 ? (
            <>
              {sent ? (
                <div className="vnote ok">
                  <span>
                    <b>
                      {passN}
                      {' cartolas enviadas a valorización a las 09:52.'}
                    </b>
                    {' La valorización es automática; las que faltan entran cuando se completen.'}
                  </span>
                  <button className="btn btn-secondary tk-sm" type="button" onClick={unsend}>
                    Deshacer
                  </button>
                </div>
              ) : null}{' '}
              <div className="vnote warn">
                <span>
                  <b>Advisors del Sur no se puede declarar conciliada hoy:</b>
                  {
                    ' los saldos de DVA siguen atrasados (corte 10:30). Sus cartolas no pasan con saldo cero; entran cuando llegue el archivo.'
                  }
                </span>
                <a className="btn btn-secondary tk-sm" href="/bpo/gerencial">
                  Ver la recepción
                </a>
              </div>{' '}
              <div className="vnodes" role="group" aria-label="Resultado del motor de ingesta">
                {(buckets ?? []).map((b: any, i351: number) => (
                  <button
                    key={i351}
                    className="vnode"
                    type="button"
                    aria-pressed={b?.on}
                    onClick={b?.pick}
                  >
                    <span className="k">
                      <i className={`sq ${b?.cls ?? ''}`} />
                      {b?.k}
                    </span>
                    <span className="v">{b?.v}</span>
                    <span className="s">{b?.s}</span>
                  </button>
                ))}
              </div>{' '}
              <section className="eq-sec" aria-label="Cartolas del resultado">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      {bkTitle}
                    </h2>
                    <p className="eq-lead">Clic en un resultado para filtrar.</p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="pr-bk">
                  <div className="vk-tt" data-vk-for="pr-bk" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.7fr) 170px',
                      '--w': '900px',
                    }}
                    role="table"
                    aria-label="Cartolas del resultado"
                    data-vk="pr-bk"
                    data-vk-name="Pase a valorización"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Cartola</span>
                      <span role="columnheader">Cliente</span>
                      <span role="columnheader">Qué pasó</span>
                      <span role="columnheader">Resultado</span>
                    </div>{' '}
                    {(bkRows ?? []).map((r: any, i352: number) => (
                      <div key={i352} className="eqr" role="row">
                        <span className="cm">{r?.c}</span>
                        <span>{r?.cli}</span>
                        <span className="muted" style={{ whiteSpace: 'normal' }}>
                          {r?.d}
                        </span>
                        <span>
                          <span className={`chip st-${r?.sc ?? ''}`}>{r?.st}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>{' '}
              <section className="eq-sec" aria-label="Validaciones del cliente">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Lo que el cliente debe validar
                    </h2>
                    <p className="eq-lead">
                      Cada alta y cada solicitud llega a su vista de cierre, con trazabilidad
                      completa.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="pr-val">
                  <div className="vk-tt" data-vk-for="pr-val" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.4fr) 110px 170px 90px',
                      '--w': '1040px',
                    }}
                    role="table"
                    aria-label="Validaciones del cliente"
                    data-vk="pr-val"
                    data-vk-name="Validaciones del cliente"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Mensaje</span>
                      <span role="columnheader">Cliente</span>
                      <span role="columnheader">Trazabilidad</span>
                      <span role="columnheader">Vista</span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Ver</span>
                    </div>{' '}
                    {(vals ?? []).map((v: any, i353: number) => (
                      <div key={i353} className="eqr" role="row">
                        <span style={{ whiteSpace: 'normal' }}>{v?.t}</span>
                        <span>{v?.cli}</span>
                        <span className="muted">{v?.tr}</span>
                        <span>{v?.view}</span>
                        <span>
                          <span className={`chip st-${v?.sc ?? ''}`}>{v?.st}</span>
                        </span>
                        <span>
                          <button className="btn btn-ghost" type="button" onClick={v?.open}>
                            Ver
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  Vista de cierre: lo operativo del día (validaciones y datos faltantes). Vista de
                  soporte: consultas y ayudas fuera del cierre.
                </p>
              </section>
            </>
          ) : null}{' '}
          <div className="wz-foot wz-note">
            <span className="mini">{barTxt}</span> <span className="sp" />
          </div>
        </div>{' '}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="p-aprobar" viewBox="0 0 20 20">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" />
          </symbol>
          <symbol id="p-reasignar" viewBox="0 0 20 20">
            <path d="M3.5 7h9M10 4.5L12.5 7 10 9.5" />
            <path d="M16.5 13h-9M10 10.5L7.5 13l2.5 2.5" />
          </symbol>
          <symbol id="p-siguiente" viewBox="0 0 20 20">
            <path d="M4 10h11M11 6l4 4-4 4" />
          </symbol>
          <symbol id="p-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="p-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="p-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="p-ai" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
          <symbol id="p-doc" viewBox="0 0 20 20">
            <path d="M5.5 3h6l3.5 3.5V17h-9.5z" />
            <path d="M11.5 3v3.5H15M8 10.5h5M8 13.5h5" />
          </symbol>
        </svg>{' '}
        {cpOpen ? (
          <>
            <div className="dv" onClick={cpClose} />{' '}
            <aside className={`dr dr-ct ${cpDrCls ?? ''}`} aria-label="Cartola">
              <ImportCartola
                cid={cpCid}
                role={'analista'}
                full={cpFull}
                onToggleFull={cpToggleFull}
                onClose={cpClose}
                onNext={cpNext}
                nextLbl={cpNextLbl}
                nextTip={cpNextTip}
              />
            </aside>
          </>
        ) : null}{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className={`dr has-foot ${drCls ?? ''}`} aria-label="Detalle">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                      minWidth: '0',
                    }}
                  >
                    <span className={`chip ${pn?.chip ?? ''}`}>{pn?.st}</span>
                    <span className="mini">{pn?.eyebrow}</span>
                  </div>{' '}
                  <div style={{ display: 'flex', gap: '2px', flex: 'none' }}>
                    <button
                      className="icon-btn"
                      type="button"
                      onClick={toggleFull}
                      aria-label={fullLbl}
                      title={fullLbl}
                    >
                      {full ? (
                        <svg className="pc-ic">
                          <use href="#p-contraer" />
                        </svg>
                      ) : null}
                      {notFull ? (
                        <svg className="pc-ic">
                          <use href="#p-expandir" />
                        </svg>
                      ) : null}
                    </button>{' '}
                    <button
                      className="icon-btn"
                      type="button"
                      onClick={close}
                      aria-label="Cerrar"
                      title="Cerrar · Esc"
                    >
                      <svg className="pc-ic">
                        <use href="#p-cerrar" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{pn?.title}</h3>{' '}
                <div className="dr-acts">
                  {jc?.footCase ? (
                    <>
                      <button
                        className="btn btn-primary tk-sm"
                        type="button"
                        onClick={resolve}
                        disabled={resOff}
                      >
                        <svg className="pc-ic">
                          <use href="#p-aprobar" />
                        </svg>
                        {resL}
                      </button>{' '}
                      <button className="btn btn-secondary tk-sm" type="button" onClick={jc?.goJus}>
                        Agregar justificación
                      </button>{' '}
                      <button
                        className="btn btn-secondary tk-sm"
                        type="button"
                        onClick={escCase}
                        disabled={escOff}
                      >
                        <svg className="pc-ic">
                          <use href="#p-reasignar" />
                        </svg>
                        {escL}
                      </button>{' '}
                      <span className="mini">varenne prepara; la decisión es tuya.</span>{' '}
                      <div className="pc-nx">
                        <button
                          className="btn btn-secondary tk-sm"
                          type="button"
                          onClick={nextCase}
                          title={nxTip}
                        >
                          {nxLbl}
                          <svg className="pc-ic">
                            <use href="#p-siguiente" />
                          </svg>
                        </button>
                      </div>
                    </>
                  ) : null}{' '}
                  {pMsg ? (
                    <>
                      {m?.canSend ? (
                        <button className="btn btn-primary tk-sm" type="button" onClick={sendMsg}>
                          Enviar al cliente
                        </button>
                      ) : null}
                      <button className="btn btn-secondary tk-sm" type="button" onClick={close}>
                        Cerrar
                      </button>
                      <span className="mini">
                        Se registra quién lo envió, cuándo y con qué evidencia.
                      </span>
                    </>
                  ) : null}
                </div>
              </div>{' '}
              <div className="dr-body">
                {pCase ? (
                  <>
                    {jc?.multi ? (
                      <div className="jc-cs">
                        <span className="mini">
                          {'Casos de la cartola '}
                          {k?.cart}
                        </span>
                        {(jc?.siblings ?? []).map((c: any, i354: number) => (
                          <button key={i354} type="button" aria-pressed={c?.on} onClick={c?.go}>
                            <i className={c?.dot} />
                            {c?.t}
                          </button>
                        ))}
                      </div>
                    ) : null}{' '}
                    <div className="jc-tabs" role="tablist" aria-label="Vista del caso">
                      <button
                        className="tab"
                        type="button"
                        role="tab"
                        aria-selected={jc?.tJus}
                        onClick={jc?.goJus}
                      >
                        Justificación
                      </button>
                      <button
                        className="tab"
                        type="button"
                        role="tab"
                        aria-selected={jc?.tDet}
                        onClick={jc?.goDet}
                      >
                        Detalle
                      </button>
                    </div>{' '}
                    {jc?.isJus ? (
                      <div className="jc">
                        <p className="jc-lead">
                          {'Explica lo que queda de la diferencia de '}
                          {jc?.concept}
                          {': '}
                          <b>{jc?.amt}</b>. La justificación queda con tu nombre y con su evidencia.
                        </p>{' '}
                        {jc?.done ? (
                          <div className="jc-saved">
                            <div className="jc-sh">
                              <span className={`chip ${jc?.doneCls ?? ''}`}>{jc?.doneLbl}</span>
                              <span className="mini">{jc?.doneBy}</span>
                            </div>
                            <div className="row2">
                              <span className="muted">Cómo</span>
                              <span>{jc?.sv?.how}</span>
                            </div>
                            <div className="row2">
                              <span className="muted">Tipo</span>
                              <span>{jc?.sv?.t}</span>
                            </div>
                            <div className="row2">
                              <span className="muted">Descripción</span>
                              <span>{jc?.sv?.d}</span>
                            </div>
                            <div className="row2">
                              <span className="muted">Evidencia</span>
                              <span>{jc?.sv?.e}</span>
                            </div>
                          </div>
                        ) : null}{' '}
                        <div className="jc-f">
                          <span className="jc-l">Cómo lo resuelves</span>
                          <div
                            className="vchoice jc-how"
                            role="group"
                            aria-label="Forma de resolver"
                          >
                            {(opts ?? []).map((o: any, i355: number) => (
                              <button
                                key={i355}
                                type="button"
                                aria-pressed={o?.on}
                                onClick={o?.pick}
                              >
                                <span className="t">{o?.t}</span>
                                <span className="s">{o?.s}</span>
                              </button>
                            ))}
                          </div>
                        </div>{' '}
                        {jc?.showNew ? (
                          <div className="jc-hom">
                            <span>
                              <b>{jc?.nw?.t}</b> {jc?.nw?.d}
                            </span>
                            <a
                              className="btn btn-secondary tk-sm"
                              href={jc?.nw?.href}
                              onClick={jc?.nw?.go}
                            >
                              {jc?.nw?.btn}
                              <svg className="pc-ic">
                                <use href="#p-siguiente" />
                              </svg>
                            </a>
                          </div>
                        ) : null}{' '}
                        {jc?.showCrea ? (
                          <div className="jc-f">
                            <span className="jc-l">{k?.formT}</span>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: '10px',
                                maxWidth: '760px',
                              }}
                            >
                              {(k?.form ?? []).map((f: any, i356: number) => (
                                <div key={i356} className="field">
                                  <label>{f?.l}</label>
                                  <input className="input" defaultValue={f?.v} aria-label={f?.l} />
                                </div>
                              ))}
                            </div>
                            <span className="mini">
                              Al confirmar, el cliente recibe la validación del alta en su vista de
                              cierre.
                            </span>
                          </div>
                        ) : null}{' '}
                        {jc?.showJus ? (
                          <>
                            <div className="jc-f">
                              <div className="jc-lr">
                                <span className="jc-l">Tipo de justificación</span>
                                <button className="jc-use" type="button" onClick={jc?.togCls}>
                                  {jc?.clsBtn}
                                </button>
                              </div>{' '}
                              <div className="jc-cls">
                                <span className="chip chip-info">{jc?.cls}</span>
                                <span className="mini">{jc?.clsSub}</span>
                              </div>{' '}
                              {jc?.clsOpen ? (
                                <div
                                  className="jc-types"
                                  role="radiogroup"
                                  aria-label="Cambiar clasificación"
                                >
                                  {(jc?.clsOpts ?? []).map((t: any, i357: number) => (
                                    <button
                                      key={i357}
                                      type="button"
                                      role="radio"
                                      aria-checked={t?.on}
                                      onClick={t?.pick}
                                    >
                                      {t?.l}
                                    </button>
                                  ))}
                                </div>
                              ) : null}
                            </div>{' '}
                            <div className="jc-f">
                              <span className="jc-l">Causa</span>
                              <div className="jc-types" role="radiogroup" aria-label="Causa">
                                {(jc?.types ?? []).map((t: any, i358: number) => (
                                  <button
                                    key={i358}
                                    type="button"
                                    role="radio"
                                    aria-checked={t?.on}
                                    onClick={t?.pick}
                                  >
                                    {t?.l}
                                  </button>
                                ))}
                              </div>
                            </div>{' '}
                            <div className="jc-f">
                              <div className="jc-lr">
                                <label className="jc-l" htmlFor="jc-d">
                                  Descripción
                                </label>
                                <button className="jc-use" type="button" onClick={jc?.useAi}>
                                  <svg className="pc-ic">
                                    <use href="#p-ai" />
                                  </svg>
                                  Usar la propuesta de varenne
                                </button>
                              </div>
                              <input
                                id="jc-d"
                                className="jc-in"
                                type="text"
                                placeholder={jc?.phD}
                                value={jc?.d}
                                onChange={jc?.setD}
                              />
                            </div>{' '}
                            <div className="jc-f">
                              <label className="jc-l" htmlFor="jc-e">
                                Evidencia
                              </label>
                              <input
                                id="jc-e"
                                className="jc-in"
                                type="text"
                                placeholder="Correo del custodio, línea de cartola o documento"
                                value={jc?.e}
                                onChange={jc?.setE}
                              />
                            </div>
                          </>
                        ) : null}{' '}
                        {jc?.oEsc ? (
                          <div className="jc-f">
                            <span className="jc-l">Escalar a</span>
                            <div
                              className="seg"
                              role="group"
                              aria-label="Destino del escalamiento"
                              style={{ justifySelf: 'start' }}
                            >
                              {(jc?.eDsts ?? []).map((x: any, i359: number) => (
                                <button
                                  key={i359}
                                  type="button"
                                  aria-pressed={x?.on}
                                  onClick={x?.pick}
                                >
                                  {x?.l}
                                </button>
                              ))}
                            </div>
                            <span className="mini">{jc?.eRec}</span>
                            {jc?.hasOver ? (
                              <span className="mini" style={{ color: 'var(--s-wait)' }}>
                                {jc?.eOver}
                              </span>
                            ) : null}
                          </div>
                        ) : null}{' '}
                        {jc?.eCli ? (
                          <div className="jc-f">
                            <label className="jc-l" htmlFor="jc-q">
                              Mensaje al cliente
                            </label>
                            <textarea
                              id="jc-q"
                              className="jc-in jc-ta"
                              rows={3}
                              value={jc?.q}
                              onChange={jc?.setQ}
                            />
                            <span className="mini">
                              Llega a la vista de cierre del cliente como formulario. El caso queda
                              esperando su respuesta.
                            </span>
                          </div>
                        ) : null}{' '}
                        {oTask ? (
                          <div className="jc-f">
                            <label className="jc-l" htmlFor="jc-t">
                              Tarea interna
                            </label>
                            <textarea
                              id="jc-t"
                              className="jc-in jc-ta"
                              rows={3}
                              value={jc?.tk}
                              onChange={jc?.setTk}
                            />
                            <span className="mini">
                              Se crea en ClickUp con el caso, la evidencia y el responsable.
                            </span>
                          </div>
                        ) : null}{' '}
                        {jc?.eSup ? (
                          <div className="jc-f">
                            <label className="jc-l" htmlFor="jc-s">
                              Nota para el supervisor
                            </label>
                            <textarea
                              id="jc-s"
                              className="jc-in jc-ta"
                              rows={3}
                              value={jc?.es}
                              onChange={jc?.setEs}
                            />
                            <span className="mini">
                              El caso pasa al Head del BPO con la evidencia y tu nota; sigue
                              bloqueando la cartola hasta que lo resuelva.
                            </span>
                          </div>
                        ) : null}{' '}
                        {jc?.fourN ? (
                          <span className="mini">
                            Cuatro ojos: tú propones y otra persona aprueba (regla 28).{jc?.sibNote}
                          </span>
                        ) : null}{' '}
                        <div className="jc-act">
                          <button
                            className="btn btn-primary"
                            type="button"
                            onClick={jc?.add}
                            disabled={jc?.addOff}
                          >
                            {jc?.addL}
                          </button>{' '}
                          {jc?.showEsc ? (
                            <button
                              className="btn btn-secondary"
                              type="button"
                              onClick={jc?.goEsc}
                              title="Escala al cliente o al supervisor según el caso"
                            >
                              <svg className="pc-ic">
                                <use href="#p-reasignar" />
                              </svg>
                              {jc?.escBtnL}
                            </button>
                          ) : null}{' '}
                          <span className="jc-nav" role="group" aria-label="Navegar entre casos">
                            <button
                              className="icon-btn"
                              type="button"
                              onClick={nav?.prev}
                              aria-label="Caso anterior"
                              title={nav?.prevTip}
                            >
                              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M12 5l-5 5 5 5" />
                              </svg>
                            </button>
                            <span className="jc-nav-l">
                              {'Caso '}
                              {nav?.i}
                              {' de '}
                              {nav?.n}
                            </span>
                            <button
                              className="icon-btn"
                              type="button"
                              onClick={nav?.next}
                              aria-label="Caso siguiente"
                              title={nav?.nextTip}
                            >
                              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M8 5l5 5-5 5" />
                              </svg>
                            </button>
                          </span>
                        </div>
                      </div>
                    ) : null}{' '}
                    {jc?.isDet ? (
                      <div className="fl-dg">
                        <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                          <section className="fl-bk">
                            <div className="fl-bt">Qué pasó</div>
                            <p className="eq-lead" style={{ margin: '0' }}>
                              {k?.what}
                            </p>{' '}
                            <div className="vnote">
                              <svg className="pc-ic">
                                <use href="#p-doc" />
                              </svg>
                              <span>
                                <b>{k?.ev}</b>
                                {' · '}
                                {k?.evm}
                              </span>
                              <button className="btn btn-secondary tk-sm" type="button">
                                Ver original
                              </button>
                            </div>{' '}
                            {k?.inc ? (
                              <span className="mini">
                                {
                                  'Esta cartola sigue incompleta: aunque resuelvas el caso, pasa a valorización cuando llegue '
                                }
                                {k?.inc}.
                              </span>
                            ) : null}
                          </section>{' '}
                          <div className="vai">
                            <span className="vdraft">
                              <svg className="pc-ic">
                                <use href="#p-ai" />
                              </svg>
                              Propuesta de varenne
                            </span>
                            <b>{k?.sug}</b>
                            <span className="vbar">
                              <span className="vbar-t">
                                <i className="f" style={{ width: k?.w }} />
                              </span>
                              <b>
                                {k?.cert}
                                {' %'}
                              </b>
                            </span>
                            <span className="mini">
                              Certeza de ejemplo. La aprueba una persona (MOV-005).
                            </span>
                          </div>{' '}
                          {k?.doubt ? (
                            <section className="fl-bk">
                              <div className="fl-bt">
                                Por qué varenne tiene dudas<small>certeza bajo el 95 %</small>
                              </div>{' '}
                              {(k?.alts ?? []).map((a: any, i360: number) => (
                                <div key={i360} style={{ display: 'grid', gap: '4px' }}>
                                  <span className="mini">{a?.l}</span>
                                  <span className="vbar">
                                    <span className="vbar-t">
                                      <i style={{ width: a?.w }} />
                                    </span>
                                    <b>
                                      {a?.p}
                                      {' %'}
                                    </b>
                                  </span>
                                </div>
                              ))}{' '}
                              <ul className="vchk">
                                {(k?.miss ?? []).map((m: any, i361: number) => (
                                  <li key={i361}>
                                    <svg className="pc-ic" style={{ color: 'var(--fg-muted)' }}>
                                      <use href="#p-ai" />
                                    </svg>
                                    <span>{m}</span>
                                  </li>
                                ))}
                              </ul>{' '}
                              <span className="mini">Pregunta sugerida al cliente: «{k?.ask}»</span>
                            </section>
                          ) : null}{' '}
                          {k?.sure ? (
                            <div className="vnote ok">
                              Certeza sobre el 95 %: la propuesta no tiene dudas abiertas. Igual la
                              aprueba una persona (MOV-005).
                            </div>
                          ) : null}
                        </div>{' '}
                        <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                          {k?.hasSib ? (
                            <div className="vnote">
                              <svg className="pc-ic">
                                <use href="#p-ai" />
                              </svg>
                              <span>
                                <b>
                                  {'Misma clave en '}
                                  {k?.sibN}.
                                </b>{' '}
                                {k?.sibTxt}
                              </span>
                            </div>
                          ) : null}{' '}
                          {k?.four ? (
                            <div className="vnote">
                              <svg className="pc-ic">
                                <use href="#p-reasignar" />
                              </svg>
                              <span>
                                <b>Cuatro ojos.</b>
                                {
                                  ' Tú propones y otra persona aprueba (regla 28). La cartola puede avanzar con tu propuesta y queda marcada hasta la aprobación.'
                                }
                              </span>
                            </div>
                          ) : null}{' '}
                          <section className="fl-bk">
                            <div className="fl-bt">Al resolverlo</div>
                            <ul className="vchk">
                              {(k?.imp ?? []).map((m: any, i362: number) => (
                                <li key={i362}>
                                  <svg className="pc-ic" style={{ color: 'var(--fg-muted)' }}>
                                    <use href="#p-siguiente" />
                                  </svg>
                                  <span>{m}</span>
                                </li>
                              ))}
                            </ul>
                          </section>{' '}
                          <section className="fl-bk">
                            <div className="fl-bt">Trazabilidad</div>
                            <ul className="vhist">
                              {(k?.hist ?? []).map((h: any, i363: number) => (
                                <li key={i363}>
                                  <i />
                                  <span>{h?.t}</span>
                                  <span>{h?.at}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : null}{' '}
                {pMsg ? (
                  <div className="fl-dg">
                    <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                      <section className="fl-bk">
                        <div className="fl-bt">Qué recibe el cliente</div>
                        <p className="eq-lead" style={{ margin: '0' }}>
                          {m?.lead}
                        </p>
                      </section>{' '}
                      <section className="fl-bk">
                        <div className="fl-bt">Trazabilidad</div>
                        <ul className="vhist">
                          {(m?.hist ?? []).map((h: any, i364: number) => (
                            <li key={i364}>
                              <i />
                              <span>{h?.t}</span>
                              <span>{h?.at}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>{' '}
                    <div
                      className="vpreview"
                      aria-label="Vista previa en la vista de cierre del cliente"
                    >
                      <span className="mini">
                        {'Vista previa · vista de cierre de '}
                        {m?.cli}
                        {' · publicada vía ClickUp'}
                      </span>{' '}
                      <b style={{ font: '500 16px/1.4 var(--font-sans)' }}>{m?.t}</b>{' '}
                      <p className="eq-lead" style={{ margin: '0', fontSize: '13px' }}>
                        {m?.body}
                      </p>{' '}
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {(m?.fields ?? []).map((f: any, i365: number) => (
                          <div key={i365} className="row2">
                            <span className="muted">{f?.l}</span>
                            <span>{f?.v}</span>
                          </div>
                        ))}
                      </div>{' '}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span className="btn btn-secondary tk-sm" aria-hidden="true">
                          {m?.b1}
                        </span>
                        <span className="btn btn-secondary tk-sm" aria-hidden="true">
                          {m?.b2}
                        </span>
                      </div>{' '}
                      <span className="mini">
                        {'Referencia '}
                        {m?.ref}
                        {' · vence '}
                        {m?.due}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
