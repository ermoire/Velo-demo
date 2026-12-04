// Origen: Activos.dc.html (D2 · Datos · activos)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Activos.logica.ts
import { useDC } from '@/comp/dc'
import { barraBpo } from '@/datos/vistas-bpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Activos.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Activos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Activos(props: any) {
  const b = barraBpo()
  const dc_ = useDC(Component, props)
  const {
    allChk,
    apply,
    applyLabel,
    asof,
    attrs,
    canDelete,
    cancelAttr,
    cf,
    chkWord,
    clearFilters,
    closeAll,
    creating,
    cur,
    delAttr,
    dt,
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
    ma,
    meta,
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
    sinVista,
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
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '571px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a className="vk-r" href="/bpo/main" data-i="0" data-n="1" style={{ '--i': '0' }}>
                  <span className="vk-l">Mi día</span>
                  <span className="vk-s">
                    <b>{b.sinCuadrar}</b>
                    {' sin cuadrar'}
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
                    <b>{b.porAprobar}</b>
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
                  className="vk-r vk-c cur"
                  href="/bpo/activos"
                  aria-current="page"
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
            <b>Activos</b>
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
                {(b.cartolas ?? []).map((x: any, i: number) => (
                  <a key={i} className="gr" href={x.href} data-k="cartolas">
                    <b>{x.titulo}</b>
                    <span>{x.detalle}</span>
                  </a>
                ))}
                <div className="gh">Clientes</div>
                {(b.clientes ?? []).map((x: any, i: number) => (
                  <a key={i} className="gr" href={x.href} data-k="clientes">
                    <b>{x.titulo}</b>
                    <span>{x.detalle}</span>
                  </a>
                ))}
                <a className="gr" href="/bpo/carteras" data-k="carteras">
                  <b>Carteras y cartola</b>
                  <span>Vista del cliente de operaciones</span>
                </a>
                <div className="gh">Archivos</div>
                {(b.archivos ?? []).map((x: any, i: number) => (
                  <a key={i} className="gr" href={x.href} data-k="archivos">
                    <b>{x.titulo}</b>
                    <span>{x.detalle}</span>
                  </a>
                ))}
                <div className="gh">Datos</div>
                {(b.datos ?? []).map((x: any, i: number) => (
                  <a key={i} className="gr" href={x.href} data-k={x.clave}>
                    <b>{x.titulo}</b>
                    <span>{x.detalle}</span>
                  </a>
                ))}
                <div className="gnone" hidden>
                  Sin resultados. Prueba con una cartola, un cliente, un archivo o un ISIN.
                </div>
                <div className="gres-f">Resultados de ejemplo · {b.corte}</div>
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
                  aria-label={`Por aprobar, ${b.porAprobar} casos`}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3.5 6.5h13v2.2a1.3 1.3 0 0 0 0 2.6v2.2h-13v-2.2a1.3 1.3 0 0 0 0-2.6z" />
                    <path d="M8.5 7.2v5.6" />
                  </svg>
                  <span className="gb">{b.porAprobar}</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Por vencer</b>
                    <em>{b.porAprobar} casos esperan tu aprobación</em>
                  </span>
                  <div className="gp-list">
                    {(b.porVencer ?? []).map((x: any, i: number) => (
                      <span key={i} className="gp-s">
                        <b>{x.titulo}</b>
                        <span>{x.detalle}</span>
                      </span>
                    ))}
                  </div>
                  <a className="gp-cta" role="menuitem" href="/bpo/main">
                    Abrir mi día
                  </a>
                  <span className="gp-ft">{b.corte}</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label={`${b.analista.nombre} · ${b.analista.funcion} · menú de tu cuenta`}
              >
                <span className="gm">{b.analista.iniciales}</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>{b.analista.nombre} · {b.analista.funcion}</b>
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
              ) : null}{' '}
              <button className="btn btn-accent tk-sm" type="button" onClick={ma?.openNew}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 4.5v11M4.5 10h11" />
                </svg>
                Nuevo activo
              </button>{' '}
              <span className="mini">Ver como</span>{' '}
              <div className="seg" role="group" aria-label="Ver como">
                {(ma?.roles ?? []).map((r: any, i0: number) => (
                  <button key={i0} type="button" aria-pressed={r?.on} onClick={r?.pick}>
                    {r?.lbl}
                  </button>
                ))}
              </div>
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
            </button>{' '}
            <button
              className="tab"
              role="tab"
              aria-selected={ma?.tApr}
              type="button"
              onClick={ma?.goApr}
            >
              Altas y cambios<span className="n">{ma?.nPend}</span>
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
                {(ht?.sels ?? []).map((fl: any, i1: number) => (
                  <label key={i1} className="hx-f">
                    <span>{fl?.label}</span>
                    <select className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i2: number) => (
                        <option key={i2} value={o?.v} data-sel={o?.sel || undefined}>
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
                      {(ht?.cols ?? []).map((c: any, i3: number) => (
                        <div key={i3} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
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
                    {(ht?.rows ?? []).map((r: any, i4: number) => (
                      <div key={i4} className={`hx-r ${r?.cls ?? ''}`} role="row">
                        {(r?.c ?? []).map((c: any, i5: number) => (
                          <div key={i5} className={c?.cls} role="cell">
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
                    {(ht?.sizes ?? []).map((o: any, i6: number) => (
                      <option key={i6} value={o?.v} data-sel={o?.sel || undefined}>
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
          {showPills ? (
            <div className="ac-pills">
              {(pillList ?? []).map((p: any, i7: number) => (
                <button
                  key={i7}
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
          {ma?.isApr ? (
            <>
              <p className="eq-lead" style={{ margin: '0 0 12px' }}>
                Activos creados a mano y cambios propuestos a sus condiciones. Quien propone no
                aprueba: todo queda «Por aprobar» hasta que otra persona lo revisa; recién entonces
                se usa para valorizar y la versión anterior queda en el historial (cuatro ojos).
              </p>{' '}
              <div className="ma-t" role="table" aria-label="Altas manuales de activos">
                <div className="ma-h" role="row">
                  <span>Activo</span>
                  <span>Tipo · alcance</span>
                  <span>Emisor</span>
                  <span>Fuente o vigencia</span>
                  <span>Propuesto por</span>
                  <span>Estado</span>
                  <span />
                </div>{' '}
                {(ma?.list ?? []).map((m: any, i8: number) => (
                  <div key={i8} className="ma-r" role="row">
                    <span>
                      <b>{m?.name}</b>
                      <span className="sub mono">{m?.ids}</span>
                    </span>
                    <span>
                      {m?.tipo}
                      <span className="sub">{m?.cc}</span>
                    </span>
                    <span>{m?.issuer}</span>
                    <span>
                      {m?.src}
                      <span className="sub">{m?.freq}</span>
                    </span>
                    <span>
                      {m?.maker}
                      <span className="sub">{m?.at}</span>
                    </span>
                    <span>
                      <span className={`chip ${m?.stCls ?? ''}`}>{m?.stLbl}</span>
                    </span>
                    <span>
                      <button className="btn btn-secondary tk-sm" type="button" onClick={m?.open}>
                        Revisar
                      </button>
                    </span>
                  </div>
                ))}{' '}
                {ma?.none ? (
                  <div className="ac-empty">
                    Todavía no hay altas ni cambios propuestos.
                    <br />
                    <button className="btn btn-secondary" type="button" onClick={ma?.openNew}>
                      Crear un activo
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}{' '}
          {sinVista ? <div className="ac-empty">{sinVista}</div> : null}{' '}
          {isDef ? (
            <>
              <div className="ac-types" role="group" aria-label="Filtrar por tipo de instrumento">
                {(types ?? []).map((t: any, i9: number) => (
                  <button
                    key={i9}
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
                <span className="ac-pur">
                  <span className="mini">Con impedimento en</span>
                  {(cf?.pur ?? []).map((p: any, i10: number) => (
                    <button
                      key={i10}
                      className="ac-ty"
                      type="button"
                      aria-pressed={p?.on}
                      onClick={p?.pick}
                    >
                      {p?.l}
                      <i className="n">{p?.n}</i>
                    </button>
                  ))}
                </span>
              </div>{' '}
              <div className="ac-lgbar">
                <div className="lg" aria-label="Leyenda">
                  <span>
                    <b>I</b>
                    {' identidad · '}
                    <b>T</b>
                    {' términos para valorizar · '}
                    <b>F</b>
                    {' flujos calculables · '}
                    <b>P</b>
                    {' apto para publicar'}
                  </span>
                  <span>
                    <i className="sq ok" />
                    Disponible
                  </span>
                  <span>
                    <i className="sq resp" />
                    Falta
                  </span>
                  <span>
                    <i className="sq err" />
                    En conflicto
                  </span>
                  <span>
                    <i
                      className="sq"
                      style={{
                        background: 'transparent',
                        boxShadow: 'inset 0 0 0 2px var(--s-wait)',
                      }}
                    />
                    Preliminar
                  </span>
                  <span>
                    <i className="sq pend" />
                    No evaluado, no soportado o no aplica
                  </span>
                </div>{' '}
                <span className="mini">
                  {'Estado de preparación '}
                  {asof}. La posición por activo no existe en Quillay (Sin dato). Datos de ejemplo.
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
                    <span>Preparación por propósito</span>
                    <span>Estado</span>
                    <span>Definido por</span>
                  </div>{' '}
                  {(rows ?? []).map((r: any, i11: number) => (
                    <div key={i11} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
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
                      <span className="rd-c">
                        <span className="rd" role="img" aria-label={r?.rdA}>
                          {(r?.rd ?? []).map((d: any, i12: number) => (
                            <i key={i12} className={d?.c} title={d?.t}>
                              {d?.k}
                            </i>
                          ))}
                        </span>
                        <span className={`sub ${r?.rdNextCls ?? ''}`}>{r?.rdNext}</span>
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
                    <span className="n">Valor, MM CLP</span>
                    <span className="n">Peso</span>
                    <span>Estado de precio</span>
                  </div>{' '}
                  {(rows ?? []).map((r: any, i13: number) => (
                    <div key={i13} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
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
                  {(attrs ?? []).map((a: any, i14: number) => (
                    <button
                      key={i14}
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
                    <select className="ac-sel" onChange={onVal} aria-label="Valor">
                      {(cur?.options ?? []).map((o: any, i15: number) => (
                        <option key={i15} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.v}
                        </option>
                      ))}
                    </select>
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
                    {(rows ?? []).map((r: any, i16: number) => (
                      <div key={i16} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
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
                    {" · "}{asof}
                </span>{' '}
                <div className={`ac-imp ${cf?.impCls ?? ''}`} role="status">
                  <b>{cf?.imp}</b>
                  <span>{cf?.consult}</span>
                </div>{' '}
                <div className="tabs" role="tablist">
                  {(cf?.tabs ?? []).map((tb: any, i17: number) => (
                    <button
                      key={i17}
                      className="tab"
                      role="tab"
                      type="button"
                      aria-selected={tb?.on}
                      onClick={tb?.pick}
                    >
                      {tb?.l}
                    </button>
                  ))}
                </div>
              </div>{' '}
              <div className="dr-body">
                {(sel?.secciones ?? []).map((sc: any, i90: number) => (
                  <div key={i90} style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      {sc?.titulo}
                    </span>
                    <div className="ac-kv" style={{ maxWidth: '520px' }}>
                      {(sc?.filas ?? []).map((f: any, i91: number) => (
                        <Fragment key={i91}>
                          <span>{f?.k}</span>
                          <span className="v">{f?.v}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                ))}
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
                    {(tkScopes ?? []).map((o: any, i35: number) => (
                      <button
                        key={i35}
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
                    {(tkChips ?? []).map((c: any, i36: number) => (
                      <span key={i36} className="tag">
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
        ) : null}{' '}
        {ma?.open ? (
          <>
            <div className="ma-v" onClick={ma?.close} />{' '}
            <aside className="ma-d" aria-label={ma?.title}>
              <div className="ma-dh">
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                >
                  <span className="chip c-pend">{ma?.kindLbl}</span>
                  <span className={`chip ${ma?.cur?.stCls ?? ''}`}>{ma?.cur?.stLbl}</span>
                </div>
                <button className="icon-btn" type="button" onClick={ma?.close} aria-label="Cerrar">
                  ✕
                </button>
              </div>{' '}
              <h3 className="ma-ttl">{ma?.title}</h3> <span className="mini">{ma?.sub}</span>{' '}
              <div className="ma-b">
                {ma?.fromCase ? (
                  <div className="ma-note">
                    {'Viene del caso '}
                    <b>{ma?.caseRef}</b>: dejamos llenos los datos del archivo del custodio. Revisa
                    y completa.
                  </div>
                ) : null}{' '}
                {ma?.isNewF ? (
                  <nav className="ma-st" aria-label="Pasos">
                    {(ma?.steps ?? []).map((p: any, i37: number) => (
                      <button key={i37} type="button" aria-current={p?.on} onClick={p?.pick}>
                        <i>{p?.n}</i>
                        {p?.l}
                        {p?.hasM ? <em>{p?.m}</em> : null}
                      </button>
                    ))}
                  </nav>
                ) : null}{' '}
                {ma?.hasPfNote ? <div className="ma-note">{ma?.pfNote}</div> : null}{' '}
                {ma?.notPv ? (
                  <>
                    <div className="ma-g2">
                      {(ma?.fields ?? []).map((f: any, i38: number) => (
                        <div key={i38} className={`ma-f ${f?.w ?? ''}`} data-miss={f?.miss}>
                          <label className="ma-l">
                            {f?.l}
                            {f?.req ? <>{' *'}</> : null}
                          </label>{' '}
                          {f?.isSel ? (
                            <select className="ma-in" onChange={f?.set} disabled={ma?.ro}>
                              {(f?.opts ?? []).map((o: any, i39: number) => (
                                <option key={i39} value={o?.v} data-sel={o?.sel || undefined}>
                                  {o?.v}
                                </option>
                              ))}
                            </select>
                          ) : null}{' '}
                          {f?.isTxt ? (
                            <input
                              className="ma-in"
                              type="text"
                              placeholder={f?.ph}
                              value={f?.v}
                              onChange={f?.set}
                              readOnly={ma?.ro}
                            />
                          ) : null}{' '}
                          {f?.isDate ? (
                            <input
                              className="ma-in"
                              type="date"
                              value={f?.v}
                              onChange={f?.set}
                              readOnly={ma?.ro}
                            />
                          ) : null}{' '}
                          {f?.isSel ? (
                            <>{f?.ph ? <span className="mini">{f?.ph}</span> : null}</>
                          ) : null}
                        </div>
                      ))}
                    </div>{' '}
                    {ma?.hasAdv ? (
                      <button
                        className="btn btn-ghost tk-sm"
                        type="button"
                        onClick={ma?.advTg}
                        style={{ justifySelf: 'start' }}
                      >
                        {ma?.advL}
                      </button>
                    ) : null}{' '}
                    {ma?.trEmpty ? <div className="ac-empty">{ma?.trEmptyTxt}</div> : null}
                  </>
                ) : null}{' '}
                {ma?.isPv ? (
                  <>
                    {ma?.isChg ? (
                      <div className="cf-kv one">
                        {(ma?.chg ?? []).map((k: any, i40: number) => (
                          <div key={i40}>
                            <span>{k?.k}</span>
                            <b>{k?.v}</b>
                          </div>
                        ))}
                      </div>
                    ) : null}{' '}
                    {ma?.notChg ? (
                      <>
                        <div className="cf-kv one">
                          {(ma?.pvSum ?? []).map((k: any, i41: number) => (
                            <div key={i41}>
                              <span>{k?.k}</span>
                              <b>{k?.v}</b>
                            </div>
                          ))}
                        </div>{' '}
                        <span className="ma-l">Preparación por propósito al aprobarse</span>{' '}
                        <div className="rd-g">
                          {(ma?.prev ?? []).map((d: any, i42: number) => (
                            <div key={i42}>
                              <span>{d?.l}</span>
                              <span>
                                <span className={`chip ${d?.c ?? ''}`}>{d?.st}</span>
                              </span>
                              <small>{d?.d}</small>
                            </div>
                          ))}
                        </div>{' '}
                        {ma?.hasTermsMiss ? (
                          <div className="ma-note err">
                            {ma?.termsMiss}
                            {
                              ' Se puede registrar la identidad; el uso financiero afectado queda bloqueado.'
                            }
                          </div>
                        ) : null}{' '}
                        {ma?.noAtFlows ? (
                          <>
                            <span className="ma-l">Vista previa de flujos</span>
                            <div className="cf-t">
                              {(ma?.flows ?? []).map((x: any, i43: number) => (
                                <div key={i43} className="cf-r cf-fr">
                                  <span>
                                    <b>{x?.t}</b>
                                    <span className="sub">{x?.d}</span>
                                  </span>
                                  <span className="v">
                                    {x?.m}
                                    <span className="sub">{x?.form}</span>
                                  </span>
                                  <span className="v">{x?.p}</span>
                                </div>
                              ))}
                            </div>
                            <span className="mini">{ma?.flowNote}</span>
                          </>
                        ) : null}
                      </>
                    ) : null}
                  </>
                ) : null}{' '}
                {ma?.hasAt ? (
                  <section className="am-w" aria-label="Tabla de amortización">
                    <div className="am-h">
                      <div style={{ display: 'grid', gap: '2px' }}>
                        <b>Tabla de amortización · vista previa</b>
                        <span className="mini">Se actualiza mientras completas los términos.</span>
                      </div>{' '}
                      {ma?.atOk ? (
                        <label className="am-nom">
                          <span>
                            {'Nominal de ejemplo, '}
                            {ma?.at?.unit}
                          </span>
                          <input
                            className="ma-in"
                            type="text"
                            value={ma?.at?.nom}
                            onChange={ma?.at?.setNom}
                          />
                        </label>
                      ) : null}
                    </div>{' '}
                    {ma?.atMiss ? <div className="ac-empty">{ma?.at?.why}</div> : null}{' '}
                    {ma?.atOk ? (
                      <>
                        <div className="cf-kv four">
                          {(ma?.at?.tot ?? []).map((k: any, i44: number) => (
                            <div key={i44}>
                              <span>{k?.k}</span>
                              <b>{k?.v}</b>
                            </div>
                          ))}
                        </div>{' '}
                        <div className="am-t" role="table" aria-label="Tabla de amortización">
                          <div className="am-r am-hd" role="row">
                            <span>N.º</span>
                            <span>Fecha de pago</span>
                            <span className="n">Saldo inicial</span>
                            <span className="n">Interés</span>
                            <span className="n">Amortización</span>
                            <span className="n">Cuota</span>
                            <span className="n">Saldo final</span>
                          </div>{' '}
                          {(ma?.at?.rows ?? []).map((r: any, i45: number) => (
                            <div key={i45} className="am-r" role="row" data-past={r?.past}>
                              <span>{r?.n}</span>
                              <span>
                                {r?.fp}
                                <span className="sub">{r?.adj}</span>
                              </span>
                              <span className="n">{r?.si}</span>
                              <span className="n">
                                {r?.it}
                                <span className="sub">{r?.fr}</span>
                              </span>
                              <span className="n">{r?.am}</span>
                              <span className="n b">{r?.cu}</span>
                              <span className="n">{r?.sf}</span>
                            </div>
                          ))}
                        </div>{' '}
                        {ma?.at?.more ? (
                          <button
                            className="btn btn-ghost tk-sm"
                            type="button"
                            onClick={ma?.at?.toggle}
                            style={{ justifySelf: 'start' }}
                          >
                            {ma?.at?.moreL}
                          </button>
                        ) : null}{' '}
                        {ma?.at?.less ? (
                          <button
                            className="btn btn-ghost tk-sm"
                            type="button"
                            onClick={ma?.at?.toggle}
                            style={{ justifySelf: 'start' }}
                          >
                            {ma?.at?.lessL}
                          </button>
                        ) : null}{' '}
                        <span className="mini">{ma?.at?.note}</span>
                      </>
                    ) : null}
                  </section>
                ) : null}{' '}
                {ma?.hasDup ? <div className="ma-note err">{ma?.dup}</div> : null}{' '}
                {ma?.hasHist ? (
                  <div className="ma-hist">
                    <span className="ma-l">Trazabilidad</span>
                    {(ma?.hist ?? []).map((h: any, i46: number) => (
                      <div key={i46} className="row2">
                        <span>{h?.t}</span>
                        <span className="muted">{h?.at}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>{' '}
              <div className="ma-f2">
                {(ma?.acts ?? []).map((a: any, i47: number) => (
                  <button
                    key={i47}
                    className={`btn ${a?.cls ?? ''} tk-sm`}
                    type="button"
                    onClick={a?.go}
                    disabled={a?.off}
                    title={a?.tip}
                  >
                    {a?.lbl}
                  </button>
                ))}
                <span className="mini">{ma?.foot}</span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
