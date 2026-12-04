// Origen: CuboOps.dc.html (O7 · Ops · Cubo explorador)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./CuboOps.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './CuboOps.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './CuboOps.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function CuboOps(props: any) {
  const dc_ = useDC(Component, props)
  const {
    addOpts,
    canAdd,
    canUndo,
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
    dr,
    extraTags,
    foot,
    footL,
    fullCls,
    gcls,
    hasToast,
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
    toast,
    toggleClient,
    toggleCur,
    toggleFull,
    toggleMn,
    undo,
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
              <div className="vk-list" style={{ '--y0': '571px' }}>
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
                  className="vk-r vk-c"
                  href="/cliente/activos"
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
                  className="vk-r cur"
                  href="/cliente/cuboops"
                  data-n="4"
                  aria-current="page"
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
            {'Operación › '}
            <b>Cubo</b>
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
                  <b>Familia Beltrán</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Cifuentes</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Garcés</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Donoso</b>
                  <span>Cartera</span>
                </a>
                <div className="gh">Cuentas</div>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-009</b>
                  <span>Familia Cifuentes · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-001</b>
                  <span>Familia Altamira · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-013</b>
                  <span>Familia Donoso · cierre de septiembre</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="cuentas">
                  <b>CTA-005-02</b>
                  <span>Caja disponible</span>
                </a>
                <div className="gh">Activos</div>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Bono BCU-0300-01-28</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo privado infraestructura</b>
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
                  <span>Familia Cifuentes · vence hoy 18:00</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>VAL-0206 · Dos movimientos con la misma referencia</b>
                  <span>Familia Donoso · vence mañana 18:00</span>
                </a>
                <div className="gh">Solicitudes</div>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>SUP-0417 · Precio del Fondo privado infraestructura con atraso</b>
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
                <div className="gres-f">Resultados de ejemplo · corte 30 nov 2026</div>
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
                      <b>Familia Cifuentes</b>
                      <span>Pregunta de varenne · vence hoy 18:00</span>
                    </span>
                    <span className="gp-s">
                      <b>Familia Donoso</b>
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
                  <span className="gp-ft">Datos de ejemplo · corte 30 nov 2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Carla Ibáñez · Operaciones · menú de tu cuenta"
              >
                <span className="gm">CI</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Carla Ibáñez · Operaciones</b>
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
        <div className="pg" style={{ gap: '20px' }}>
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1 className="cb-h1">{headline}</h1> <div className="pg-meta">{subline}</div>
            </div>{' '}
            <div className="cb-acts" style={{ marginLeft: 'auto' }}>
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
              {(dims ?? []).map((d: any, i110: number) => (
                <button
                  key={i110}
                  className="cb-dim"
                  type="button"
                  aria-pressed={d?.on}
                  title={d?.title}
                  onClick={d?.pick}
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
              ))}{' '}
              <span
                style={{
                  marginLeft: 'auto',
                  font: '400 12px/1.33 var(--font-sans)',
                  color: 'var(--fg-muted)',
                }}
              >
                Un clic la pone en filas o columnas · el tiempo se elige arriba a la derecha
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
                {(extraTags ?? []).map((x: any, i111: number) => (
                  <span key={i111} className="tag cb-x">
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
                        {(addOpts ?? []).map((o: any, i112: number) => (
                          <button key={i112} type="button" role="menuitem" onClick={o?.pick}>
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
                  {(heads ?? []).map((h: any, i113: number) => (
                    <span key={i113} className="n">
                      {h?.l}
                    </span>
                  ))}
                </div>{' '}
                {(rows ?? []).map((r: any, i114: number) => (
                  <div key={i114} className={`og-r ${gcls ?? ''} ${r?.cls ?? ''}`} role="row">
                    <button className="og-l" type="button" onClick={r?.pickRow}>
                      {r?.l}
                    </button>{' '}
                    {(r?.cells ?? []).map((c: any, i115: number) => (
                      <button
                        key={i115}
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
                    {(r?.rest ?? []).map((c: any, i116: number) => (
                      <span key={i116} className={`n ${c?.neg ?? ''}`}>
                        {c?.txt}
                      </span>
                    ))}
                  </div>
                ))}{' '}
                <div className={`og-f ${gcls ?? ''}`} role="row">
                  <span>{footL}</span>
                  {(foot ?? []).map((f: any, i117: number) => (
                    <span key={i117} className={`n ${f?.neg ?? ''}`}>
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
                {(sd?.comp ?? []).map((b: any, i118: number) => (
                  <div key={i118} className="cb-bf">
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
                <a className="btn btn-ghost" style={{ width: '100%' }} href="/cliente/carteras">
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
                    {(rc?.lines ?? []).map((l: any, i119: number) => (
                      <div key={i119} className="rc-r" role="row">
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
                  Registros de ejemplo, ordenados de mayor a menor. La suma de las líneas es el
                  valor de la celda.
                </span>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className="toast">
            <div className="snackbar">
              {toast}
              {canUndo ? (
                <button type="button" onClick={undo}>
                  Deshacer
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
