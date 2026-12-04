// Origen: Precios.dc.html (D1 · Datos · precios)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Precios.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Precios.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Precios.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Precios(props: any) {
  const dc_ = useDC(Component, props)
  const {
    allChk,
    askProvider,
    cc,
    clearFilters,
    clearSel,
    closeAll,
    cmp,
    cmpN,
    cmpSub,
    cmpWin,
    doExport,
    drw,
    empty,
    foot,
    fullCls,
    hasDrw,
    hasNote,
    hasToast,
    headline,
    ht,
    ih,
    insWin,
    isHist,
    isIns,
    isMineD,
    isMineP,
    lgNote,
    lgStale,
    meta,
    nSel,
    notHist,
    note,
    onTkBody,
    onTkTitle,
    openCmp,
    openTkOne,
    openTkSel,
    perTxt,
    pgCls,
    pillList,
    pills,
    pillsLabel,
    refTxt,
    rows,
    selWord,
    showBar,
    tk,
    tkBody,
    tkChips,
    tkErr,
    tkId,
    tkN,
    tkNoun,
    tkP,
    tkPn,
    tkPu,
    tkScopes,
    tkSend,
    tkTitle,
    toast,
    toastCls,
    toastLink,
    toastUndo,
    toggleAll,
    toggleFull,
    togglePills,
    types,
    undo,
    v,
    vHist,
    vIns,
    vMine,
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
                <a className="vk-r" href="/bpo/main" data-i="0" data-n="1" style={{ '--i': '0' }}>
                  <span className="vk-l">Mi día</span>
                  <span className="vk-s">
                    <b>4</b>
                    {' bloquean D+0'}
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
                    <b>3</b>
                    {' escalados'}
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
                  className="vk-r vk-c cur"
                  href="/bpo/precios"
                  aria-current="page"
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
            {'Equipo › Datos › '}
            <b>Precios</b>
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
                  <b>ACC-1031 · Sura</b>
                  <span>Patrimonial Lima · bloquea el D+0 de las 10:00</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>ACC-6050 · Sura</b>
                  <span>Gestión Austral · espera al Head del BPO</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>ACC-7615 · Ameris</b>
                  <span>Capital Regata MFO · −219,45 EUR sin causa</span>
                </a>
                <div className="gh">Clientes</div>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Patrimonial Lima</b>
                  <span>12 portafolios · 2 bloquean D+0</span>
                </a>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Advisors del Sur</b>
                  <span>12 portafolios · saldos DVA sin recibir</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="carteras">
                  <b>Carteras y cartola</b>
                  <span>Vista del cliente de operaciones</span>
                </a>
                <div className="gh">Archivos</div>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Saldos de DVA</b>
                  <span>No recibido · esperado 08:30</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Movimientos de Sura</b>
                  <span>Recibido con retraso · 08:52</span>
                </a>
                <div className="gh">Datos</div>
                <a className="gr" href="/bpo/precios" data-k="precios">
                  <b>FIPASEATTLE</b>
                  <span>Precio desfasado · último 17-09</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>X29 · Sura</b>
                  <span>Sin equivalencia aprobada · 2 registros hoy</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>RET.DIV.EN DINERO · BTG</b>
                  <span>Equivalencia ambigua · bloquea 3 registros</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con una cartola, un cliente, un archivo o un ISIN.
                </div>
                <div className="gres-f">Resultados de ejemplo · 22 sep 2026</div>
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
                  aria-label="Por vencer, 3 casos antes de las 10:30"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3.5 6.5h13v2.2a1.3 1.3 0 0 0 0 2.6v2.2h-13v-2.2a1.3 1.3 0 0 0 0-2.6z" />
                    <path d="M8.5 7.2v5.6" />
                  </svg>
                  <span className="gb">3</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Por vencer</b>
                    <em>3 casos antes de las 10:30</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>ACC-1031 · aporte X29</b>
                      <span>D+0 de Patrimonial Lima a las 10:00</span>
                    </span>
                    <span className="gp-s">
                      <b>Equivalencia X29 · Sura</b>
                      <span>Escalada al Head del BPO · vence 10:30</span>
                    </span>
                    <span className="gp-s">
                      <b>Saldos de DVA</b>
                      <span>No llegaron · retienen 12 cartolas</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/bpo/main">
                    Abrir mi día
                  </a>
                  <span className="gp-ft">Datos de ejemplo · 22 sep 2026</span>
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
        <div className={`pg ${pgCls ?? ''}`}>
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>{headline}</h1> <div className="pg-meta">{meta}</div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="seg" role="group" aria-label="Vista">
                <button type="button" aria-pressed={v?.mine} onClick={vMine}>
                  Mis precios
                </button>
                <button type="button" aria-pressed={v?.ins} onClick={vIns}>
                  Insights
                </button>
                <button type="button" aria-pressed={v?.hist} onClick={vHist}>
                  Histórico
                </button>
              </div>{' '}
              {notHist ? (
                <button className="btn btn-ghost" type="button" onClick={togglePills}>
                  {pillsLabel}
                </button>
              ) : null}
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
          {hasNote ? <div className="pr-note">{note}</div> : null}{' '}
          {pills ? (
            <div className="pr-pills">
              {(pillList ?? []).map((p: any, i303: number) => (
                <button
                  key={i303}
                  className="pr-pill"
                  type="button"
                  aria-pressed={p?.onStr}
                  onClick={p?.pick}
                >
                  <b>
                    <i className={`sq ${p?.sq ?? ''}`} />
                    {p?.t}
                  </b>
                  <span className="s">{p?.s}</span>
                </button>
              ))}
            </div>
          ) : null}{' '}
          {notHist ? (
            <>
              <div className="pr-types" role="group" aria-label="Tipo de instrumento">
                {(types ?? []).map((t: any, i304: number) => (
                  <button
                    key={i304}
                    className="pr-ty"
                    type="button"
                    aria-pressed={t?.onStr}
                    onClick={t?.pick}
                  >
                    {t?.name}
                    <i>{t?.n}</i>
                  </button>
                ))}
              </div>{' '}
              <div className="pr-lgbar">
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div className="lg" aria-label="Leyenda de colores">
                    <span>
                      <i className="sq stale" />
                      <b style={{ fontWeight: '500', color: 'var(--fg)' }}>Amarillo</b>
                      {' = precio desfasado ('}
                      {lgStale})
                    </span>{' '}
                    <span>
                      <i className="sq ok" />
                      Al día
                    </span>{' '}
                    <span>
                      <i className="sq pend" />
                      Sin precio
                    </span>{' '}
                    <span>
                      <i className="sq dif" />
                      Difiere de la cartola (informativo)
                    </span>
                  </div>{' '}
                  <span className="mini">
                    {lgNote}
                    {' Amarillo significa una sola cosa en varenne: precio desfasado.'}
                  </span>
                </div>
              </div>
            </>
          ) : null}{' '}
          {isMineD ? (
            <div className="vk-w" data-vk-w="pr-d">
              <div className="vk-tt" data-vk-for="pr-d" />
              <div
                className="pr-tb pr-d"
                role="table"
                aria-label={`Precios por instrumento al ${refTxt ?? ''}`}
                data-vk="pr-d"
                data-vk-name="Precios por instrumento"
                data-vk-h=".pr-h"
                data-vk-r=".pr-r"
                data-vk-sel="1"
              >
                <div className="pr-h">
                  <button
                    className="pr-cb"
                    type="button"
                    role="checkbox"
                    aria-checked={allChk}
                    aria-label="Seleccionar todo lo visible"
                    onClick={toggleAll}
                  >
                    <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2 6.5l2.5 2.5L10 3.5" />
                    </svg>
                    <svg className="mx" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 6h6" />
                    </svg>
                  </button>
                  <span>Instrumento</span>
                  <span>Fuente</span>
                  <span className="n">Precio</span>
                  <span>Precio al</span>
                  <span className="n">Desfase</span>
                  <span className="n">Según cartola</span>
                  <span className="n">Dif.</span>
                  <span className="n">Var. día</span>
                  <span>Estado</span>
                  <span className="n">Carteras</span>
                </div>{' '}
                {(rows ?? []).map((r: any, i305: number) => (
                  <div key={i305} className={`pr-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
                    <button
                      className="pr-cb"
                      type="button"
                      role="checkbox"
                      aria-checked={r?.chkStr}
                      aria-label={`Seleccionar ${r?.name ?? ''}`}
                      onClick={r?.toggle}
                    >
                      <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 6.5l2.5 2.5L10 3.5" />
                      </svg>
                    </button>{' '}
                    <button className="pr-nm" type="button" onClick={r?.open}>
                      {r?.name}
                      <span className="sub">{r?.ids}</span>
                    </button>{' '}
                    <span>{r?.src}</span>
                    <span className="n">{r?.price}</span>
                    <span>
                      {r?.pdate}
                      <span className="sub">{r?.pnote}</span>
                    </span>
                    <span className={`n ${r?.lagCls ?? ''}`}>{r?.lagTxt}</span>
                    <span className="n">{r?.cart}</span>
                    <span className="n">{r?.dif}</span>
                    <span className={`n ${r?.varCls ?? ''}`}>{r?.var}</span>{' '}
                    <span>
                      <span className={`chip ${r?.chip ?? ''}`} title={r?.stTitle}>
                        {r?.stText}
                      </span>
                    </span>
                    <span className="n">{r?.inPort}</span>
                  </div>
                ))}{' '}
                {empty ? (
                  <div className="pr-empty">
                    Ningún instrumento coincide con estos filtros.
                    <br />
                    <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                      Quitar filtros
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}{' '}
          {isMineP ? (
            <div className="vk-w" data-vk-w="pr-p">
              <div className="vk-tt" data-vk-for="pr-p" />
              <div
                className="pr-tb pr-p"
                role="table"
                aria-label={`Precios por instrumento, ${perTxt ?? ''}`}
                data-vk="pr-p"
                data-vk-name="Precios por instrumento en el período"
                data-vk-h=".pr-h"
                data-vk-r=".pr-r"
                data-vk-sel="1"
              >
                <div className="pr-h">
                  <button
                    className="pr-cb"
                    type="button"
                    role="checkbox"
                    aria-checked={allChk}
                    aria-label="Seleccionar todo lo visible"
                    onClick={toggleAll}
                  >
                    <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2 6.5l2.5 2.5L10 3.5" />
                    </svg>
                    <svg className="mx" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 6h6" />
                    </svg>
                  </button>
                  <span>Instrumento</span>
                  <span>Fuente</span>
                  <span className="n">Precio inicial</span>
                  <span className="n">Precio final</span>
                  <span className="n">Variación</span>
                  <span className="n">Desfase máx.</span>
                  <span>Evolución</span>
                  <span>Estado</span>
                  <span className="n">Carteras</span>
                </div>{' '}
                {(rows ?? []).map((r: any, i306: number) => (
                  <div key={i306} className={`pr-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
                    <button
                      className="pr-cb"
                      type="button"
                      role="checkbox"
                      aria-checked={r?.chkStr}
                      aria-label={`Seleccionar ${r?.name ?? ''}`}
                      onClick={r?.toggle}
                    >
                      <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 6.5l2.5 2.5L10 3.5" />
                      </svg>
                    </button>{' '}
                    <button className="pr-nm" type="button" onClick={r?.open}>
                      {r?.name}
                      <span className="sub">{r?.ids}</span>
                    </button>{' '}
                    <span>{r?.src}</span>
                    <span className="n">
                      {r?.ini}
                      <span className="sub">{r?.iniNote}</span>
                    </span>
                    <span className="n">
                      {r?.fin}
                      <span className="sub">{r?.finNote}</span>
                    </span>
                    <span className={`n ${r?.varPCls ?? ''}`}>{r?.varP}</span>
                    <span className={`n ${r?.lagCls ?? ''}`}>{r?.lagTxt}</span>{' '}
                    <svg
                      className={`pr-spk ${r?.varPCls ?? ''}`}
                      viewBox="0 0 90 24"
                      aria-hidden="true"
                    >
                      <path d={r?.spark} />
                    </svg>{' '}
                    <span>
                      <span className={`chip ${r?.chip ?? ''}`} title={r?.stTitle}>
                        {r?.stText}
                      </span>
                    </span>
                    <span className="n">{r?.inPort}</span>
                  </div>
                ))}{' '}
                {empty ? (
                  <div className="pr-empty">
                    Ningún instrumento coincide con estos filtros.
                    <br />
                    <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                      Quitar filtros
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}{' '}
          {isIns ? (
            <>
              <div className="vk-w" data-vk-w="pr-i">
                <div className="vk-tt" data-vk-for="pr-i" />
                <div
                  className="pr-tb pr-i"
                  role="table"
                  aria-label={`Insights de precios, ${insWin ?? ''}`}
                  data-vk="pr-i"
                  data-vk-name="Insights de precios"
                  data-vk-h=".pr-h"
                  data-vk-r=".pr-r"
                  data-vk-sel="1"
                >
                  <div className="pr-h">
                    <button
                      className="pr-cb"
                      type="button"
                      role="checkbox"
                      aria-checked={allChk}
                      aria-label="Seleccionar todo lo visible"
                      onClick={toggleAll}
                    >
                      <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 6.5l2.5 2.5L10 3.5" />
                      </svg>
                      <svg className="mx" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M3 6h6" />
                      </svg>
                    </button>
                    <span>Instrumento</span>
                    <span>{ih?.trend}</span>
                    <span className="n">{ih?.var}</span>
                    <span className="n">{ih?.vol}</span>
                    <span className="n">Rezago medio</span>
                    <span className="n">Días con desfase</span>
                    <span>Discrepancia</span>
                    <span className="n">Mayor salto</span>
                    <span>{ih?.heat}</span>
                  </div>{' '}
                  {(rows ?? []).map((r: any, i307: number) => (
                    <div key={i307} className={`pr-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
                      <button
                        className="pr-cb"
                        type="button"
                        role="checkbox"
                        aria-checked={r?.chkStr}
                        aria-label={`Seleccionar ${r?.name ?? ''}`}
                        onClick={r?.toggle}
                      >
                        <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M2 6.5l2.5 2.5L10 3.5" />
                        </svg>
                      </button>{' '}
                      <button className="pr-nm" type="button" onClick={r?.open}>
                        {r?.name}
                        <span className="sub">
                          {r?.ids}
                          {' · '}
                          {r?.src}
                        </span>
                      </button>{' '}
                      <svg
                        className={`pr-spk ${r?.iVarCls ?? ''}`}
                        viewBox="0 0 90 24"
                        aria-hidden="true"
                      >
                        <path d={r?.iSpark} />
                      </svg>{' '}
                      <span className={`n ${r?.iVarCls ?? ''}`}>{r?.iVar}</span>
                      <span className="n">{r?.iVol}</span>
                      <span className="n">{r?.iLag}</span>
                      <span className={`n ${r?.iDaysCls ?? ''}`}>{r?.iDays}</span>{' '}
                      <span>
                        <i className={`sq ${r?.discSq ?? ''}`} /> {r?.disc}
                      </span>
                      <span className={`n ${r?.jumpCls ?? ''}`}>{r?.jump}</span>{' '}
                      <span className="pr-hm" aria-label={r?.heatLbl}>
                        {(r?.cells ?? []).map((w: any, i308: number) => (
                          <i key={i308} className={w?.c} title={w?.t} />
                        ))}
                      </span>
                    </div>
                  ))}{' '}
                  {empty ? (
                    <div className="pr-empty">
                      Ningún instrumento coincide con estos filtros.
                      <br />
                      <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                        Quitar filtros
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>{' '}
              <div className="lg" aria-label="Leyenda del mapa de calor">
                <span>{ih?.heatNote}</span>{' '}
                <span>
                  <i className="sq ok" />
                  al día
                </span>
                <span>
                  <i className="sq stale" />
                  precio desfasado
                </span>
                <span>
                  <i className="sq pend" />
                  sin precio
                </span>
                <span>
                  <i className="sq none" />
                  aún no existía
                </span>
              </div>
            </>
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
                {(ht?.sels ?? []).map((fl: any, i309: number) => (
                  <label key={i309} className="hx-f">
                    <span>{fl?.label}</span>
                    <select className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i310: number) => (
                        <option key={i310} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.n}
                        </option>
                      ))}
                    </select>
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
                <div className="vk-w" data-vk-w="ux-precios-1">
                  <div className="vk-tt" data-vk-for="ux-precios-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label={ht?.title}
                    data-vk="ux-precios-1"
                    data-vk-name={ht?.title}
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {(ht?.cols ?? []).map((c: any, i311: number) => (
                        <div key={i311} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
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
                    {(ht?.rows ?? []).map((r: any, i312: number) => (
                      <div key={i312} className={`hx-r ${r?.cls ?? ''}`} role="row">
                        {(r?.c ?? []).map((c: any, i313: number) => (
                          <div key={i313} className={c?.cls} role="cell">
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
                  <select className="input" aria-label="Filas por página" onChange={ht?.onSize}>
                    {(ht?.sizes ?? []).map((o: any, i314: number) => (
                      <option key={i314} value={o?.v} data-sel={o?.sel || undefined}>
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
          {notHist ? (
            <p className="mini" style={{ margin: '0', maxWidth: '980px' }}>
              {foot}
            </p>
          ) : null}
        </div>{' '}
        {showBar ? (
          <div className="pr-selbar" role="region" aria-label="Acciones sobre la selección">
            <span className="t">
              <b>{nSel}</b> {selWord}
            </span>{' '}
            <button className="btn btn-accent" type="button" onClick={openCmp}>
              Comparar
            </button>{' '}
            <button className="btn btn-secondary" type="button" onClick={doExport}>
              Exportar
            </button>{' '}
            <button className="btn btn-secondary" type="button" onClick={openTkSel}>
              Pedir ticket a varenne
            </button>{' '}
            <button className="btn btn-ghost" type="button" onClick={clearSel}>
              Quitar selección
            </button>
          </div>
        ) : null}{' '}
        {hasDrw ? (
          <>
            <div className="dv" onClick={closeAll} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Historial de precio">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
                  >
                    <span className="tag">{drw?.ids}</span>
                    <span className={`chip ${drw?.chip ?? ''}`}>{drw?.stText}</span>
                  </div>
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
                      onClick={closeAll}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{drw?.name}</h3> <span className="pg-meta">{drw?.line}</span>{' '}
                <div className="dr-acts">
                  <a className="btn btn-secondary" href="/bpo/activos">
                    Abrir la ficha del activo
                  </a>
                  <button className="btn btn-ghost" type="button" onClick={drw?.goAdj}>
                    Ajustar o crear precio manual
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={askProvider}>
                    Pedir precio al proveedor
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={openTkOne}>
                    Pedir ticket a varenne
                  </button>
                </div>
              </div>{' '}
              <div className="dr-body">
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>{drw?.chartTitle}</b>
                    <div className="seg" role="group" aria-label="Ver como">
                      {(drw?.vw ?? []).map((q: any, i315: number) => (
                        <button key={i315} type="button" aria-pressed={q?.on} onClick={q?.pick}>
                          {q?.l}
                        </button>
                      ))}
                    </div>
                  </div>{' '}
                  {drw?.isCh ? (
                    <>
                      <span className="pg-meta">
                        {drw?.chartSub}
                        {' · pasa el cursor por la línea para ver fecha y precio'}
                      </span>{' '}
                      <div className="pr-chw">
                        <svg
                          className="pr-ch"
                          viewBox="0 0 760 210"
                          role="img"
                          aria-label="Precio en la ventana elegida"
                          style={{ width: '100%', height: 'auto' }}
                        >
                          {(drw?.grid ?? []).map((g: any, i316: number) => (
                            <Fragment key={i316}>
                              <line className="grid" x1="56" y1={g?.y} x2="750" y2={g?.y} />
                              <text className="yv" x="50" y={g?.ty}>
                                {g?.l}
                              </text>
                            </Fragment>
                          ))}
                          <path className="area" d={drw?.area} />
                          <path className="src" d={drw?.srcPath} />
                          <path className="focus" d={drw?.path} />
                          {(drw?.dots ?? []).map((d: any, i317: number) => (
                            <Fragment key={i317}>
                              <circle className="dot" cx={d?.x} cy={d?.y} r={d?.r} />
                              <circle className="hit" cx={d?.x} cy={d?.y} r="7">
                                <title>{d?.t}</title>
                              </circle>
                            </Fragment>
                          ))}
                          {(drw?.ext ?? []).map((e: any, i318: number) => (
                            <circle key={i318} className="ext" cx={e?.x} cy={e?.y} r="3.5" />
                          ))}
                          {drw?.hasLast ? (
                            <circle className="last" cx={drw?.lx} cy={drw?.ly} r="4.5" />
                          ) : null}
                          {drw?.hasAt ? (
                            <line className="at" x1={drw?.atX} y1="14" x2={drw?.atX} y2="176" />
                          ) : null}
                        </svg>{' '}
                        {(drw?.gl ?? []).map((g: any, i319: number) => (
                          <span key={i319} className="pr-ol yl" style={{ top: `${g?.tp ?? ''}%` }}>
                            {g?.l}
                          </span>
                        ))}{' '}
                        {(drw?.ext ?? []).map((e: any, i320: number) => (
                          <span
                            key={i320}
                            className="pr-ol ex"
                            style={{ left: `${e?.txp ?? ''}%`, top: `${e?.typ ?? ''}%` }}
                          >
                            {e?.t}
                          </span>
                        ))}{' '}
                        {drw?.hasLast ? (
                          <span
                            className="pr-ol ls"
                            style={{ left: `${drw?.ltxp ?? ''}%`, top: `${drw?.ltyp ?? ''}%` }}
                          >
                            {drw?.lt}
                          </span>
                        ) : null}{' '}
                        <span className="pr-ol x0">{drw?.x0}</span>
                        <span className="pr-ol x1">{drw?.x1}</span>
                      </div>{' '}
                      <div style={{ display: 'grid', gap: '6px' }}>
                        <span
                          className="pr-hm"
                          aria-label="Estado de cada día hábil de la ventana"
                          style={{ height: '18px' }}
                        >
                          {(drw?.cells ?? []).map((w: any, i321: number) => (
                            <i key={i321} className={w?.c} title={w?.t} />
                          ))}
                        </span>{' '}
                        <div className="lg">
                          <span>{drw?.cellsNote}</span>
                          <span>
                            <i className="sq ok" />
                            al día
                          </span>
                          <span>
                            <i className="sq stale" />
                            precio desfasado
                          </span>
                          <span>
                            <i className="sq pend" />
                            sin precio
                          </span>
                          <span>
                            <i className="sq none" />
                            aún no existía
                          </span>
                        </div>
                      </div>
                    </>
                  ) : null}{' '}
                  {drw?.isTb ? (
                    <>
                      <div className="pr-tbf" role="group" aria-label="Filtros del histórico">
                        <label>
                          <span>Desde</span>
                          <input
                            className="input"
                            type="date"
                            value={drw?.tb?.from}
                            min={drw?.tb?.min}
                            max={drw?.tb?.max}
                            onChange={drw?.tb?.onFrom}
                          />
                        </label>{' '}
                        <label>
                          <span>Hasta</span>
                          <input
                            className="input"
                            type="date"
                            value={drw?.tb?.to}
                            min={drw?.tb?.min}
                            max={drw?.tb?.max}
                            onChange={drw?.tb?.onTo}
                          />
                        </label>{' '}
                        <label>
                          <span>Fuente</span>
                          <select className="input" onChange={drw?.tb?.onSrc}>
                            {(drw?.tb?.srcs ?? []).map((o: any, i322: number) => (
                              <option key={i322} value={o?.v} data-sel={o?.sel || undefined}>
                                {o?.n}
                              </option>
                            ))}
                          </select>
                        </label>{' '}
                        {drw?.tb?.hasReset ? (
                          <button className="btn btn-ghost" type="button" onClick={drw?.tb?.reset}>
                            Quitar filtros
                          </button>
                        ) : null}{' '}
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={drw?.tb?.exp}
                          style={{ marginLeft: 'auto' }}
                        >
                          Exportar
                        </button>
                      </div>{' '}
                      <span className="pg-meta">{drw?.tb?.count}</span>{' '}
                      <div className="pr-tbw">
                        <div className="pr-tb" role="table" aria-label="Histórico de precios">
                          <div className="pr-tr pr-th" role="row">
                            <span>Fecha</span>
                            <span className="n">Precio</span>
                            <span>Fuente</span>
                            <span>Fecha del precio</span>
                            <span className="n">Var. diaria</span>
                            <span className="n">Cartola</span>
                            <span className="n">Dif.</span>
                            <span>Otras fuentes</span>
                            <span>Estado</span>
                            <span />
                          </div>{' '}
                          {(drw?.tb?.rows ?? []).map((r: any, i323: number) => (
                            <Fragment key={i323}>
                              <div className="pr-tr" role="row">
                                <span>{r?.f}</span>
                                <span className="n b">{r?.p}</span>
                                <span>{r?.src}</span>
                                <span className="mut">{r?.pd}</span>
                                <span className={`n ${r?.vCls ?? ''}`}>{r?.var}</span>
                                <span className="n">{r?.c}</span>
                                <span className="n">{r?.dif}</span>
                                <span className="mut">{r?.oth}</span>
                                <span>
                                  <span className={`chip ${r?.stC ?? ''}`}>{r?.st}</span>
                                </span>
                                <span>
                                  <button
                                    className="pr-lnb"
                                    type="button"
                                    aria-pressed={r?.sel}
                                    onClick={r?.go}
                                  >
                                    {r?.lnL}
                                  </button>
                                </span>
                              </div>
                              {r?.isSel ? (
                                <div className="ln-row">
                                  <section className="ln" aria-label="Linaje del dato">
                                    <div className="ln-h">
                                      <div>
                                        <b>
                                          {'Linaje del dato · '}
                                          {drw?.ln?.fdate}
                                        </b>
                                        <span className="pg-meta">
                                          De dónde vino el precio, quién lo ajustó, quién lo aprobó
                                          y cuál quedó vigente. Nada se sobrescribe: cada ajuste es
                                          una versión nueva.
                                        </span>
                                      </div>
                                    </div>{' '}
                                    {drw?.ln?.hasQa ? (
                                      <div className="ln-qa">
                                        <span>{drw?.ln?.qaTxt}</span>
                                        <a className="btn btn-ghost" href="/bpo/qa">
                                          Volver a QA
                                        </a>
                                      </div>
                                    ) : null}{' '}
                                    <ol className="ln-l">
                                      {(drw?.ln?.events ?? []).map((e: any, i324: number) => (
                                        <li key={i324} className={e?.c}>
                                          <i />
                                          <div>
                                            <span className="ln-k">{e?.k}</span>
                                            <b>{e?.t}</b>
                                            <span className="ln-x">{e?.d}</span>
                                          </div>
                                        </li>
                                      ))}
                                    </ol>{' '}
                                    {drw?.ln?.hasPend ? (
                                      <div className="ln-p">
                                        <span>{drw?.ln?.pend?.txt}</span>
                                        <div className="ln-a">
                                          <button
                                            className="btn btn-accent"
                                            type="button"
                                            onClick={drw?.ln?.approve}
                                          >
                                            Aprobar como Head del BPO
                                          </button>
                                          <button
                                            className="btn btn-secondary"
                                            type="button"
                                            onClick={drw?.ln?.rjOpen}
                                          >
                                            Rechazar con motivo
                                          </button>
                                        </div>{' '}
                                        {drw?.ln?.rjOn ? (
                                          <div className="ln-f">
                                            <label className="w">
                                              <span>Motivo del rechazo (mínimo 10 caracteres)</span>
                                              <textarea
                                                className="input"
                                                rows={2}
                                                value={drw?.ln?.rjMot}
                                                onChange={drw?.ln?.setRj}
                                              />
                                            </label>
                                            <div className="ln-a">
                                              <button
                                                className="btn btn-accent"
                                                type="button"
                                                disabled={drw?.ln?.rjOff}
                                                onClick={drw?.ln?.reject}
                                              >
                                                Confirmar rechazo
                                              </button>
                                            </div>
                                          </div>
                                        ) : null}
                                      </div>
                                    ) : null}{' '}
                                    {drw?.ln?.fOpen ? (
                                      <div className="ln-f">
                                        <label>
                                          <span>Nuevo precio</span>
                                          <input
                                            className="input"
                                            type="text"
                                            inputMode="decimal"
                                            value={drw?.ln?.f?.nv}
                                            onChange={drw?.ln?.setNv}
                                          />
                                        </label>{' '}
                                        <label>
                                          <span>Tipo de ajuste</span>
                                          <select className="input" onChange={drw?.ln?.setKind}>
                                            {(drw?.ln?.kinds ?? []).map((o: any, i325: number) => (
                                              <option
                                                key={i325}
                                                value={o?.v}
                                                data-sel={o?.sel || undefined}
                                              >
                                                {o?.v}
                                              </option>
                                            ))}
                                          </select>
                                        </label>{' '}
                                        <label className="w">
                                          <span>Motivo (mínimo 10 caracteres)</span>
                                          <textarea
                                            className="input"
                                            rows={2}
                                            value={drw?.ln?.f?.mot}
                                            onChange={drw?.ln?.setMot}
                                          />
                                        </label>{' '}
                                        <label className="w">
                                          <span>
                                            Evidencia (cartola, correo del proveedor, cálculo)
                                          </span>
                                          <input
                                            className="input"
                                            type="text"
                                            value={drw?.ln?.f?.ev}
                                            onChange={drw?.ln?.setEv}
                                          />
                                        </label>{' '}
                                        <div className="w ln-pv">
                                          <b>{drw?.ln?.prevTxt}</b>
                                          <span>
                                            Queda registrado: precio recibido y su fuente, valor
                                            anterior, valor nuevo, tipo, motivo, evidencia, quién lo
                                            propuso y cuándo. Lo aprueba otra persona.
                                          </span>
                                          {drw?.ln?.hasWarn ? (
                                            <span className="ln-w">{drw?.ln?.warn}</span>
                                          ) : null}
                                        </div>{' '}
                                        <div className="w ln-a">
                                          <button
                                            className="btn btn-accent"
                                            type="button"
                                            disabled={drw?.ln?.fOff}
                                            onClick={drw?.ln?.submit}
                                          >
                                            Proponer ajuste
                                          </button>
                                          <button
                                            className="btn btn-ghost"
                                            type="button"
                                            onClick={drw?.ln?.cancel}
                                          >
                                            Cancelar
                                          </button>
                                        </div>
                                      </div>
                                    ) : null}{' '}
                                    {drw?.ln?.showBtn ? (
                                      <div className="ln-a">
                                        <button
                                          className="btn btn-secondary"
                                          type="button"
                                          onClick={drw?.ln?.open}
                                        >
                                          {drw?.ln?.btnL}
                                        </button>
                                        {drw?.ln?.canRevert ? (
                                          <button
                                            className="btn btn-ghost"
                                            type="button"
                                            onClick={drw?.ln?.revert}
                                          >
                                            Volver al precio recibido
                                          </button>
                                        ) : null}
                                      </div>
                                    ) : null}
                                  </section>
                                </div>
                              ) : null}
                            </Fragment>
                          ))}{' '}
                          {drw?.tb?.empty ? (
                            <div className="pr-tr">
                              <span style={{ gridColumn: '1 / -1' }}>
                                Sin precios entre esas fechas.
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>{' '}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      {drw?.obsTitle}
                    </span>{' '}
                    <div className="pr-kv">
                      <span>
                        {'Regla de la firma · '}
                        {drw?.src}
                      </span>
                      <span className="v">{drw?.price}</span>
                      {(drw?.others ?? []).map((o: any, i326: number) => (
                        <Fragment key={i326}>
                          <span>{o?.src}</span>
                          <span className="v">{o?.price}</span>
                        </Fragment>
                      ))}
                      <span>Según cartola</span>
                      <span className="v">
                        {drw?.cart}
                        {' · dif. '}
                        {drw?.dif}
                      </span>
                    </div>{' '}
                    <p
                      style={{
                        margin: '0',
                        font: '400 13px/1.5 var(--font-sans)',
                        color: 'var(--fg-body)',
                      }}
                    >
                      {drw?.note}
                    </p>
                  </div>{' '}
                  <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      {drw?.histTitle}
                    </span>{' '}
                    <div className="pr-kv">
                      {(drw?.hist ?? []).map((h: any, i327: number) => (
                        <Fragment key={i327}>
                          <span>{h?.k}</span>
                          <span className="v">{h?.v}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {cmp ? (
          <>
            <div className="dv" onClick={closeAll} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Comparar precios">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
                  >
                    <span className="tag">
                      {cmpN}
                      {' instrumentos'}
                    </span>
                    <span className="tag">{cmpWin}</span>
                  </div>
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
                      onClick={closeAll}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>Comparar precios · base 100</h3> <span className="pg-meta">{cmpSub}</span>
              </div>{' '}
              <div className="dr-body">
                <div>
                  <svg
                    className="pr-ch"
                    viewBox="0 0 760 310"
                    role="img"
                    aria-label="Precios de los instrumentos elegidos, base 100"
                    style={{ width: '100%', height: 'auto' }}
                  >
                    {(cc?.grid ?? []).map((g: any, i328: number) => (
                      <Fragment key={i328}>
                        <line className="grid" x1="48" y1={g?.y} x2="640" y2={g?.y} />
                        <text className="yv" x="42" y={g?.ty}>
                          {g?.l}
                        </text>
                      </Fragment>
                    ))}
                    {(cc?.lines ?? []).map((l: any, i329: number) => (
                      <path key={i329} className={`ln ${l?.cls ?? ''}`} d={l?.d} />
                    ))}
                    {(cc?.labels ?? []).map((l: any, i330: number) => (
                      <text key={i330} className={`lt ${l?.cls ?? ''}`} x="648" y={l?.y}>
                        {l?.nemo}
                      </text>
                    ))}
                    <text x="50" y="302">
                      {cc?.x0}
                    </text>
                    <text x="640" y="302" textAnchor="end">
                      {cc?.x1}
                    </text>
                  </svg>
                </div>{' '}
                <div className="pr-cmp" role="table" aria-label="Resumen de la comparación">
                  <div className="row hd">
                    <span>Instrumento</span>
                    <span className="n">{cc?.hIni}</span>
                    <span className="n">{cc?.hFin}</span>
                    <span className="n">Variación</span>
                    <span className="n">Desfase máx.</span>
                  </div>{' '}
                  {(cc?.rows ?? []).map((r: any, i331: number) => (
                    <button
                      key={i331}
                      className="row"
                      type="button"
                      aria-pressed={r?.onStr}
                      onClick={r?.pick}
                      title="Clic para resaltar esta línea"
                    >
                      <span className="who">
                        <svg className="pr-sw" viewBox="0 0 34 10" aria-hidden="true">
                          <path className={`ln ${r?.cls ?? ''}`} d="M0 5H34" />
                        </svg>
                        <span style={{ minWidth: '0' }}>
                          {r?.name}
                          <span className="sub">{r?.ids}</span>
                        </span>
                      </span>
                      <span className="n">{r?.ini}</span>
                      <span className="n">{r?.fin}</span>
                      <span className={`n ${r?.varCls ?? ''}`}>{r?.var}</span>
                      <span className={`n ${r?.lagCls ?? ''}`}>{r?.lag}</span>
                    </button>
                  ))}
                </div>{' '}
                <p className="mini" style={{ margin: '0' }}>
                  Cada línea parte de 100 en el primer día de la ventana. Las líneas se distinguen
                  por tono y trazo; un clic en una fila resalta su línea en azul. El desfase máximo
                  usa el mismo criterio de la leyenda: amarillo = precio más viejo que la fecha
                  pedida.
                </p>{' '}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary" type="button" onClick={doExport}>
                    {'Exportar estos '}
                    {cmpN}
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={openTkSel}>
                    Pedir ticket a varenne
                  </button>
                </div>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {tk ? (
          <>
            <div className="dv" onClick={closeAll} />{' '}
            <aside className="dr pr-tk" aria-label="Pedir ticket a varenne">
              <div className="dr-head">
                <div className="top">
                  <span className="tag">
                    {'Nuevo ticket · '}
                    {tkId}
                  </span>
                  <button className="icon-btn" type="button" aria-label="Cerrar" onClick={closeAll}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>Pedir ticket a varenne</h3>{' '}
                <span className="pg-meta">
                  varenne lo lee, te avisa en Tickets y te responde ahí.
                </span>
              </div>{' '}
              <div className="dr-body">
                <div className="pr-fld">
                  <label htmlFor="prTkT">Título</label>
                  <input
                    id="prTkT"
                    className="input"
                    value={tkTitle}
                    onChange={onTkTitle}
                    placeholder="Qué quieres pedir, en una línea"
                  />
                </div>{' '}
                <div className="pr-fld">
                  <label htmlFor="prTkB">Qué necesitas</label>
                  <textarea
                    id="prTkB"
                    className="input pr-ta"
                    value={tkBody}
                    onChange={onTkBody}
                    placeholder="Por ejemplo: el precio llega con 3 días de atraso; pide al proveedor el valor del 21 sep y avísame cuando llegue."
                    defaultValue={tkBody}
                  />
                </div>{' '}
                <div className="pr-fld">
                  <span className="lb">Alcance</span>{' '}
                  <div className="pr-rads" role="radiogroup" aria-label="Alcance del pedido">
                    {(tkScopes ?? []).map((o: any, i332: number) => (
                      <button
                        key={i332}
                        className="pr-rad"
                        type="button"
                        role="radio"
                        aria-checked={o?.onStr}
                        onClick={o?.pick}
                      >
                        <i />
                        <span>
                          <b>{o?.label}</b>
                          <small>{o?.count}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>{' '}
                <div
                  className="panel-tonal"
                  style={{ borderRadius: '14px', display: 'grid', gap: '8px' }}
                >
                  <span style={{ font: '400 14px/1.4 var(--font-sans)' }}>
                    {'Afecta a '}
                    <b style={{ fontWeight: '500' }}>{tkN}</b> {tkNoun}
                  </span>{' '}
                  <div className="pr-chips">
                    {(tkChips ?? []).map((c: any, i333: number) => (
                      <span key={i333} className="tag">
                        {c?.n}
                      </span>
                    ))}
                  </div>
                </div>{' '}
                <div className="pr-fld">
                  <span className="lb">Prioridad</span>
                  <div
                    className="seg"
                    role="group"
                    aria-label="Prioridad"
                    style={{ justifySelf: 'start' }}
                  >
                    <button type="button" aria-pressed={tkP?.n} onClick={tkPn}>
                      Normal
                    </button>
                    <button type="button" aria-pressed={tkP?.u} onClick={tkPu}>
                      Urgente
                    </button>
                  </div>
                </div>{' '}
                {tkErr ? (
                  <div className="pr-err" role="alert">
                    Cuéntale a varenne qué necesitas antes de enviar.
                  </div>
                ) : null}{' '}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-accent" type="button" onClick={tkSend}>
                    Enviar a varenne
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={closeAll}>
                    Cancelar
                  </button>
                </div>{' '}
                <span className="mini">
                  Tú sigues viendo el pedido en Tickets, con su estado y la respuesta de varenne.
                  varenne prepara; la decisión es tuya.
                </span>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className={`toast ${toastCls ?? ''}`} role="status">
            <div className="snackbar">
              {toast}
              {toastUndo ? (
                <button type="button" onClick={undo}>
                  Deshacer
                </button>
              ) : null}
              {toastLink ? <a href="#solicitudes">Ver en Mis solicitudes</a> : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
