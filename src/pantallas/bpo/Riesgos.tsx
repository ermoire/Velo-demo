// Origen: Riesgos.dc.html (3 · Vista gerencial · Riesgos e insights)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Riesgos.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component, { GESTION_RIESGOS } from './Riesgos.logica'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { useClienteBpo } from '@/datos/cliente-bpo'
import { DECISIONES_AJUSTE, DECISIONES_QA, useAhora, useMapa } from '@/comp/sesion'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Riesgos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Riesgos(props: any) {
  const gestion = useMapa(GESTION_RIESGOS)
  const decisiones = useMapa(DECISIONES_QA)
  const ajustes = useMapa(DECISIONES_AJUSTE)
  const ahora = useAhora()
  const [cliente, elegirCliente] = useClienteBpo()
  const dc_ = useDC(Component, { ...props, gestion, decisiones, ajustes, ahora, cliente, elegirCliente })
  const {
    acc,
    fuentesNota,
    meta,
    nDias,
    porCliente,
    qaCls,
    qaTxt,
    sum,
    todas,
    close,
    d0,
    days,
    drCls,
    full,
    fullLbl,
    grid,
    kpis,
    notFull,
    open,
    pers,
    rec,
    rows,
    s,
    tabs,
    toggleFull,
    ventanaNota,
    wf,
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
              <div className="vk-list" style={{ '--y0': '739px' }}>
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
                  className="vk-r cur"
                  href="/bpo/riesgos"
                  aria-current="page"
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
            {'Equipo › Gerencial › '}
            <b>Riesgos e insights</b>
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
                <div className="gres-f">Resultados · corte 30-11-2026</div>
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
                      <b>INC-20261201-0008 · Forestal Lenga</b>
                      <span>Familia Altamira · salto de +18,6 % en el cierre</span>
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
                  <span className="gp-ft">Corte 30-11-2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Gerencia varenne · menú de tu cuenta"
              >
                <span className="gm">VG</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Gerencia varenne</b>
                  </span>
                  <span className="gp-d">
                    Vista gerencial de riesgos e insights.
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
              <h1>Riesgos e insights</h1>{' '}
              <div className="pg-meta">{meta}</div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <SelectorClienteBpo />
              <div className="seg" role="group" aria-label="Período">
                {(pers ?? []).map((p: any, i376: number) => (
                  <button key={i376} type="button" aria-pressed={p?.on} onClick={p?.pick}>
                    {p?.lbl}
                  </button>
                ))}
              </div>{' '}
              <a className="btn btn-secondary tk-sm" href="/bpo/gerencial">
                Abrir monitor de hoy
              </a>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt" />{' '}
          <p className="ed-sum">
            {sum}
            <small>
              Insights preparados por varenne a partir de las entregas, la cola de casos, los precios y
              la conciliación del corte.
            </small>
          </p>{' '}
          <div className="ed-tiles" role="group" aria-label="Indicadores del corte">
            {(kpis ?? []).map((k: any, i377: number) => (
              <div key={i377} className="eq-t">
                <span className="k">{k?.k}</span>
                <span className="vrow">
                  <span className="v">{k?.v}</span>
                  <span className="vspark" role="img" aria-label={k?.lbl}>
                    {(k?.sp ?? []).map((b: any, i378: number) => (
                      <i key={i378} className={b?.c} style={{ height: b?.h }} />
                    ))}
                  </span>
                </span>
                <span className="s">
                  <span className={k?.dCls}>{k?.d}</span> {k?.ds}
                </span>
                <span className="s">{k?.s}</span>
              </div>
            ))}
          </div>{' '}
          <p className="ri-qa">
            <span>
              <b>Excepciones de QA</b> <span className={qaCls}>{qaTxt}</span>
            </span>
            <a className="btn btn-ghost tk-sm" href={import.meta.env.BASE_URL + 'bpo/qa'}>
              Abrir QA
            </a>
          </p>{' '}
          {todas ? (
            <section className="eq-sec" aria-label="Por cliente">
              <div className="eq-h">
                <div>
                  <h2 className="card-t" style={{ margin: '0' }}>
                    Por cliente
                  </h2>
                  <p className="eq-lead">
                    Las 4 firmas que atiende el equipo al corte. Clic en un cliente muestra solo ese cliente.
                  </p>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="ri-cli">
                <div className="vk-tt" data-vk-for="ri-cli" />{' '}
                <div
                  className="eqt"
                  style={{ '--cols': 'minmax(0,1.4fr) 120px 120px 90px minmax(0,1.1fr) 90px', '--w': '900px' }}
                  role="table"
                  aria-label="Riesgos por cliente"
                  data-vk="ri-cli"
                  data-vk-name="Riesgos por cliente · corte"
                  data-vk-h=".eqh"
                  data-vk-r=".eqr"
                >
                  <div className="eqh" role="row">
                    <span role="columnheader">Cliente</span>
                    <span role="columnheader" className="n">
                      Archivos a tiempo
                    </span>
                    <span role="columnheader" className="n">
                      Cuentas que cuadran
                    </span>
                    <span role="columnheader" className="n">
                      Casos abiertos
                    </span>
                    <span role="columnheader">Excepciones de QA</span>
                    <span role="columnheader" className="n">
                      Riesgos altos
                    </span>
                  </div>{' '}
                  {(porCliente ?? []).map((c: any) => (
                    <button key={c.key} className="eqr" type="button" role="row" onClick={c.pick}>
                      <span>
                        <span className="cm">{c.n}</span>
                        <span className="sub">{c.sub}</span>
                      </span>
                      <span className="n">{c.arch}</span>
                      <span className="n">{c.cuad}</span>
                      <span className="n">{c.casos}</span>
                      <span className={c.qaCls}>{c.qa}</span>
                      <span className={`n ${c.altCls}`}>{c.altos}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          ) : null}{' '}
          <section className="eq-sec" aria-label="Motor de ingesta al corte">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Motor de ingesta · corte 30-11-2026
                </h2>
                <p className="eq-lead">
                  Cuántos archivos, precios y cuentas del corte pasaron cada etapa. Recepción,
                  procesamiento y conciliación se miden por separado. Clic en una fila abre el
                  monitor.
                </p>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="ri-wf">
              <div className="vk-tt" data-vk-for="ri-wf" />{' '}
              <div
                className="eqt"
                style={{ '--cols': '170px repeat(6,minmax(0,1fr))', '--w': '1180px' }}
                role="table"
                aria-label="Motor de ingesta al corte"
                data-vk="ri-wf"
                data-vk-name="Motor de ingesta · corte"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">Flujo</span>
                  <span role="columnheader">Etapa 1</span>
                  <span role="columnheader">Etapa 2</span>
                  <span role="columnheader">Etapa 3</span>
                  <span role="columnheader">Etapa 4</span>
                  <span role="columnheader">Etapa 5</span>
                  <span role="columnheader">Etapa 6</span>
                </div>{' '}
                {(wf ?? []).map((r: any, i379: number) => (
                  <a
                    key={i379}
                    className="eqr"
                    role="row"
                    href="/bpo/gerencial"
                    style={{ minHeight: '76px' }}
                  >
                    <span style={{ fontWeight: '500' }}>{r?.t}</span>
                    {(r?.x ?? []).map((x: any, i380: number) => (
                      <span key={i380}>
                        <span className="pdt" style={{ fontWeight: '500' }}>
                          <i className={`sq ${x?.sq ?? ''}`} />
                          {x?.k}
                        </span>
                        <span className="sub">
                          {x?.v}
                          {' · '}
                          {x?.s}
                        </span>
                      </span>
                    ))}
                  </a>
                ))}
              </div>
            </div>{' '}
            <p className="tk-note">
              Conciliación: solo resultados Cuadrado o Justificado; lo que no tiene causa sustentada
              se cuenta en el control del proceso, nunca como justificado.
            </p>
          </section>{' '}
          <section className="eq-sec" aria-label="Cumplimiento de recepción">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Cumplimiento de recepción por archivo · cartolas de noviembre
                </h2>
                <p className="eq-lead">
                  El incumplimiento queda registrado aunque el archivo se procese después. El
                  procesamiento se muestra aparte: llegar a tiempo no garantiza procesar bien, ni al
                  revés.
                </p>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="ri-rec">
              <div className="vk-tt" data-vk-for="ri-rec" />{' '}
              <div
                className="eqt dense"
                style={{ '--cols': 'minmax(0,1.2fr) 280px 90px minmax(0,1.4fr)', '--w': '980px' }}
                role="table"
                aria-label="Cumplimiento de recepción por archivo"
                data-vk="ri-rec"
                data-vk-name="Cumplimiento de recepción · corte"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">Archivo esperado</span>
                  <span role="columnheader">Una marca por cuenta</span>
                  <span role="columnheader" className="n">
                    En plazo
                  </span>
                  <span role="columnheader">Fuera de plazo y controles</span>
                </div>{' '}
                {(rec ?? []).map((r: any) => (
                  <a key={r?.key} className="eqr" role="row" href="/bpo/gerencial">
                    <span>
                      <span className="cm">{r?.n}</span>
                      <span className="sub">
                        {r?.cli}
                        {' · '}
                        {r?.ventana}
                      </span>
                    </span>
                    <span className="vmk" style={{ '--n': String(r?.d?.length ?? 0) }} role="img" aria-label={r?.lbl}>
                      {(r?.d ?? []).map((d: any, i382: number) => (
                        <i key={i382} className={`fl-mk static ${d?.c ?? ''}`} title={d?.t} />
                      ))}
                    </span>
                    <span className={`n ${r?.okCls ?? ''}`}>{r?.ok}</span>
                    <span className="muted" style={{ whiteSpace: 'normal' }}>
                      {r?.p}
                    </span>
                  </a>
                ))}
              </div>
            </div>{' '}
            <div className="fl-lg" style={{ padding: '0' }} aria-label="Leyenda">
              <span>
                <i className="fl-mk static ok" />
                Recibido a tiempo
              </span>
              <span>
                <i className="fl-mk static late" />
                Recibido con retraso
              </span>
              <span>
                <i className="fl-mk static miss" />
                No recibido
              </span>
              <span>{ventanaNota}</span>
            </div>
          </section>{' '}
          <section className="eq-sec" aria-label="Insights">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  Insights
                </h2>
                <p className="eq-lead">
                  Del corte 30-11-2026, ordenados por riesgo. Clic abre el detalle en el panel al 75 %.
                </p>
              </div>{' '}
              <div className="tabs" role="tablist" aria-label="Nivel de riesgo">
                {(tabs ?? []).map((t: any, i383: number) => (
                  <button
                    key={i383}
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
            <div className="vlist">
              {(rows ?? []).map((r: any) => (
                <button
                  key={r?.key}
                  className="vins"
                  type="button"
                  aria-pressed={r?.on}
                  onClick={r?.pick}
                >
                  <span style={{ display: 'grid', gap: '6px', justifyItems: 'start' }}>
                    <span className={`chip ${r?.chipV ?? ''}`}>{r?.sevV}</span>
                    <span className="mini">{r?.areaV}</span>
                  </span>
                  <span>
                    <span className="t">{r?.t}</span>
                    <span className="e">{r?.e}</span>
                    <span className="m">{r?.mV}</span>
                  </span>
                  <span className="mini">{r?.owner}</span>
                  <span className="mn-go">Abrir</span>
                </button>
              ))}
            </div>{' '}
            <p className="tk-note">{fuentesNota}</p>
          </section>{' '}
          <section className="eq-sec" aria-label="Cumplimiento D+0 por cliente">
            <div className="eq-h">
              <div>
                <h2 className="card-t" style={{ margin: '0' }}>
                  {d0?.t}
                </h2>
                <p className="eq-lead">{d0?.sub}</p>
              </div>{' '}
              <div className="fl-lg" style={{ padding: '0' }}>
                <span>
                  <i className="sq ok" />
                  Mismo día
                </span>
                <span>
                  <i className="sq ok2" />
                  Procesado
                </span>
                <span>
                  <i className="sq proc" />
                  En proceso
                </span>
                <span>
                  <i className="sq err" />
                  Sin procesar
                </span>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="ri-d0">
              <div className="vk-tt" data-vk-for="ri-d0" />{' '}
              <div
                className="eqt dense"
                style={{ '--cols': 'minmax(0,1fr) 260px minmax(0,1fr)', '--w': '760px' }}
                role="table"
                aria-label="Cumplimiento D+0 por cliente"
                data-vk="ri-d0"
                data-vk-name="Cumplimiento D+0 por cliente"
                data-vk-h=".eqh"
                data-vk-r=".eqr"
              >
                <div className="eqh" role="row">
                  <span role="columnheader">Cliente</span>
                  <span role="columnheader">
                    <span className="vdays" style={{ '--n': nDias }}>
                      {(days ?? []).map((d: any, i385: number) => (
                        <b key={i385}>{d}</b>
                      ))}
                    </span>
                  </span>
                  <span role="columnheader">Resumen</span>
                </div>{' '}
                {(grid ?? []).map((g: any) => (
                  <div key={g?.key} className="eqr" role="row">
                    <span style={{ fontWeight: '500' }}>{g?.n}</span>
                    <span className="vdays" style={{ '--n': nDias }} role="img" aria-label={g?.lbl}>
                      {(g?.d ?? []).map((d: any, i387: number) => (
                        <i key={i387} className={`sq ${d?.c ?? ''}`} title={d?.t} />
                      ))}
                    </span>
                    <span className="muted">{g?.s}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>{' '}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="r-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="r-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="r-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="r-ai" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
        </svg>{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className={`dr ${drCls ?? ''}`} aria-label="Detalle del insight">
              <div className="dr-head">
                <div className="top">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                  >
                    <span className={`chip ${s?.chipV ?? ''}`}>{s?.sevV}</span>
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {s?.areaV}
                    </span>
                    <span className="mini">
                      {'detectado '}
                      {s?.since}
                    </span>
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
                          <use href="#r-contraer" />
                        </svg>
                      ) : null}
                      {notFull ? (
                        <svg className="pc-ic">
                          <use href="#r-expandir" />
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
                        <use href="#r-cerrar" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{s?.t}</h3> <span className="pg-meta">{s?.mV}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-dg">
                  <section className="fl-bk">
                    <div className="fl-bt">Qué muestran los datos</div>
                    <p className="eq-lead" style={{ margin: '0' }}>
                      {s?.e}
                    </p>{' '}
                    <div
                      style={{ display: 'grid', gap: '10px' }}
                      role="img"
                      aria-label={s?.chartLbl}
                    >
                      {(s?.bars ?? []).map((b: any, i388: number) => (
                        <div key={i388} style={{ display: 'grid', gap: '4px' }}>
                          <span className="mini">{b?.d}</span>
                          <span className="vbar">
                            <span className="vbar-t">
                              <i className={b?.c} style={{ width: b?.w }} />
                            </span>
                            <b>{b?.v}</b>
                          </span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="mini">{s?.src}</span>
                  </section>{' '}
                  <div style={{ display: 'grid', gap: '16px', alignContent: 'start' }}>
                    <section className="fl-bk">
                      <div className="fl-bt">Impacto</div>
                      <div className="vkv">
                        {(s?.ba ?? []).map((b: any, i389: number) => (
                          <div key={i389}>
                            <span className="k">{b?.k}</span>
                            <span className="v">{b?.v}</span>
                          </div>
                        ))}
                      </div>
                    </section>{' '}
                    <div className="vai">
                      <span className="vdraft">
                        <svg className="pc-ic">
                          <use href="#r-ai" />
                        </svg>
                        Qué propone varenne
                      </span>
                      <b>{s?.rec}</b>
                      <span className="mini">Es una propuesta: la aprueba una persona.</span>
                    </div>
                  </div>{' '}
                  <section className="fl-bk full" data-vk-fr="1">
                    <div className="fl-bt">Registros afectados</div>{' '}
                    <div className="vk-w" data-vk-w="ri-recs">
                      <div className="vk-tt" data-vk-for="ri-recs" />{' '}
                      <div
                        className="eqt dense"
                        style={{
                          '--cols': 'minmax(0,1.2fr) minmax(0,1fr) 120px minmax(0,1.4fr)',
                          '--w': '760px',
                        }}
                        role="table"
                        aria-label="Registros afectados"
                        data-vk="ri-recs"
                        data-vk-name={`Registros afectados · ${s?.area ?? ''}`}
                        data-vk-h=".eqh"
                        data-vk-r=".eqr"
                        data-vk-inline="1"
                      >
                        <div className="eqh" role="row">
                          <span role="columnheader">Registro</span>
                          <span role="columnheader">Cliente</span>
                          <span role="columnheader">Fecha</span>
                          <span role="columnheader">Detalle</span>
                        </div>{' '}
                        {(s?.recs ?? []).map((x: any, i390: number) => (
                          <div key={i390} className="eqr" role="row">
                            <span style={{ fontWeight: '500' }}>{x?.r}</span>
                            <span>{x?.c}</span>
                            <span className="n">{x?.f}</span>
                            <span className="muted" style={{ whiteSpace: 'normal' }}>
                              {x?.d}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>{' '}
                {acc?.plan ? (
                  <section className="fl-bk ri-hecho">
                    <div className="fl-bt">
                      Plan de acción<small>{acc.plan.meta}</small>
                    </div>
                    <p className="eq-lead" style={{ margin: '0' }}>
                      {acc.plan.texto}
                    </p>
                  </section>
                ) : null}{' '}
                {acc?.desc ? (
                  <section className="fl-bk ri-hecho">
                    <div className="fl-bt">
                      Descartado<small>{acc.descTxt}</small>
                    </div>
                  </section>
                ) : null}{' '}
                {acc?.form === 'plan' ? (
                  <section className="fl-bk ri-form">
                    <div className="fl-bt">Crear plan de acción</div>
                    <div className="field">
                      <label htmlFor="ri-plan">Qué se hará (10 caracteres o más)</label>
                      <textarea
                        id="ri-plan"
                        className="input"
                        rows={3}
                        style={{ height: 'auto', padding: '12px 16px' }}
                        value={acc.txt}
                        onChange={acc.setTxt}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ri-plan-resp">Responsable</label>
                      <select id="ri-plan-resp" className="input" value={acc.resp} onChange={acc.setResp}>
                        {acc.equipo.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary tk-sm" type="button" onClick={acc.crearPlan} disabled={acc.planOff}>
                        Crear plan
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={acc.cancelar}>
                        Cancelar
                      </button>
                    </div>
                  </section>
                ) : null}{' '}
                {acc?.form === 'asig' ? (
                  <section className="fl-bk ri-form">
                    <div className="fl-bt">Asignar responsable</div>
                    <div className="field">
                      <label htmlFor="ri-asig">Persona del equipo</label>
                      <select id="ri-asig" className="input" value={acc.resp} onChange={acc.setResp}>
                        {acc.equipo.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary tk-sm" type="button" onClick={acc.asignar}>
                        Asignar
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={acc.cancelar}>
                        Cancelar
                      </button>
                    </div>
                  </section>
                ) : null}{' '}
                {acc?.form === 'desc' ? (
                  <section className="fl-bk ri-form">
                    <div className="fl-bt">Descartar con motivo</div>
                    <div className="field">
                      <label htmlFor="ri-desc">Motivo (10 caracteres o más; queda registrado)</label>
                      <textarea
                        id="ri-desc"
                        className="input"
                        rows={3}
                        style={{ height: 'auto', padding: '12px 16px' }}
                        value={acc.txt}
                        onChange={acc.setTxt}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary tk-sm" type="button" onClick={acc.descartar} disabled={acc.descOff}>
                        Descartar
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={acc.cancelar}>
                        Cancelar
                      </button>
                    </div>
                  </section>
                ) : null}{' '}
                <div
                  style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}
                >
                  {acc?.desc ? (
                    <button className="btn btn-secondary tk-sm" type="button" onClick={acc?.reabrir}>
                      Reabrir
                    </button>
                  ) : (
                    <>
                      <button className="btn btn-primary tk-sm" type="button" onClick={acc?.abrirPlan}>
                        {acc?.plan ? 'Rehacer plan de acción' : 'Crear plan de acción'}
                      </button>
                      <button className="btn btn-secondary tk-sm" type="button" onClick={acc?.abrirAsig}>
                        Asignar responsable
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={acc?.abrirDesc}>
                        Descartar con motivo
                      </button>
                    </>
                  )}
                  <span className="mini">
                    {'Responsable: '}
                    {s?.owner}
                  </span>
                </div>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
