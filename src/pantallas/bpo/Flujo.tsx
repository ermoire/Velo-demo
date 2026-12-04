// Origen: Flujo.dc.html (4 · Motor de ingesta · Flujo de ingesta)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Flujo.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Flujo.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Flujo.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Flujo(props: any) {
  const dc_ = useDC(Component, props)
  const {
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
    goMov,
    goPre,
    goRec,
    goSal,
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
    t,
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
              <img src="/recursos/wordmark-negro.svg" alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '151px' }}>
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
                  className="vk-r vk-c cur"
                  href="/bpo/flujo"
                  aria-current="page"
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
            {'Equipo › Cierre › '}
            <b>Flujo de ingesta</b>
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
          <div className="page-head" style={{ alignItems: 'flex-end' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Flujo de ingesta</h1> <div className="pg-meta">{meta}</div>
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
            <div className="tabs" role="tablist" aria-label="Flujos de información">
              <button
                className="tab"
                role="tab"
                aria-selected={t?.mov?.on}
                type="button"
                onClick={goMov}
              >
                Movimientos{t?.mov?.has ? <span className="n">{t?.mov?.n}</span> : null}
              </button>{' '}
              <button
                className="tab"
                role="tab"
                aria-selected={t?.sal?.on}
                type="button"
                onClick={goSal}
              >
                Saldos y posiciones{t?.sal?.has ? <span className="n">{t?.sal?.n}</span> : null}
              </button>{' '}
              <button
                className="tab"
                role="tab"
                aria-selected={t?.pre?.on}
                type="button"
                onClick={goPre}
              >
                Precios{t?.pre?.has ? <span className="n">{t?.pre?.n}</span> : null}
              </button>
            </div>{' '}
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
                  {(cliOpts ?? []).map((o: any, i175: number) => (
                    <option key={i175} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.l}
                    </option>
                  ))}
                </select>{' '}
                <select className="mv-sel" aria-label="Custodio o fuente" onChange={onCus}>
                  {(cusOpts ?? []).map((o: any, i176: number) => (
                    <option key={i176} value={o?.v} data-sel={o?.sel || undefined}>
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
                        <span>Estado</span>
                        <span>Versión</span>
                        <span>Acción</span>
                      </div>{' '}
                      {(rows ?? []).map((r: any, i177: number) => (
                        <button key={i177} className="fl-r" type="button" onClick={r?.openAny}>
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
                            <span className={`chip ${r?.stCls ?? ''}`} title={r?.stTip}>
                              {r?.stLbl}
                            </span>
                            <span className="sub">{r?.stSub}</span>
                          </span>
                          <span>
                            {r?.ver}
                            <span className="sub">{r?.verSub}</span>
                          </span>
                          <span className="fl-ac">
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
                                ✓ Escalado
                                <br />
                                {r?.escT}
                              </span>
                            ) : null}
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
                        {(hours ?? []).map((h: any, i178: number) => (
                          <i key={i178} style={{ left: `${h?.x ?? ''}%` }}>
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
                      {(rows ?? []).map((r: any, i179: number) => (
                        <div key={i179} className="fl-g fl-ln" role="row">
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
                                      {(r?.ex?.segs ?? []).map((s: any, i180: number) => (
                                        <button
                                          key={i180}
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
              <section className="cn-ctl" aria-label="Control del proceso de conciliación">
                <div>
                  <div className="card-t">Control del proceso</div>
                  <div className="card-s">
                    Aquí se ve lo que impide cerrar: un archivo que falta o una diferencia sin causa
                    sustentada. Un problema así nunca aparece como resultado de una posición.
                  </div>
                </div>{' '}
                <div>
                  {(ctl ?? []).map((d: any, i181: number) => (
                    <div key={i181} className="fl-dep cn-dep">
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
                      <select className="mv-sel" aria-label="Cliente" onChange={onCli}>
                        {(cliOpts ?? []).map((o: any, i182: number) => (
                          <option key={i182} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.l}
                          </option>
                        ))}
                      </select>{' '}
                      <select className="mv-sel" aria-label="Custodio" onChange={onCus}>
                        {(cusOpts ?? []).map((o: any, i183: number) => (
                          <option key={i183} value={o?.v} data-sel={o?.sel || undefined}>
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
                      {(lines ?? []).map((r: any, i184: number) => (
                        <div key={i184} className="cn-r" aria-selected={r?.chkStr}>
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
                          <span>{r?.port}</span>{' '}
                          <span>
                            <button className="cn-nm" type="button" onClick={r?.open}>
                              {r?.asset}
                            </button>
                            <span className="sub">{r?.name}</span>
                          </span>{' '}
                          <span>{r?.ccy}</span> <span className="n">{r?.qC}</span>
                          <span className="n">{r?.qV}</span>
                          <span className={`n ${r?.dqCls ?? ''}`}>{r?.dq}</span>{' '}
                          <span className="n">{r?.pC}</span>
                          <span className="n">{r?.pV}</span>
                          <span className={`n ${r?.dpCls ?? ''}`}>{r?.dp}</span>{' '}
                          <span className="n">{r?.mC}</span>
                          <span className="n">{r?.mV}</span>
                          <span className={`n ${r?.dmCls ?? ''}`}>{r?.dm}</span>{' '}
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
                    Delta = custodio − varenne. Las tolerancias y las fuentes de precio son valores
                    de ejemplo: salen del contrato del custodio y de la política de la organización.
                    «Justificado» no es un ajuste: la diferencia sigue ahí, con su causa y su
                    evidencia. Datos de ejemplo.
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
                <h3>{d?.title}</h3> <span className="pg-meta">{d?.meta}</span>{' '}
                <div className="fl-dd" role="group" aria-label="Fecha del archivo">
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Día hábil anterior"
                    title="Día hábil anterior"
                    onClick={d?.dPrev}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M12 5l-5 5 5 5" />
                    </svg>
                  </button>
                  <input
                    type="date"
                    className="fl-ddi"
                    aria-label="Ver otra fecha"
                    value={d?.dIso}
                    max={d?.dMax}
                    onChange={d?.dSet}
                  />
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Día hábil siguiente"
                    title="Día hábil siguiente"
                    onClick={d?.dNext}
                    disabled={d?.dNextOff}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M8 5l5 5-5 5" />
                    </svg>
                  </button>
                  <span className="fl-ddl">{d?.dLbl}</span>
                  {d?.isPast ? (
                    <>
                      <span className="chip c-pend">Fecha pasada</span>
                      <button className="btn btn-ghost tk-sm" type="button" onClick={d?.dToday}>
                        Volver a hoy
                      </button>
                    </>
                  ) : null}
                </div>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-dtabs" role="tablist" aria-label="Vista del archivo">
                  <button
                    className="tab"
                    type="button"
                    role="tab"
                    aria-selected={d?.tDet}
                    onClick={d?.goDet}
                  >
                    Recepción y ejecución
                  </button>
                  <button
                    className="tab"
                    type="button"
                    role="tab"
                    aria-selected={d?.tVal}
                    onClick={d?.goVal}
                  >
                    Validaciones<span className="n">{d?.valN}</span>
                  </button>
                </div>{' '}
                {d?.isDet ? (
                  <>
                    <div className="fl-note">{d?.indep}</div>{' '}
                    <div className="fl-dg">
                      <section className={`fl-bk ${d?.hlW ?? ''}`}>
                        <div className="fl-bt">
                          Recepción esperada<small>{d?.dayLong}</small>
                        </div>{' '}
                        <div className="fl-mt">
                          <div className="fl-g fl-ax" style={{ display: 'block' }}>
                            <div className="fl-axt">
                              {(hoursAll ?? []).map((h: any, i185: number) => (
                                <i key={i185} style={{ left: `${h?.x ?? ''}%` }}>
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
                            {(d?.events ?? []).map((e: any, i186: number) => (
                              <div key={i186} className="fl-er">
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
                          {(d?.hist ?? []).map((x: any, i187: number) => (
                            <div
                              key={i187}
                              className={`fl-hd ${x?.cur ?? ''}`}
                              role="listitem"
                              title={`${x?.tip ?? ''} · clic para ver ese día`}
                              onClick={x?.pick}
                              style={{ cursor: 'pointer' }}
                            >
                              <i className={`fl-mk static ${x?.cls ?? ''}`} />
                              <span>{x?.d}</span>
                            </div>
                          ))}
                        </div>{' '}
                        <span className="mini">{d?.histNote}</span>
                      </section>
                    </div>
                  </>
                ) : null}{' '}
                {d?.isVal ? (
                  <>
                    <div className="fl-note">{d?.valLead}</div>{' '}
                    <section className="fl-bk full">
                      <div className="fl-bt">
                        Controles de coherencia automática<small>{d?.valSub}</small>
                      </div>{' '}
                      <div className="fl-vl" role="table" aria-label="Controles de coherencia">
                        <div className="fl-vh" role="row">
                          <span>Control</span>
                          <span>Qué revisa</span>
                          <span>Resultado</span>
                          <span>Detalle</span>
                          <span>Solución</span>
                          <span>Referencia de auditoría</span>
                        </div>{' '}
                        {(d?.val ?? []).map((v: any, i188: number) => (
                          <div key={i188} className="fl-vr" role="row">
                            <span className="mono">{v?.id}</span>
                            <span>
                              <b>{v?.n}</b>
                              <span className="sub">{v?.q}</span>
                            </span>
                            <span>
                              <span className={`chip ${v?.cls ?? ''}`}>{v?.st}</span>
                            </span>
                            <span className="muted">{v?.det}</span>
                            <span className={v?.solCls}>{v?.sol}</span>
                            <span className="mono fl-vref">{v?.ref}</span>
                          </div>
                        ))}
                      </div>
                    </section>{' '}
                    <section className="fl-bk full">
                      <div className="fl-bt">
                        Resuelto por reglas automáticas
                        <small>no requiere acción · queda en la trazabilidad</small>
                      </div>{' '}
                      {(d?.rules ?? []).map((r: any, i189: number) => (
                        <div key={i189} className="fl-rl">
                          <div>
                            <b>{r?.t}</b>
                            <span className="sub">{r?.d}</span>
                          </div>
                          <span className="chip chip-info">{r?.k}</span>
                        </div>
                      ))}{' '}
                      {d?.noRules ? (
                        <span className="mini">
                          Ninguna regla automática se aplicó a este archivo.
                        </span>
                      ) : null}
                    </section>{' '}
                    <section className="fl-bk full">
                      <div className="fl-bt">
                        Pasa a casuísticas<small>necesita una persona</small>
                      </div>{' '}
                      <div className="fl-rl">
                        <div>
                          <b>{d?.toCase}</b>
                          <span className="sub">{d?.toCaseSub}</span>
                        </div>
                        <a className="btn btn-secondary tk-sm" href="/bpo/proceso">
                          Abrir en Proceso del día
                        </a>
                      </div>
                    </section>
                  </>
                ) : null}{' '}
                <span className="mini">
                  Todo evento queda en la bitácora con su fecha, su autor o automatización y su
                  referencia. Datos de ejemplo.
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
                      {(ln?.cmp ?? []).map((c: any, i190: number) => (
                        <div key={i190} className="cn-cr">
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
                      {(ln?.evid ?? []).map((e: any, i191: number) => (
                        <Fragment key={i191}>
                          <span>{e?.k}</span>
                          <b>{e?.v}</b>
                        </Fragment>
                      ))}
                    </dl>{' '}
                    {ln?.hasNote ? <span className="mini">{ln?.note}</span> : null}{' '}
                    {hasAskV ? (
                      <div className="tk-act2" style={{ marginTop: '6px' }}>
                        <a className="btn btn-secondary tk-sm" href="#validaciones">
                          Preparar una pregunta al cliente
                        </a>
                      </div>
                    ) : null}
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">Información usada</div>{' '}
                    <dl className="cn-ev">
                      {(ln?.kv ?? []).map((e: any, i192: number) => (
                        <Fragment key={i192}>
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
                        {(ln?.mov ?? []).map((m: any, i193: number) => (
                          <div key={i193} className="cn-mr cn-c5">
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
                        {(ln?.px ?? []).map((m: any, i194: number) => (
                          <div key={i194} className="cn-mr cn-c5">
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
                        {(ln?.files ?? []).map((m: any, i195: number) => (
                          <div key={i195} className="cn-mr cn-c4">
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
                      <small>mismo activo y cuenta, últimos 5 días hábiles</small>
                    </div>{' '}
                    <div className="cn-hist" role="list">
                      {(ln?.hist ?? []).map((x: any, i196: number) => (
                        <div
                          key={i196}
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
                      {(ln?.rep ?? []).map((e: any, i197: number) => (
                        <Fragment key={i197}>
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
                  este resultado. Datos de ejemplo.
                </span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
