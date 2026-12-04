// Origen: Main.dc.html (1 · Asistente · Mi día)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Main.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Main.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Main.css?inline'
import ImportCartola from './Cartola'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Main(props: any) {
  const dc_ = useDC(Component, props)
  const {
    cd,
    cliLbl,
    clis,
    close,
    dd,
    ddOpen,
    ddToggle,
    drCls,
    full,
    next,
    nextLbl,
    nextTip,
    open,
    scopeTxt,
    selCid,
    tiles,
    toggleFull,
    w,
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
              <div className="vk-list" style={{ '--y0': '25px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a
                  className="vk-r cur"
                  href="/bpo/main"
                  aria-current="page"
                  data-i="0"
                  data-n="1"
                  style={{ '--i': '0' }}
                >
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
            <b>Mi día</b>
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
              <h1>Mi día</h1>{' '}
              <div className="pg-meta">
                {scopeTxt}
                {' · meta de liberación: '}
                <span
                  className="ed-cd"
                  role="timer"
                  aria-label="Tiempo que falta para la meta de liberación"
                >
                  {cd}
                </span>
              </div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="md-cli">
                <span className="mini">Cliente</span>
                <div className="md-dd">
                  <button
                    className="md-dd-b"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={ddOpen}
                    aria-label="Filtrar por cliente"
                    onClick={ddToggle}
                  >
                    <span>{cliLbl}</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M6 8l4 4 4-4" />
                    </svg>
                  </button>
                  {dd ? (
                    <>
                      <div className="md-dd-v" onClick={ddToggle} />
                      <div className="md-dd-l" role="listbox" aria-label="Clientes asignados">
                        <div className="md-dd-h">Tus clientes asignados</div>
                        {(clis ?? []).map((c: any, i253: number) => (
                          <button
                            key={i253}
                            className="md-dd-i"
                            type="button"
                            role="option"
                            aria-selected={c?.selStr}
                            onClick={c?.pick}
                          >
                            <span>{c?.n}</span>
                            <svg className="ck" viewBox="0 0 20 20" aria-hidden="true">
                              <path d="M5 10.5l3.2 3L15 6.5" />
                            </svg>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>{' '}
              <a className="btn btn-secondary tk-sm" href="/bpo/proceso">
                Ir al proceso del día
              </a>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="cli dt" />{' '}
          <div
            className="ed-tiles"
            role="group"
            aria-label="Avance del día"
            style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
          >
            {(tiles ?? []).map((t: any, i254: number) => (
              <a
                key={i254}
                className="eq-t"
                href={t?.href}
                data-go={t?.dest}
                title={t?.tip}
                onClick={t?.go}
              >
                <span className="k">
                  <i className={`sq ${t?.sq ?? ''}`} />
                  {t?.name}
                </span>
                <span className="v">{t?.n}</span>
                <span
                  className="ed-pct"
                  style={{ '--p': t?.p }}
                  aria-label={`Avance ${t?.pct ?? ''}`}
                >
                  <b>{t?.pct}</b>
                </span>
                <span className="s">{t?.sub}</span>
              </a>
            ))}
          </div>{' '}
          <div className="wd-bar">
            <div>
              <h2>{w?.hello}</h2>
              <span className="mini">{w?.helloSub}</span>
            </div>
            <button className="btn btn-secondary tk-sm" type="button" onClick={w?.cfgOpen}>
              Personalizar
            </button>
          </div>{' '}
          <div className="wd-g" aria-label="Widgets de tu día">
            {w?.on?.ck ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.ck, order: w?.ord?.ck }}
                aria-label="Hora y meta"
              >
                <div className="wd-h">
                  <b>Ahora</b>
                  <span>Santiago · UTC−3</span>
                </div>{' '}
                <div className="wd-ck">
                  <div className="wd-tm" role="timer">
                    {w?.clock}
                    <small>{w?.sec}</small>
                  </div>{' '}
                  <div className="wd-dt">{w?.date}</div>{' '}
                  <div className="wd-pb">
                    <div className="wd-pl">
                      <span>
                        {'Liberadas '}
                        {w?.libN}
                        {' de '}
                        {w?.libTot}
                      </span>
                      <span>
                        {'Meta · '}
                        {w?.cd}
                      </span>
                    </div>
                    <div className="wd-pt">
                      <i style={{ width: `${w?.libPct ?? ''}%` }} />
                      <em
                        style={{ left: `${w?.timePct ?? ''}%` }}
                        title="Hora actual en la ventana 08:00 a 12:00"
                      />
                    </div>
                    <div className="wd-pl">
                      <span>08:00</span>
                      <span>12:00</span>
                    </div>
                  </div>{' '}
                  <div className="wd-hi">{w?.pace}</div>{' '}
                  <div className="wd-nx">
                    <span className="mini">Lo próximo</span>
                    <b>{w?.nxN}</b>
                    <span>{w?.nxT}</span>
                  </div>{' '}
                  <div className="wd-tz">
                    {(w?.tz ?? []).map((z: any, i255: number) => (
                      <span key={i255}>
                        <small>{z?.c}</small>
                        {z?.t}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.ag ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.ag, order: w?.ord?.ag }}
                aria-label="Agenda de hoy"
              >
                <div className="wd-h">
                  <b>Agenda de hoy</b>
                  <span>{w?.agSub}</span>
                </div>{' '}
                <div className="wd-ag">
                  {(w?.ev ?? []).map((e: any, i256: number) => (
                    <div key={i256} className={`wd-ev ${e?.cls ?? ''}`}>
                      <span className="t">{e?.t}</span>
                      <i className="d" />
                      <span className="x">
                        {e?.n}
                        <small>{e?.s}</small>
                      </span>
                    </div>
                  ))}{' '}
                  <div className="wd-add">
                    <input
                      className="wd-at"
                      type="time"
                      aria-label="Hora"
                      value={w?.evT}
                      onChange={w?.setEvT}
                    />
                    <input
                      type="text"
                      placeholder="Agregar a tu agenda"
                      aria-label="Evento"
                      value={w?.evN}
                      onChange={w?.setEvN}
                      onKeyDown={w?.evKey}
                    />
                    <button
                      className="btn btn-secondary tk-sm"
                      type="button"
                      onClick={w?.addEv}
                      disabled={w?.evOff}
                    >
                      Agregar
                    </button>
                  </div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.ca ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.ca, order: w?.ord?.ca }}
                aria-label="Calendario"
              >
                <div className="wd-h">
                  <b>Calendario</b>
                  <span>{w?.hcSub}</span>
                </div>{' '}
                <div className="wd-cal">
                  <div
                    className="wd-hc"
                    role="group"
                    aria-label="Países cuyos feriados se muestran"
                  >
                    {(w?.hcChips ?? []).map((c: any, i257: number) => (
                      <button
                        key={i257}
                        type="button"
                        aria-pressed={c?.on}
                        title={c?.tip}
                        onClick={c?.tog}
                      >
                        {c?.l}
                      </button>
                    ))}
                  </div>{' '}
                  <div className="wd-cm">
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Mes anterior"
                      onClick={w?.prevM}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <span>{w?.mName}</span>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Mes siguiente"
                      onClick={w?.nextM}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>{' '}
                  <div className="wd-cg">
                    <span className="h">L</span>
                    <span className="h">M</span>
                    <span className="h">M</span>
                    <span className="h">J</span>
                    <span className="h">V</span>
                    <span className="h">S</span>
                    <span className="h">D</span>{' '}
                    {(w?.days ?? []).map((d: any, i258: number) => (
                      <button
                        key={i258}
                        className={`wd-cd ${d?.cls ?? ''}`}
                        type="button"
                        title={d?.tip}
                        onClick={d?.pick}
                      >
                        {d?.n}
                        {d?.has ? <i /> : null}
                      </button>
                    ))}
                  </div>{' '}
                  <div className="wd-cx">
                    <b>{w?.dayT}</b>
                    {(w?.dayEv ?? []).map((x: any, i259: number) => (
                      <span key={i259}>{x}</span>
                    ))}
                  </div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.td ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.td, order: w?.ord?.td }}
                aria-label="Tus pendientes"
              >
                <div className="wd-h">
                  <b>Tus pendientes</b>
                  <span>{w?.tdSub}</span>
                </div>{' '}
                <div className="wd-td">
                  {(w?.tasks ?? []).map((k: any, i260: number) => (
                    <label key={i260} className={`wd-tk ${k?.cls ?? ''}`}>
                      <input type="checkbox" checked={k?.done} onChange={k?.tog} />
                      <span>
                        {k?.t}
                        <small>{k?.s}</small>
                      </span>
                      <a className={`tg ${k?.tgCls ?? ''}`} href={k?.href}>
                        {k?.tg}
                      </a>
                      {k?.mine ? (
                        <button className="rm" type="button" aria-label="Quitar" onClick={k?.rm}>
                          ×
                        </button>
                      ) : null}
                    </label>
                  ))}{' '}
                  <div className="wd-add">
                    <input
                      type="text"
                      placeholder="Agregar un pendiente propio"
                      aria-label="Nuevo pendiente"
                      value={w?.tdN}
                      onChange={w?.setTdN}
                      onKeyDown={w?.tdKey}
                    />
                    <button
                      className="btn btn-secondary tk-sm"
                      type="button"
                      onClick={w?.addTd}
                      disabled={w?.tdOff}
                    >
                      Agregar
                    </button>
                  </div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.cl ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.cl, order: w?.ord?.cl }}
                aria-label="Avance por cliente"
              >
                <div className="wd-h">
                  <b>Avance por cliente</b>
                  <span>cartolas de hoy</span>
                </div>{' '}
                <div className="wd-cl">
                  {(w?.cli ?? []).map((c: any, i261: number) => (
                    <div key={i261} className="wd-cr">
                      <div className="l">
                        {c?.n}
                        <span>{c?.v}</span>
                      </div>
                      <div className="b" role="img" aria-label={c?.aria}>
                        <i className="ok" style={{ width: `${c?.ok ?? ''}%` }} />
                        <i className="wa" style={{ width: `${c?.wa ?? ''}%` }} />
                      </div>
                    </div>
                  ))}{' '}
                  <div className="wd-lg">
                    <span>
                      <i style={{ background: 'var(--accent)' }} />
                      Liberadas
                    </span>
                    <span>
                      <i style={{ background: 'var(--p-d-5)' }} />
                      En proceso
                    </span>
                    <span>
                      <i style={{ background: 'var(--surface-2, var(--p-n-100))' }} />
                      Por empezar
                    </span>
                  </div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.mk ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.mk, order: w?.ord?.mk }}
                aria-label="Mercado"
              >
                <div className="wd-h">
                  <b>Mercado</b>
                  <span>corte 30-11-2026 · dato de ejemplo</span>
                </div>{' '}
                <div className="wd-mk">
                  {(w?.mkt ?? []).map((m: any, i262: number) => (
                    <div key={i262} className="wd-mr">
                      <span className="n">
                        {m?.n}
                        <small>{m?.s}</small>
                      </span>
                      <svg viewBox="0 0 64 24" aria-hidden="true">
                        <path className={m?.c} d={m?.p} />
                      </svg>
                      <span className="v">
                        {m?.v}
                        <small className={m?.c}>{m?.d}</small>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.rt ? (
              <section
                className="wd wd-rt"
                style={{ '--s': w?.sz?.rt, order: w?.ord?.rt }}
                aria-label="Ritmo de liberación"
              >
                <div className="wd-h">
                  <b>Ritmo de liberación</b>
                  <span>cartolas liberadas acumuladas</span>
                </div>{' '}
                <div style={{ display: 'grid', gap: '10px' }}>
                  <svg viewBox="0 0 560 180" role="img" aria-label={w?.rtAria}>
                    <line className="ax" x1="40" y1="150" x2="540" y2="150" />
                    <line className="ax" x1="40" y1="20" x2="540" y2="20" strokeDasharray="2 4" />
                    <text x="34" y="154" textAnchor="end">
                      0
                    </text>
                    <text x="34" y="24" textAnchor="end">
                      {w?.libTot}
                    </text>
                    <text x="40" y="170" textAnchor="middle">
                      08:00
                    </text>
                    <text x="165" y="170" textAnchor="middle">
                      09:00
                    </text>
                    <text x="290" y="170" textAnchor="middle">
                      10:00
                    </text>
                    <text x="415" y="170" textAnchor="middle">
                      11:00
                    </text>
                    <text x="540" y="170" textAnchor="middle">
                      12:00
                    </text>
                    <path className="ar" d={w?.rtArea} />
                    <path className="act" d={w?.rtPath} />
                    {w?.rtPath ? <circle className="dot" cx={w?.rtNx} cy={w?.rtNy} r="5" /> : null}
                  </svg>{' '}
                  <div className="wd-rs">{w?.rtTxt}</div>
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.hm ? (
              <section
                className="wd"
                style={{ '--s': w?.sz?.hm, order: w?.ord?.hm }}
                aria-label="Próximos hitos"
              >
                <div className="wd-h">
                  <b>Próximos hitos</b>
                  <span>del cierre mensual</span>
                </div>{' '}
                <div className="wd-hm">
                  {(w?.hitos ?? []).map((h: any, i263: number) => (
                    <div key={i263} className="wd-hr">
                      <span className="dd">
                        {h?.d}
                        <small>{h?.m}</small>
                      </span>
                      <span className="x">
                        {h?.t}
                        <small>{h?.s}</small>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}{' '}
            {w?.on?.nt ? (
              <section
                className="wd wd-nt"
                style={{ '--s': w?.sz?.nt, order: w?.ord?.nt }}
                aria-label="Notas"
              >
                <div className="wd-h">
                  <b>Notas</b>
                  <span>{w?.notesSub}</span>
                </div>{' '}
                <div className="wd-nl">
                  {(w?.notes ?? []).map((n: any, i264: number) => (
                    <button key={i264} className="wd-ni" type="button" onClick={n?.open}>
                      <b>{n?.t}</b>
                      <span>{n?.x}</span>
                    </button>
                  ))}{' '}
                  <button
                    className="btn btn-secondary tk-sm"
                    type="button"
                    onClick={w?.openNotes}
                    style={{ justifySelf: 'start' }}
                  >
                    Abrir notas
                  </button>{' '}
                  <span className="mini">
                    También desde el botón Notas de la barra superior, en cualquier pantalla.
                  </span>
                </div>
              </section>
            ) : null}
          </div>
        </div>{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className={`dr dr-ct ${drCls ?? ''}`} aria-label="Cartola">
              <ImportCartola
                cid={selCid}
                role={'analista'}
                full={full}
                onToggleFull={toggleFull}
                onClose={close}
                onNext={next}
                nextLbl={nextLbl}
                nextTip={nextTip}
              />
            </aside>
          </>
        ) : null}{' '}
        {w?.cfg ? (
          <>
            <div className="wd-cfg-v" onClick={w?.cfgClose} />{' '}
            <aside className="wd-cfg" aria-label="Personalizar Mi día">
              <div className="wd-cfg-h">
                <h3>Personalizar Mi día</h3>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Cerrar"
                  onClick={w?.cfgClose}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>
              </div>{' '}
              <div className="wd-cfg-b">
                <div className="wd-cfg-s">
                  <span>Widgets · muestra, ordena y elige el ancho</span>{' '}
                  {(w?.cfgW ?? []).map((c: any, i265: number) => (
                    <div key={i265} className="wd-sw">
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          cursor: 'pointer',
                          flex: '1',
                        }}
                      >
                        <input type="checkbox" checked={c?.on} onChange={c?.tog} />
                        <span>
                          {c?.n}
                          <small>{c?.s}</small>
                        </span>
                      </label>
                      <div className="wd-sz">
                        {(c?.sizes ?? []).map((z: any, i266: number) => (
                          <button
                            key={i266}
                            type="button"
                            aria-pressed={z?.on}
                            onClick={z?.pick}
                            title={z?.tip}
                          >
                            {z?.l}
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-label="Subir"
                          onClick={c?.up}
                          disabled={c?.upOff}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label="Bajar"
                          onClick={c?.dn}
                          disabled={c?.dnOff}
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>{' '}
                <div className="wd-cfg-s">
                  <span>Datos de mercado que quieres ver</span>{' '}
                  {(w?.cfgM ?? []).map((m: any, i267: number) => (
                    <label key={i267} className="wd-sw">
                      <span>
                        {m?.n}
                        <small>{m?.s}</small>
                      </span>
                      <input type="checkbox" checked={m?.on} onChange={m?.tog} />
                    </label>
                  ))}
                </div>
              </div>{' '}
              <div className="wd-cfg-f">
                <button className="btn btn-ghost tk-sm" type="button" onClick={w?.reset}>
                  Volver a lo predeterminado
                </button>
                <button className="btn btn-primary tk-sm" type="button" onClick={w?.cfgClose}>
                  Listo
                </button>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
