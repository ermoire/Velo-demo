// Origen: Cubo.dc.html (Cubo explorador · equipo BPO)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Cubo.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Cubo.logica'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { useClienteBpo } from '@/datos/cliente-bpo'
import { firmaCatalogo } from '@/datos/firma-seleccion'
import { useMapa } from '@/comp/sesion'
import { CUBOS_GUARDADOS, REPORTES_CUBO } from './Cubo.sesion'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Cubo.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Cubo(props: any) {
  const [alcance, elegirAlcance] = useClienteBpo()
  const guardados = useMapa(CUBOS_GUARDADOS)
  const reportes = useMapa(REPORTES_CUBO)
  const dc_ = useDC(Component, {
    ...props,
    alcance,
    nombreAlcance: firmaCatalogo(alcance)?.nombre ?? '',
    elegirAlcance,
    guardados,
    reportes,
  })
  const {
    addOpts,
    canAdd,
    cdLbl,
    clientLbl,
    closeRecs,
    crumb,
    curAria,
    curCode,
    curLbl,
    dims,
    doRep,
    doSave,
    firmaSelLbl,
    verFirma,
    dr,
    dtNote,
    dtOpen,
    dtPresets,
    dtTitle,
    dtToggle,
    extraTags,
    foot,
    footL,
    fullCls,
    gcls,
    headline,
    heads,
    m,
    mnOpen,
    mnStr,
    openRecs,
    rc,
    rdLbl,
    repLbl,
    repStr,
    rowHead,
    rows,
    saveLbl,
    savedStr,
    sd,
    setPct,
    setVal,
    setVar,
    subline,
    toggleClient,
    toggleCur,
    toggleFull,
    toggleMn,
    valTag,
    varBtn,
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
              <div className="vk-list" style={{ '--y0': '781px' }}>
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
                  className="vk-r cur"
                  aria-current="page"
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
            <b>Cubo</b>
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
        <div className="pg" style={{ gap: '20px' }}>
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1 className="cb-h1">{headline}</h1> <div className="pg-meta">{subline}</div>
            </div>{' '}
            <div className="cb-acts" style={{ marginLeft: 'auto' }}>
              <SelectorClienteBpo className="cb-cli" />{' '}
              <button
                className="cb-pill"
                type="button"
                aria-label={curAria}
                title={curAria}
                onClick={toggleCur}
              >
                {curLbl}
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 8h10M12 5l3 3-3 3M15 12H5M8 9l-3 3 3 3" />
                </svg>
              </button>{' '}
              <div className="seg" role="group" aria-label="Mostrar">
                <button type="button" aria-pressed={m?.val} onClick={setVal}>
                  Valores
                </button>{' '}
                <button type="button" aria-pressed={m?.pct} onClick={setPct}>
                  % del total
                </button>{' '}
                <button type="button" aria-pressed={m?.var} onClick={setVar}>
                  {varBtn}
                </button>
              </div>{' '}
              <button
                className="btn btn-secondary"
                type="button"
                aria-disabled={savedStr}
                onClick={doSave}
                style={{ height: '40px' }}
              >
                {saveLbl}
              </button>{' '}
              <button
                className="btn btn-primary"
                type="button"
                aria-disabled={repStr}
                onClick={doRep}
                style={{ height: '40px' }}
              >
                {repLbl}
              </button>
            </div>
          </div>{' '}
          <div
            className="panel"
            style={{
              padding: '16px 20px',
              display: 'grid',
              gap: '12px',
              background: 'var(--surface-1)',
              border: '0',
            }}
          >
            <div className="cb-dims" aria-label="Dimensiones">
              <span className="cb-zone">Dimensiones</span>{' '}
              {(dims ?? []).map((d: any, i144: number) => {
                const chip = (
                  <button
                    key={i144}
                    className="cb-dim"
                    type="button"
                    aria-pressed={d?.on}
                    title={d?.title}
                    onClick={d?.pick}
                    {...(d?.isTime ? { 'aria-haspopup': 'menu' as const, 'aria-expanded': dtOpen } : {})}
                  >
                    {d?.l}
                    {d?.hasSuf ? <small>{d?.suf}</small> : null}
                    {d?.isTime ? (
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="3.5" y="4.5" width="13" height="12" rx="2.5" />
                        <path d="M3.5 8.5h13M7 3v3M13 3v3" />
                      </svg>
                    ) : null}
                  </button>
                )
                if (!d?.isTime) return chip
                return (
                  <span key={i144} className="cb-mw">
                    {chip}
                    {dtOpen ? (
                      <div className="cb-menu cb-per" role="menu" aria-label={dtTitle}>
                        <span className="cb-per-h">{dtTitle}</span>
                        {(dtPresets ?? []).map((o: any, i147: number) => (
                          <button
                            key={i147}
                            type="button"
                            role="menuitemradio"
                            aria-checked={o?.onStr}
                            onClick={o?.pick}
                          >
                            <b>{o?.name}</b>
                            <span>{o?.range}</span>
                          </button>
                        ))}
                        <span className="cb-per-n">{dtNote}</span>
                      </div>
                    ) : null}
                  </span>
                )
              })}{' '}
              <span
                style={{
                  marginLeft: 'auto',
                  font: '400 12px/1.33 var(--font-sans)',
                  color: 'var(--fg-muted)',
                }}
              >
                Un clic la pone en filas o columnas · Tiempo elige el período del cubo
              </span>
            </div>{' '}
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="cb-zone">
                {'Filas: '}
                <span className="tag">{rdLbl}</span> <span className="cb-crumb">{crumb}</span>
              </span>{' '}
              <span className="cb-zone">
                {'Columnas: '}
                <span className="tag">{cdLbl}</span>
              </span>{' '}
              <span className="cb-zone">
                {'Métricas: '}
                <span className="tag">{valTag}</span> <span className="tag">Peso</span>{' '}
                <span className="tag">peso_rf_familia · propia</span>{' '}
                {(extraTags ?? []).map((x: any, i145: number) => (
                  <span key={i145} className="tag cb-x">
                    {x?.l}
                    <button type="button" aria-label={`Quitar ${x?.l ?? ''}`} onClick={x?.rm}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </span>
                ))}{' '}
                {canAdd ? (
                  <span className="cb-mw">
                    <button
                      className="btn btn-ghost"
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={mnStr}
                      onClick={toggleMn}
                      style={{ height: '28px' }}
                    >
                      Agregar métrica
                    </button>{' '}
                    {mnOpen ? (
                      <div className="cb-menu" role="menu">
                        {(addOpts ?? []).map((o: any, i146: number) => (
                          <button key={i146} type="button" role="menuitem" onClick={o?.pick}>
                            {o?.l}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </div>
          </div>{' '}
          <div className="cb-wrap">
            <div className="vk-w" data-vk-w="cb-og" data-vk-cur={curCode}>
              <div className="vk-tt" data-vk-for="cb-og" />
              <div
                className="og"
                role="table"
                aria-label="Cubo"
                data-vk="cb-og"
                data-vk-name="Cubo"
                data-vk-money="auto"
                data-vk-h=".og-h"
                data-vk-r=".og-r"
              >
                <div className={`og-h ${gcls ?? ''}`} role="row">
                  <span>{rowHead}</span>
                  {(heads ?? []).map((h: any, i147: number) => (
                    <span key={i147} className="n">
                      {h?.l}
                    </span>
                  ))}
                </div>{' '}
                {(rows ?? []).map((r: any, i148: number) => (
                  <div key={i148} className={`og-r ${gcls ?? ''} ${r?.cls ?? ''}`} role="row">
                    <button className="og-l" type="button" onClick={r?.pickRow}>
                      {r?.l}
                    </button>{' '}
                    {(r?.cells ?? []).map((c: any, i149: number) => (
                      <button
                        key={i149}
                        className={`og-c ${c?.cls ?? ''}`}
                        type="button"
                        onClick={c?.pick}
                        title={c?.title}
                      >
                        {c?.hasBar ? (
                          <svg
                            className="bar"
                            width="56"
                            height="6"
                            viewBox="0 0 100 6"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <rect width={c?.bw} height="6" rx="3" />
                          </svg>
                        ) : null}
                        <span className={`num ${c?.neg ?? ''}`} style={{ marginLeft: 'auto' }}>
                          {c?.txt}
                        </span>
                      </button>
                    ))}{' '}
                    {(r?.rest ?? []).map((c: any, i150: number) => (
                      <span key={i150} className={`n ${c?.neg ?? ''}`}>
                        {c?.txt}
                      </span>
                    ))}
                  </div>
                ))}{' '}
                <div className={`og-f ${gcls ?? ''}`} role="row">
                  <span>{footL}</span>
                  {(foot ?? []).map((f: any, i151: number) => (
                    <span key={i151} className={`n ${f?.neg ?? ''}`}>
                      {f?.txt}
                    </span>
                  ))}
                </div>
              </div>
            </div>{' '}
            <aside
              className="panel cb-side"
              data-vk-cur={curCode}
              style={{ padding: '20px' }}
              aria-label="Explicación de la cifra"
            >
              <div style={{ display: 'grid', gap: '4px' }}>
                <span className="tag" style={{ justifySelf: 'start' }}>
                  Celda seleccionada
                </span>
                <span style={{ font: '500 14px/1.43 var(--font-sans)' }}>{sd?.name}</span>
              </div>{' '}
              <div className="cb-k">
                <b>{sd?.val}</b>
                <span>{sd?.valCap}</span>
              </div>{' '}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="cb-k">
                  <b>{sd?.pct}</b>
                  <span>{sd?.pctCap}</span>
                </div>{' '}
                <div className="cb-k">
                  <b className={sd?.varNeg}>{sd?.var}</b>
                  <span>{sd?.varCap}</span>
                </div>
              </div>{' '}
              <div style={{ display: 'grid', gap: '8px' }}>
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  {sd?.compTtl}
                </span>{' '}
                {(sd?.comp ?? []).map((b: any, i152: number) => (
                  <div key={i152} className="cb-bf">
                    <span>{b?.l}</span>
                    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                      <rect className="t" width="100" height="8" rx="3" />
                      <rect className={b?.cls} width={b?.w} height="8" rx="3" />
                    </svg>
                    <span className="v">{b?.v}</span>
                  </div>
                ))}
              </div>{' '}
              <div style={{ display: 'grid', gap: '8px' }}>
                {firmaSelLbl ? (
                  <button className="btn btn-secondary" type="button" style={{ width: '100%' }} onClick={verFirma}>
                    {firmaSelLbl}
                  </button>
                ) : null}{' '}
                {sd?.hasRecs ? (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    style={{ width: '100%' }}
                    onClick={openRecs}
                  >
                    {sd?.recsLbl}
                  </button>
                ) : null}{' '}
                <button
                  className="btn btn-ghost"
                  type="button"
                  style={{ width: '100%' }}
                  onClick={toggleClient}
                >
                  {clientLbl}
                </button>{' '}
                <a className="btn btn-ghost" style={{ width: '100%' }} href="/bpo/carteras">
                  Abrir en Carteras
                </a>
              </div>{' '}
              <details>
                <summary
                  style={{
                    font: '500 12px/1.33 var(--font-sans)',
                    color: 'var(--fg-muted)',
                    cursor: 'pointer',
                  }}
                >
                  Consulta que armó varenne
                </summary>{' '}
                <pre className="cb-pre">{sd?.sql}</pre>
              </details>
            </aside>
          </div>
        </div>{' '}
        {mnOpen ? <div className="cb-veil" onClick={toggleMn} /> : null}{' '}
        {dtOpen ? <div className="cb-veil" onClick={dtToggle} /> : null}{' '}
        {dr ? (
          <>
            <div className="dv" onClick={closeRecs} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Registros de la celda">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="tag">Registros</span>
                  </div>{' '}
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
                      onClick={closeRecs}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">Operación › Cubo › Registros</span> <h3>{rc?.title}</h3>{' '}
                <span className="pg-meta">{rc?.meta}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="drawer-grid">
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">Líneas</span>
                    <span
                      style={{
                        font: '400 24px/1.33 var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {rc?.n}
                    </span>
                  </div>{' '}
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">{rc?.valK}</span>
                    <span
                      style={{
                        font: '400 24px/1.33 var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {rc?.val}
                    </span>
                  </div>{' '}
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">Corte</span>
                    <span style={{ font: '400 24px/1.33 var(--font-sans)' }}>{rc?.cut}</span>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="cb-rc" data-vk-cur={curCode}>
                  <div className="vk-tt" data-vk-for="cb-rc" />
                  <div
                    className="rc-t"
                    role="table"
                    data-vk="cb-rc"
                    data-vk-name="Registros de la celda"
                    data-vk-h=".rc-h"
                    data-vk-r=".rc-r"
                    data-vk-skip=".rc-more"
                  >
                    <div className="rc-h" role="row">
                      <span>Instrumento</span>
                      <span>Familia · cuenta</span>
                      <span className="n">{rc?.valK}</span>
                    </div>{' '}
                    {(rc?.lines ?? []).map((l: any, i153: number) => (
                      <div key={i153} className="rc-r" role="row">
                        <span>{l?.inst}</span>
                        <span>{l?.cli}</span>
                        <span className="n">{l?.val}</span>
                      </div>
                    ))}{' '}
                    {rc?.hasMore ? (
                      <div
                        className="rc-r rc-more"
                        role="row"
                        style={{ background: 'var(--surface-1)' }}
                      >
                        <span className="muted">{rc?.moreTxt}</span>
                        <span />
                        <span className="n">{rc?.moreVal}</span>
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <span className="pg-meta">
                  Registros ordenados de mayor a menor. La suma de las líneas es el
                  valor de la celda.
                </span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
