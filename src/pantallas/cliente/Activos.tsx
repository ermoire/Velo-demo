// Origen: Activos.dc.html (D2 · Datos · activos)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Activos.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import RawSelect from '@/comp/RawSelect'
import { Fragment } from 'react'
import Component from './Activos.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Activos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Activos(props: any) {
  const dc_ = useDC(Component, props)
  const {
    allChk,
    apply,
    applyLabel,
    asof,
    attrs,
    canDelete,
    cancelAttr,
    chkWord,
    clearFilters,
    closeAll,
    creating,
    cur,
    delAttr,
    dlFact,
    dt,
    dtAt,
    dtDoc,
    dtFs,
    dtRes,
    editSel,
    empty,
    fullCls,
    goAttr,
    goDef,
    goHist,
    goMkt,
    hasSel,
    hasToast,
    headline,
    ht,
    isAttr,
    isDef,
    isHist,
    isMkt,
    meta,
    missChip,
    nAssets,
    nAttrs,
    nChk,
    nHist,
    nName,
    nT,
    nTLista,
    nTSi,
    nTTexto,
    nVals,
    newAttr,
    onNName,
    onNVals,
    onTkBody,
    onTkTitle,
    onVal,
    onValTxt,
    openTk,
    pillList,
    pillsLabel,
    posHead,
    rows,
    saveAttr,
    sel,
    selMiss,
    selNone,
    showPillBtn,
    showPills,
    t,
    tHist,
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
    toastLink,
    toastUndo,
    toggleAll,
    toggleFull,
    togglePills,
    types,
    undo,
    val,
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
              <div className="vk-list" style={{ '--y0': '487px' }}>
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
                  className="vk-r vk-c cur"
                  href="/cliente/activos"
                  aria-current="page"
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
            {'Operación › Datos › '}
            <b>Activos</b>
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
              {showPillBtn ? (
                <button className="btn btn-ghost" type="button" onClick={togglePills}>
                  {pillsLabel}
                </button>
              ) : null}{' '}
              {isAttr ? (
                <button className="btn btn-secondary" type="button" onClick={openTk}>
                  Pedir ticket
                </button>
              ) : null}
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
          <div className="tabs" role="tablist" aria-label="Vistas de activos">
            <button className="tab" role="tab" aria-selected={t?.def} type="button" onClick={goDef}>
              Definición
            </button>{' '}
            <button className="tab" role="tab" aria-selected={t?.mkt} type="button" onClick={goMkt}>
              Mercado<span className="n">opcional</span>
            </button>{' '}
            <button
              className="tab"
              role="tab"
              aria-selected={t?.attr}
              type="button"
              onClick={goAttr}
            >
              Atributos<span className="n">{nAttrs}</span>
            </button>{' '}
            <button className="tab" role="tab" aria-selected={tHist} type="button" onClick={goHist}>
              Histórico<span className="n">{nHist}</span>
            </button>
          </div>{' '}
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
                {(ht?.sels ?? []).map((fl: any, i0: number) => (
                  <label key={i0} className="hx-f">
                    <span>{fl?.label}</span>
                    <RawSelect className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i1: number) => (
                        <option key={i1} value={o?.v} data-sel={o?.sel || undefined}>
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
                <div className="vk-w" data-vk-w="ux-activos-1">
                  <div className="vk-tt" data-vk-for="ux-activos-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label={ht?.title}
                    data-vk="ux-activos-1"
                    data-vk-name={ht?.title}
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {(ht?.cols ?? []).map((c: any, i2: number) => (
                        <div key={i2} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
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
                    {(ht?.rows ?? []).map((r: any, i3: number) => (
                      <div key={i3} className={`hx-r ${r?.cls ?? ''}`} role="row">
                        {(r?.c ?? []).map((c: any, i4: number) => (
                          <div key={i4} className={c?.cls} role="cell">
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
                    {(ht?.sizes ?? []).map((o: any, i5: number) => (
                      <option key={i5} value={o?.v} data-sel={o?.sel || undefined}>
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
          {showPills ? (
            <div className="ac-pills">
              {(pillList ?? []).map((p: any, i6: number) => (
                <button
                  key={i6}
                  className="ac-pill"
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
          {isDef ? (
            <>
              <div className="ac-types" role="group" aria-label="Filtrar por tipo de instrumento">
                {(types ?? []).map((t: any, i7: number) => (
                  <button
                    key={i7}
                    className="ac-ty"
                    type="button"
                    aria-pressed={t?.onStr}
                    onClick={t?.pick}
                  >
                    {t?.name}
                    <i className="n">{t?.n}</i>
                  </button>
                ))}{' '}
                <span className="ac-sep" />{' '}
                <button
                  className="ac-ty miss"
                  type="button"
                  aria-pressed={missChip?.onStr}
                  onClick={missChip?.pick}
                >
                  <i className="sq resp" />
                  Sin definir<i className="n">{missChip?.n}</i>
                </button>
              </div>{' '}
              <div className="ac-lgbar">
                <div className="lg" aria-label="Leyenda">
                  <span>
                    <i className="sq resp" />
                    Sin definir: faltan atributos
                  </span>{' '}
                  <span>
                    <i className="sq ok" />
                    Definición completa o precio del día
                  </span>{' '}
                  <span>
                    <i className="sq stale" />
                    Precio desfasado
                  </span>{' '}
                  <span>
                    <i className="sq pend" />
                    Inactivo
                  </span>
                </div>{' '}
                <span className="mini">
                  {'Posiciones '}
                  {asof}: el valor y el peso son un factor de ejemplo por fecha. Datos de ejemplo.
                </span>
              </div>{' '}
              <div className="vk-w" data-vk-w="ac-d">
                <div className="vk-tt" data-vk-for="ac-d" />
                <div
                  className="ac-tb ac-d"
                  role="table"
                  aria-label="Activos tal como están definidos en varenne"
                  data-vk="ac-d"
                  data-vk-name="Activos · definición"
                  data-vk-h=".ac-h"
                  data-vk-r=".ac-r"
                >
                  <div className="ac-h">
                    <span>Activo</span>
                    <span>Tipo · clase</span>
                    <span>Emisor</span>
                    <span>En carteras</span>
                    <span className="n">{posHead}</span>
                    <span>Fuente de precio</span>
                    <span>Atributos completos</span>
                    <span>Estado</span>
                    <span>Definido por</span>
                  </div>{' '}
                  {(rows ?? []).map((r: any, i8: number) => (
                    <div key={i8} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
                      <button className="ac-nm" type="button" onClick={r?.open}>
                        {r?.name}
                        <span className="sub">{r?.ids}</span>
                      </button>{' '}
                      <span>
                        {r?.tipo}
                        <span className="sub">{r?.clsCcy}</span>
                      </span>{' '}
                      <span>{r?.issuer}</span>{' '}
                      <span>
                        {r?.nPort}
                        <span className="sub">{r?.custs}</span>
                      </span>{' '}
                      <span className="n">
                        {r?.pos}
                        <span className="sub">{r?.posSub}</span>
                      </span>{' '}
                      <span>
                        {r?.src}
                        <span className="sub">{r?.freq}</span>
                      </span>{' '}
                      <span className="ac-bar">
                        <span>
                          {r?.pct}
                          <span className="sub" style={{ display: 'inline', marginLeft: '6px' }}>
                            {r?.pctSub}
                          </span>
                        </span>
                        <span className="t">
                          <i className={r?.barCls} style={{ width: `${r?.pctW ?? ''}%` }} />
                        </span>
                      </span>{' '}
                      <span>
                        <span className={`chip ${r?.estCls ?? ''}`}>{r?.est}</span>
                      </span>{' '}
                      <span>
                        {r?.by}
                        <span className="sub">{r?.bySub}</span>
                      </span>
                    </div>
                  ))}{' '}
                  {empty ? (
                    <div className="ac-empty">
                      Ningún activo coincide con estos filtros.
                      <br />
                      <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                        Quitar filtros
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}{' '}
          {isMkt ? (
            <>
              <div className="ac-band">
                <div style={{ display: 'grid', gap: '2px' }}>
                  <b>Datos de mercado · opcional</b>
                  <span className="mini">
                    varenne no depende de esta vista para cuadrar. Es información que se busca en el
                    mercado, al estilo RiskAmérica: rating, riesgo y rentabilidad.
                  </span>
                </div>{' '}
                <div className="lg">
                  <span>
                    <i className="sq ok" />
                    Verde = precio del día
                  </span>
                  <span>
                    <i className="sq stale" />
                    Precio desfasado
                  </span>
                  <span>
                    <i className="sq dif" />
                    Petróleo = informativo (difiere de la cartola, concentración)
                  </span>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="ac-m">
                <div className="vk-tt" data-vk-for="ac-m" />
                <div
                  className="ac-tb ac-m"
                  role="table"
                  aria-label="Datos de mercado de los activos"
                  data-vk="ac-m"
                  data-vk-name="Activos · datos de mercado"
                  data-vk-h=".ac-h"
                  data-vk-r=".ac-r"
                >
                  <div className="ac-h">
                    <span>Instrumento</span>
                    <span>Emisor</span>
                    <span>Rating</span>
                    <span>Riesgo</span>
                    <span className="n">Var. 12 m</span>
                    <span className="n">Vol. 3 años</span>
                    <span className="n">Valor, M CLP</span>
                    <span className="n">Peso</span>
                    <span>Estado de precio</span>
                  </div>{' '}
                  {(rows ?? []).map((r: any, i9: number) => (
                    <div key={i9} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
                      <button className="ac-nm" type="button" onClick={r?.open}>
                        {r?.name}
                        <span className="sub">{r?.ids}</span>
                      </button>{' '}
                      <span>{r?.issuer}</span>
                      <span>
                        {r?.rating}
                        <span className="sub">{r?.agency}</span>
                      </span>{' '}
                      <span>
                        <span className="ac-risk">
                          <i className={r?.r1} />
                          <i className={r?.r2} />
                          <i className={r?.r3} />
                          <i className={r?.r4} />
                          <i className={r?.r5} />
                          <i className={r?.r6} />
                          <i className={r?.r7} />
                        </span>
                        {r?.risk}
                      </span>{' '}
                      <span className={`n ${r?.v12Cls ?? ''}`}>{r?.var12}</span>
                      <span className="n">{r?.vol}</span>
                      <span className="n">{r?.pos}</span>
                      <span className="n">{r?.w}</span>{' '}
                      <span>
                        <span className={`chip ${r?.pchip ?? ''}`}>{r?.pstate}</span>
                      </span>
                    </div>
                  ))}{' '}
                  {empty ? (
                    <div className="ac-empty">
                      Ningún activo coincide con este filtro.
                      <br />
                      <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                        Quitar filtro
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}{' '}
          {isAttr ? (
            <div className="ac-grid">
              <div style={{ display: 'grid', gap: '10px' }}>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span className="eyebrow" style={{ fontSize: '12px' }}>
                    Atributos del cliente
                  </span>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={newAttr}
                    style={{ height: '32px', padding: '0 12px' }}
                  >
                    Nuevo atributo
                  </button>
                </div>{' '}
                <div className="ac-list">
                  {(attrs ?? []).map((a: any, i10: number) => (
                    <button
                      key={i10}
                      className="ac-it"
                      type="button"
                      aria-pressed={a?.onStr}
                      onClick={a?.pick}
                    >
                      <b>{a?.name}</b>
                      <small>
                        {a?.type}
                        {' · '}
                        {a?.vals}
                      </small>
                      <small>
                        {a?.filled}
                        {' de '}
                        {nAssets}
                        {' con valor'}
                      </small>
                    </button>
                  ))}
                </div>{' '}
                {creating ? (
                  <div className="ac-frm">
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      Nuevo atributo
                    </span>{' '}
                    <label htmlFor="acNName">Nombre</label>
                    <input
                      id="acNName"
                      className="ac-sel"
                      value={nName}
                      onChange={onNName}
                      placeholder="Por ejemplo: Mandato"
                    />{' '}
                    <label>Tipo</label>{' '}
                    <div
                      className="seg"
                      role="group"
                      aria-label="Tipo de atributo"
                      style={{ justifySelf: 'start' }}
                    >
                      <button type="button" aria-pressed={nT?.lista} onClick={nTLista}>
                        Lista
                      </button>
                      <button type="button" aria-pressed={nT?.texto} onClick={nTTexto}>
                        Texto
                      </button>
                      <button type="button" aria-pressed={nT?.si} onClick={nTSi}>
                        Sí o no
                      </button>
                    </div>{' '}
                    {nT?.isLista ? (
                      <>
                        <label htmlFor="acNVals">Valores (separados por coma)</label>
                        <input
                          id="acNVals"
                          className="ac-sel"
                          value={nVals}
                          onChange={onNVals}
                          placeholder="Core, Satélite, Liquidez"
                        />
                      </>
                    ) : null}{' '}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-accent"
                        type="button"
                        onClick={saveAttr}
                        style={{ height: '36px' }}
                      >
                        Crear atributo
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={cancelAttr}>
                        Cancelar
                      </button>
                    </div>{' '}
                    <span className="mini">
                      Los atributos del cliente solo agrupan y rotulan reportes; nunca cambian la
                      valorización. Quedan en la bitácora con autor y fecha.
                    </span>
                  </div>
                ) : null}{' '}
                {canDelete ? (
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={delAttr}
                    style={{ justifySelf: 'start', color: 'var(--err)' }}
                  >
                    Eliminar «{cur?.name}»
                  </button>
                ) : null}
              </div>{' '}
              <div style={{ display: 'grid', gap: '12px' }}>
                <div className="ac-bulk">
                  <span style={{ font: '500 14px/1.3 var(--font-sans)' }}>
                    {nChk} {chkWord}
                  </span>{' '}
                  <span style={{ font: '400 13px/1.3 var(--font-sans)', color: 'var(--fg-muted)' }}>
                    Poblar «{cur?.name}» con
                  </span>{' '}
                  {cur?.isList ? (
                    <RawSelect className="ac-sel" onChange={onVal} aria-label="Valor">
                      {(cur?.options ?? []).map((o: any, i11: number) => (
                        <option key={i11} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.v}
                        </option>
                      ))}
                    </RawSelect>
                  ) : null}{' '}
                  {cur?.isFree ? (
                    <input
                      className="ac-sel"
                      value={val}
                      onChange={onValTxt}
                      placeholder="Valor"
                      aria-label="Valor"
                      style={{ minWidth: '200px' }}
                    />
                  ) : null}{' '}
                  <button
                    className="btn btn-accent"
                    type="button"
                    onClick={apply}
                    style={{ height: '36px' }}
                  >
                    {applyLabel}
                  </button>{' '}
                  <button className="btn btn-ghost" type="button" onClick={selMiss}>
                    Seleccionar sin valor
                  </button>{' '}
                  <button className="btn btn-ghost" type="button" onClick={selNone}>
                    Quitar selección
                  </button>
                </div>{' '}
                <div className="lg" aria-label="Leyenda de valores">
                  <span>
                    <i className="sq resp" />
                    Ciruela = sin valor (por definir)
                  </span>
                  <span>
                    <i className="sq ok" />
                    Verde = aplicado en esta sesión (se puede deshacer)
                  </span>
                </div>{' '}
                <div className="vk-w" data-vk-w="ac-a">
                  <div className="vk-tt" data-vk-for="ac-a" />
                  <div
                    className="ac-tb ac-a"
                    role="table"
                    aria-label="Valor del atributo por activo"
                    data-vk="ac-a"
                    data-vk-name="Activos · valor del atributo"
                    data-vk-h=".ac-h"
                    data-vk-r=".ac-r"
                    data-vk-sel="1"
                  >
                    <div className="ac-h">
                      <button
                        className="ac-cb"
                        type="button"
                        role="checkbox"
                        aria-checked={allChk}
                        aria-label="Seleccionar todos los activos"
                        onClick={toggleAll}
                      >
                        <svg viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M2 6.5l2.5 2.5L10 3.5" />
                        </svg>
                      </button>
                      <span>Activo</span>
                      <span>Tipo</span>
                      <span>{cur?.name}</span>
                      <span>Última edición</span>
                    </div>{' '}
                    {(rows ?? []).map((r: any, i12: number) => (
                      <div key={i12} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
                        <button
                          className="ac-cb"
                          type="button"
                          role="checkbox"
                          aria-checked={r?.chkStr}
                          aria-label={`Seleccionar ${r?.name ?? ''}`}
                          onClick={r?.toggle}
                        >
                          <svg viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M2 6.5l2.5 2.5L10 3.5" />
                          </svg>
                        </button>{' '}
                        <button className="ac-nm" type="button" onClick={r?.open}>
                          {r?.name}
                          <span className="sub">{r?.ids}</span>
                        </button>{' '}
                        <span>{r?.tipo}</span>{' '}
                        <span>
                          <button
                            className={`ac-at ${r?.curCls ?? ''}`}
                            type="button"
                            onClick={r?.setOne}
                            title="Un clic asigna el valor elegido arriba"
                          >
                            {r?.curVal}
                          </button>
                        </span>{' '}
                        <span className="sub" style={{ fontSize: '12px' }}>
                          {r?.edited}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>{' '}
                <span className="mini">
                  Un clic en el valor lo asigna de a uno con el valor elegido arriba; la casilla y
                  «Aplicar» lo hacen en lote. Todo se puede deshacer. ¿Es un cambio grande? Usa
                  «Pedir ticket» y varenne lo aplica por SQL, más rápido que a mano.
                </span>
              </div>
            </div>
          ) : null}
        </div>{' '}
        {hasSel ? (
          <>
            <div className="dv" onClick={closeAll} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Ficha del activo">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
                  >
                    <span className="tag">{sel?.ids}</span>
                    <span className={`chip ${sel?.estCls ?? ''}`}>{sel?.est}</span>
                    <span className={`chip ${sel?.pchip ?? ''}`}>{sel?.pstate}</span>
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
                <h3>{sel?.name}</h3>{' '}
                <span className="pg-meta">
                  {sel?.cls}
                  {' · '}
                  {sel?.ccy}
                  {' · '}
                  {sel?.issuer}
                  {' · '}
                  {sel?.nPort}
                  {' · posiciones '}
                  {asof}
                </span>{' '}
                <div className="tabs" role="tablist">
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={dt?.res}
                    onClick={dtRes}
                  >
                    Resumen
                  </button>
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={dt?.fs}
                    onClick={dtFs}
                  >
                    Factsheet
                  </button>
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={dt?.at}
                    onClick={dtAt}
                  >
                    Atributos
                  </button>
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={dt?.doc}
                    onClick={dtDoc}
                  >
                    Documentos
                  </button>
                </div>
              </div>{' '}
              <div className="dr-body">
                {dt?.isRes ? (
                  <>
                    <div className="ac-fs">
                      <div>
                        <span>Tipo · clase de activo</span>
                        <b>{sel?.tipo}</b>
                        <span>{sel?.clsCcy}</span>
                      </div>{' '}
                      <div>
                        <span>Fuente de precio · frecuencia</span>
                        <b>{sel?.src}</b>
                        <span>
                          {sel?.freq}
                          {' · '}
                          {sel?.pxLine}
                        </span>
                      </div>{' '}
                      <div>
                        <span>Atributos completos</span>
                        <b>{sel?.pct}</b>
                        <span>
                          {sel?.pctSub}
                          {' · definido por '}
                          {sel?.by}
                          {', '}
                          {sel?.bySub}
                        </span>
                      </div>
                    </div>{' '}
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
                        <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>{sel?.accTitle}</b>
                        <span className="pg-meta">{sel?.posLine}</span>
                      </div>{' '}
                      <div
                        className="ac-acc"
                        style={{
                          color: 'var(--fg-muted)',
                          fontSize: '12px',
                          borderBottom: '1px solid var(--line-2)',
                        }}
                      >
                        <span>Cartera · cliente</span>
                        <span className="n" style={{ fontWeight: '400' }}>
                          Cantidad
                        </span>
                        <span className="n" style={{ fontWeight: '400' }}>
                          Valor, M CLP
                        </span>
                        <span className="n" style={{ fontWeight: '400' }}>
                          Peso
                        </span>
                        <span>Peso en la cartera</span>
                        <span className="n" style={{ fontWeight: '400' }}>
                          Contribución
                        </span>
                      </div>{' '}
                      {(sel?.ports ?? []).map((p: any, i13: number) => (
                        <div key={i13} className="ac-acc">
                          <span>
                            {p?.name}
                            <span className="sub">{p?.acc}</span>
                          </span>
                          <span className="n">{p?.qty}</span>
                          <span className="n">{p?.val}</span>
                          <span className="n">{p?.w}</span>
                          <span className="bar">
                            <i style={{ width: `${p?.bw ?? ''}%` }} />
                          </span>
                          <span className="n">{p?.contrib}</span>
                        </div>
                      ))}{' '}
                      <span className="mini">
                        Peso = valor de la posición sobre el patrimonio de esa cartera a la fecha de
                        la barra. Contribución: aporte del activo a la rentabilidad de cada cartera
                        en 2026, en puntos. Datos de ejemplo.
                      </span>
                    </div>{' '}
                    <div style={{ display: 'grid', gap: '8px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                        }}
                      >
                        <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>{sel?.chartTitle}</b>
                        <span className="pg-meta">
                          oct 2025 a sep 2026 · precio de la regla de la firma
                        </span>
                      </div>{' '}
                      <svg
                        className="ac-ch"
                        viewBox="0 0 760 180"
                        role="img"
                        aria-label="Precio 12 meses"
                      >
                        <line className="grid" x1="30" y1="30" x2="750" y2="30" />
                        <line className="grid" x1="30" y1="80" x2="750" y2="80" />
                        <line className="grid" x1="30" y1="130" x2="750" y2="130" />
                        <path className="area" d={sel?.area} />
                        <path className="focus" d={sel?.path} />
                        <text x="34" y="172">
                          oct 25
                        </text>
                        <text x="700" y="172">
                          sep 26
                        </text>
                      </svg>{' '}
                      {sel?.noPx ? (
                        <span className="mini">
                          Sin precios todavía: la CMF publica el primer valor cuota en los próximos
                          días y varenne lo toma de ahí.
                        </span>
                      ) : null}
                    </div>
                  </>
                ) : null}{' '}
                {dt?.isFs ? (
                  <>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        Factsheet · datos del maestro enriquecidos por scraping
                      </b>
                      {sel?.isFund ? (
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={dlFact}
                          style={{ gap: '8px' }}
                        >
                          <svg
                            className="pc-ic"
                            viewBox="0 0 20 20"
                            aria-hidden="true"
                            style={{ width: '16px', height: '16px' }}
                          >
                            <path d="M10 3v10M6 9l4 4 4-4M4 16h12" />
                          </svg>
                          {'Descargar factsheet del fondo · '}
                          {sel?.fsDate}
                        </button>
                      ) : null}
                    </div>{' '}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                      <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                        <span className="eyebrow" style={{ fontSize: '12px' }}>
                          Identificación
                        </span>
                        <div className="ac-kv">
                          <span>Identificador estable</span>
                          <span className="v">{sel?.vid}</span>
                          <span>ISIN</span>
                          <span className="v">{sel?.isin}</span>
                          <span>Nemotécnico</span>
                          <span className="v">{sel?.nemo}</span>
                          <span>Clase canónica</span>
                          <span className="v">{sel?.cls}</span>
                          <span>Tipo según DCV</span>
                          <span className="v">{sel?.dcv}</span>
                          <span>Moneda · liquidación · indexación</span>
                          <span className="v">{sel?.ccy3}</span>
                          <span>Regla de precios</span>
                          <span className="v">{sel?.rule}</span>
                          <span>Emisor</span>
                          <span className="v">{sel?.issuer}</span>
                          <span>Custodios donde aparece</span>
                          <span className="v">{sel?.custs}</span>
                        </div>
                      </div>{' '}
                      <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                        <span className="eyebrow" style={{ fontSize: '12px' }}>
                          Características
                        </span>
                        <div className="ac-kv">
                          {(sel?.facts ?? []).map((f: any, i14: number) => (
                            <Fragment key={i14}>
                              <span>{f?.k}</span>
                              <span className="v">{f?.v}</span>
                            </Fragment>
                          ))}
                        </div>
                        <span className="mini">
                          {'Fuentes: '}
                          {sel?.srcs}
                          {' · última revisión '}
                          {sel?.rev}
                          {' · alta en el maestro '}
                          {sel?.added}
                        </span>
                      </div>
                    </div>
                  </>
                ) : null}{' '}
                {dt?.isAt ? (
                  <>
                    <div className="ac-kv" style={{ maxWidth: '520px' }}>
                      {(sel?.attrs ?? []).map((a: any, i15: number) => (
                        <Fragment key={i15}>
                          <span>{a?.k}</span>
                          <span className="v">
                            <span className={`ac-at ${a?.cls ?? ''}`} style={{ cursor: 'default' }}>
                              {a?.v}
                            </span>
                          </span>
                        </Fragment>
                      ))}
                    </div>{' '}
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={editSel}
                      style={{ justifySelf: 'start' }}
                    >
                      Editar atributos
                    </button>
                  </>
                ) : null}{' '}
                {dt?.isDoc ? (
                  <div style={{ display: 'grid', gap: '8px', maxWidth: '640px' }}>
                    <div className="doc-row">
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="4" y="3" width="12" height="14" rx="2" />
                        <path d="M7 8h6M7 11h6" />
                      </svg>
                      {sel?.doc1}
                      <span className="tag tag-code">{sel?.h1}</span>
                    </div>
                    <div className="doc-row">
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="4" y="3" width="12" height="14" rx="2" />
                        <path d="M7 8h6M7 11h6" />
                      </svg>
                      {sel?.doc2}
                      <span className="tag tag-code">{sel?.h2}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </aside>
          </>
        ) : null}{' '}
        {tk ? (
          <>
            <div className="dv" onClick={closeAll} />{' '}
            <aside className="dr ac-tk" aria-label="Pedir ticket a varenne">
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
                  Pídele a varenne un cambio masivo en la definición de los activos.
                </span>
              </div>{' '}
              <div className="dr-body">
                <div className="ac-fld">
                  <label htmlFor="acTkT">Título</label>
                  <input
                    id="acTkT"
                    className="input"
                    value={tkTitle}
                    onChange={onTkTitle}
                    placeholder="Por ejemplo: Bonos chilenos con tasa fija, base ACT/365"
                  />
                </div>{' '}
                <div className="ac-fld">
                  <label htmlFor="acTkB">Qué necesitas</label>
                  <textarea
                    id="acTkB"
                    className="input ac-ta"
                    value={tkBody}
                    onChange={onTkBody}
                    placeholder="Por ejemplo: quiero que todos los bonos chilenos con tasa fija tengan tipo de tasa «Fija» y base de días «ACT/365»."
                    defaultValue={tkBody}
                  />
                </div>{' '}
                <div className="ac-fld">
                  <span className="lb">Alcance</span>{' '}
                  <div className="ac-rads" role="radiogroup" aria-label="Alcance del pedido">
                    {(tkScopes ?? []).map((o: any, i16: number) => (
                      <button
                        key={i16}
                        className="ac-rad"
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
                  <div className="ac-chips">
                    {(tkChips ?? []).map((c: any, i17: number) => (
                      <span key={i17} className="tag">
                        {c?.n}
                      </span>
                    ))}
                  </div>
                </div>{' '}
                <div className="ac-fld">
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
                  <div className="ac-err" role="alert">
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
                  varenne puede aplicarlo en lote por SQL más rápido que a mano; igual puedes editar
                  a mano si prefieres. Sigues el pedido en Tickets.
                </span>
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
              {toastLink ? <a href="#solicitudes">Ver en Mis solicitudes</a> : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
