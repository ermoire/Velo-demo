// Origen: QA.dc.html (4c · QA · precios, rentabilidades y posiciones)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./QA.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './QA.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './QA.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function QA(props: any) {
  const dc_ = useDC(Component, props)
  const {
    cancelJus,
    clearCtl,
    close,
    cols,
    ctlLead,
    ctls,
    d,
    doJus,
    drCls,
    exLead,
    full,
    fullLbl,
    hasCtl,
    heads,
    jusOff,
    jusOpen,
    none,
    notFull,
    note,
    noteOff,
    open,
    rows,
    setMot,
    sts,
    sum,
    sumSub,
    tabName,
    tabs,
    tiles,
    toggleFull,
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
              <div className="vk-list" style={{ '--y0': '277px' }}>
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
                  className="vk-r vk-c cur"
                  href="/bpo/qa"
                  aria-current="page"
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
            <b>QA</b>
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
        <div className="pg">
          <div className="page-head" style={{ alignItems: 'flex-end' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>QA</h1>{' '}
              <div className="pg-meta">
                Martes 22 sep 2026 · 09:40 · controles de calidad sobre precios, rentabilidades y
                posiciones antes de liberar · datos de ejemplo
              </div>
            </div>{' '}
            <span className="mini">Corrida 2026-09-22-A · 08:55</span>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt" />{' '}
          <p className="ed-sum">
            {sum}
            <small>{sumSub}</small>
          </p>{' '}
          <div className="fl-tabrow">
            <div className="tabs" role="tablist" aria-label="Tipo de QA">
              {(tabs ?? []).map((t: any, i366: number) => (
                <button
                  key={i366}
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
          <div className="ed-tiles" role="group" aria-label="Resumen del QA">
            {(tiles ?? []).map((t: any, i367: number) => (
              <div key={i367} className="eq-t qa-t">
                <span className="k">
                  <i className={`sq ${t?.sq ?? ''}`} />
                  {t?.k}
                </span>
                <span className="v">{t?.v}</span>
                <span className="s">{t?.s}</span>
              </div>
            ))}
          </div>{' '}
          {note?.has ? (
            <div className="vnote ok">
              <span>
                <b>{note?.t}</b> {note?.d}
              </span>
              <button className="btn btn-ghost tk-sm" type="button" onClick={noteOff}>
                Cerrar
              </button>
            </div>
          ) : null}{' '}
          <section className="eq-sec" aria-label="Controles">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  {'Controles de '}
                  {tabName}
                </h2>
                <p className="eq-lead">{ctlLead}</p>
              </div>
            </div>{' '}
            <div className="qa-ctl">
              {(ctls ?? []).map((c: any, i368: number) => (
                <button
                  key={i368}
                  className="qa-c"
                  type="button"
                  aria-pressed={c?.on}
                  onClick={c?.pick}
                >
                  <span className="qa-c-h">
                    <span className="mono mini">{c?.id}</span>
                    <span className={`chip ${c?.stCls ?? ''}`}>{c?.stLbl}</span>
                  </span>
                  <b>{c?.name}</b>
                  <span className="mini">{c?.rule}</span>
                  <span className="qa-c-n">{c?.n}</span>
                </button>
              ))}
            </div>
          </section>{' '}
          <section className="eq-sec" aria-label="Excepciones">
            <div className="fl-tabrow">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Excepciones
                </h2>
                <p className="eq-lead" style={{ margin: '4px 0 0' }}>
                  {exLead}
                </p>
              </div>{' '}
              <div className="fl-fl" role="group" aria-label="Filtrar por estado">
                {(sts ?? []).map((f: any, i369: number) => (
                  <button
                    key={i369}
                    className="mv-pill"
                    type="button"
                    aria-pressed={f?.on}
                    onClick={f?.pick}
                  >
                    {f?.lbl} <b>{f?.n}</b>
                  </button>
                ))}{' '}
                {hasCtl ? (
                  <button className="mv-pill" type="button" onClick={clearCtl}>
                    Quitar control
                  </button>
                ) : null}
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="qa-ex">
              <div className="vk-tt" data-vk-for="qa-ex" />{' '}
              <div
                className="eqt"
                style={{ '--cols': cols, '--w': '1240px' }}
                role="table"
                aria-label="Excepciones de QA"
                data-vk="qa-ex"
                data-vk-name="QA · excepciones"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  {(heads ?? []).map((h: any, i370: number) => (
                    <span key={i370} role="columnheader" className={h?.c}>
                      {h?.t}
                    </span>
                  ))}
                </div>{' '}
                {(rows ?? []).map((r: any, i371: number) => (
                  <button
                    key={i371}
                    className={`eqr ${r?.selCls ?? ''}`}
                    type="button"
                    role="row"
                    onClick={r?.open}
                  >
                    <span>
                      <span className="cm">{r?.a}</span>
                      <span className="sub">{r?.aS}</span>
                    </span>{' '}
                    <span>
                      <span className="cm">{r?.b}</span>
                      <span className="sub">{r?.bS}</span>
                    </span>{' '}
                    <span className="n">{r?.c}</span> <span className="n">{r?.d}</span>{' '}
                    <span className={`n ${r?.eCls ?? ''}`}>{r?.e}</span>{' '}
                    <span>
                      <span className="mono mini">{r?.ctl}</span>
                      <span className="sub" style={{ whiteSpace: 'normal' }}>
                        {r?.ctlN}
                      </span>
                    </span>{' '}
                    <span>
                      <span className={`chip ${r?.stCls ?? ''}`}>{r?.stLbl}</span>
                      <span className="sub">{r?.stSub}</span>
                    </span>{' '}
                    <span className="n">{r?.imp}</span>
                  </button>
                ))}{' '}
                {none ? (
                  <div className="fl-none2">
                    <span>No hay excepciones con estos filtros.</span>
                  </div>
                ) : null}
              </div>
            </div>{' '}
            <p className="tk-note">
              Una excepción abierta retiene la cartola: no se libera hasta corregirla o aceptarla
              con justificación. Quien acepta no puede ser quien la propuso (cuatro ojos). Cifras de
              ejemplo.
            </p>
          </section>
        </div>{' '}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="q-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="q-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="q-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="q-ai" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
        </svg>{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className={`dr has-foot ${drCls ?? ''}`} aria-label="Detalle de la excepción">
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
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {d?.tag}
                    </span>
                    <span className={`chip ${d?.stCls ?? ''}`}>{d?.stLbl}</span>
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
                          <use href="#q-contraer" />
                        </svg>
                      ) : null}
                      {notFull ? (
                        <svg className="pc-ic">
                          <use href="#q-expandir" />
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
                        <use href="#q-cerrar" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{d?.title}</h3> <span className="pg-meta">{d?.meta}</span>{' '}
                <div className="dr-acts">
                  {(d?.acts ?? []).map((a: any, i372: number) => (
                    <button
                      key={i372}
                      className={`btn ${a?.cls ?? ''} tk-sm`}
                      type="button"
                      onClick={a?.go}
                      disabled={a?.off}
                    >
                      {a?.lbl}
                    </button>
                  ))}{' '}
                  <span className="mini">{d?.foot}</span>
                </div>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-dg">
                  <section className="fl-bk">
                    <div className="fl-bt">Lo que se observó</div>{' '}
                    <div className="fl-kv">
                      {(d?.kv ?? []).map((k: any, i373: number) => (
                        <Fragment key={i373}>
                          <span>{k?.k}</span>
                          <b>{k?.v}</b>
                        </Fragment>
                      ))}
                    </div>
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">
                      Control<small>{d?.ctl}</small>
                    </div>{' '}
                    <p className="eq-lead" style={{ margin: '0' }}>
                      {d?.rule}
                    </p>{' '}
                    <div className="fl-kv">
                      <span>Umbral</span>
                      <b>{d?.th}</b>
                      <span>Resultado</span>
                      <b className="neg">{d?.res}</b>
                    </div>
                  </section>{' '}
                  <div className="vai fl-bk full">
                    <span className="vdraft">
                      <svg className="pc-ic">
                        <use href="#q-ai" />
                      </svg>
                      Causa probable · propuesta por varenne
                    </span>
                    <b>{d?.why}</b>
                    <span className="mini">
                      Es una hipótesis: no corrige ni acepta nada por sí sola.
                    </span>
                  </div>{' '}
                  <section className="fl-bk full">
                    <div className="fl-bt">
                      Cartolas afectadas
                      <small>quedan retenidas mientras la excepción esté abierta</small>
                    </div>{' '}
                    <div className="vkv">
                      {(d?.carts ?? []).map((c: any, i374: number) => (
                        <div key={i374}>
                          <span className="k">{c?.k}</span>
                          <span className="v">{c?.v}</span>
                        </div>
                      ))}
                    </div>
                  </section>{' '}
                  <section className="fl-bk full">
                    <div className="fl-bt">
                      Historial<small>append-only</small>
                    </div>
                    <ul className="vhist">
                      {(d?.hist ?? []).map((h: any, i375: number) => (
                        <li key={i375}>
                          <i />
                          <span>{h?.t}</span>
                          <span>{h?.at}</span>
                        </li>
                      ))}
                    </ul>
                  </section>{' '}
                  {jusOpen ? (
                    <section className="fl-bk full">
                      <div className="fl-bt">Aceptar con justificación</div>
                      <div className="field">
                        <label htmlFor="qa-mot">
                          Justificación (10 caracteres o más; queda en la cartola y se audita)
                        </label>
                        <textarea
                          id="qa-mot"
                          className="input"
                          rows={3}
                          style={{ height: 'auto', padding: '12px 16px' }}
                          placeholder="Ej.: el emisor pagó dividendo extraordinario el 21-09; la variación es real"
                          onChange={setMot}
                        />
                      </div>{' '}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary tk-sm"
                          type="button"
                          onClick={doJus}
                          disabled={jusOff}
                        >
                          Confirmar
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={cancelJus}>
                          Cancelar
                        </button>
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
