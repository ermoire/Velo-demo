// Origen: Gerencial.dc.html (2 · Head del BPO · Monitor de la operación)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Gerencial.logica.ts
import { useDC } from '@/comp/dc'
import { barraBpo } from '@/datos/vistas-bpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Gerencial.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Gerencial.css?inline'
import ImportCartola from './Cartola'
import { Fragment, useMemo } from 'react'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import EstadoAccion from '@/comp/EstadoAccion'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { ASIGNACIONES_COLA, DECISIONES_COLA, useAhora, useMapa } from '@/comp/sesion'
import { CARTERAS_REASIGNADAS } from './Gerencial.datos'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Gerencial(props: any) {
  const b = barraBpo()
  const [elegido, elegir] = useClienteBpo()
  const firmas = useMemo(() => firmasVisibles(elegido), [elegido])
  const decisiones = useMapa(DECISIONES_COLA)
  const asignaciones = useMapa(ASIGNACIONES_COLA)
  const carteras = useMapa(CARTERAS_REASIGNADAS)
  const sesion = useMemo(() => ({ decisiones, asignaciones, familias: carteras }), [decisiones, asignaciones, carteras])
  const ahora = useAhora()
  const dc_ = useDC(Component, { ...props, firmas, elegirCliente: elegir, sesion, carteras, ahora })
  const {
    bosque,
    itAct,
    esAct,
    rc,
    flowCliHead,
    ampFiles,
    hasNba,
    nCartsAll,
    nba,
    txt,
    ampItems,
    ampItemsN,
    back,
    canBack,
    cartId,
    carts,
    cartsAll,
    cd,
    cl,
    clearF,
    cliNote,
    clis,
    close,
    cn,
    crumbs,
    cust,
    drCls,
    es,
    esCart,
    escs,
    exportFlow,
    fCcy,
    fCli,
    fCus,
    fGl,
    fNote,
    fd,
    flowCols,
    flowHead,
    flowName,
    flowRows,
    full,
    fullLbl,
    hAfter,
    hasF,
    hd,
    isAmp,
    isCart,
    isCli,
    isCon,
    isConc,
    isEsc,
    isFile,
    isItem,
    isNode,
    isPrecio,
    it,
    itCart,
    jt,
    kpis,
    nCli,
    nReg,
    nbaCart,
    nbaGo,
    nd,
    nodes,
    notCart,
    notConc,
    notFull,
    ntabs,
    open,
    openAmp,
    setCcy,
    setCli,
    setCus,
    setGl,
    team,
    tl,
    toCartView,
    toggleFull,
    types,
    vCart,
    vCli,
    vCust,
    vFlow,
    views,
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
              <div className="vk-list" style={{ '--y0': '67px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a className="vk-r" href="/bpo/main" data-i="0" data-n="1" style={{ '--i': '0' }}>
                  <span className="vk-l">Mi día</span>
                  <span className="vk-s">
                    <b>{b.sinCuadrar}</b>
                    {' sin cuadrar'}
                  </span>
                </a>
                <a
                  className="vk-r cur"
                  href="/bpo/gerencial"
                  aria-current="page"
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
            {'Equipo › '}
            <b>Monitor de la operación</b>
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
                aria-label={`${b.head.nombre} · ${b.head.funcion} · menú de tu cuenta`}
              >
                <span className="gm">{b.head.iniciales}</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>{b.head.nombre} · {b.head.funcion}</b>
                  </span>
                  <span className="gp-d">
                    Supervisas toda la operación y decides lo escalado.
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
              <h1>Monitor de la operación</h1>{' '}
              <div className="pg-meta">
                {txt.encabezado}
              </div>
            </div>{' '}
            <a className="btn btn-secondary tk-sm" href="/bpo/flujo">
              Abrir flujo y conciliación
            </a>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt" />{' '}
          <p className="ed-sum">
            {txt.titular}
            <small>No se actualiza solo; refleja el corte indicado arriba.</small>
          </p>{' '}
          <div className="fl-fl" role="group" aria-label="Filtros">
            <SelectorClienteBpo />
            <select className="mv-sel" aria-label="Familia" value={fCli} onChange={setCli}>
              <option value="all">Todas las familias</option>
              {(txt.familias ?? []).map((g: any) => (
                <optgroup key={g.firma} label={g.firma}>
                  {(g.familias ?? []).map((f: any) => (
                    <option key={f.id} value={f.id}>
                      {f.nombre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <select className="mv-sel" aria-label="Custodio" value={fCus} onChange={setCus}>
              <option value="all">Todos los custodios</option>
              {(txt.custodios ?? []).map((c: any) => (
                <option key={c.id} value={c.nombre}>
                  {c.nombre}
                </option>
              ))}
            </select>
            {hasF ? (
              <button className="mv-pill" type="button" onClick={clearF}>
                Quitar filtros
              </button>
            ) : null}
            <span className="mini">{fNote}</span>
          </div>{' '}
          <section className="eq-sec mo-bosque" aria-label="Clientes del BPO">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  {bosque?.varias ? 'Clientes del BPO' : 'Cliente del BPO'}
                </h2>
                <p className="eq-lead">{bosque?.lead}</p>
              </div>
              {bosque?.una ? (
                <button className="btn btn-ghost" type="button" onClick={bosque?.verTodos}>
                  Ver los 4 clientes
                </button>
              ) : null}
            </div>
            <div className="mo-firmas" role="group" aria-label="Firmas que atiende el BPO">
              {(bosque?.tiles ?? []).map((t: any) => (
                <button key={t.id} className="eq-t mo-firma" type="button" onClick={t.pick} aria-pressed={bosque?.una}>
                  <span className="k">
                    <i className={`sq ${t.sq}`} />
                    {t.nombre}
                  </span>
                  <span className="mo-f-t">{t.tipo} · {t.familias}</span>
                  <span className="v">
                    {t.cuadran} <small className="muted" style={{ fontSize: '13px' }}>cuentas cuadran</small>
                  </span>
                  <span className="s">
                    {t.estado} · {t.abiertos}
                    {t.porAprobar > 0 ? ` · ${t.porAprobar} por aprobar` : ''}
                  </span>
                  <span className="mo-f-p">
                    Patrimonio al corte <b>{t.patrimonio}</b> · conciliado {t.avance}
                  </span>
                </button>
              ))}
            </div>
            {bosque?.varias ? (
              <p className="tk-note">
                {'Total: '}
                {bosque?.total?.familias} · {bosque?.total?.cuentas} · {bosque?.total?.patrimonio} · {bosque?.total?.abiertos}. Patrimonio en pesos más dólares al dólar observado del corte de cada firma.
              </p>
            ) : null}
          </section>{' '}
          <div className="ed-tiles t5" role="group" aria-label="Cómo va el día">
            {(kpis ?? []).map((k: any, i198: number) => (
              <button
                key={i198}
                className="eq-t"
                type="button"
                aria-pressed={k?.on}
                onClick={k?.pick}
              >
                <span className="k">{k?.k}</span>
                <span className="v">
                  {k?.v}{' '}
                  <small className="muted" style={{ fontSize: '14px' }}>
                    {k?.u}
                  </small>
                </span>
                <span className="s">{k?.s}</span>
              </button>
            ))}
          </div>{' '}
          <section className="eq-sec" aria-label="Tu siguiente mejor acción">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Tu siguiente mejor acción
                </h2>
                <p className="eq-lead">
                  Propuesta de varenne sobre el dato del corte ({txt.corte}). Lo escalado a ti va primero.
                </p>
              </div>
            </div>{' '}
            <div className="ed-two">
              <div className="ed-nba">
                {hasNba ? (
                  <>
                    <div className="top">
                      <span className="chip st-warn">Espera tu aprobación</span>
                      <span className="mini">{nba?.from}</span>
                    </div>{' '}
                    <h3>{nba?.title}</h3> <p>{nba?.que}</p>{' '}
                    <div className="vwhy">
                      <span>{nba?.ago}</span>
                      <span>Propuesta: {nba?.hip}</span>
                    </div>{' '}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button className="btn btn-accent tk-sm" type="button" onClick={nbaGo}>
                        Decidir ahora
                      </button>
                      <button className="btn btn-secondary tk-sm" type="button" onClick={nbaCart}>
                        Ver la cartola
                      </button>
                    </div>
                  </>
                ) : (
                  <p>No hay ítems esperando tu aprobación en el corte.</p>
                )}
              </div>{' '}
              <div className="ed-side ed-later" aria-label="Después">
                <span className="mini" style={{ paddingBottom: '8px' }}>
                  Después
                </span>{' '}
                {(hAfter ?? []).map((a: any, i199: number) => (
                  <button key={i199} type="button" onClick={a?.go}>
                    <span className="vnum">{a?.n}</span>
                    <span>
                      <span>{a?.t}</span>
                      <span className="sub">{a?.s}</span>
                    </span>
                    <span className="mn-go">Abrir</span>
                  </button>
                ))}
              </div>
            </div>
          </section>{' '}
          <section className="eq-sec" aria-label="Cuentas prioritarias de la operación">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Cuentas prioritarias de la operación
                </h2>
                <p className="eq-lead">
                  Las seis que no cuadran o siguen sin evaluar. Clic abre la cartola en el panel; el resto está en el motor de ingesta, vista Por cuenta.
                </p>
              </div>{' '}
              <button className="btn btn-ghost" type="button" onClick={toCartView}>
                Ver las {nCartsAll}
              </button>
            </div>{' '}
            <div className="vk-w" data-vk-w="mo-cart">
              <div className="vk-tt" data-vk-for="mo-cart" />{' '}
              <div
                className="eqt"
                style={{
                  '--cols': '48px minmax(0,1.5fr) 120px minmax(0,1.4fr) 130px 96px 120px',
                  '--w': '1000px',
                }}
                role="table"
                aria-label="Cuentas prioritarias de la operación"
                data-vk="mo-cart"
                data-vk-name="Cuentas prioritarias de la operación"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">#</span>
                  <span role="columnheader">Cartola</span>
                  <span role="columnheader">Flujo</span>
                  <span role="columnheader">Justificaciones</span>
                  <span role="columnheader" className="n">
                    Queda
                  </span>
                  <span role="columnheader">Vence</span>
                  <span role="columnheader">Responsable</span>
                </div>{' '}
                {(carts ?? []).map((r: any, i200: number) => (
                  <button
                    key={i200}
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
                      <span className="vpipe" role="img" aria-label="Flujo de la cartola">
                        {(r?.pipe ?? []).map((d: any, i201: number) => (
                          <i key={i201} className={d} />
                        ))}
                      </span>
                    </span>{' '}
                    <span className="muted" style={{ whiteSpace: 'normal' }}>
                      {r?.j}
                    </span>{' '}
                    <span className="n">{r?.q}</span> <span className={r?.vCls}>{r?.v}</span>{' '}
                    <span>{r?.who}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>{' '}
          <section className="eq-sec" aria-label="Justificaciones abiertas por tipo">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Justificaciones abiertas por tipo
                </h2>
                <p className="eq-lead">
                  Toda la operación. Sin dueño: nadie la tomó y no hay propuesta de varenne.
                </p>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="mo-jt">
              <div className="vk-tt" data-vk-for="mo-jt" />{' '}
              <div
                className="eqt dense"
                style={{ '--cols': 'minmax(0,1.6fr) repeat(4,minmax(0,1fr))', '--w': '760px' }}
                role="table"
                aria-label="Justificaciones abiertas por tipo"
                data-vk="mo-jt"
                data-vk-name="Justificaciones abiertas por tipo"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">Tipo</span>
                  <span role="columnheader" className="n">
                    Total
                  </span>
                  <span role="columnheader" className="n">
                    Propuestas
                  </span>
                  <span role="columnheader" className="n">
                    En curso
                  </span>
                  <span role="columnheader" className="n">
                    Sin dueño
                  </span>
                </div>{' '}
                {(jt ?? []).map((j: any, i202: number) => (
                  <div key={i202} className="eqr" role="row">
                    <span>{j?.t}</span>
                    <span className="n">{j?.n}</span>
                    <span className="n">{j?.p}</span>
                    <span className="n">{j?.c}</span>
                    <span className={`n ${j?.xCls ?? ''}`}>{j?.x}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>{' '}
          <section className="eq-sec" id="motor" aria-label="Motor de ingesta de hoy">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Motor de ingesta de hoy
                </h2>
                <p className="eq-lead">
                  Toda la operación. Clic en una etapa abre el detalle por cliente y sus registros
                  en el panel al 75 %. Recepción, procesamiento y conciliación se controlan por
                  separado.
                </p>
              </div>{' '}
              <div className="seg" role="group" aria-label="Vista del motor">
                {(views ?? []).map((v: any, i203: number) => (
                  <button key={i203} type="button" aria-pressed={v?.on} onClick={v?.pick}>
                    {v?.lbl}
                  </button>
                ))}
              </div>
            </div>{' '}
            {vFlow ? (
              <>
                <div className="fl-tabrow">
                  <div className="tabs" role="tablist" aria-label="Flujos de información">
                    {(types ?? []).map((t: any, i204: number) => (
                      <button
                        key={i204}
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
                  </div>{' '}
                  <div
                    style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <button className="btn btn-secondary tk-sm" type="button" onClick={openAmp}>
                      Vista ampliada
                    </button>
                    <button className="btn btn-secondary tk-sm" type="button" onClick={exportFlow}>
                      Exportar flujo completo · Excel
                    </button>{' '}
                    <a className="btn btn-ghost" href="/bpo/flujo">
                      Ver en Flujo de ingesta
                    </a>
                  </div>
                </div>{' '}
                {notConc ? (
                  <>
                    {isPrecio ? (
                      <div className="vnote">
                        Los precios son comunes a todos los clientes y custodios: el filtro Cliente
                        no los reduce.
                      </div>
                    ) : null}{' '}
                    <div className="vnodes" role="group" aria-label="Etapas del flujo">
                      {(nodes ?? []).map((s: any, i205: number) => (
                        <button
                          key={i205}
                          className="vnode"
                          type="button"
                          aria-pressed={s?.sel}
                          onClick={s?.pick}
                        >
                          <span className="k">
                            <i className={`sq ${s?.sq ?? ''}`} />
                            {s?.k}
                          </span>
                          <span className="v">
                            {s?.v}{' '}
                            <small>
                              {'/ '}
                              {s?.b}
                            </small>
                          </span>
                          <span>
                            <span className={`chip st-${s?.cls ?? ''}`}>{s?.st}</span>
                          </span>
                          <span className="s">{s?.sub}</span>
                          <span className="vbar-t" role="img" aria-label={`Avance ${s?.w ?? ''}`}>
                            <i className={s?.barCls} style={{ width: s?.w }} />
                          </span>
                        </button>
                      ))}
                    </div>{' '}
                    <div className="vk-w" data-vk-w="mo-flow">
                      <div className="vk-tt" data-vk-for="mo-flow" />{' '}
                      <div
                        className="eqt dense"
                        style={{ '--cols': `minmax(0,1.3fr) ${flowCols ?? ''}`, '--w': '1100px' }}
                        role="table"
                        aria-label="Flujo por cliente"
                        data-vk="mo-flow"
                        data-vk-name={flowName}
                        data-vk-h=".eqh"
                        data-vk-r=".eqr"
                      >
                        <div className="eqh" role="row">
                          <span role="columnheader">{flowCliHead}</span>
                          {(flowHead ?? []).map((h: any, i206: number) => (
                            <span key={i206} role="columnheader">
                              {h}
                            </span>
                          ))}
                        </div>{' '}
                        {(flowRows ?? []).map((r: any, i207: number) => (
                          <button
                            key={i207}
                            className="eqr"
                            type="button"
                            role="row"
                            onClick={r?.pick}
                          >
                            <span>
                              <span className="cm">{r?.n}</span>
                              <span className="sub">{r?.an}</span>
                            </span>
                            {(r?.cells ?? []).map((c: any, i208: number) => (
                              <span key={i208}>
                                <span className="pdt">
                                  <i className={`sq ${c?.sq ?? ''}`} />
                                  {c?.v}
                                </span>
                                <span className="sub">{c?.st}</span>
                              </span>
                            ))}
                          </button>
                        ))}
                      </div>
                    </div>{' '}
                    <p className="tk-note">
                      El menú Exportar de la tabla ofrece la vista actual, las filas seleccionadas y
                      el flujo completo con una hoja por etapa.
                    </p>
                  </>
                ) : null}{' '}
                {isConc ? (
                  <>
                    <div className="vtile3">
                      <div className="eq-t">
                        <span className="k">
                          <i className="sq ok" />
                          Cuadradas · corte
                        </span>
                        <span className="v">{cn?.nC}</span>
                        <span className="s">dentro de la tolerancia del contrato</span>
                      </div>{' '}
                      <div className="eq-t">
                        <span className="k">
                          <i className="sq proc" />
                          Con ajuste · corte
                        </span>
                        <span className="v">{cn?.nJ}</span>
                        <span className="s">cuadran tras un ajuste del equipo</span>
                      </div>{' '}
                      <div className="eq-t">
                        <span className="k">
                          <i className="sq err" />
                          Sin cuadrar o sin evaluar
                        </span>
                        <span className="v">{cn?.nBlk}</span>
                        <span className="s">se ven en el control, nunca como resultado</span>
                      </div>
                    </div>{' '}
                    <section className="cn-ctl" aria-label="Control del proceso de conciliación">
                      <div>
                        <div className="card-t">Control del proceso · corte {txt.corte}</div>
                        <div className="card-s">
                          Lo que impide declarar finalizada la conciliación de hoy: un archivo que
                          falta o una diferencia sin causa sustentada. No se completa con saldo cero
                          ni con una glosa inventada.
                        </div>
                      </div>{' '}
                      {(cn?.ctl ?? []).map((d: any, i209: number) => (
                        <div key={i209} className="fl-dep cn-dep">
                          <div>
                            <b>{d?.name}</b>
                            <span className="sub" style={{ display: 'block' }}>
                              {d?.cli}
                            </span>
                          </div>
                          <span className="muted" style={{ whiteSpace: 'normal' }}>
                            {d?.why}
                          </span>
                          <div
                            style={{
                              display: 'flex',
                              gap: '8px',
                              alignItems: 'center',
                              justifyContent: 'flex-end',
                              flexWrap: 'wrap',
                            }}
                          >
                            <span className={`chip ${d?.cls ?? ''}`}>{d?.lbl}</span>
                            <button
                              className="btn btn-secondary tk-sm"
                              type="button"
                              onClick={d?.go}
                            >
                              {d?.goLbl}
                            </button>
                            <a className="btn btn-ghost tk-sm" href={d?.conc}>
                              Abrir en Conciliación
                            </a>
                          </div>
                        </div>
                      ))}
                    </section>{' '}
                    <section className="cn-sec" aria-label="Resultado por cuenta">
                      <div className="card-h">
                        <div>
                          <div className="card-t">
                            Resultado por cuenta · corte {txt.corte}
                          </div>
                          <div className="card-s">{cn?.sub}</div>
                        </div>{' '}
                        <div className="fl-fl" role="group" aria-label="Resultado y glosa">
                          <select
                            className="mv-sel"
                            aria-label="Moneda"
                            value={fCcy}
                            onChange={setCcy}
                          >
                            <option value="all">Todas las monedas</option>
                            <option value="CLP">CLP</option>
                            <option value="USD">USD</option>
                            </select>
                          <select
                            className="mv-sel"
                            aria-label="Resultado"
                            value={fGl}
                            onChange={setGl}
                          >
                            <option value="all">Todos los resultados</option>
                            <option value="C">Cuadra</option>
                            <option value="J">Cuadra con ajuste</option>
                          </select>
                          {(cn?.pills ?? []).map((p: any, i210: number) => (
                            <button
                              key={i210}
                              className="mv-pill"
                              type="button"
                              aria-pressed={p?.on}
                              onClick={p?.pick}
                            >
                              {p?.lbl} <b>{p?.n}</b>
                            </button>
                          ))}
                        </div>
                      </div>{' '}
                      <div className="vk-w" data-vk-w="mo-con">
                        <div className="vk-tt" data-vk-for="mo-con" />{' '}
                        <div
                          className="eqt dense"
                          style={{
                            '--cols':
                              '36px 150px 150px 130px minmax(0,1.3fr) 70px 130px 120px minmax(0,1.4fr) 150px 110px',
                            '--w': '1300px',
                          }}
                          role="table"
                          aria-label="Resultado por cuenta"
                          data-vk="mo-con"
                          data-vk-name="Conciliación · resultado por cuenta"
                          data-vk-h=".eqh"
                          data-vk-r=".eqr"
                          data-vk-sel="1"
                        >
                          <div className="eqh" role="row">
                            <span role="columnheader">
                              <button
                                className="cn-cb"
                                type="button"
                                role="checkbox"
                                aria-checked={cn?.allChk}
                                aria-label="Seleccionar todo lo visible"
                                onClick={cn?.toggleAll}
                              >
                                <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                                  <path d="M2 6.5l2.5 2.5L10 3.5" />
                                </svg>
                                <svg className="mx" viewBox="0 0 12 12" aria-hidden="true">
                                  <path d="M3 6h6" />
                                </svg>
                              </button>
                            </span>
                            <span role="columnheader">Resultado</span>
                            <span role="columnheader">Cliente</span>
                            <span role="columnheader">Custodio</span>
                            <span role="columnheader">Portafolio y cuenta</span>
                            <span role="columnheader">Moneda</span>
                            <span role="columnheader" className="n">
                              Diferencia
                            </span>
                            <span role="columnheader" className="n">
                              Tolerancia
                            </span>
                            <span role="columnheader">Glosa</span>
                            <span role="columnheader">Etapa y dato</span>
                            <span role="columnheader">Detalle</span>
                          </div>{' '}
                          {(cn?.rows ?? []).map((r: any, i211: number) => (
                            <div
                              key={i211}
                              className={`eqr ${r?.selCls ?? ''}`}
                              role="row"
                              aria-selected={r?.selStr}
                            >
                              <span>
                                <button
                                  className="cn-cb"
                                  type="button"
                                  role="checkbox"
                                  aria-checked={r?.selStr}
                                  aria-label={`Seleccionar ${r?.asset ?? ''}`}
                                  onClick={r?.toggle}
                                >
                                  <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                                    <path d="M2 6.5l2.5 2.5L10 3.5" />
                                  </svg>
                                </button>
                              </span>
                              <span>
                                <span className={`cn-tag ${r?.tag ?? ''}`}>{r?.res}</span>
                              </span>{' '}
                              <span>{r?.cli}</span>
                              <span>{r?.cus}</span>
                              <span>
                                <span>{r?.acc}</span>
                                <span className="sub">{r?.port}</span>
                              </span>{' '}
                              <span>{r?.ccy}</span>
                              <span className={`n ${r?.dmCls ?? ''}`}>{r?.dm}</span>
                              <span className="n">{r?.tol}</span>
                              <span style={{ whiteSpace: 'normal' }}>
                                <span className="sub" style={{ whiteSpace: 'normal' }}>
                                  {r?.g}
                                </span>
                              </span>{' '}
                              <span>
                                <span>{r?.etapa}</span>
                                <span className="sub">{r?.estadoDato}</span>
                              </span>{' '}
                              <span>
                                <button className="btn btn-ghost" type="button" onClick={r?.open}>
                                  Ver detalle
                                </button>
                              </span>
                            </div>
                          ))}{' '}
                          {cn?.none ? (
                            <div className="fl-none2">
                              <span>Ninguna cuenta cumple los filtros.</span>
                              <button
                                className="btn btn-secondary tk-sm"
                                type="button"
                                onClick={clearF}
                              >
                                Quitar filtros
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>{' '}
                      <p className="tk-note">
                        Una cuenta cuadra o no cuadra contra la cartola del custodio; lo que no cuadra o no se evaluó queda en el control del proceso y nunca se completa con cero. El saldo de caja de cada lado sale de la cartola del custodio y del libro al corte. Tolerancias del contrato.
                      </p>
                    </section>
                  </>
                ) : null}
              </>
            ) : null}{' '}
            {vCli ? (
              <>
                <div className="vk-w" data-vk-w="mo-cli">
                  <div className="vk-tt" data-vk-for="mo-cli" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols': 'minmax(0,1.4fr) repeat(4,minmax(0,1fr)) 100px 130px',
                      '--w': '1060px',
                    }}
                    role="table"
                    aria-label="Por cliente"
                    data-vk="mo-cli"
                    data-vk-name="Motor de ingesta · por cliente"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Cliente</span>
                      <span role="columnheader">Movimientos</span>
                      <span role="columnheader">Saldos y posiciones</span>
                      <span role="columnheader">Precios</span>
                      <span role="columnheader">Equivalencias</span>
                      <span role="columnheader" className="n">
                        Cuadran
                      </span>
                      <span role="columnheader">Estado</span>
                    </div>{' '}
                    {(clis ?? []).map((r: any, i212: number) => (
                      <button
                        key={i212}
                        className={`eqr ${r?.selCls ?? ''}`}
                        type="button"
                        role="row"
                        onClick={r?.pick}
                      >
                        <span>
                          <span className="cm">{r?.n}</span>
                          <span className="sub">
                            {r?.an}
                            {' · '}
                            {r?.p}
                            {' portafolios'}
                          </span>
                        </span>{' '}
                        <span className="pdt">
                          <i className={`sq ${r?.mSq ?? ''}`} />
                          {r?.m}
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.sSq ?? ''}`} />
                          {r?.s}
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.pSq ?? ''}`} />
                          {r?.pr}
                        </span>
                        <span className="pdt">
                          <i className={`sq ${r?.eSq ?? ''}`} />
                          {r?.e}
                        </span>{' '}
                        <span className="n">{r?.d0}</span>
                        <span>
                          <span className={`chip ${r?.chip ?? ''}`}>{r?.st}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  {cliNote}
                  {' · Clic en un cliente abre su flujo, sus archivos y sus casos.'}
                </p>
              </>
            ) : null}{' '}
            {vCart ? (
              <>
                <div className="vk-w" data-vk-w="mo-cart52">
                  <div className="vk-tt" data-vk-for="mo-cart52" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols': '48px minmax(0,1.5fr) 120px minmax(0,1.4fr) 130px 96px 120px',
                      '--w': '1000px',
                    }}
                    role="table"
                    aria-label="Por cartola"
                    data-vk="mo-cart52"
                    data-vk-name="Motor de ingesta · por cartola"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">#</span>
                      <span role="columnheader">Cartola</span>
                      <span role="columnheader">Flujo</span>
                      <span role="columnheader">Justificaciones</span>
                      <span role="columnheader" className="n">
                        Queda
                      </span>
                      <span role="columnheader">Vence</span>
                      <span role="columnheader">Responsable</span>
                    </div>{' '}
                    {(cartsAll ?? []).map((r: any, i213: number) => (
                      <button
                        key={i213}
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
                          <span className="vpipe" role="img" aria-label="Flujo de la cartola">
                            {(r?.pipe ?? []).map((d: any, i214: number) => (
                              <i key={i214} className={d} />
                            ))}
                          </span>
                        </span>{' '}
                        <span className="muted" style={{ whiteSpace: 'normal' }}>
                          {r?.j}
                        </span>
                        <span className="n">{r?.q}</span>
                        <span className={r?.vCls}>{r?.v}</span>
                        <span>{r?.who}</span>
                      </button>
                    ))}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  {nCartsAll} cuentas del corte, primero las que no cuadran.
                </p>
              </>
            ) : null}{' '}
            {vCust ? (
              <>
                <div className="vk-w" data-vk-w="mo-cust">
                  <div className="vk-tt" data-vk-for="mo-cust" />{' '}
                  <div
                    className="eqt dense"
                    style={{ '--cols': '130px 170px repeat(5,minmax(0,1fr))', '--w': '1080px' }}
                    role="table"
                    aria-label="Por custodio"
                    data-vk="mo-cust"
                    data-vk-name="Motor de ingesta · por custodio"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Custodio</span>
                      <span role="columnheader">Tipo de dato</span>
                      <span role="columnheader">Recepción</span>
                      <span role="columnheader">Validación</span>
                      <span role="columnheader">Carga</span>
                      <span role="columnheader">Saldo esperado</span>
                      <span role="columnheader">Liberado</span>
                    </div>{' '}
                    {(cust ?? []).map((r: any, i215: number) => (
                      <div key={i215} className="eqr" role="row">
                        <span style={{ fontWeight: '500' }}>{r?.c}</span>
                        <span className="muted">{r?.t}</span>
                        {(r?.x ?? []).map((x: any, i216: number) => (
                          <span key={i216}>
                            <span className={`chip ${x?.chip ?? ''}`}>{x?.t}</span>
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  4 custodios y 1 fuente de precios · 46 archivos esperados hoy.
                </p>
              </>
            ) : null}
          </section>{' '}
          <section className="fl-hero" aria-label="Línea de tiempo del día">
            <div className="fl-hh">
              <div>
                <div className="fl-ht">Línea de tiempo del día</div>
                <div className="fl-hs">{tl?.sub}</div>
              </div>{' '}
              <div className="fl-hc">
                <div className="fl-day" role="group" aria-label="Cambiar de día">
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Día anterior"
                    disabled={tl?.prevOff}
                    onClick={tl?.prev}
                  >
                    <svg className="pc-ic">
                      <use href="#m-izq" />
                    </svg>
                  </button>
                  <b>{tl?.day}</b>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Día siguiente"
                    disabled={tl?.nextOff}
                    onClick={tl?.next}
                  >
                    <svg className="pc-ic">
                      <use href="#m-der" />
                    </svg>
                  </button>
                </div>{' '}
                <div className="seg" role="group" aria-label="Qué mostrar en la línea de tiempo">
                  <button type="button" aria-pressed={tl?.vRec} onClick={tl?.goRec}>
                    Recepción esperada
                  </button>
                  <button type="button" aria-pressed={tl?.vEx} onClick={tl?.goEx}>
                    Ejecución real
                  </button>
                </div>
              </div>
            </div>{' '}
            <div className="fl-g fl-ax">
              <small>Archivo esperado</small>
              <div className="fl-axt">
                {(tl?.hours ?? []).map((h: any, i217: number) => (
                  <i key={i217} style={{ left: `${h?.x ?? ''}%` }}>
                    {h?.t}
                  </i>
                ))}
                {tl?.isEx ? (
                  <span className="fl-axx">
                    Hora de llegada y etapas, en minutos desde la recepción
                  </span>
                ) : null}
              </div>
              <small className="fl-stc">{tl?.stateHead}</small>
            </div>{' '}
            <div className="fl-lanes">
              {tl?.showNow ? (
                <div className="fl-nw" aria-hidden="true">
                  <i style={{ left: `${tl?.nowX ?? ''}%` }} data-t={tl?.nowT} />
                </div>
              ) : null}{' '}
              {(tl?.rows ?? []).map((r: any, i218: number) => (
                <div key={i218} className="fl-g fl-ln" role="row">
                  <button className="fl-lb" type="button" onClick={r?.open}>
                    <b>{r?.name}</b>
                    <span>{r?.sub}</span>
                  </button>{' '}
                  <div className={`fl-tr ${r?.trCls ?? ''}`}>
                    {tl?.isRec ? (
                      <>
                        {r?.win ? (
                          <>
                            <button
                              className="fl-bd pl"
                              type="button"
                              style={{ left: `${r?.pl?.x ?? ''}%`, width: `${r?.pl?.w ?? ''}%`, '--i': r?.i }}
                              title={r?.pl?.tip}
                              aria-label={r?.pl?.tip}
                              onClick={r?.open}
                            />
                            <button
                              className="fl-bd gr"
                              type="button"
                              style={{ left: `${r?.gr?.x ?? ''}%`, width: `${r?.gr?.w ?? ''}%`, '--i': r?.i }}
                              title={r?.gr?.tip}
                              aria-label={r?.gr?.tip}
                              onClick={r?.open}
                            />
                            <span className="fl-ct" style={{ left: `${r?.cut ?? ''}%` }} />
                          </>
                        ) : null}
                        {r?.mk?.show ? (<button
                          className={`fl-mk ${r?.mk?.cls ?? ''}`}
                          type="button"
                          style={{ left: `${r?.mk?.x ?? ''}%` }}
                          title={r?.mk?.tip}
                          aria-label={r?.mk?.tip}
                          onClick={r?.open}
                        />) : null}
                      </>
                    ) : null}{' '}
                    {tl?.isEx ? (
                      <>
                        {r?.ex?.has ? (
                          <div className="fl-ch">
                            <span className="fl-at">{r?.ex?.at}</span>
                            <div className="fl-sgs">
                              {(r?.ex?.segs ?? []).map((s: any, i219: number) => (
                                <button
                                  key={i219}
                                  className={`fl-sg ${s?.cls ?? ''}`}
                                  type="button"
                                  style={{ width: `${s?.w ?? ''}px`, '--i': s?.i }}
                                  title={s?.tip}
                                  aria-label={s?.tip}
                                  onClick={r?.open}
                                >
                                  {s?.t}
                                </button>
                              ))}
                            </div>
                            <span className={`fl-cap ${r?.ex?.capCls ?? ''}`} title={r?.ex?.capTip}>
                              {r?.ex?.cap}
                            </span>
                            <span className="fl-rt">{r?.ex?.note}</span>
                          </div>
                        ) : null}
                        {r?.ex?.none ? <div className="fl-none">{r?.ex?.note}</div> : null}
                      </>
                    ) : null}
                  </div>{' '}
                  <div className="fl-st fl-stc">
                    <span className={`chip ${r?.chipCls ?? ''}`}>{r?.chipLbl}</span>
                    <span className="sub">{r?.chipSub}</span>
                  </div>
                </div>
              ))}
            </div>{' '}
            {tl?.noRows ? (
              <div className="fl-none2">
                <span>Ningún archivo cumple los filtros.</span>
                <button className="btn btn-secondary tk-sm" type="button" onClick={clearF}>
                  Quitar filtros
                </button>
              </div>
            ) : null}{' '}
            <div className="fl-lg" aria-label="Leyenda">
              {tl?.isRec ? (
                <>
                  <span>
                    <i className="fl-sw pl" />
                    Ventana de recepción
                  </span>
                  <span>
                    <i className="fl-sw gr" />
                    Tolerancia hasta el corte
                  </span>
                  <span>
                    <i className="fl-sw ct" />
                    Hora de corte
                  </span>
                  <span><i className="fl-mk static ok" />Recibido oportunamente</span>
                  <span>
                    <i className="fl-mk static late" />
                    Recibido con retraso
                  </span>
                  <span>
                    <i className="fl-mk static after" />
                    Recibido después del corte
                  </span>
                  <span>
                    <i className="fl-mk static win" />
                    En ventana
                  </span>
                  <span>
                    <i className="fl-mk static delay" />
                    Atrasado
                  </span>
                  <span>
                    <i className="fl-mk static pend" />
                    Pendiente de ventana
                  </span>
                  <span>
                    <i className="fl-mk static miss" />
                    No recibido
                  </span>{' '}
                  {tl?.showNow ? (
                    <span>
                      <i className="fl-sw nw" />
                      Hora actual
                    </span>
                  ) : null}
                </>
              ) : null}{' '}
              {tl?.isEx ? (
                <>
                  <span>
                    <i className="fl-sw sg" />
                    Cola, lectura y validaciones, en minutos desde la recepción
                  </span>
                  <span>
                    <i className="fl-cap ok" style={{ display: 'inline-grid' }}>
                      ✓
                    </i>
                    Finalizado
                  </span>
                  <span>
                    <i className="fl-cap warn" style={{ display: 'inline-grid' }}>
                      !
                    </i>
                    Con advertencias
                  </span>
                  <span>
                    <i className="fl-cap err" style={{ display: 'inline-grid' }}>
                      ×
                    </i>
                    Con error o rechazado
                  </span>
                  <span>
                    <i className="fl-cap run" style={{ display: 'inline-grid' }}>
                      ·
                    </i>
                    En curso
                  </span>
                </>
              ) : null}
            </div>
          </section>{' '}
          <section className="eq-sec" aria-label="Archivos esperados">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  {'Archivos esperados · '}
                  {tl?.dayLong}
                </h2>
                <p className="eq-lead">
                  La recepción y el procesamiento son controles independientes: un archivo puede
                  llegar a tiempo y fallar, o llegar tarde y procesarse bien. El incumplimiento
                  queda en el historial aunque después se procese.
                </p>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="mo-files">
              <div className="vk-tt" data-vk-for="mo-files" />{' '}
              <div
                className="eqt dense"
                style={{
                  '--cols': 'minmax(0,1.4fr) minmax(0,1fr) 70px 70px 70px 76px 200px 200px 90px',
                  '--w': '1180px',
                }}
                role="table"
                aria-label="Archivos esperados"
                data-vk="mo-files"
                data-vk-name={`Archivos esperados ${tl?.dayIso ?? ''}`}
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">Archivo</span>
                  <span role="columnheader">Cliente</span>
                  <span role="columnheader" className="n">
                    Inicio
                  </span>
                  <span role="columnheader" className="n">
                    Límite
                  </span>
                  <span role="columnheader" className="n">
                    Corte
                  </span>
                  <span role="columnheader" className="n">
                    Llegó
                  </span>
                  <span role="columnheader">Recepción</span>
                  <span role="columnheader">Procesamiento</span>
                  <span role="columnheader">Versión</span>
                </div>{' '}
                {(tl?.rows ?? []).map((r: any, i220: number) => (
                  <button key={i220} className="eqr" type="button" role="row" onClick={r?.open}>
                    <span>
                      <span className="cm">{r?.name}</span>
                      <span className="sub">{r?.type}</span>
                    </span>
                    <span className="muted">{r?.cli}</span>
                    <span className="n">{r?.ini}</span>
                    <span className="n">{r?.lim}</span>
                    <span className="n">{r?.cor}</span>
                    <span className="n">{r?.arrT}</span>{' '}
                    <span>
                      <span className={`chip ${r?.chipCls ?? ''}`}>{r?.chipLbl}</span>
                    </span>
                    <span>
                      <span className={`chip ${r?.prcCls ?? ''}`}>{r?.prcLbl}</span>
                    </span>
                    <span className="mono">{r?.ver}</span>
                  </button>
                ))}
              </div>
            </div>{' '}
            <p className="tk-note">
              Horas de llegada registradas en la fuente (hora de Santiago). {tl?.vent}
            </p>
          </section>{' '}
          <div className="eq-two">
            <section className="eq-sec" aria-label="Escalados a ti">
              <div className="eq-h">
                <div>
                  <h2 className="card-t" style={{ margin: '0' }}>
                    Escalados a ti
                  </h2>
                  <p className="eq-lead">
                    Con pre-análisis de varenne. La decisión es tuya y queda registrada.
                  </p>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="mo-esc">
                <div className="vk-tt" data-vk-for="mo-esc" />{' '}
                <div
                  className="eqt"
                  style={{ '--cols': 'minmax(0,1.6fr) 130px 120px', '--w': '640px' }}
                  role="table"
                  aria-label="Escalados a ti"
                  data-vk="mo-esc"
                  data-vk-name="Escalados a ti"
                  data-vk-h=".eqh"
                  data-vk-r=".eqr"
                >
                  <div className="eqh" role="row">
                    <span role="columnheader">Caso</span>
                    <span role="columnheader">Prioridad</span>
                    <span role="columnheader">Espera</span>
                  </div>{' '}
                  {(escs ?? []).map((e: any, i221: number) => (
                    <button
                      key={i221}
                      className={`eqr ${e?.selCls ?? ''}`}
                      type="button"
                      role="row"
                      onClick={e?.pick}
                    >
                      <span>
                        <span className="cm">{e?.top}</span>
                        <span className="sub" style={{ whiteSpace: 'normal' }}>
                          {e?.bottom}
                          {' · pide '}
                          {e?.ask}
                        </span>
                      </span>
                      <span>
                        <span className={`chip ${e?.chip ?? ''}`}>{e?.prio}</span>
                      </span>
                      <span className="muted">{e?.ago}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>{' '}
            <section className="eq-sec" aria-label="Equipo hoy">
              <div className="eq-h">
                <div>
                  <h2 className="card-t" style={{ margin: '0' }}>
                    Equipo hoy
                  </h2>
                  <p className="eq-lead">Casos abiertos y cuántos esperan una aprobación.</p>
                </div>
                <button className="btn btn-ghost" type="button" onClick={rc?.toggle} aria-expanded={rc?.open}>
                  {rc?.lbl}
                </button>
              </div>{' '}
              {rc?.open ? (
                <div className="mo-form" role="group" aria-label="Reasignar cartera">
                  <select className="mv-sel" aria-label="Familia a reasignar" value={rc?.fam} onChange={rc?.setFam}>
                    <option value="">Elige la familia</option>
                    {(rc?.fams ?? []).map((g: any) => (
                      <optgroup key={g.firma} label={g.firma}>
                        {(g.familias ?? []).map((f: any) => (
                          <option key={f.id} value={f.id}>
                            {f.nombre}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <select className="mv-sel" aria-label="Persona del equipo" value={rc?.per} onChange={rc?.setPer}>
                    <option value="">Elige a quién</option>
                    {(rc?.personas ?? []).map((x: any) => (
                      <option key={x.id} value={x.id}>
                        {x.nombre}
                      </option>
                    ))}
                  </select>
                  <button className="btn btn-accent tk-sm" type="button" onClick={rc?.save}>
                    Reasignar
                  </button>
                  {rc?.err ? (
                    <span className="mo-err" role="alert">
                      {rc?.err}
                    </span>
                  ) : null}
                </div>
              ) : null}{' '}
              <div className="vk-w" data-vk-w="mo-team">
                <div className="vk-tt" data-vk-for="mo-team" />{' '}
                <div
                  className="eqt dense"
                  style={{ '--cols': 'minmax(0,1.5fr) 70px 70px minmax(0,1fr)', '--w': '560px' }}
                  role="table"
                  aria-label="Equipo hoy"
                  data-vk="mo-team"
                  data-vk-name="Equipo hoy"
                  data-vk-h=".eqh"
                  data-vk-r=".eqr"
                >
                  <div className="eqh" role="row">
                    <span role="columnheader">Persona</span>
                    <span role="columnheader" className="n">
                      Abiertos
                    </span>
                    <span role="columnheader" className="n">
                      Por aprobar
                    </span>
                    <span role="columnheader">Carga</span>
                  </div>{' '}
                  {(team ?? []).map((t: any, i222: number) => (
                    <div key={i222} className="eqr" role="row">
                      <span>
                        <span className="pdt">
                          <span className="tk-av">{t?.ini}</span>
                          {t?.n}
                        </span>
                        <span className="sub">{t?.cart}</span>
                      </span>
                      <span className="n">{t?.ab}</span>
                      <span className={`n ${t?.vCls ?? ''}`}>{t?.v}</span>
                      <span className="vbar" role="img" aria-label={t?.loadLbl}>
                        <span className="vbar-t">
                          <i className={t?.barCls} style={{ width: t?.w }} />
                        </span>
                        <b>{t?.ab}</b>
                      </span>
                    </div>
                  ))}
                </div>
              </div>{' '}
              <p className="tk-note">Carga por persona del equipo según los ítems abiertos del corte.</p>
            </section>
          </div>
        </div>{' '}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="m-izq" viewBox="0 0 20 20">
            <path d="M12 5l-5 5 5 5" />
          </symbol>
          <symbol id="m-der" viewBox="0 0 20 20">
            <path d="M8 5l5 5-5 5" />
          </symbol>
          <symbol id="m-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="m-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="m-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="m-doc" viewBox="0 0 20 20">
            <path d="M5.5 3h6l3.5 3.5V17h-9.5z" />
            <path d="M11.5 3v3.5H15M8 10.5h5M8 13.5h5" />
          </symbol>
          <symbol id="m-ok" viewBox="0 0 20 20">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" />
          </symbol>
          <symbol id="m-ai" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
        </svg>{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            {isCart ? (
              <aside className={`dr dr-ct ${drCls ?? ''}`} aria-label="Cartola">
                <ImportCartola
                  cid={cartId}
                  role={'head'}
                  full={full}
                  onToggleFull={toggleFull}
                  onClose={close}
                />
              </aside>
            ) : null}{' '}
            {notCart ? (
              <aside className={`dr ${drCls ?? ''}`} aria-label="Detalle">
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
                      {canBack ? (
                        <button className="btn btn-ghost" type="button" onClick={back}>
                          <svg className="pc-ic">
                            <use href="#m-izq" />
                          </svg>
                          Volver
                        </button>
                      ) : null}{' '}
                      {(crumbs ?? []).map((b: any, i223: number) => (
                        <span key={i223} className="tag" style={{ marginLeft: '0' }}>
                          {b?.t}
                        </span>
                      ))}{' '}
                      <span className={`chip ${hd?.chip ?? ''}`}>{hd?.st}</span>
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
                            <use href="#m-contraer" />
                          </svg>
                        ) : null}
                        {notFull ? (
                          <svg className="pc-ic">
                            <use href="#m-expandir" />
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
                          <use href="#m-cerrar" />
                        </svg>
                      </button>
                    </div>
                  </div>{' '}
                  <h3>{hd?.title}</h3> <span className="pg-meta">{hd?.sub}</span>{' '}
                  {isAmp ? (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div className="tabs" role="tablist" aria-label="Flujos de información">
                        {(types ?? []).map((t: any, i224: number) => (
                          <button
                            key={i224}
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
                      <button
                        className="btn btn-secondary tk-sm"
                        type="button"
                        onClick={exportFlow}
                      >
                        Exportar flujo completo · Excel
                      </button>
                    </div>
                  ) : null}{' '}
                  {isNode ? (
                    <div className="tabs" role="tablist" aria-label="Detalle de la etapa">
                      {(ntabs ?? []).map((t: any, i225: number) => (
                        <button
                          key={i225}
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
                  ) : null}
                </div>{' '}
                <div className="dr-body">
                  {isAmp ? (
                    <>
                      {notConc ? (
                        <>
                          <div className="vnodes" role="group" aria-label="Etapas del flujo">
                            {(nodes ?? []).map((s: any, i226: number) => (
                              <button
                                key={i226}
                                className="vnode"
                                type="button"
                                aria-pressed={s?.sel}
                                onClick={s?.pick}
                              >
                                <span className="k">
                                  <i className={`sq ${s?.sq ?? ''}`} />
                                  {s?.k}
                                </span>
                                <span className="v">
                                  {s?.v}{' '}
                                  <small>
                                    {'/ '}
                                    {s?.b}
                                  </small>
                                </span>
                                <span>
                                  <span className={`chip st-${s?.cls ?? ''}`}>{s?.st}</span>
                                </span>
                                <span className="s">{s?.sub}</span>
                                <span
                                  className="vbar-t"
                                  role="img"
                                  aria-label={`Avance ${s?.w ?? ''}`}
                                >
                                  <i className={s?.barCls} style={{ width: s?.w }} />
                                </span>
                              </button>
                            ))}
                          </div>{' '}
                          <section className="eq-sec">
                            <h2 className="card-t" style={{ margin: '0' }}>
                              Etapas por cliente
                            </h2>{' '}
                            <div className="vk-w" data-vk-w="mo-amp">
                              <div className="vk-tt" data-vk-for="mo-amp" />{' '}
                              <div
                                className="eqt dense"
                                style={{
                                  '--cols': `minmax(0,1.3fr) ${flowCols ?? ''}`,
                                  '--w': '1100px',
                                }}
                                role="table"
                                aria-label="Etapas por cliente"
                                data-vk="mo-amp"
                                data-vk-name={flowName}
                                data-vk-h=".eqh"
                                data-vk-r=".eqr"
                                data-vk-inline="1"
                              >
                                <div className="eqh" role="row">
                                  <span role="columnheader">Cliente</span>
                                  {(flowHead ?? []).map((h: any, i227: number) => (
                                    <span key={i227} role="columnheader">
                                      {h}
                                    </span>
                                  ))}
                                </div>{' '}
                                {(flowRows ?? []).map((r: any, i228: number) => (
                                  <button
                                    key={i228}
                                    className="eqr"
                                    type="button"
                                    role="row"
                                    onClick={r?.pick}
                                  >
                                    <span>
                                      <span className="cm">{r?.n}</span>
                                      <span className="sub">{r?.an}</span>
                                    </span>
                                    {(r?.cells ?? []).map((c: any, i229: number) => (
                                      <span key={i229}>
                                        <span className="pdt">
                                          <i className={`sq ${c?.sq ?? ''}`} />
                                          {c?.v}
                                        </span>
                                        <span className="sub">{c?.st}</span>
                                      </span>
                                    ))}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </section>{' '}
                          <section className="eq-sec">
                            <h2 className="card-t" style={{ margin: '0' }}>
                              {'Registros abiertos del flujo · '}
                              {ampItemsN}
                            </h2>{' '}
                            <div className="vk-w" data-vk-w="mo-amp-reg">
                              <div className="vk-tt" data-vk-for="mo-amp-reg" />{' '}
                              <div
                                className="eqt dense"
                                style={{
                                  '--cols': 'minmax(0,1.3fr) minmax(0,1.5fr) 120px 100px 130px',
                                  '--w': '860px',
                                }}
                                role="table"
                                aria-label="Registros abiertos del flujo"
                                data-vk="mo-amp-reg"
                                data-vk-name={`${flowName ?? ''} · registros abiertos`}
                                data-vk-h=".eqh"
                                data-vk-r=".eqr"
                                data-vk-inline="1"
                              >
                                <div className="eqh" role="row">
                                  <span role="columnheader">Registro</span>
                                  <span role="columnheader">Causa probable</span>
                                  <span role="columnheader" className="n">
                                    Impacto
                                  </span>
                                  <span role="columnheader">Vence</span>
                                  <span role="columnheader">Responsable</span>
                                </div>{' '}
                                {(ampItems ?? []).map((x: any, i230: number) => (
                                  <button
                                    key={i230}
                                    className="eqr"
                                    type="button"
                                    role="row"
                                    onClick={x?.pick}
                                  >
                                    <span>
                                      <span className="cm">{x?.top}</span>
                                      <span className="sub">
                                        {x?.cliN}
                                        {' · '}
                                        {x?.bottom}
                                      </span>
                                    </span>
                                    <span>
                                      <span>{x?.causa}</span>
                                      <span className="sub mono">{x?.regla}</span>
                                    </span>
                                    <span className="n">{x?.imp}</span>
                                    <span className={x?.vCls}>{x?.vence}</span>
                                    <span>{x?.who}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </section>{' '}
                          <section className="eq-sec">
                            <h2 className="card-t" style={{ margin: '0' }}>
                              Archivos del flujo · recepción y ejecución
                            </h2>{' '}
                            <div className="vk-w" data-vk-w="mo-amp-files">
                              <div className="vk-tt" data-vk-for="mo-amp-files" />{' '}
                              <div
                                className="eqt dense"
                                style={{
                                  '--cols': 'minmax(0,1.4fr) 70px 70px 70px 76px 200px 200px 70px',
                                  '--w': '1060px',
                                }}
                                role="table"
                                aria-label="Archivos del flujo"
                                data-vk="mo-amp-files"
                                data-vk-name={`${flowName ?? ''} · archivos`}
                                data-vk-h=".eqh"
                                data-vk-r=".eqr"
                                data-vk-inline="1"
                              >
                                <div className="eqh" role="row">
                                  <span role="columnheader">Archivo</span>
                                  <span role="columnheader" className="n">
                                    Inicio
                                  </span>
                                  <span role="columnheader" className="n">
                                    Límite
                                  </span>
                                  <span role="columnheader" className="n">
                                    Corte
                                  </span>
                                  <span role="columnheader" className="n">
                                    Llegó
                                  </span>
                                  <span role="columnheader">Recepción</span>
                                  <span role="columnheader">Procesamiento</span>
                                  <span role="columnheader">Versión</span>
                                </div>{' '}
                                {(ampFiles ?? []).map((r: any, i231: number) => (
                                  <button
                                    key={i231}
                                    className="eqr"
                                    type="button"
                                    role="row"
                                    onClick={r?.open}
                                  >
                                    <span>
                                      <span className="cm">{r?.name}</span>
                                      <span className="sub">{r?.cli}</span>
                                    </span>
                                    <span className="n">{r?.ini}</span>
                                    <span className="n">{r?.lim}</span>
                                    <span className="n">{r?.cor}</span>
                                    <span className="n">{r?.arrT}</span>
                                    <span>
                                      <span className={`chip ${r?.chipCls ?? ''}`}>
                                        {r?.chipLbl}
                                      </span>
                                    </span>
                                    <span>
                                      <span className={`chip ${r?.prcCls ?? ''}`}>{r?.prcLbl}</span>
                                    </span>
                                    <span className="mono">{r?.ver}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </section>
                        </>
                      ) : null}{' '}
                      {isConc ? (
                        <>
                          <section className="fl-bk full">
                            <div className="fl-bt">
                              Control del proceso · corte {txt.corte}
                              <small>lo que impide declarar finalizada la conciliación</small>
                            </div>{' '}
                            {(cn?.ctl ?? []).map((d: any, i232: number) => (
                              <div key={i232} className="fl-dep cn-dep">
                                <div>
                                  <b>{d?.name}</b>
                                  <span className="sub" style={{ display: 'block' }}>
                                    {d?.cli}
                                  </span>
                                </div>
                                <span className="muted" style={{ whiteSpace: 'normal' }}>
                                  {d?.why}
                                </span>
                                <div
                                  style={{
                                    display: 'flex',
                                    gap: '8px',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  <span className={`chip ${d?.cls ?? ''}`}>{d?.lbl}</span>
                                  <button
                                    className="btn btn-secondary tk-sm"
                                    type="button"
                                    onClick={d?.go}
                                  >
                                    {d?.goLbl}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </section>{' '}
                          <section className="eq-sec">
                            <h2 className="card-t" style={{ margin: '0' }}>
                              Resultado por cuenta · corte {txt.corte}
                            </h2>
                            <p className="eq-lead">{cn?.sub}</p>{' '}
                            <div className="vk-w" data-vk-w="mo-amp-con">
                              <div className="vk-tt" data-vk-for="mo-amp-con" />{' '}
                              <div
                                className="eqt dense"
                                style={{
                                  '--cols':
                                    '150px 150px 130px minmax(0,1.3fr) 70px 130px 120px minmax(0,1.4fr) 150px 110px',
                                  '--w': '1260px',
                                }}
                                role="table"
                                aria-label="Resultado por cuenta"
                                data-vk="mo-amp-con"
                                data-vk-name="Conciliación · resultado por cuenta"
                                data-vk-h=".eqh"
                                data-vk-r=".eqr"
                                data-vk-inline="1"
                              >
                                <div className="eqh" role="row">
                                  <span role="columnheader">Resultado</span>
                                  <span role="columnheader">Cliente</span>
                                  <span role="columnheader">Custodio</span>
                                  <span role="columnheader">Portafolio y cuenta</span>
                                  <span role="columnheader">Moneda</span>
                            <span role="columnheader" className="n">
                              Diferencia
                            </span>
                            <span role="columnheader" className="n">
                              Tolerancia
                            </span>
                            <span role="columnheader">Glosa</span>
                            <span role="columnheader">Etapa y dato</span>
                                  <span role="columnheader">Detalle</span>
                                </div>{' '}
                                {(cn?.rows ?? []).map((r: any, i233: number) => (
                                  <div key={i233} className="eqr" role="row">
                                    <span>
                                      <span className={`cn-tag ${r?.tag ?? ''}`}>{r?.res}</span>
                                    </span>
                                    <span>{r?.cli}</span>
                                    <span>{r?.cus}</span>
                                    <span>
                                      <span>{r?.acc}</span>
                                      <span className="sub">{r?.port}</span>
                                    </span>
                                    <span>{r?.ccy}</span>
                              <span className={`n ${r?.dmCls ?? ''}`}>{r?.dm}</span>
                              <span className="n">{r?.tol}</span>
                              <span style={{ whiteSpace: 'normal' }}>
                                <span className="sub" style={{ whiteSpace: 'normal' }}>
                                  {r?.g}
                                </span>
                              </span>{' '}
                              <span>
                                <span>{r?.etapa}</span>
                                <span className="sub">{r?.estadoDato}</span>
                              </span>
                                    <span>
                                      <button
                                        className="btn btn-ghost"
                                        type="button"
                                        onClick={r?.open}
                                      >
                                        Ver detalle
                                      </button>
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </section>
                        </>
                      ) : null}
                    </>
                  ) : null}{' '}
                  {isNode ? (
                    <>
                      <div className="fl-note">{nd?.rule}</div>{' '}
                      {nd?.isEq ? (
                        <div className="vnote">
                          <span>
                            Las equivalencias se proponen y se aprueban a cuatro ojos en su propia
                            página: cola ordenada por lo que bloquea, repositorio con versiones y
                            exclusiones.
                          </span>
                          <a className="btn btn-secondary tk-sm" href="/bpo/equivalencias">
                            Abrir equivalencias
                          </a>
                        </div>
                      ) : null}{' '}
                      {nCli ? (
                        <div className="vk-w" data-vk-w="mo-nd-cli">
                          <div className="vk-tt" data-vk-for="mo-nd-cli" />{' '}
                          <div
                            className="eqt dense"
                            style={{
                              '--cols': 'minmax(0,1.4fr) 130px 150px 150px 80px',
                              '--w': '760px',
                            }}
                            role="table"
                            aria-label="Etapa por cliente"
                            data-vk="mo-nd-cli"
                            data-vk-name={`${nd?.k ?? ''} · por cliente`}
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Cliente</span>
                              <span role="columnheader">Banquero</span>
                              <span role="columnheader">Resultado</span>
                              <span role="columnheader">Estado</span>
                              <span role="columnheader" className="n">
                                Casos
                              </span>
                            </div>{' '}
                            {(nd?.cli ?? []).map((x: any, i234: number) => (
                              <button
                                key={i234}
                                className="eqr"
                                type="button"
                                role="row"
                                onClick={x?.pick}
                              >
                                <span style={{ fontWeight: '500' }}>{x?.n}</span>
                                <span className="muted">{x?.an}</span>
                                <span className="pdt">
                                  <i className={`sq ${x?.sq ?? ''}`} />
                                  {x?.v}
                                </span>
                                <span className="muted">{x?.st}</span>
                                <span className="n">{x?.k}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}{' '}
                      {nReg ? (
                        <>
                          {nd?.hasItems ? (
                            <div className="vk-w" data-vk-w="mo-nd-reg">
                              <div className="vk-tt" data-vk-for="mo-nd-reg" />{' '}
                              <div
                                className="eqt dense"
                                style={{
                                  '--cols': 'minmax(0,1.3fr) minmax(0,1.5fr) 120px 100px 130px',
                                  '--w': '860px',
                                }}
                                role="table"
                                aria-label="Registros de la etapa"
                                data-vk="mo-nd-reg"
                                data-vk-name={`${nd?.k ?? ''} · registros`}
                                data-vk-h=".eqh"
                                data-vk-r=".eqr"
                                data-vk-inline="1"
                              >
                                <div className="eqh" role="row">
                                  <span role="columnheader">Registro</span>
                                  <span role="columnheader">Causa probable</span>
                                  <span role="columnheader" className="n">
                                    Impacto
                                  </span>
                                  <span role="columnheader">Vence</span>
                                  <span role="columnheader">Responsable</span>
                                </div>{' '}
                                {(nd?.items ?? []).map((x: any, i235: number) => (
                                  <button
                                    key={i235}
                                    className="eqr"
                                    type="button"
                                    role="row"
                                    onClick={x?.pick}
                                  >
                                    <span>
                                      <span className="cm">{x?.top}</span>
                                      <span className="sub">
                                        {x?.cliN}
                                        {' · '}
                                        {x?.bottom}
                                      </span>
                                    </span>
                                    <span>
                                      <span>{x?.causa}</span>
                                      <span className="sub mono">{x?.regla}</span>
                                    </span>
                                    <span className="n">{x?.imp}</span>
                                    <span className={x?.vCls}>{x?.vence}</span>
                                    <span>{x?.who}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : null}{' '}
                          {nd?.noItems ? (
                            <div className="vnote ok">
                              <span>Nada requiere tu atención en esta etapa.</span>
                            </div>
                          ) : null}
                        </>
                      ) : null}
                    </>
                  ) : null}{' '}
                  {isCli ? (
                    <>
                      <section className="fl-bk full" data-vk-fr="1">
                        <div className="fl-bt">Flujo del cliente por tipo de dato</div>{' '}
                        <div className="vk-w" data-vk-w="mo-cl-flow">
                          <div className="vk-tt" data-vk-for="mo-cl-flow" />{' '}
                          <div
                            className="eqt dense"
                            style={{ '--cols': '170px repeat(5,minmax(0,1fr))', '--w': '860px' }}
                            role="table"
                            aria-label="Flujo del cliente"
                            data-vk="mo-cl-flow"
                            data-vk-name="Flujo del cliente por tipo de dato"
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Tipo de dato</span>
                              <span role="columnheader">Recepción</span>
                              <span role="columnheader">Validación</span>
                              <span role="columnheader">Equivalencias</span>
                              <span role="columnheader">Saldo esperado</span>
                              <span role="columnheader">Liberado</span>
                            </div>{' '}
                            {(cl?.flow ?? []).map((f: any, i236: number) => (
                              <div key={i236} className="eqr" role="row">
                                <span style={{ fontWeight: '500' }}>{f?.t}</span>
                                {(f?.x ?? []).map((x: any, i237: number) => (
                                  <span key={i237} className="pdt">
                                    <i className={`sq ${x?.sq ?? ''}`} />
                                    {x?.v}
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>{' '}
                      <section className="eq-sec">
                        <h2 className="card-t" style={{ margin: '0' }}>
                          {'Casos abiertos · '}
                          {cl?.nItems}
                        </h2>{' '}
                        <div className="vk-w" data-vk-w="mo-cl-reg">
                          <div className="vk-tt" data-vk-for="mo-cl-reg" />{' '}
                          <div
                            className="eqt dense"
                            style={{
                              '--cols': 'minmax(0,1.3fr) minmax(0,1.5fr) 120px 100px 130px',
                              '--w': '860px',
                            }}
                            role="table"
                            aria-label="Casos abiertos del cliente"
                            data-vk="mo-cl-reg"
                            data-vk-name="Casos abiertos del cliente"
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Registro</span>
                              <span role="columnheader">Causa probable</span>
                              <span role="columnheader" className="n">
                                Impacto
                              </span>
                              <span role="columnheader">Vence</span>
                              <span role="columnheader">Responsable</span>
                            </div>{' '}
                            {(cl?.items ?? []).map((x: any, i238: number) => (
                              <button
                                key={i238}
                                className="eqr"
                                type="button"
                                role="row"
                                onClick={x?.pick}
                              >
                                <span>
                                  <span className="cm">{x?.top}</span>
                                  <span className="sub">{x?.bottom}</span>
                                </span>
                                <span>
                                  <span>{x?.causa}</span>
                                  <span className="sub mono">{x?.regla}</span>
                                </span>
                                <span className="n">{x?.imp}</span>
                                <span className={x?.vCls}>{x?.vence}</span>
                                <span>{x?.who}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </section>
                    </>
                  ) : null}{' '}
                  {isItem ? (
                    <>
                      <div className="fl-dg">
                        <section className="fl-bk">
                          <div className="fl-bt">Qué pasó</div>
                          <p className="eq-lead" style={{ margin: '0' }}>
                            {it?.expl}
                          </p>
                          <div className="vkv">
                            {(it?.ba ?? []).map((b: any, i239: number) => (
                              <div key={i239}>
                                <span className="k">{b?.k}</span>
                                <span className="v">{b?.v}</span>
                              </div>
                            ))}
                          </div>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">Evidencia</div>
                          <div className="vnote">
                            <svg className="pc-ic">
                              <use href="#m-doc" />
                            </svg>
                            <span>
                              <b>{it?.ev}</b>
                              {' · '}
                              {it?.evm}
                            </span>
                          </div>
                          {itAct?.hasFile ? (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button className="btn btn-secondary tk-sm" type="button" onClick={itAct?.togglePrev} aria-expanded={itAct?.prevOpen}>
                                {itAct?.prevLbl}
                              </button>
                              <button className="btn btn-secondary tk-sm" type="button" onClick={itAct?.descargar}>
                                Descargar ficha del archivo
                              </button>
                            </div>
                          ) : (
                            <span className="mini">Sin archivo no hay nada que previsualizar: el caso pide el archivo al custodio.</span>
                          )}
                          {itAct?.prevOpen ? (
                            <dl className="mo-prev">
                              <span>Archivo</span>
                              <b>{itAct?.archivo?.nombre} · v{itAct?.archivo?.version}</b>
                              <span>Custodio y cuenta</span>
                              <b>{itAct?.archivo?.custodio} · {itAct?.archivo?.cuenta}</b>
                              <span>Recibido</span>
                              <b>{itAct?.archivo?.recibido}</b>
                              <span>Huella SHA-256</span>
                              <b className="mono">{itAct?.archivo?.sha}</b>
                              {(itAct?.archivo?.controles ?? []).map((c: any) => (
                                <Fragment key={c.qc}>
                                  <span>{c.qc} · {c.nombre}</span>
                                  <b>{c.resultado} · {c.detalle}</b>
                                </Fragment>
                              ))}
                            </dl>
                          ) : null}
                        </section>{' '}
                        <section className="fl-bk full">
                          <div className="fl-bt">Historial</div>
                          <ul className="vhist">
                            {(it?.hist ?? []).map((h: any, i240: number) => (
                              <li key={i240}>
                                <i />
                                <span>{h?.t}</span>
                                <span>{h?.at}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>{' '}
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                        }}
                      >
                        {itAct?.hasConc ? (
                          <button className="btn btn-accent tk-sm" type="button" onClick={itCart}>
                            Abrir la cartola
                          </button>
                        ) : null}
                        {itAct?.hasConc ? (
                          <a className="btn btn-secondary tk-sm" href={itAct?.conc}>
                            Abrir en Conciliación
                          </a>
                        ) : null}
                        {itAct?.notMine ? (
                          <button className="btn btn-secondary tk-sm" type="button" onClick={itAct?.take}>
                            Tomar el caso
                          </button>
                        ) : null}
                        <button className="btn btn-secondary tk-sm" type="button" onClick={itAct?.toggleRea} aria-expanded={itAct?.reaOpen}>
                          Reasignar
                        </button>
                        <span className="mini">
                          {'Responsable actual: '}
                          {itAct?.mine ? `${it?.who} (tú)` : it?.who}
                        </span>
                        {itAct?.decided ? <EstadoAccion texto={itAct?.decTxt} en={itAct?.decEn} tono="c-ok" /> : null}
                      </div>
                      {itAct?.reaOpen ? (
                        <div className="mo-form" role="group" aria-label="Reasignar el caso">
                          <select className="mv-sel" aria-label="Nuevo responsable" value={itAct?.reaPer} onChange={itAct?.setReaPer}>
                            <option value="">Elige a quién se lo pasas</option>
                            {(itAct?.personas ?? []).map((x: any) => (
                              <option key={x.id} value={x.id}>
                                {x.nombre}
                              </option>
                            ))}
                          </select>
                          <button className="btn btn-accent tk-sm" type="button" onClick={itAct?.doRea}>
                            Reasignar el caso
                          </button>
                          {itAct?.reaErr ? (
                            <span className="mo-err" role="alert">
                              {itAct?.reaErr}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  ) : null}{' '}
                  {isEsc ? (
                    <div className="fl-dg">
                      <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                        <section className="fl-bk">
                          <div className="fl-bt">
                            Qué pasa
                            <small>
                              {'escribió '}
                              {es?.from}
                            </small>
                          </div>
                          <p className="eq-lead" style={{ margin: '0' }}>
                            {es?.que}
                          </p>
                          <div className="vkv">
                            {(es?.ba ?? []).map((b: any, i241: number) => (
                              <div key={i241}>
                                <span className="k">{b?.k}</span>
                                <span className="v">{b?.v}</span>
                              </div>
                            ))}
                          </div>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">Qué pide</div>
                          <p className="eq-lead" style={{ margin: '0' }}>
                            {es?.ask}
                          </p>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">Evidencia</div>
                          <div className="vnote">
                            <svg className="pc-ic">
                              <use href="#m-doc" />
                            </svg>
                            <span>
                              <b>{es?.ev}</b>
                              {' · '}
                              {es?.evm}
                            </span>
                            {esAct?.hasFile ? (
                              <button className="btn btn-secondary tk-sm" type="button" onClick={esAct?.togglePrev} aria-expanded={esAct?.prevOpen}>
                                {esAct?.prevLbl}
                              </button>
                            ) : null}
                          </div>
                          {esAct?.prevOpen ? (
                            <dl className="mo-prev">
                              <span>Archivo</span>
                              <b>{esAct?.archivo?.nombre} · v{esAct?.archivo?.version}</b>
                              <span>Custodio y cuenta</span>
                              <b>{esAct?.archivo?.custodio} · {esAct?.archivo?.cuenta}</b>
                              <span>Recibido</span>
                              <b>{esAct?.archivo?.recibido}</b>
                              <span>Huella SHA-256</span>
                              <b className="mono">{esAct?.archivo?.sha}</b>
                              {(esAct?.archivo?.controles ?? []).map((c: any) => (
                                <Fragment key={c.qc}>
                                  <span>{c.qc} · {c.nombre}</span>
                                  <b>{c.resultado} · {c.detalle}</b>
                                </Fragment>
                              ))}
                            </dl>
                          ) : null}
                          {esAct?.prevOpen ? (
                            <button className="btn btn-ghost tk-sm" type="button" onClick={esAct?.descargar}>
                              Descargar ficha del archivo
                            </button>
                          ) : null}
                        </section>
                      </div>{' '}
                      <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                        <section className="fl-bk">
                          <div className="fl-bt">Qué revisó varenne</div>
                          <ul className="vchk">
                            {(es?.checks ?? []).map((k: any, i242: number) => (
                              <li key={i242}>
                                <svg className="pc-ic">
                                  <use href="#m-ok" />
                                </svg>
                                <span>{k}</span>
                              </li>
                            ))}
                          </ul>
                        </section>{' '}
                        <div className="vai">
                          <span className="vdraft">
                            <svg className="pc-ic">
                              <use href="#m-ai" />
                            </svg>
                            Pre-análisis de varenne
                          </span>
                          <b>{es?.hip}</b>
                          <span className="mini">Es una propuesta: la confirma una persona.</span>
                        </div>{' '}
                        {esAct?.decided ? (
                          <div className="mo-dec" role="status">
                            <EstadoAccion texto={esAct?.decLbl} en={esAct?.decEn} tono={esAct?.decCls} />
                            <span>{esAct?.decTxt}</span>
                          </div>
                        ) : (
                          <div className="field">
                            <label htmlFor="mo-resp">Respuesta al analista</label>
                            <textarea
                              id="mo-resp"
                              className="input"
                              rows={3}
                              style={{ height: 'auto', padding: '12px 16px' }}
                              placeholder="Opcional al aprobar: deja el criterio para la próxima vez. Obligatoria al devolver."
                              value={esAct?.resp}
                              onChange={esAct?.setResp}
                              aria-invalid={esAct?.hasErr || undefined}
                            />
                            {esAct?.hasErr ? (
                              <span className="mo-err" role="alert">
                                {esAct?.err}
                              </span>
                            ) : null}
                          </div>
                        )}{' '}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {esAct?.pending ? (
                            <button className="btn btn-accent tk-sm" type="button" onClick={esAct?.approve}>
                              {es?.primary}
                            </button>
                          ) : null}
                          <button
                            className="btn btn-secondary tk-sm"
                            type="button"
                            onClick={esCart}
                          >
                            Ver la cartola
                          </button>
                          {esAct?.pending ? (
                            <button className="btn btn-secondary tk-sm" type="button" onClick={esAct?.devolver}>
                              Devolver con instrucción
                            </button>
                          ) : null}
                          {esAct?.hasConc ? (
                            <a className="btn btn-ghost tk-sm" href={esAct?.conc}>
                              Abrir en Conciliación
                            </a>
                          ) : null}
                        </div>{' '}
                        <span className="mini">La decisión es tuya y queda registrada.</span>
                      </div>
                    </div>
                  ) : null}{' '}
                  {isFile ? (
                    <>
                      <div className="fl-note">{fd?.indep}</div>{' '}
                      <div className="fl-dg">
                        <section className="fl-bk">
                          <div className="fl-bt">
                            Recepción esperada<small>{fd?.dayLong}</small>
                          </div>{' '}
                          <div className="fl-mt">
                            <div className="fl-g fl-ax" style={{ display: 'block' }}>
                              <div className="fl-axt">
                                {(tl?.hours ?? []).map((h: any, i243: number) => (
                                  <i key={i243} style={{ left: `${h?.x ?? ''}%` }}>
                                    {h?.t}
                                  </i>
                                ))}
                              </div>
                            </div>
                            <div className="fl-tr">
                              {fd?.win ? (
                                <>
                                  <button
                                    className="fl-bd pl"
                                    type="button"
                                    style={{ left: `${fd?.pl?.x ?? ''}%`, width: `${fd?.pl?.w ?? ''}%` }}
                                    title={fd?.pl?.tip}
                                    aria-label={fd?.pl?.tip}
                                  />
                                  <button
                                    className="fl-bd gr"
                                    type="button"
                                    style={{ left: `${fd?.gr?.x ?? ''}%`, width: `${fd?.gr?.w ?? ''}%`, '--i': 1 }}
                                    title={fd?.gr?.tip}
                                    aria-label={fd?.gr?.tip}
                                  />
                                  <span className="fl-ct" style={{ left: `${fd?.cut ?? ''}%` }} />
                                </>
                              ) : null}
                              {fd?.mk?.show ? (<button
                                className={`fl-mk ${fd?.mk?.cls ?? ''}`}
                                type="button"
                                style={{ left: `${fd?.mk?.x ?? ''}%` }}
                                title={fd?.mk?.tip}
                                aria-label={fd?.mk?.tip}
                              />) : null}
                            </div>
                          </div>{' '}
                          <div className="fl-hit">
                            <span>Inicio de ventana</span>
                            <b>{fd?.ini}</b>
                            <em>desde esta hora se espera el archivo</em>
                            <span>Hora límite de recepción oportuna</span>
                            <b>{fd?.lim}</b>
                            <em>{fd?.limNote}</em>
                            <span>Hora de corte para declarar no recibido</span>
                            <b>{fd?.cor}</b>
                            <em>{fd?.corNote}</em>
                            <span>Llegada registrada</span>
                            <b>{fd?.arrT}</b>
                            <em>{fd?.arrNote}</em>
                          </div>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">El archivo</div>{' '}
                          <div className="fl-kv">
                            <span>Identificador</span>
                            <b className="mono">{fd?.art}</b>
                            <span>Versión</span>
                            <b>{fd?.ver}</b>
                            <span>Filas</span>
                            <b>{fd?.rowsN}</b>
                            <span>Formato y canal</span>
                            <b>{fd?.fmt}</b>
                            <span>Registrado por</span>
                            <b>{fd?.who}</b>
                            <span>Calendario</span>
                            <b>{fd?.cal}</b>
                          </div>
                        </section>{' '}
                        <section className="fl-bk full" data-vk-fr="1">
                          <div className="fl-bt">
                            Ejecución real<small>{fd?.evSub}</small>
                          </div>{' '}
                          <div className="vk-w" data-vk-w="mo-ev">
                            <div className="vk-tt" data-vk-for="mo-ev" />{' '}
                            <div
                              className="eqt dense"
                              style={{
                                '--cols':
                                  '70px minmax(0,1.1fr) 150px 80px minmax(0,1.8fr) 150px 120px',
                                '--w': '980px',
                              }}
                              role="table"
                              aria-label="Eventos de procesamiento"
                              data-vk="mo-ev"
                              data-vk-name={`Eventos de procesamiento ${fd?.art ?? ''}`}
                              data-vk-h=".eqh"
                              data-vk-r=".eqr"
                              data-vk-inline="1"
                            >
                              <div className="eqh" role="row">
                                <span role="columnheader">Hora</span>
                                <span role="columnheader">Etapa</span>
                                <span role="columnheader">Estado</span>
                                <span role="columnheader" className="n">
                                  Duración
                                </span>
                                <span role="columnheader">Detalle</span>
                                <span role="columnheader">Responsable</span>
                                <span role="columnheader">Referencia de auditoría</span>
                              </div>{' '}
                              {(fd?.events ?? []).map((e: any, i244: number) => (
                                <div key={i244} className="eqr" role="row">
                                  <span className="n">{e?.t}</span>
                                  <span>{e?.stage}</span>
                                  <span>
                                    <span className={`chip ${e?.cls ?? ''}`}>{e?.lbl}</span>
                                  </span>
                                  <span className="n">{e?.dur}</span>
                                  <span style={{ whiteSpace: 'normal' }}>{e?.note}</span>
                                  <span>{e?.who}</span>
                                  <span className="mono">{e?.ref}</span>
                                </div>
                              ))}
                            </div>
                          </div>{' '}
                          {fd?.noEvents ? (
                            <div className="vnote err">
                              <span>{fd?.noEventsMsg}</span>
                            </div>
                          ) : null}
                        </section>{' '}
                        <section className="fl-bk full">
                          <div className="fl-bt">
                            Historial de recepción
                            <small>días hábiles disponibles en la fuente</small>
                          </div>{' '}
                          <div className="fl-hist" role="list">
                            {(fd?.hist ?? []).map((x: any, i245: number) => (
                              <div
                                key={i245}
                                className={`fl-hd ${x?.cur ?? ''}`}
                                role="listitem"
                                title={x?.tip}
                              >
                                <i className={`fl-mk static ${x?.cls ?? ''}`} />
                                <span>{x?.d}</span>
                              </div>
                            ))}
                          </div>{' '}
                          <span className="mini">
                            El incumplimiento de un día queda registrado aunque el archivo se
                            procese después.
                          </span>
                        </section>
                      </div>
                    </>
                  ) : null}{' '}
                  {isCon ? (
                    <>
                      <section className="fl-bk full">
                        <div className="fl-bt">
                          1–2 · Custodio frente a varenne y diferencias
                          <small>Delta = custodio − varenne · mismas fechas y unidades</small>
                        </div>{' '}
                        <div className="vk-w" data-vk-w="mo-cn-cmp">
                          <div className="vk-tt" data-vk-for="mo-cn-cmp" />{' '}
                          <div
                            className="eqt dense"
                            style={{
                              '--cols': 'minmax(0,1fr) repeat(3,minmax(0,1fr))',
                              '--w': '640px',
                            }}
                            role="table"
                            aria-label="Comparación custodio y varenne"
                            data-vk="mo-cn-cmp"
                            data-vk-name={`Comparación ${cd?.asset ?? ''} ${cd?.acc ?? ''}`}
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-off="sort,filter"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Magnitud</span>
                              <span role="columnheader" className="n">
                                Custodio
                              </span>
                              <span role="columnheader" className="n">
                                varenne
                              </span>
                              <span role="columnheader" className="n">
                                Delta
                              </span>
                            </div>{' '}
                            {(cd?.cmp ?? []).map((c: any, i246: number) => (
                              <div key={i246} className="eqr" role="row">
                                <span>{c?.k}</span>
                                <span className="n">{c?.c}</span>
                                <span className="n">{c?.v}</span>
                                <span className={`n ${c?.dCls ?? ''}`}>{c?.d}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>{' '}
                      <div className="fl-dg">
                        <section className="fl-bk">
                          <div className="fl-bt">3 · Causa y glosa</div>
                          <p className="cn-gl">{cd?.g}</p>
                          <span className="mini">{cd?.gNote}</span>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">4 · Regla utilizada</div>
                          <div className="fl-kv">
                            <span>Glosa</span>
                            <b>
                              {cd?.code}
                              {' · '}
                              {cd?.gT}
                            </b>
                            <span>Regla técnica</span>
                            <b>{cd?.rule}</b>
                            <span>Tolerancia aplicada</span>
                            <b>{cd?.tol}</b>
                            <span>Estado del mapeo</span>
                            <b>{cd?.map}</b>
                          </div>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">5 · Evidencia del diagnóstico</div>
                          <ul className="vchk">
                            {(cd?.ev ?? []).map((k: any, i247: number) => (
                              <li key={i247}>
                                <svg className="pc-ic">
                                  <use href="#m-ok" />
                                </svg>
                                <span>{k}</span>
                              </li>
                            ))}
                          </ul>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">8 · Tipos de cambio</div>
                          <p className="eq-lead" style={{ margin: '0' }}>
                            {cd?.fx}
                          </p>
                          <div className="fl-bt" style={{ marginTop: '8px' }}>
                            10 · Fecha y versión de la información
                          </div>
                          <div className="fl-kv">
                            <span>Fecha de la información</span>
                            <b>{cd?.fInfo}</b>
                            <span>Corrida</span>
                            <b className="mono">{cd?.run}</b>
                            <span>Versión de datos</span>
                            <b>{cd?.dver}</b>
                          </div>
                        </section>{' '}
                        <section className="fl-bk full" data-vk-fr="1">
                          <div className="fl-bt">
                            6 · Movimientos relacionados
                            <small>fechas de operación, recepción y liquidación por separado</small>
                          </div>{' '}
                          <div className="vk-w" data-vk-w="mo-cn-mov">
                            <div className="vk-tt" data-vk-for="mo-cn-mov" />{' '}
                            <div
                              className="eqt dense"
                              style={{
                                '--cols': '110px minmax(0,1.2fr) 120px 140px 110px 110px',
                                '--w': '760px',
                              }}
                              role="table"
                              aria-label="Movimientos relacionados"
                              data-vk="mo-cn-mov"
                              data-vk-name={`Movimientos relacionados ${cd?.asset ?? ''}`}
                              data-vk-h=".eqh"
                              data-vk-r=".eqr"
                              data-vk-inline="1"
                            >
                              <div className="eqh" role="row">
                                <span role="columnheader">Operación</span>
                                <span role="columnheader">Tipo</span>
                                <span role="columnheader" className="n">
                                  Cantidad o monto
                                </span>
                                <span role="columnheader">Referencia</span>
                                <span role="columnheader">Recepción</span>
                                <span role="columnheader">Liquidación</span>
                              </div>{' '}
                              {(cd?.mov ?? []).map((m: any, i248: number) => (
                                <div key={i248} className="eqr" role="row">
                                  <span className="n">{m?.op}</span>
                                  <span>{m?.t}</span>
                                  <span className="n">{m?.q}</span>
                                  <span className="mono">{m?.ref}</span>
                                  <span className="n">{m?.rec}</span>
                                  <span className="n">{m?.liq}</span>
                                </div>
                              ))}{' '}
                              {cd?.noMov ? (
                                <div className="eqr" role="row">
                                  <span
                                    className="muted"
                                    style={{ gridColumn: '1 / -1', whiteSpace: 'normal' }}
                                  >
                                    {cd?.noMovMsg}
                                  </span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </section>{' '}
                        <section className="fl-bk full" data-vk-fr="1">
                          <div className="fl-bt">7 · Precios y fuentes</div>{' '}
                          <div className="vk-w" data-vk-w="mo-cn-px">
                            <div className="vk-tt" data-vk-for="mo-cn-px" />{' '}
                            <div
                              className="eqt dense"
                              style={{
                                '--cols': '110px 100px 130px 90px minmax(0,1.6fr)',
                                '--w': '700px',
                              }}
                              role="table"
                              aria-label="Precios y fuentes"
                              data-vk="mo-cn-px"
                              data-vk-name={`Precios y fuentes ${cd?.asset ?? ''}`}
                              data-vk-h=".eqh"
                              data-vk-r=".eqr"
                              data-vk-inline="1"
                            >
                              <div className="eqh" role="row">
                                <span role="columnheader">Dato</span>
                                <span role="columnheader">Lado</span>
                                <span role="columnheader" className="n">
                                  Valor
                                </span>
                                <span role="columnheader">Fecha</span>
                                <span role="columnheader">Fuente</span>
                              </div>{' '}
                              {(cd?.px ?? []).map((x: any, i249: number) => (
                                <div key={i249} className="eqr" role="row">
                                  <span>{x?.k}</span>
                                  <span>{x?.side}</span>
                                  <span className="n">{x?.v}</span>
                                  <span className="n">{x?.d}</span>
                                  <span style={{ whiteSpace: 'normal' }}>{x?.src}</span>
                                </div>
                              ))}
                              {cd?.noPx ? (
                                <div className="eqr" role="row">
                                  <span className="muted" style={{ gridColumn: '1 / -1', whiteSpace: 'normal' }}>
                                    {cd?.noPxMsg}
                                  </span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">9 · Archivos originales</div>
                          <ul className="vhist">
                            {(cd?.files ?? []).map((f: any, i250: number) => (
                              <li key={i250}>
                                <i />
                                <span>{f?.t}</span>
                                <span>{f?.at}</span>
                              </li>
                            ))}
                          </ul>
                        </section>{' '}
                        <section className="fl-bk">
                          <div className="fl-bt">
                            11 · Resultados históricos
                            <small>misma cuenta y activo, últimos 5 días hábiles</small>
                          </div>
                          <div className="cn-hist">
                            {(cd?.hist ?? []).map((h: any, i251: number) => (
                              <div key={i251} className={`cn-hd ${h?.cur ?? ''}`} title={h?.tip}>
                                <i className={h?.cls} />
                                <span>{h?.d}</span>
                              </div>
                            ))}
                          </div>
                          <span className="mini">
                            Círculo lleno: cuadrado. Círculo hueco: justificado.
                          </span>{' '}
                          <div className="fl-bt" style={{ marginTop: '8px' }}>
                            12 · Reprocesamientos
                          </div>
                          <ul className="vhist">
                            {(cd?.rep ?? []).map((f: any, i252: number) => (
                              <li key={i252}>
                                <i />
                                <span>{f?.t}</span>
                                <span>{f?.at}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>{' '}
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                        }}
                      >
                        <a className="btn btn-accent tk-sm" href={cd?.conc}>
                          Abrir en Conciliación
                        </a>
                        <span className="tag" style={{ marginLeft: '0' }}>
                          {cd?.firma}
                        </span>
                        <span className="mini">
                          Justificado no es un ajuste: la diferencia sigue ahí,
                          con su causa y su evidencia.
                        </span>
                      </div>
                    </>
                  ) : null}
                </div>
              </aside>
            ) : null}
          </>
        ) : null}
      </div>
    </>
  )
}
