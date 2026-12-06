// Origen: Movimientos.dc.html (D3 · Datos · movimientos)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Movimientos.logica.ts
import { useDC } from '@/comp/dc'
import { barraBpo } from '@/datos/vistas-bpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import RawSelect from '@/comp/RawSelect'
import Component from './Movimientos.logica'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { DECISIONES_MOVIMIENTO, SEGUIMIENTOS_MOVIMIENTO, useAhora, useMapa } from '@/comp/sesion'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Movimientos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Movimientos(props: any) {
  const b = barraBpo()
  const [cliente, elegirCliente] = useClienteBpo()
  const decisiones = useMapa(DECISIONES_MOVIMIENTO)
  const seguimientos = useMapa(SEGUIMIENTOS_MOVIMIENTO)
  const ahora = useAhora()
  const dc_ = useDC(Component, { ...props, firmas: firmasVisibles(cliente), decisiones, seguimientos, ahora, elegirCliente })
  const {
    accts,
    askCli,
    askCus,
    askErr,
    askOff,
    askTo,
    askTxt,
    asking,
    bosque,
    cancelAsk,
    hasBosque,
    onAskTxt,
    sendAsk,
    undoDecision,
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
    onPer,
    pers,
    onCls,
    pills,
    pillsLabel,
    rangeShort,
    register,
    remind,
    sel,
    sinVista,
    tAll,
    tBig,
    tOpen,
    tQ,
    tUncl,
    togglePills,
    types,
    typesAll,
    typesAllOn,
    umbralTxt,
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
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '613px' }}>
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
                  className="vk-r vk-c"
                  href="/bpo/activos"
                  data-i="13"
                  data-n="14"
                  style={{ '--i': '13' }}
                >
                  <span className="vk-l">Activos</span>
                </a>
                <a
                  className="vk-r vk-c cur"
                  href="/bpo/movimientos"
                  aria-current="page"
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
            <b>Movimientos</b>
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
                <div className="gres-f">Resultados · {b.corte}</div>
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
              <SelectorClienteBpo className="mv-cli" />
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
                  <RawSelect className="mv-sel" aria-label="Período" onChange={onPer}>
                    {(pers ?? []).map((c: any, i: number) => (
                      <option key={i} value={c?.v} data-sel={c?.sel || undefined}>
                        {c?.name}
                      </option>
                    ))}
                  </RawSelect>
                  <RawSelect className="mv-sel" aria-label="Cliente" onChange={onClient}>
                    {(clients ?? []).map((c: any, i268: number) => (
                      <option key={i268} value={c?.v} data-sel={c?.sel || undefined}>
                        {c?.name}
                      </option>
                    ))}
                  </RawSelect>
                  <RawSelect className="mv-sel" aria-label="Cuenta" onChange={onAcct}>
                    {(accts ?? []).map((c: any, i269: number) => (
                      <option key={i269} value={c?.v} data-sel={c?.sel || undefined}>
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
          {hasBosque ? (
            <div className="mv-bosque" role="group" aria-label="Movimientos por cliente">
              {(bosque ?? []).map((c: any) => (
                <button key={c?.id} className="mv-cl" type="button" onClick={c?.pick} title={`Ver solo ${c?.nombre}`}>
                  <b>{c?.nombre}</b>
                  <span>
                    {c?.n} · {c?.neto}
                  </span>
                  <span className="s">
                    <i className={`sq ${c?.alert ? 'resp' : 'ok'}`} />
                    {c?.sub}
                  </span>
                </button>
              ))}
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
                {(ht?.sels ?? []).map((fl: any, i270: number) => (
                  <label key={i270} className="hx-f">
                    <span>{fl?.label}</span>
                    <RawSelect className="input" onChange={fl?.on}>
                      {(fl?.opts ?? []).map((o: any, i271: number) => (
                        <option key={i271} value={o?.v} data-sel={o?.sel || undefined}>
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
                      {(ht?.cols ?? []).map((c: any, i272: number) => (
                        <div key={i272} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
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
                    {(ht?.rows ?? []).map((r: any, i273: number) => (
                      <div key={i273} className={`hx-r ${r?.cls ?? ''}`} role="row">
                        {(r?.c ?? []).map((c: any, i274: number) => (
                          <div key={i274} className={c?.cls} role="cell">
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
                    {(ht?.sizes ?? []).map((o: any, i275: number) => (
                      <option key={i275} value={o?.v} data-sel={o?.sel || undefined}>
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
          {sinVista ? <div className="mv-empty">{sinVista}</div> : null}{' '}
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
                      <b>Por liquidar</b>: operado; liquida después del corte.
                    </span>
                  </li>
                  <li>
                    <i className="sq dif" />
                    <span>
                      <b>Grande</b>: sobre el umbral de la firma ({umbralTxt}), firma otra persona. Es
                      solo informativo.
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
                {(types ?? []).map((t: any, i276: number) => (
                  <button
                    key={i276}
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
                    <span className="n">Monto</span>
                    <span>Mon.</span>
                    <span>Estado</span>
                  </div>{' '}
                  {(groups ?? []).map((g: any, i277: number) => (
                    <Fragment key={i277}>
                      <div className="mv-dh">
                        {g?.day}
                        {' · '}
                        {g?.n}
                        {g?.net}
                      </div>{' '}
                      {(g?.rows ?? []).map((r: any, i278: number) => (
                        <button
                          key={r?.clave_ ?? i278}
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
                                {r?.bigLbl}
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
                  <span className="pg-meta">{rangeShort}</span>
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
                  {(fl?.rows ?? []).map((w: any, i279: number) => (
                    <div key={i279} className={`wf-row ${w?.cls ?? ''}`}>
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
                <h2 style={{ margin: '0', font: '500 16px/1.5 var(--font-sans)' }}>{fl?.prox?.titulo}</h2>{' '}
                <div className="mv-ev">
                  {(fl?.prox?.filas ?? []).map((e: any, i: number) => (
                    <Fragment key={i}>
                      <span className="d">{e?.d}</span>
                      <span>{e?.t}</span>
                      <span className={`v ${e?.neg ? 'neg' : ''}`}>{e?.v}</span>
                    </Fragment>
                  ))}
                </div>{' '}
                <span className="mini">{fl?.prox?.nota}</span>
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
                {sel?.hecho ? (
                  <div className="mv-hecho" role="status">
                    <span className={`chip ${sel?.chip ?? ''}`}>{sel?.hecho}</span>
                    <span className="mini">por {sel?.hechoQuien}</span>
                    <button className="btn btn-ghost" type="button" onClick={undoDecision}>
                      Volver a como venía
                    </button>
                  </div>
                ) : null}
                {sel?.isUncl && !asking ? (
                  <div className="dr-acts">
                    <button className="btn btn-accent" type="button" onClick={register}>
                      Registrar
                    </button>
                    <button className="btn btn-secondary" type="button" onClick={askCli}>
                      Preguntar al cliente
                    </button>
                  </div>
                ) : null}
                {sel?.isOpen && !asking ? (
                  <div className="dr-acts">
                    <button className="btn btn-accent" type="button" onClick={askCus}>
                      Preguntar al custodio
                    </button>
                    <button className="btn btn-secondary" type="button" onClick={markPend}>
                      Marcar por liquidar
                    </button>
                  </div>
                ) : null}
                {asking ? (
                  <div className="mv-ask">
                    <label htmlFor="mvAsk">{askTo}</label>
                    <textarea id="mvAsk" className="input" rows={4} value={askTxt} onChange={onAskTxt} />
                    {askErr ? <span className="mv-err">{askErr}</span> : null}
                    <div className="dr-acts">
                      <button className="btn btn-accent" type="button" disabled={askOff} onClick={sendAsk}>
                        Enviar pregunta
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={cancelAsk}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}
                {sel?.isQ ? (
                  <div className="dr-acts">
                    {sel?.noRec ? (
                      <button className="btn btn-accent" type="button" onClick={remind}>
                        Recordar a la firma
                      </button>
                    ) : (
                      <span className="chip c-wait">{sel?.recTxt}</span>
                    )}
                    <a className="btn btn-secondary" href="/bpo/main">
                      Ver la pregunta
                    </a>
                  </div>
                ) : null}
                {sel?.isPend ? (
                  <div className="dr-acts">
                    {sel?.noAvi ? (
                      <button className="btn btn-accent" type="button" onClick={notify}>
                        Avisarme si no llega
                      </button>
                    ) : (
                      <span className="chip c-pend">{sel?.aviTxt}</span>
                    )}
                    <a className="btn btn-secondary" href="/bpo/cartola360">
                      Ver en la cartola
                    </a>
                  </div>
                ) : null}
                {sel?.isDone ? (
                  <div className="dr-acts">
                    <a className="btn btn-secondary" href="/bpo/activos">
                      Abrir el activo
                    </a>
                    <a className="btn btn-ghost" href="/bpo/cartola360">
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
                  {sel?.glosa ? (
                    <>
                      <span>Glosa de la cartola</span>
                      <span className="v">{sel?.glosa}</span>
                    </>
                  ) : null}
                  <span>Cantidad × precio</span>
                  <span className="v">
                    {sel?.qty}
                    {' × '}
                    {sel?.px}
                  </span>
                  <span>Monto</span>
                  <span className="v">
                    {sel?.amt}
                    {' '}
                    {sel?.ccy}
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
                        {(clsOpts ?? []).map((o: any, i280: number) => (
                          <option key={i280} value={o?.v} data-sel={o?.sel || undefined}>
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
                      Supera los {sel?.umbral} del umbral de la firma: la registra una persona y la firma
                      otra. No es un error.
                    </span>
                  </div>
                ) : null}{' '}
                <span className="mini">Todo registro queda en la bitácora con autor y fecha.</span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
