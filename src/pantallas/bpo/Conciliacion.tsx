// Origen: Conciliacion.dc.html (4b · Conciliación · control del proceso y resultado por posición)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Conciliacion.logica.ts
import { useDC } from '@/comp/dc'
import { barraBpo } from '@/datos/vistas-bpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment, useEffect, useMemo, useState } from 'react'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import EstadoAccion from '@/comp/EstadoAccion'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { useMapa } from '@/comp/sesion'
import { PREGUNTAS_CONCILIACION, filtrosDeUrl } from './Conciliacion.filtros'
import Component from './Conciliacion.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Conciliacion.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Conciliacion(props: any) {
  const b = barraBpo()
  const [elegido, elegir] = useClienteBpo()
  // ?cliente=…&familia=…&cuenta=… (desde «Abrir en Conciliación» del Monitor): la firma de la URL queda elegida
  const busqueda = useMemo(() => (typeof window === 'undefined' ? '' : window.location.search), [])
  const desdeUrl = useMemo(() => filtrosDeUrl(busqueda), [busqueda])
  const [pendiente, setPendiente] = useState<string | null>(desdeUrl.cliente)
  useEffect(() => {
    if (pendiente) {
      elegir(pendiente)
      setPendiente(null)
    }
    // solo al llegar: después manda el selector
  }, [])
  const efectivo = pendiente ?? elegido
  const firmas = useMemo(() => firmasVisibles(efectivo), [efectivo])
  const preguntas = useMapa(PREGUNTAS_CONCILIACION)
  const dc_ = useDC(Component, { ...props, firmas, elegido: efectivo, elegirCliente: elegir, preguntas, busqueda })
  const {
    varias,
    bosque,
    famGroups,
    ctaOpts,
    ctaVal,
    onCta,
    hasCta,
    ctaNom,
    hasFam,
    famNom,
    quitarCta,
    quitarFam,
    ask,
    askLbl,
    allChk,
    clearF,
    cliOpts,
    close,
    closeLn,
    cn,
    cnt,
    ctl,
    cusOpts,
    d,
    dayShort,
    emptyD,
    emptyT,
    expected,
    goEx,
    goRec,
    hasAskV,
    hasFilters,
    hasLines,
    hasLn,
    hasSel,
    heroSub,
    hours,
    hoursAll,
    isCon,
    isFlow,
    lastBd,
    lines,
    askV,
    cliVal,
    cusVal,
    live,
    ln,
    meta,
    nextDay,
    nextOff,
    noCtl,
    noExpected,
    noLines,
    noRows,
    nowT,
    nowX,
    onCli,
    onCus,
    prevDay,
    prevOff,
    rows,
    rsAll,
    rsC,
    rsJ,
    rsSetAll,
    rsSetC,
    rsSetJ,
    sf,
    sfAll,
    sfOk,
    sfProb,
    sfWait,
    showNow,
    stateHead,
    sum,
    sumSub,
    tblSub,
    toggleAll,
    vEx,
    vExB,
    vRec,
    vRecB,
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
              <div className="vk-list" style={{ '--y0': '235px' }}>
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
                  className="vk-r vk-c cur"
                  href="/bpo/conciliacion"
                  aria-current="page"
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
            <b>Conciliación</b>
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
                    <b>
                      {b.analista.nombre} · {b.analista.funcion}
                    </b>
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
              <h1>Conciliación</h1> <div className="pg-meta">{meta}</div>
            </div>{' '}
            <span className="fl-live">
              <i className={`sq ${live?.cls ?? ''}`} />
              {live?.txt}
            </span>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
          <p className="fl-sum">
            {sum}
            <small>{sumSub}</small>
          </p>{' '}
          <div className="fl-tabrow">
            {hasFilters ? (
              <div className="fl-fl" role="group" aria-label="Filtros del flujo">
                <button className="mv-pill" type="button" aria-pressed={sf?.all} onClick={sfAll}>
                  {'Todos '}
                  <b>{cnt?.all}</b>
                </button>{' '}
                <button className="mv-pill" type="button" aria-pressed={sf?.prob} onClick={sfProb}>
                  {'Para revisar '}
                  <b>{cnt?.prob}</b>
                </button>{' '}
                <button className="mv-pill" type="button" aria-pressed={sf?.wait} onClick={sfWait}>
                  {'En espera '}
                  <b>{cnt?.wait}</b>
                </button>{' '}
                <button className="mv-pill" type="button" aria-pressed={sf?.ok} onClick={sfOk}>
                  {'Al día '}
                  <b>{cnt?.ok}</b>
                </button>{' '}
                <select className="mv-sel" aria-label="Cliente" onChange={onCli}>
                  {(cliOpts ?? []).map((o: any, i123: number) => (
                    <option key={i123} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.l}
                    </option>
                  ))}
                </select>{' '}
                <select className="mv-sel" aria-label="Custodio o fuente" onChange={onCus}>
                  {(cusOpts ?? []).map((o: any, i124: number) => (
                    <option key={i124} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.l}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>{' '}
          {isFlow ? (
            <>
              {expected ? (
                <section className="fl-card" aria-label="Archivos esperados">
                  <div className="card-h">
                    <div>
                      <div className="card-t">Archivos esperados</div>
                      <div className="card-s">
                        La recepción y el procesamiento son controles independientes: un archivo
                        puede llegar a tiempo y fallar, o llegar tarde y procesarse bien.
                      </div>
                    </div>
                  </div>{' '}
                  <div className="vk-w" data-vk-w="fl-t">
                    <div className="vk-tt" data-vk-for="fl-t" />
                    <div
                      className="fl-t"
                      role="table"
                      aria-label="Archivos esperados"
                      data-vk="fl-t"
                      data-vk-name="Archivos esperados del flujo"
                      data-vk-h=".fl-h"
                      data-vk-r=".fl-r"
                    >
                      <div className="fl-h">
                        <span>Archivo</span>
                        <span>Cliente</span>
                        <span>Inicio</span>
                        <span>Límite</span>
                        <span>Corte</span>
                        <span>Llegó</span>
                        <span>Recepción</span>
                        <span>Procesamiento</span>
                        <span>Versión</span>
                      </div>{' '}
                      {(rows ?? []).map((r: any, i125: number) => (
                        <button key={i125} className="fl-r" type="button" onClick={r?.openAny}>
                          <span>
                            <b>{r?.name}</b>
                            <span className="sub">{r?.sub}</span>
                          </span>
                          <span>{r?.cli}</span>
                          <span className="tm">{r?.ini}</span>
                          <span className="tm">{r?.lim}</span>
                          <span className="tm">{r?.cor}</span>
                          <span className="tm">{r?.arrT}</span>
                          <span>
                            <span className={`chip ${r?.recCls ?? ''}`}>{r?.recLbl}</span>
                            <span className="sub">{r?.recSub}</span>
                            {r?.canEsc ? (
                              <span
                                className="fl-esc"
                                role="button"
                                tabIndex={0}
                                title="Escalar: el archivo no llegó al corte (al equipo interno o al cliente)"
                                onClick={r?.esc}
                              >
                                Escalar
                              </span>
                            ) : null}
                            {r?.escd ? (
                              <span className="fl-escd">
                                {'✓ Escalado · '}
                                {r?.escT}
                              </span>
                            ) : null}
                          </span>
                          <span>
                            <span className={`chip ${r?.prcCls ?? ''}`}>{r?.prcLbl}</span>
                            <span className="sub">{r?.prcSub}</span>
                          </span>
                          <span>
                            {r?.ver}
                            <span className="sub">{r?.verSub}</span>
                          </span>
                        </button>
                      ))}{' '}
                      {noRows ? (
                        <div className="fl-none2">
                          <span>Ningún archivo cumple los filtros.</span>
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
                  </div>
                </section>
              ) : null}{' '}
              <section className="fl-hero" aria-label="Línea de tiempo del día">
                <div className="fl-hh">
                  <div>
                    <div className="fl-ht">Línea de tiempo del día</div>
                    <div className="fl-hs">{heroSub}</div>
                  </div>{' '}
                  <div className="fl-hc">
                    <div className="fl-day" role="group" aria-label="Cambiar de día">
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label="Día anterior"
                        disabled={prevOff}
                        onClick={prevDay}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M12 5l-5 5 5 5" />
                        </svg>
                      </button>
                      <b>{dayShort}</b>
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label="Día siguiente"
                        disabled={nextOff}
                        onClick={nextDay}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M8 5l5 5-5 5" />
                        </svg>
                      </button>
                    </div>{' '}
                    <div
                      className="seg"
                      role="group"
                      aria-label="Qué mostrar en la línea de tiempo"
                    >
                      <button type="button" aria-pressed={vRec} onClick={goRec}>
                        Recepción esperada
                      </button>
                      <button type="button" aria-pressed={vEx} onClick={goEx}>
                        Ejecución real
                      </button>
                    </div>
                  </div>
                </div>{' '}
                {expected ? (
                  <>
                    <div className="fl-g fl-ax">
                      <small>Archivo esperado</small>
                      <div className="fl-axt">
                        {(hours ?? []).map((h: any, i126: number) => (
                          <i key={i126} style={{ left: `${h?.x ?? ''}%` }}>
                            {h?.t}
                          </i>
                        ))}
                        {vExB ? (
                          <span className="fl-axx">
                            Hora de llegada y etapas, en minutos desde la recepción
                          </span>
                        ) : null}
                      </div>
                      <small className="fl-stc">{stateHead}</small>
                    </div>{' '}
                    <div className="fl-lanes">
                      {showNow ? (
                        <div className="fl-nw" aria-hidden="true">
                          <i style={{ left: `${nowX ?? ''}%` }} data-t={nowT} />
                        </div>
                      ) : null}{' '}
                      {(rows ?? []).map((r: any, i127: number) => (
                        <div key={i127} className="fl-g fl-ln" role="row">
                          <button className="fl-lb" type="button" onClick={r?.openAny}>
                            <b>{r?.name}</b>
                            <span>{r?.sub}</span>
                          </button>{' '}
                          <div className={`fl-tr ${r?.trCls ?? ''}`}>
                            {r?.isRec ? (
                              <>
                                <button
                                  className="fl-bd pl"
                                  type="button"
                                  style={{
                                    left: `${r?.pl?.x ?? ''}%`,
                                    width: `${r?.pl?.w ?? ''}%`,
                                    '--i': r?.i,
                                  }}
                                  title={r?.pl?.tip}
                                  aria-label={r?.pl?.tip}
                                  onClick={r?.openW}
                                />
                                <button
                                  className="fl-bd gr"
                                  type="button"
                                  style={{
                                    left: `${r?.gr?.x ?? ''}%`,
                                    width: `${r?.gr?.w ?? ''}%`,
                                    '--i': r?.i,
                                  }}
                                  title={r?.gr?.tip}
                                  aria-label={r?.gr?.tip}
                                  onClick={r?.openW}
                                />
                                <span className="fl-ct" style={{ left: `${r?.cut ?? ''}%` }} />
                                <button
                                  className={`fl-mk ${r?.mk?.cls ?? ''}`}
                                  type="button"
                                  style={{ left: `${r?.mk?.x ?? ''}%` }}
                                  title={r?.mk?.tip}
                                  aria-label={r?.mk?.tip}
                                  onClick={r?.openA}
                                />
                              </>
                            ) : null}{' '}
                            {r?.isEx ? (
                              <>
                                {r?.ex?.has ? (
                                  <div className="fl-ch">
                                    <span className="fl-at">{r?.ex?.at}</span>
                                    <div className="fl-sgs">
                                      {(r?.ex?.segs ?? []).map((s: any, i128: number) => (
                                        <button
                                          key={i128}
                                          className={`fl-sg ${s?.cls ?? ''}`}
                                          type="button"
                                          style={{ width: `${s?.w ?? ''}px`, '--i': s?.i }}
                                          title={s?.tip}
                                          aria-label={s?.tip}
                                          onClick={r?.openE}
                                        >
                                          {s?.t}
                                        </button>
                                      ))}
                                    </div>
                                    <span
                                      className={`fl-cap ${r?.ex?.capCls ?? ''}`}
                                      title={r?.ex?.capTip}
                                    >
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
                      ))}{' '}
                      {noRows ? (
                        <div className="fl-none2">
                          <span>Ningún archivo cumple los filtros.</span>
                          <button
                            className="btn btn-secondary tk-sm"
                            type="button"
                            onClick={clearF}
                          >
                            Quitar filtros
                          </button>
                        </div>
                      ) : null}
                    </div>{' '}
                    <div className="fl-lg" aria-label="Leyenda">
                      {vRecB ? (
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
                          </span>{' '}
                          <span>
                            <i className="fl-mk static ok" />
                            En plazo
                          </span>
                          <span>
                            <i className="fl-mk static late" />
                            Con retraso
                          </span>
                          <span>
                            <i className="fl-mk static after" />
                            Después del corte
                          </span>
                          <span>
                            <i className="fl-mk static miss" />
                            No llegó
                          </span>{' '}
                          {showNow ? (
                            <span>
                              <i className="fl-sw nw" />
                              Hora actual
                            </span>
                          ) : null}
                        </>
                      ) : null}{' '}
                      {vExB ? (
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
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}{' '}
                {noExpected ? (
                  <div className="fl-empty">
                    <b>{emptyT}</b>
                    <span>{emptyD}</span>
                    <button className="btn btn-secondary tk-sm" type="button" onClick={lastBd}>
                      Ir al último día hábil
                    </button>
                  </div>
                ) : null}
              </section>
            </>
          ) : null}{' '}
          {isCon ? (
            <>
              <div className="fl-fl cn-scope" role="group" aria-label="Alcance de la conciliación">
                <SelectorClienteBpo />
                <select className="mv-sel" aria-label="Familia" value={cliVal} onChange={onCli}>
                  <option value="all">Familia: todas</option>
                  {(famGroups ?? []).map((g: any) => (
                    <optgroup key={g.firma} label={g.firma}>
                      {(g.familias ?? []).map((f: any) => (
                        <option key={f.id} value={f.id}>
                          {f.nombre}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <select className="mv-sel" aria-label="Cuenta" value={ctaVal} onChange={onCta}>
                  {(ctaOpts ?? []).map((o: any) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
                {hasFam ? (
                  <button className="mv-pill" type="button" onClick={quitarFam} aria-label={`Quitar el filtro de familia ${famNom}`}>
                    {famNom} ×
                  </button>
                ) : null}
                {hasCta ? (
                  <button className="mv-pill" type="button" onClick={quitarCta} aria-label={`Quitar el filtro de cuenta ${ctaNom}`}>
                    {ctaNom} ×
                  </button>
                ) : null}
              </div>{' '}
              {varias ? (
                <div className="fl-fl cn-bosque" role="group" aria-label="Conciliación por cliente del BPO">
                  {(bosque ?? []).map((f: any) => (
                    <button key={f.id} className="mv-pill" type="button" onClick={f.pick}>
                      <i className={`sq ${f.tono}`} />
                      <b>{f.nombre}</b> {f.txt}
                    </button>
                  ))}
                </div>
              ) : null}{' '}
              <section className="cn-ctl" aria-label="Control del proceso de conciliación">
                <div>
                  <div className="card-t">Control del proceso</div>
                  <div className="card-s">
                    Aquí se ve lo que impide cerrar: un archivo que falta o una diferencia sin causa
                    sustentada. Un problema así nunca aparece como resultado de una posición.
                  </div>
                </div>{' '}
                <div>
                  {(ctl ?? []).map((d: any, i129: number) => (
                    <div key={i129} className="fl-dep cn-dep">
                      <span>
                        <b>{d?.name}</b>
                        <br />
                        <span className="muted">
                          {d?.cli}
                          {d?.asofTxt}
                        </span>
                      </span>
                      <span>{d?.why}</span>
                      <span className="cn-act">
                        <span className={`chip ${d?.cls ?? ''}`}>{d?.lbl}</span>
                        {d?.canView ? (
                          <button
                            className="btn btn-secondary tk-sm"
                            type="button"
                            onClick={d?.view}
                          >
                            {d?.viewLbl}
                          </button>
                        ) : null}
                      </span>
                    </div>
                  ))}{' '}
                  {noCtl ? (
                    <div className="cn-none">
                      <span>
                        Este día no se esperaba ningún archivo, así que no hay conciliaciones que
                        cerrar.
                      </span>
                    </div>
                  ) : null}
                </div>
              </section>{' '}
              {hasLines ? (
                <section className="cn-sec" aria-label="Resultado por posición">
                  <div className="cn-sh">
                    <div>
                      <div className="card-t">Resultado por posición</div>
                      <div className="card-s">{tblSub}</div>
                    </div>{' '}
                    <div className="fl-fl" role="group" aria-label="Filtros de la conciliación">
                      <button
                        className="mv-pill"
                        type="button"
                        aria-pressed={rsAll}
                        onClick={rsSetAll}
                      >
                        {'Todas '}
                        <b>{cn?.all}</b>
                      </button>{' '}
                      <button className="mv-pill" type="button" aria-pressed={rsJ} onClick={rsSetJ}>
                        {'Justificadas '}
                        <b>{cn?.J}</b>
                      </button>{' '}
                      <button className="mv-pill" type="button" aria-pressed={rsC} onClick={rsSetC}>
                        {'Cuadradas '}
                        <b>{cn?.C}</b>
                      </button>{' '}

                      <select
                        className="mv-sel"
                        aria-label="Custodio"
                        value={cusVal}
                        onChange={onCus}
                      >
                        {(cusOpts ?? []).map((o: any, i131: number) => (
                          <option key={i131} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.l}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>{' '}
                  <div className="vk-w" data-vk-w="cn-t">
                    <div className="vk-tt" data-vk-for="cn-t" />
                    <div
                      className="cn-t"
                      role="table"
                      aria-label="Resultado de la conciliación por posición"
                      data-vk="cn-t"
                      data-vk-name="Conciliación por posición"
                      data-vk-h=".cn-h"
                      data-vk-r=".cn-r"
                      data-vk-sel="1"
                    >
                      <div className="cn-h">
                        <span className="cn-c0">
                          <button
                            className="cn-cb"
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
                        </span>
                        <span>Resultado</span>
                        <span>Cliente</span>
                        <span>Custodio</span>
                        <span>Portafolio y cuenta</span>
                        <span>Activo</span>
                        <span>Moneda</span>
                        <span className="n">Cantidad custodio</span>
                        <span className="n">Cantidad varenne</span>
                        <span className="n">Delta cantidad</span>
                        <span className="n">Precio custodio</span>
                        <span className="n">Precio varenne</span>
                        <span className="n">Delta precio</span>
                        <span className="n">Valor custodio</span>
                        <span className="n">Valor varenne</span>
                        <span className="n">Delta monetario</span>
                        <span>Glosa</span>
                        <span>Regla aplicada</span>
                        <span className="vk-skip">Detalle</span>
                      </div>{' '}
                      {(lines ?? []).map((r: any, i132: number) => (
                        <div key={i132} className="cn-r" aria-selected={r?.chkStr}>
                          <span className="cn-c0">
                            <button
                              className="cn-cb"
                              type="button"
                              role="checkbox"
                              aria-checked={r?.chkStr}
                              aria-label={`Seleccionar ${r?.asset ?? ''}`}
                              onClick={r?.toggle}
                            >
                              <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M2 6.5l2.5 2.5L10 3.5" />
                              </svg>
                            </button>
                          </span>{' '}
                          <span>
                            <span className={`chip ${r?.resCls ?? ''}`}>{r?.resLbl}</span>
                          </span>{' '}
                          <span>{r?.cli}</span>
                          <span>{r?.cus}</span>
                          <span>{r?.port}</span>
                          <span>
                            <button className="cn-nm" type="button" onClick={r?.open}>
                              {r?.asset}
                            </button>
                            <span className="sub">{r?.name}</span>
                          </span>{' '}
                          <span>{r?.ccy}</span>
                          <span className="n">{r?.qC}</span>
                          <span className="n">{r?.qV}</span>
                          <span className={`n ${r?.dqCls ?? ''}`}>{r?.dq}</span>
                          <span className="n">{r?.pC}</span>
                          <span className="n">{r?.pV}</span>
                          <span className={`n ${r?.dpCls ?? ''}`}>{r?.dp}</span>
                          <span className="n">{r?.mC}</span>
                          <span className="n">{r?.mV}</span>
                          <span className={`n ${r?.dmCls ?? ''}`}>{r?.dm}</span>
                          <span>
                            <b>{r?.gType}</b>
                            <span className="sub">{r?.gSub}</span>
                          </span>{' '}
                          <span>
                            {r?.rule}
                            <span className="sub">{r?.ruleSub}</span>
                          </span>{' '}
                          <span>
                            <button
                              className="btn btn-ghost tk-sm vk-skip"
                              type="button"
                              onClick={r?.open}
                            >
                              Ver detalle
                            </button>
                          </span>
                        </div>
                      ))}{' '}
                      {noLines ? (
                        <div className="fl-none2">
                          <span>Ninguna posición cumple los filtros.</span>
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
                  <div className="cn-foot">
                    Delta = custodio − varenne. La tolerancia sale del contrato del custodio y la
                    fuente de precio, de la política de la organización. «Justificado» no es un
                    ajuste: la diferencia sigue ahí, con su causa y su evidencia.
                  </div>
                </section>
              ) : null}
            </>
          ) : null}
        </div>{' '}
        {hasSel ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className="dr fl-dr" aria-label="Detalle del archivo esperado">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                  >
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {d?.cli}
                    </span>
                    <span className={`chip ${d?.recCls ?? ''}`}>{d?.recLbl}</span>
                    <span className={`chip ${d?.prcCls ?? ''}`}>{d?.prcLbl}</span>
                  </div>
                  <button className="icon-btn" type="button" aria-label="Cerrar" onClick={close}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>{d?.title}</h3> <span className="pg-meta">{d?.meta}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-note">{d?.indep}</div>{' '}
                <div className="fl-dg">
                  <section className={`fl-bk ${d?.hlW ?? ''}`}>
                    <div className="fl-bt">
                      Recepción esperada<small>{d?.dayLong}</small>
                    </div>{' '}
                    <div className="fl-mt">
                      <div className="fl-g fl-ax" style={{ display: 'block' }}>
                        <div className="fl-axt">
                          {(hoursAll ?? []).map((h: any, i133: number) => (
                            <i key={i133} style={{ left: `${h?.x ?? ''}%` }}>
                              {h?.t}
                            </i>
                          ))}
                        </div>
                      </div>
                      <div className="fl-tr">
                        <button
                          className="fl-bd pl"
                          type="button"
                          style={{ left: `${d?.pl?.x ?? ''}%`, width: `${d?.pl?.w ?? ''}%` }}
                          title={d?.pl?.tip}
                          aria-label={d?.pl?.tip}
                        />
                        <button
                          className="fl-bd gr"
                          type="button"
                          style={{
                            left: `${d?.gr?.x ?? ''}%`,
                            width: `${d?.gr?.w ?? ''}%`,
                            '--i': '1',
                          }}
                          title={d?.gr?.tip}
                          aria-label={d?.gr?.tip}
                        />
                        <span className="fl-ct" style={{ left: `${d?.cut ?? ''}%` }} />
                        <button
                          className={`fl-mk ${d?.mk?.cls ?? ''}`}
                          type="button"
                          style={{ left: `${d?.mk?.x ?? ''}%` }}
                          title={d?.mk?.tip}
                          aria-label={d?.mk?.tip}
                        />
                      </div>
                    </div>{' '}
                    <div className="fl-hit">
                      <span>Inicio de ventana</span>
                      <b>{d?.ini}</b>
                      <em>desde esta hora se espera el archivo</em>
                      <span>Hora límite de recepción oportuna</span>
                      <b>{d?.lim}</b>
                      <em>{d?.limNote}</em>
                      <span>Hora de corte para declarar no recibido</span>
                      <b>{d?.cor}</b>
                      <em>{d?.corNote}</em>
                      <span>Llegada registrada</span>
                      <b>{d?.arrT}</b>
                      <em>{d?.arrNote}</em>
                    </div>
                  </section>{' '}
                  <section className={`fl-bk ${d?.hlA ?? ''}`}>
                    <div className="fl-bt">El archivo</div>{' '}
                    <div className="fl-kv">
                      <span>Identificador</span>
                      <b>{d?.art}</b>
                      <span>Versión</span>
                      <b>{d?.ver}</b>
                      <span>Filas</span>
                      <b>{d?.rows}</b>
                      <span>Formato y canal</span>
                      <b>{d?.fmt}</b>
                      <span>Huella SHA-256</span>
                      <b>{d?.sha}</b>
                      <span>Registrado por</span>
                      <b>{d?.who}</b>
                      <span>Calendario</span>
                      <b>Días hábiles de Chile, hora de Santiago</b>
                    </div>
                  </section>{' '}
                  <section className={`fl-bk full ${d?.hlE ?? ''}`} data-vk-fr="1">
                    <div className="fl-bt">
                      Ejecución real<small>{d?.evSub}</small>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="fl-ev">
                      <div className="vk-tt" data-vk-for="fl-ev" />
                      <div
                        className="fl-ev"
                        role="table"
                        aria-label="Eventos de procesamiento"
                        data-vk="fl-ev"
                        data-vk-name="Eventos de procesamiento"
                        data-vk-h=".fl-eh"
                        data-vk-r=".fl-er"
                        data-vk-inline="1"
                      >
                        <div className="fl-eh">
                          <span>Hora</span>
                          <span>Etapa</span>
                          <span>Estado</span>
                          <span>Duración</span>
                          <span>Detalle</span>
                          <span>Responsable</span>
                          <span>Referencia de auditoría</span>
                        </div>{' '}
                        {(d?.events ?? []).map((e: any, i134: number) => (
                          <div key={i134} className="fl-er">
                            <span className="tm">{e?.t}</span>
                            <span>{e?.stage}</span>
                            <span>
                              <span className={`chip ${e?.cls ?? ''}`}>{e?.lbl}</span>
                            </span>
                            <span className="tm">{e?.dur}</span>
                            <span>{e?.note}</span>
                            <span>{e?.who}</span>
                            <span className="mono">{e?.ref}</span>
                          </div>
                        ))}{' '}
                        {d?.noEvents ? (
                          <div className="fl-none2">
                            <span>{d?.noEventsMsg}</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </section>{' '}
                  <section className="fl-bk full">
                    <div className="fl-bt">
                      Historial de recepción
                      <small>
                        {'últimos '}
                        {d?.histN}
                        {' días hábiles'}
                      </small>
                    </div>{' '}
                    <div className="fl-hist" role="list">
                      {(d?.hist ?? []).map((x: any, i135: number) => (
                        <div
                          key={i135}
                          className={`fl-hd ${x?.cur ?? ''}`}
                          role="listitem"
                          title={x?.tip}
                        >
                          <i className={`fl-mk static ${x?.cls ?? ''}`} />
                          <span>{x?.d}</span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="mini">{d?.histNote}</span>
                  </section>
                </div>{' '}
                <span className="mini">
                  Todo evento queda en la bitácora con su fecha, su autor o automatización y su
                  referencia.
                </span>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasLn ? (
          <>
            <div className="dv" onClick={closeLn} />{' '}
            <aside className="dr fl-dr cn-dr" aria-label="Detalle de la posición">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                  >
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {ln?.cli}
                    </span>
                    <span className={`chip ${ln?.resCls ?? ''}`}>{ln?.resLbl}</span>
                    {ln?.hasCode ? <span className="tag">{ln?.code}</span> : null}
                  </div>
                  <button className="icon-btn" type="button" aria-label="Cerrar" onClick={closeLn}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>{ln?.title}</h3> <span className="pg-meta">{ln?.meta}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-note">{ln?.lead}</div>{' '}
                <div className="fl-dg">
                  <section className="fl-bk full">
                    <div className="fl-bt">
                      Custodio frente a varenne<small>Delta = custodio − varenne</small>
                    </div>{' '}
                    <div
                      className="cn-cmp"
                      role="table"
                      aria-label="Comparación entre custodio y varenne"
                    >
                      <div className="cn-ch">
                        <span />
                        <span className="n">Custodio</span>
                        <span className="n">varenne</span>
                        <span className="n">Delta</span>
                      </div>{' '}
                      {(ln?.cmp ?? []).map((c: any, i136: number) => (
                        <div key={i136} className="cn-cr">
                          <span>{c?.k}</span>
                          <span className="n">{c?.c}</span>
                          <span className="n">{c?.v}</span>
                          <span className={`n ${c?.cls ?? ''}`}>{c?.d}</span>
                        </div>
                      ))}
                    </div>
                  </section>{' '}
                  <section className="fl-bk full">
                    <div className="fl-bt">Causa y glosa</div> <p className="cn-gl">{ln?.head}</p>{' '}
                    {ln?.hasExpl ? <span className="mini">{ln?.expl}</span> : null}{' '}
                    <dl className="cn-ev">
                      <span>Regla utilizada</span>
                      <b>{ln?.rule}</b>
                      {ln?.hasRuleNote ? (
                        <>
                          <span>Estado del mapeo</span>
                          <b>{ln?.ruleNote}</b>
                        </>
                      ) : null}
                    </dl>
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">Evidencia del diagnóstico</div>{' '}
                    <dl className="cn-ev">
                      {(ln?.evid ?? []).map((e: any, i137: number) => (
                        <Fragment key={i137}>
                          <span>{e?.k}</span>
                          <b>{e?.v}</b>
                        </Fragment>
                      ))}
                    </dl>{' '}
                    {ln?.hasNote ? <span className="mini">{ln?.note}</span> : null}{' '}
                    {hasAskV ? (
                      <div className="tk-act2" style={{ marginTop: '6px' }}>
                        <button className="btn btn-secondary tk-sm" type="button" onClick={askV} aria-expanded={ask?.open}>
                          {askLbl}
                        </button>
                      </div>
                    ) : null}
                    {ask?.open ? (
                      <div className="field cn-ask">
                        <label htmlFor="cn-ask">Pregunta para la firma</label>
                        <textarea
                          id="cn-ask"
                          className="input"
                          rows={4}
                          style={{ height: 'auto', padding: '12px 16px' }}
                          value={ask?.txt}
                          onChange={ask?.setTxt}
                          aria-invalid={ask?.err ? true : undefined}
                        />
                        {ask?.err ? (
                          <span className="cn-err" role="alert">
                            {ask?.err}
                          </span>
                        ) : null}
                        <div className="tk-act2">
                          <button className="btn btn-accent tk-sm" type="button" onClick={ask?.save}>
                            Guardar la pregunta
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {ask?.hecha ? (
                      <div className="cn-ask-ok" role="status">
                        <EstadoAccion texto="Pregunta preparada" en={ask?.en} tono="c-resp" />
                        <span>«{ask?.texto}»</span>
                        <button className="btn btn-ghost tk-sm" type="button" onClick={ask?.retirar}>
                          Retirar
                        </button>
                      </div>
                    ) : null}
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">Información usada</div>{' '}
                    <dl className="cn-ev">
                      {(ln?.kv ?? []).map((e: any, i138: number) => (
                        <Fragment key={i138}>
                          <span>{e?.k}</span>
                          <b>{e?.v}</b>
                        </Fragment>
                      ))}
                    </dl>
                  </section>{' '}
                  <section className="fl-bk full" data-vk-fr="1">
                    <div className="fl-bt">
                      Movimientos relacionados<small>{ln?.movSub}</small>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="cn-mv">
                      <div className="vk-tt" data-vk-for="cn-mv" />
                      <div
                        className="cn-mt"
                        role="table"
                        aria-label="Movimientos relacionados"
                        data-vk="cn-mv"
                        data-vk-name="Movimientos relacionados"
                        data-vk-h=".cn-mh"
                        data-vk-r=".cn-mr"
                        data-vk-inline="1"
                      >
                        <div className="cn-mh cn-c5">
                          <span>Fecha de operación</span>
                          <span>Tipo</span>
                          <span>Cantidad</span>
                          <span>Referencia</span>
                          <span>Recepción y liquidación</span>
                        </div>{' '}
                        {(ln?.mov ?? []).map((m: any, i139: number) => (
                          <div key={i139} className="cn-mr cn-c5">
                            <span>{m?.f}</span>
                            <span>{m?.t}</span>
                            <span className="tm">{m?.q}</span>
                            <span className="mono">{m?.ref}</span>
                            <span>{m?.e}</span>
                          </div>
                        ))}{' '}
                        {ln?.noMov ? (
                          <div className="fl-none2">
                            <span>{ln?.noMovMsg}</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </section>{' '}
                  <section className="fl-bk full" data-vk-fr="1">
                    <div className="fl-bt">
                      Precios, fuentes y tipos de cambio<small>{ln?.pxSub}</small>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="cn-px">
                      <div className="vk-tt" data-vk-for="cn-px" />
                      <div
                        className="cn-mt"
                        role="table"
                        aria-label="Precios, fuentes y tipos de cambio"
                        data-vk="cn-px"
                        data-vk-name="Precios y tipos de cambio"
                        data-vk-h=".cn-mh"
                        data-vk-r=".cn-mr"
                        data-vk-inline="1"
                      >
                        <div className="cn-mh cn-c5">
                          <span>Dato</span>
                          <span>Lado</span>
                          <span>Valor</span>
                          <span>Fecha</span>
                          <span>Fuente</span>
                        </div>{' '}
                        {(ln?.px ?? []).map((m: any, i140: number) => (
                          <div key={i140} className="cn-mr cn-c5">
                            <span>{m?.k}</span>
                            <span>{m?.side}</span>
                            <span className="tm">{m?.v}</span>
                            <span>{m?.d}</span>
                            <span>{m?.src}</span>
                          </div>
                        ))}{' '}
                        {ln?.noPx ? (
                          <div className="fl-none2">
                            <span>{ln?.noPxMsg}</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </section>{' '}
                  <section className="fl-bk full" data-vk-fr="1">
                    <div className="fl-bt">
                      Archivos originales<small>{ln?.filesSub}</small>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="cn-fl">
                      <div className="vk-tt" data-vk-for="cn-fl" />
                      <div
                        className="cn-mt"
                        role="table"
                        aria-label="Archivos originales"
                        data-vk="cn-fl"
                        data-vk-name="Archivos originales"
                        data-vk-h=".cn-mh"
                        data-vk-r=".cn-mr"
                        data-vk-inline="1"
                      >
                        <div className="cn-mh cn-c4">
                          <span>Archivo</span>
                          <span>Versión</span>
                          <span>Recibido</span>
                          <span>Huella SHA-256</span>
                        </div>{' '}
                        {(ln?.files ?? []).map((m: any, i141: number) => (
                          <div key={i141} className="cn-mr cn-c4">
                            <span>{m?.n}</span>
                            <span>{m?.v}</span>
                            <span className="tm">{m?.r}</span>
                            <span className="mono">{m?.h}</span>
                          </div>
                        ))}{' '}
                        {ln?.noFiles ? (
                          <div className="fl-none2">
                            <span>No hay archivos asociados.</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">
                      Resultados históricos
                      <small>{ln?.histSub}</small>
                    </div>{' '}
                    <div className="cn-hist" role="list">
                      {(ln?.hist ?? []).map((x: any, i142: number) => (
                        <div
                          key={i142}
                          className={`cn-hd ${x?.cur ?? ''}`}
                          role="listitem"
                          title={x?.tip}
                        >
                          <i className={x?.cls} />
                          <span>{x?.d}</span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="mini">
                      Círculo lleno: cuadrado. Círculo hueco: justificado.
                    </span>
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">Reprocesamientos</div>{' '}
                    <dl className="cn-ev">
                      {(ln?.rep ?? []).map((e: any, i143: number) => (
                        <Fragment key={i143}>
                          <span>{e?.k}</span>
                          <b>{e?.v}</b>
                        </Fragment>
                      ))}
                    </dl>{' '}
                    {ln?.noRep ? <span className="mini">{ln?.noRepMsg}</span> : null}
                  </section>
                </div>{' '}
                <span className="mini">
                  La corrida y el snapshot identifican exactamente qué versión de los datos produjo
                  este resultado.
                </span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
