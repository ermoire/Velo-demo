// Origen: Ajustes.dc.html (Ajustes)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Ajustes.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { avisarAccion } from '@/comp/Aviso'
import Component from './Ajustes.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Ajustes.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Ajustes(props: any) {
  const dc_ = useDC(Component, props)
  const {
    accent,
    cname,
    cur_acc,
    cur_apa,
    cur_ask,
    cur_brd,
    cur_cta,
    cur_cus,
    cur_dat,
    cur_dec,
    cur_fee,
    cur_int,
    cur_not,
    cur_opa,
    cur_per,
    cur_pol,
    cur_prc,
    cur_rec,
    cur_reg,
    cur_rpt,
    cur_seg,
    go_acc,
    go_apa,
    go_ask,
    go_brd,
    go_cta,
    go_cus,
    go_dat,
    go_dec,
    go_fee,
    go_int,
    go_not,
    go_opa,
    go_per,
    go_pol,
    go_prc,
    go_rec,
    go_reg,
    go_rpt,
    go_seg,
    is_acc,
    is_apa,
    is_ask,
    is_brd,
    is_cta,
    is_cus,
    is_dat,
    is_dec,
    is_fee,
    is_int,
    is_not,
    is_opa,
    is_per,
    is_pol,
    is_prc,
    is_rec,
    is_reg,
    is_rpt,
    is_seg,
    leftOff,
    leftOn,
    leftOnStr,
    leftSwatches,
    reset,
    swatches,
    switchBg,
    switchJustify,
    toggleLeft,
    washL,
    washR,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell" data-brand="" style={{}}>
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
            <b>Ajustes</b>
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
        <div className="pg" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'grid', gap: '6px' }}>
            <h1>Ajustes</h1>
            <div className="pg-meta">
              Tu cuenta, tu organización y las reglas con que opera el servicio. Lo personal se
              guarda solo; las políticas se proponen y se aprueban.
            </div>
          </div>{' '}
          <div
            className="aj-lay"
            style={{
              display: 'grid',
              gridTemplateColumns: '220px minmax(0,1fr)',
              gap: '32px',
              alignItems: 'start',
            }}
          >
            <nav aria-label="Secciones de ajustes" className="aj-nav">
              <div className="aj-ng">Tú</div>
              <button type="button" className="aj-n" aria-current={cur_apa} onClick={go_apa}>
                Apariencia
              </button>
              <button type="button" className="aj-n" aria-current={cur_cta} onClick={go_cta}>
                Cuenta
              </button>
              <button type="button" className="aj-n" aria-current={cur_reg} onClick={go_reg}>
                Idioma y región
              </button>
              <button type="button" className="aj-n" aria-current={cur_not} onClick={go_not}>
                Notificaciones
              </button>
              <button type="button" className="aj-n" aria-current={cur_seg} onClick={go_seg}>
                Seguridad y sesiones
              </button>
              <button type="button" className="aj-n" aria-current={cur_acc} onClick={go_acc}>
                Accesibilidad y atajos
              </button>
              <div className="aj-ng">Tu organización</div>
              <button type="button" className="aj-n" aria-current={cur_per} onClick={go_per}>
                Personas y accesos
              </button>
              <button type="button" className="aj-n" aria-current={cur_opa} onClick={go_opa}>
                Acuerdo de operación
              </button>
              <div className="aj-ng">Operación y datos</div>
              <button type="button" className="aj-n" aria-current={cur_cus} onClick={go_cus}>
                Custodios y entregas
              </button>
              <button type="button" className="aj-n" aria-current={cur_prc} onClick={go_prc}>
                Precios y valorización
              </button>
              <button type="button" className="aj-n" aria-current={cur_rec} onClick={go_rec}>
                Conciliación
              </button>
              <button type="button" className="aj-n" aria-current={cur_dec} onClick={go_dec}>
                Precisión y redondeo
              </button>
              <button type="button" className="aj-n" aria-current={cur_pol} onClick={go_pol}>
                Política de inversión
              </button>
              <button type="button" className="aj-n" aria-current={cur_fee} onClick={go_fee}>
                Comisiones
              </button>
              <div className="aj-ng">Reportes</div>
              <button type="button" className="aj-n" aria-current={cur_rpt} onClick={go_rpt}>
                Reportes y entregas
              </button>
              <button type="button" className="aj-n" aria-current={cur_brd} onClick={go_brd}>
                Marca en reportes y portal
              </button>
              <div className="aj-ng">Sistema</div>
              <button type="button" className="aj-n" aria-current={cur_ask} onClick={go_ask}>
                Ask varenne e inteligencia artificial
              </button>
              <button type="button" className="aj-n" aria-current={cur_dat} onClick={go_dat}>
                Datos y retención
              </button>
              <button type="button" className="aj-n" aria-current={cur_int} onClick={go_int}>
                Integraciones
              </button>
            </nav>{' '}
            <div style={{ display: 'grid', gap: '18px', minWidth: '0' }}>
              {is_cta ? (
                <section className="card aj-s" aria-labelledby="aj-cta">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-cta">
                        Cuenta
                      </h2>
                      <div className="card-s">Quién eres en varenne Ops y qué puedes ver.</div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nombre</b>
                    </div>
                    <div className="aj-c">
                      <input
                        className="aj-in"
                        type="text"
                        defaultValue="Josefa Muñoz"
                        aria-label="Nombre"
                      />
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Correo</b>
                      <span>Con este correo entras. La contraseña no la guarda varenne.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">analista03@varenne.cl</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Rol y alcance</b>
                      <span>
                        No puedes cambiar tu propio rol: lo hace un administrador de tu
                        organización.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Operador BPO · 4 clientes asignados</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Pantalla de inicio</b>
                      <span>La primera pantalla al entrar.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Pantalla de inicio">
                        <option>Mi día</option>
                        <option>Monitor</option>
                        <option>Proceso del día</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Firma en mensajes</b>
                      <span>Aparece al final de lo que envías a las familias.</span>
                    </div>
                    <div className="aj-c">
                      <input
                        className="aj-in"
                        type="text"
                        defaultValue="Josefa Muñoz · Asistente de inversiones"
                        aria-label="Firma en mensajes"
                      />
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-TEN-USR-01</div>
                </section>
              ) : null}
              {is_reg ? (
                <section className="card aj-s" aria-labelledby="aj-reg">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-reg">
                        Idioma y región
                      </h2>
                      <div className="card-s">
                        Cómo ves fechas, números y monedas. No cambia ningún cálculo.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Idioma</b>
                      <span>Todo texto sale del catálogo de idioma.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Idioma">
                        <option>Español (Chile)</option>
                        <option>Español (Perú)</option>
                        <option>Español (México)</option>
                        <option>English (US)</option>
                        <option>Português (Brasil)</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Formato de números</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Formato de números">
                        <option>1.234,56</option>
                        <option>1,234.56</option>
                        <option>1 234,56</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Formato de fecha</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Formato de fecha">
                        <option>22 sep 2026</option>
                        <option>22-09-2026</option>
                        <option>2026-09-22</option>
                        <option>09/22/2026</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Zona horaria</b>
                      <span>
                        Las horas de corte siempre se guardan con su zona; aquí eliges cómo las ves.
                      </span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Zona horaria">
                        <option>Santiago (UTC−3)</option>
                        <option>Lima (UTC−5)</option>
                        <option>Ciudad de México (UTC−6)</option>
                        <option>Nueva York (UTC−4)</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Moneda de presentación</b>
                      <span>En qué moneda se muestran los consolidados por defecto.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Moneda de presentación">
                        <option>CLP</option>
                        <option>USD</option>
                        <option>UF</option>
                        <option>PEN</option>
                        <option>EUR</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cifras en millones (M)</b>
                      <span>
                        Muestra los montos en M con un decimal; al pasar el cursor ves la cifra
                        completa.
                      </span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Cifras en millones (M)"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>La semana empieza el</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="La semana empieza el">
                        <option>Lunes</option>
                        <option>Domingo</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Feriados en el calendario</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>Chile</span>
                        <span>Perú</span>
                        <span>México</span>
                        <span>Colombia</span>
                        <span>Estados Unidos</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-TEN-LOC-01</div>
                </section>
              ) : null}
              {is_not ? (
                <section className="card aj-s" aria-labelledby="aj-not">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-not">
                        Notificaciones
                      </h2>
                      <div className="card-s">
                        Qué te avisamos y por dónde. Lo que bloquea un cierre siempre se avisa en la
                        app.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cierre publicado</b>
                      <span>Cuando el cierre del día queda disponible.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cierre publicado · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cierre publicado · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input type="checkbox" aria-label="Cierre publicado · Móvil" />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cierre atrasado</b>
                      <span>Si pasa la hora de compromiso sin publicar.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cierre atrasado · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cierre atrasado · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cierre atrasado · Móvil"
                          />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Pregunta de varenne</b>
                      <span>Una pregunta que frena un cierre si no se responde.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Pregunta de varenne · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Pregunta de varenne · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Pregunta de varenne · Móvil"
                          />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Ticket respondido o por vencer</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Ticket respondido o por vencer · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Ticket respondido o por vencer · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            aria-label="Ticket respondido o por vencer · Móvil"
                          />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Precio desfasado o sin precio</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Precio desfasado o sin precio · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            aria-label="Precio desfasado o sin precio · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            aria-label="Precio desfasado o sin precio · Móvil"
                          />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cartera fuera de política</b>
                      <span>Incumplimiento o a 2 puntos del límite.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cartera fuera de política · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Cartera fuera de política · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input type="checkbox" aria-label="Cartera fuera de política · Móvil" />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Vencimientos y eventos de capital</b>
                      <span>
                        Vencimientos, llamados de capital y eventos corporativos próximos.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Vencimientos y eventos de capital · App"
                          />
                          App
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Vencimientos y eventos de capital · Correo"
                          />
                          Correo
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            aria-label="Vencimientos y eventos de capital · Móvil"
                          />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Reporte enviado o rebotado</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-cn">
                        <label>
                          <input
                            type="checkbox"
                            defaultChecked
                            aria-label="Reporte enviado o rebotado · App"
                          />
                          App
                        </label>
                        <label>
                          <input type="checkbox" aria-label="Reporte enviado o rebotado · Correo" />
                          Correo
                        </label>
                        <label>
                          <input type="checkbox" aria-label="Reporte enviado o rebotado · Móvil" />
                          Móvil
                        </label>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Resumen diario por correo</b>
                      <span>Un solo correo con todo lo del día.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Resumen diario por correo">
                        <option>08:00</option>
                        <option>09:30, tras el cierre</option>
                        <option>18:00</option>
                        <option>No enviar</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>No molestar</b>
                      <span>Fuera de este horario solo llega lo que bloquea un cierre.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="No molestar">
                        <option>20:00 a 07:00</option>
                        <option>22:00 a 06:00</option>
                        <option>Nunca</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-WF-QUEUE-01 · CAP-ADV-OPP-01 · CAP-RPT-DLV-01
                  </div>
                </section>
              ) : null}
              {is_seg ? (
                <section className="card aj-s" aria-labelledby="aj-seg">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-seg">
                        Seguridad y sesiones
                      </h2>
                      <div className="card-s">
                        Cómo entras y desde dónde está abierta tu cuenta.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Verificación en dos pasos</b>
                      <span>Pide un código además de tu contraseña.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Verificación en dos pasos"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Método</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Método">
                        <option>App de autenticación</option>
                        <option>Llave de seguridad</option>
                        <option>Código por correo</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cerrar sesión por inactividad</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Cerrar sesión por inactividad">
                        <option>15 minutos</option>
                        <option>30 minutos</option>
                        <option>1 hora</option>
                        <option>4 horas</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Sesiones abiertas</b>
                      <span>Puedes cerrar cualquiera.</span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Chrome · Mac · Santiago</b>
                          <span>esta sesión</span>
                          <i />
                        </div>
                        <div>
                          <b>Safari · iPhone · Santiago</b>
                          <span>hace 2 horas</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cerrar
                          </button>
                        </div>
                        <div>
                          <b>Chrome · Windows · Lima</b>
                          <span>ayer 18:40</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cerrar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Asistentes conectados</b>
                      <span>
                        Asistentes de IA con acceso de solo lectura a lo publicado, con tu misma
                        sesión. No ven RUT, correos ni números de cuenta.
                      </span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Claude · solo lectura</b>
                          <span>último uso hoy 09:12 · 3 herramientas</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Desconectar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Historial de accesos</b>
                      <span>Cada acceso queda registrado: quién, qué y cuándo.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Ver historial
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-TEN-USR-01 · CAP-MCP-CLI-01 · CAP-IDV-PRV-01
                  </div>
                </section>
              ) : null}
              {is_acc ? (
                <section className="card aj-s" aria-labelledby="aj-acc">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-acc">
                        Accesibilidad y atajos
                      </h2>
                      <div className="card-s">Para trabajar más cómodo.</div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Movimiento reducido</b>
                      <span>Sin deslizamientos ni escalas; solo fundidos cortos.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Movimiento reducido">
                        <option>Según mi sistema</option>
                        <option>Siempre</option>
                        <option>Nunca</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Tamaño de texto</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Tamaño de texto">
                        <option>Normal</option>
                        <option>Grande</option>
                        <option>Muy grande</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Densidad de tablas</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Densidad de tablas">
                        <option>Cómoda</option>
                        <option>Compacta</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Atajos de teclado</b>
                      <span>⌘K buscar · E pantalla completa · F bloque · ? ver todos</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Atajos de teclado"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Contraste alto</b>
                      <span>Líneas y textos secundarios más oscuros.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="false"
                        aria-label="Contraste alto"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-UI-SYS-01</div>
                </section>
              ) : null}
              {is_per ? (
                <section className="card aj-s" aria-labelledby="aj-per">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-per">
                        Personas y accesos
                      </h2>
                      <div className="card-s">
                        Quién entra y qué puede hacer. Una organización nunca queda sin
                        administrador.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Personas</b>
                      <span>
                        Cambiar un rol revoca el acceso anterior y crea uno nuevo; la historia no se
                        borra.
                      </span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Carla Ibáñez</b>
                          <span>Operaciones · toda la organización</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cambiar
                          </button>
                        </div>
                        <div>
                          <b>Joaquín Pérez</b>
                          <span>Administrador · toda la organización</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cambiar
                          </button>
                        </div>
                        <div>
                          <b>Catalina Errázuriz</b>
                          <span>Banquera · 14 familias</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cambiar
                          </button>
                        </div>
                        <div>
                          <b>Rodrigo Silva</b>
                          <span>Revisor · aprueba, no opera</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cambiar
                          </button>
                        </div>
                        <div>
                          <b>Tomás Herrera</b>
                          <span>Familia · solo Familia Hidalgo</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Cambiar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Invitar a una persona</b>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Invitar
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Roles disponibles</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>Administrador</span>
                        <span>Operaciones</span>
                        <span>Revisor</span>
                        <span>Banquero</span>
                        <span>Familia</span>
                        <span>Solo lectura</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Aprobación con cuatro ojos</b>
                      <span>Quien propone un cambio no puede aprobarlo.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Siempre activa</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Verificación en dos pasos obligatoria</b>
                      <span>Para todas las personas de la organización.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Verificación en dos pasos obligatoria"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-TEN-USR-01 · CAP-TEN-ROL-01</div>
                </section>
              ) : null}
              {is_opa ? (
                <section className="card aj-s" aria-labelledby="aj-opa">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-opa">
                        Acuerdo de operación
                      </h2>
                      <div className="card-s">
                        El contrato de servicio es la configuración que ejecuta el sistema. No se
                        edita: se propone una versión nueva y se firma.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Versión 3 · vigente desde 1 sep 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Hora de compromiso de publicación</b>
                      <span>El cierre diario se publica antes de esta hora.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Hora de compromiso de publicación">
                        <option>09:30</option>
                        <option>09:00</option>
                        <option>10:00</option>
                        <option>11:00</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Meta de cierres a tiempo</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Meta de cierres a tiempo">
                        <option>95 %</option>
                        <option>90 %</option>
                        <option>98 %</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Publicación parcial</b>
                      <span>
                        Si falta una familia, se publican las demás a la hora y esa queda pendiente.
                      </span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Publicación parcial"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Días hábiles</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Días hábiles">
                        <option>Calendario de Chile</option>
                        <option>Chile y Estados Unidos</option>
                        <option>Lunes a viernes sin feriados</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cierre mensual</b>
                      <span>Día hábil en que se publican las cartolas del mes.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Cierre mensual">
                        <option>Quinto día hábil</option>
                        <option>Tercer día hábil</option>
                        <option>Décimo día hábil</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Plazo de respuesta a preguntas</b>
                      <span>
                        Tiempo que tiene tu equipo antes de que la familia quede fuera del cierre.
                      </span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Plazo de respuesta a preguntas">
                        <option>Hasta las 18:00 del mismo día</option>
                        <option>24 horas hábiles</option>
                        <option>48 horas hábiles</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Prioridades de tickets</b>
                      <span>Primera respuesta y resolución por prioridad.</span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Crítico</b>
                          <span>1 h · 4 h</span>
                          <i />
                        </div>
                        <div>
                          <b>Material</b>
                          <span>4 h · 1 día</span>
                          <i />
                        </div>
                        <div>
                          <b>Menor</b>
                          <span>1 día · 3 días</span>
                          <i />
                        </div>
                        <div>
                          <b>Informativo</b>
                          <span>1 día · 5 días</span>
                          <i />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Versiones</b>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Versión 3</b>
                          <span>
                            vigente desde 1 sep 2026 · firmó Joaquín Pérez · aprobó varenne
                          </span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Ver PDF
                          </button>
                        </div>
                        <div>
                          <b>Versión 2</b>
                          <span>1 mar 2026 a 31 ago 2026</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Ver PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-TEN-OPA-01 · CAP-OPS-MET-01</div>
                </section>
              ) : null}
              {is_cus ? (
                <section className="card aj-s" aria-labelledby="aj-cus">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-cus">
                        Custodios y entregas
                      </h2>
                      <div className="card-s">
                        Por dónde llega cada cartola, a qué hora se espera y qué pasa si no llega.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Vigente desde 1 sep 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Entregas por custodio</b>
                      <span>Canal · ventana esperada · corte</span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Andes Custodia Pactual</b>
                          <span>SFTP · 07:00 a 07:30 · corte 08:30 · requerido</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Puerto Valores Capital</b>
                          <span>correo · 07:30 a 08:15 · corte 09:15 · requerido</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Atlas Global Custody</b>
                          <span>SFTP · 08:00 a 08:30 · corte 09:30 · requerido</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Andes Custodia</b>
                          <span>SFTP · 07:00 a 07:30 · corte 08:30 · opcional</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Si un archivo requerido no llega al corte</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Si un archivo requerido no llega al corte">
                        <option>No correr y avisar</option>
                        <option>Correr con el dato anterior, marcado como provisional</option>
                        <option>Decidir cada vez</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Gracia después de la ventana</b>
                      <span>Tiempo antes de marcar «con retraso».</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Gracia después de la ventana">
                        <option>15 minutos</option>
                        <option>30 minutos</option>
                        <option>1 hora</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Reintentos automáticos</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Reintentos automáticos">
                        <option>Cada 10 minutos hasta el corte</option>
                        <option>Cada 30 minutos</option>
                        <option>No reintentar</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Credenciales</b>
                      <span>
                        Nunca se escriben aquí: viajan por un canal seguro y se rotan cada 90 días.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Gestionadas por varenne</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Agregar un custodio</b>
                      <span>varenne arma el mapeo y te lo propone.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Solicitar
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-DH-DEL-01 · CAP-WF-SCH-01 · CAP-OPS-CUST-01
                  </div>
                </section>
              ) : null}
              {is_prc ? (
                <section className="card aj-s" aria-labelledby="aj-prc">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-prc">
                        Precios y valorización
                      </h2>
                      <div className="card-s">
                        De dónde sale cada precio, en qué orden, y qué pasa cuando dos fuentes no
                        coinciden.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Política 4 · vigente desde 1 jul 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Orden de fuentes: fondos</b>
                      <span>Se usa la primera fuente con dato vigente.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>1 · CMF</span>
                        <span>2 · Administradora</span>
                        <span>3 · Custodio</span>
                        <span>4 · Manual</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Orden de fuentes: acciones y ETF</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>1 · Bolsa de Santiago</span>
                        <span>2 · Bloomberg</span>
                        <span>3 · Custodio</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Orden de fuentes: renta fija</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>1 · Bloomberg</span>
                        <span>2 · Custodio</span>
                        <span>3 · Calculado por términos</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Alternativos</b>
                      <span>El NAV conserva su fecha; nunca se estima.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">NAV reportado por el administrador</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Antigüedad máxima de un precio</b>
                      <span>Pasado este plazo se marca «precio desfasado».</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Antigüedad máxima de un precio">
                        <option>1 día hábil</option>
                        <option>3 días hábiles</option>
                        <option>5 días hábiles</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Diferencia entre fuentes que abre un caso</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Diferencia entre fuentes que abre un caso">
                        <option>0,5 %</option>
                        <option>1 %</option>
                        <option>2 %</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Variación diaria que pide revisión</b>
                      <span>Por tipo de activo: acción ±5 %, renta fija ±1 %, fondo ±2 %.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Editar umbrales
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Si ninguna fuente responde</b>
                      <span>Nunca se inventa un precio.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Se abre un caso</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Tipo de cambio</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Tipo de cambio">
                        <option>Dólar observado · Banco Central de Chile</option>
                        <option>Cierre Bloomberg</option>
                        <option>El del custodio</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Moneda de consolidación</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Moneda de consolidación">
                        <option>CLP</option>
                        <option>USD</option>
                        <option>UF</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Proveedor propio de una familia</b>
                      <span>Una familia puede declarar su propia lista de fuentes.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Agregar excepción
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-MD-PRC-POL-01 · CAP-MD-POL-01 · CAP-MD-PRC-CTL-01 ·
                    CAP-MD-FX-01
                  </div>
                </section>
              ) : null}
              {is_rec ? (
                <section className="card aj-s" aria-labelledby="aj-rec">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-rec">
                        Conciliación
                      </h2>
                      <div className="card-s">
                        Cuándo una diferencia con el custodio es ruido de redondeo y cuándo frena
                        una publicación.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Política 2 · vigente desde 1 jun 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Tolerancia técnica</b>
                      <span>
                        Se deriva de los decimales de cada fuente. No es configurable: una
                        diferencia dentro del redondeo no es una diferencia.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Automática</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Materialidad por monto</b>
                      <span>Bajo este monto la diferencia se registra, no bloquea.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Materialidad por monto">
                        <option>1.000 CLP</option>
                        <option>10.000 CLP</option>
                        <option>100.000 CLP</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Materialidad por porcentaje</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Materialidad por porcentaje">
                        <option>0,01 % de la posición</option>
                        <option>0,05 %</option>
                        <option>0,10 %</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Una diferencia material sin explicar</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Una diferencia material sin explicar">
                        <option>Bloquea la publicación de esa familia</option>
                        <option>Publica como provisional</option>
                        <option>Solo avisa</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Caja</b>
                      <span>La caja se concilia aparte de las posiciones.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Caja">
                        <option>Diaria, por cuenta y moneda</option>
                        <option>Semanal</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Excepciones temporales</b>
                      <span>
                        Publicar con una diferencia conocida exige motivo, aprobador distinto y
                        fecha de término.
                      </span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Excepciones temporales">
                        <option>Máximo 5 días hábiles</option>
                        <option>Máximo 10 días hábiles</option>
                        <option>No permitir</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Causas de diferencia</b>
                      <span>
                        Lista cerrada: precio, cantidad, operación en tránsito, evento corporativo,
                        mapeo, dato del custodio.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">6 causas</span>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-REC-POL-01 · CAP-REC-POS-01 · CAP-REC-CASH-01
                  </div>
                </section>
              ) : null}
              {is_dec ? (
                <section className="card aj-s" aria-labelledby="aj-dec">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-dec">
                        Precisión y redondeo
                      </h2>
                      <div className="card-s">
                        Tres niveles: lo que dice el instrumento, cómo reporta cada custodio y con
                        qué precisión comparas. El cálculo nunca redondea; solo la presentación.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Política 1 · vigente desde 1 ene 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nivel 1 · instrumento</b>
                      <span>
                        Decimales y factor de precio propios del activo. Se editan en la ficha de
                        cada activo.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">En Activos</span>
                    </div>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Nivel 2 · custodio</b>
                      <span>Decimales con que llega cada cartola.</span>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Andes Custodia Pactual</b>
                          <span>cantidad 4 · precio 4 · monto 0 · trunca</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Puerto Valores Capital</b>
                          <span>cantidad 6 · precio 6 · monto 2 · redondea</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Atlas Global Custody</b>
                          <span>cantidad 2 · precio 4 · monto 0 · redondea</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nivel 3 · tu política: cantidades</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Nivel 3 · tu política: cantidades">
                        <option>4 decimales</option>
                        <option>6 decimales</option>
                        <option>2 decimales</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nivel 3 · tu política: precios</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Nivel 3 · tu política: precios">
                        <option>4 decimales</option>
                        <option>6 decimales</option>
                        <option>2 decimales</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nivel 3 · tu política: montos en CLP</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Nivel 3 · tu política: montos en CLP">
                        <option>Sin decimales</option>
                        <option>2 decimales</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Montos en otras monedas</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Montos en otras monedas">
                        <option>2 decimales</option>
                        <option>4 decimales</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Método de redondeo al mostrar</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Método de redondeo al mostrar">
                        <option>Mitad al par (bancario)</option>
                        <option>Mitad hacia arriba</option>
                        <option>Truncar</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Rentabilidades</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Rentabilidades">
                        <option>2 decimales</option>
                        <option>1 decimal</option>
                        <option>4 decimales</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-CALC-DEC-01</div>
                </section>
              ) : null}
              {is_pol ? (
                <section className="card aj-s" aria-labelledby="aj-pol">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-pol">
                        Política de inversión
                      </h2>
                      <div className="card-s">
                        Los límites se definen por cartera; aquí van las reglas comunes de
                        evaluación.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Margen de alerta</b>
                      <span>Distancia al límite desde la que una cartera pasa a «alerta».</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Margen de alerta">
                        <option>2 puntos</option>
                        <option>1 punto</option>
                        <option>3 puntos</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Tipos de límite</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>Rango por clase</span>
                        <span>Caja mínima</span>
                        <span>Máximo por emisor</span>
                        <span>Rating mínimo</span>
                        <span>Máximo por moneda</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Escala de rating</b>
                      <span>
                        {'Equivalencias entre S&P, Moody’s, Fitch y clasificadoras locales.'}
                      </span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Ver tabla
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Instrumento sin rating</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Instrumento sin rating">
                        <option>Cuenta como alerta</option>
                        <option>Cuenta como incumplimiento</option>
                        <option>Se ignora</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Mirar a través de los fondos</b>
                      <span>Evalúa la exposición efectiva cuando el fondo informa su cartera.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Mirar a través de los fondos"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Aprobación de una política</b>
                      <span>Aprueba una persona distinta de quien la escribe.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Cuatro ojos</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Señales de varenne</b>
                      <span>Qué señales se calculan sobre cada posición.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>Emisor sobre el límite</span>
                        <span>Vencimiento en 60 días</span>
                        <span>Precio desfasado</span>
                        <span>Caja sobre 3 %</span>
                        <span>Pérdida sobre 5 %</span>
                        <span>Parte en garantía</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-ADV-POL-01 · CAP-ADV-OPP-01</div>
                </section>
              ) : null}
              {is_fee ? (
                <section className="card aj-s" aria-labelledby="aj-fee">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-fee">
                        Comisiones
                      </h2>
                      <div className="card-s">
                        Cada peso cobrado tiene su origen: esquema, base y período.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Vigente desde 1 ene 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Esquemas</b>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Asesoría estándar</b>
                          <span>0,35 % anual · patrimonio medio · cobro trimestral</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Asesoría preferente</b>
                          <span>0,25 % anual sobre 10.000 M · cobro trimestral</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                        <div>
                          <b>Éxito</b>
                          <span>10 % sobre la referencia · marca de agua · anual</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Editar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Base de cálculo</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Base de cálculo">
                        <option>Patrimonio medio diario</option>
                        <option>Patrimonio a fin de período</option>
                        <option>Patrimonio a inicio de período</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Devengo</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Devengo">
                        <option>Diario</option>
                        <option>Mensual</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Validar las comisiones del custodio</b>
                      <span>
                        Compara lo cobrado con el tarifario y abre un caso si no coincide.
                      </span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Validar las comisiones del custodio"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>IVA</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="IVA">
                        <option>Incluido</option>
                        <option>Aparte</option>
                        <option>Exento</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-FEE-SCH-01 · CAP-FEE-ENG-01 · CAP-FEE-CUS-01
                  </div>
                </section>
              ) : null}
              {is_rpt ? (
                <section className="card aj-s" aria-labelledby="aj-rpt">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-rpt">
                        Reportes y entregas
                      </h2>
                      <div className="card-s">
                        Qué se envía, a quién, cuándo y con qué aprobación. Solo se entrega lo
                        publicado.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cartola mensual</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Cartola mensual">
                        <option>Quinto día hábil, automática tras aprobar</option>
                        <option>A pedido</option>
                        <option>No enviar</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Informe trimestral</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Informe trimestral">
                        <option>Décimo día hábil del trimestre</option>
                        <option>A pedido</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Envío por evento</b>
                      <span>Por ejemplo, al cerrar un llamado de capital.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="false"
                        aria-label="Envío por evento"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Aprobación antes de enviar</b>
                      <span>Una persona revisa cada reporte antes de que salga.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Aprobación antes de enviar">
                        <option>Siempre</option>
                        <option>Solo si cambió frente al mes anterior</option>
                        <option>Nunca</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Destinatarios</b>
                      <span>
                        Salen de las personas de cada familia y sus permisos; no se escriben
                        direcciones a mano.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Desde la ficha de la familia</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Canales</b>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ch">
                        <span>Portal</span>
                        <span>Correo con enlace seguro</span>
                        <span>PDF adjunto</span>
                      </span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Caducidad de los enlaces</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Caducidad de los enlaces">
                        <option>30 días</option>
                        <option>7 días</option>
                        <option>90 días</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Si se corrige una cifra ya enviada</b>
                      <span>
                        Se avisa a quienes recibieron el reporte y se reemite con la nota de cambio.
                      </span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Si se corrige una cifra ya enviada">
                        <option>Reemitir y avisar</option>
                        <option>Solo avisar</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Idioma y moneda por familia</b>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Configurar
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-RPT-DLV-01 · CAP-RPT-PACK-01 · CAP-RPT-RUN-01
                  </div>
                </section>
              ) : null}
              {is_brd ? (
                <section className="card aj-s" aria-labelledby="aj-brd">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-brd">
                        Marca en reportes y portal
                      </h2>
                      <div className="card-s">
                        Cómo te ven tus clientes. La marca no cambia cifras, métodos ni notas
                        obligatorias.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Logo</b>
                      <span>SVG o PNG. Se revisa antes de publicarse.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Subir logo
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nombre legal</b>
                      <span>Aparece en el pie de cada reporte.</span>
                    </div>
                    <div className="aj-c">
                      <input
                        className="aj-in"
                        type="text"
                        defaultValue="varenne SpA"
                        aria-label="Nombre legal"
                      />
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Cómo aparece varenne</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Cómo aparece varenne">
                        <option>Tu marca primero, varenne en segundo plano</option>
                        <option>Solo tu marca</option>
                        <option>varenne visible</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Color de los reportes</b>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Color de los reportes">
                        <option>El de tu espacio</option>
                        <option>Negro</option>
                        <option>Personalizado</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Nombre del asistente</b>
                      <span>Cómo se llama el asistente frente a tus clientes.</span>
                    </div>
                    <div className="aj-c">
                      <input
                        className="aj-in"
                        type="text"
                        defaultValue="Ask varenne"
                        aria-label="Nombre del asistente"
                      />
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Dominio del portal</b>
                      <span>Requiere verificar que el dominio es tuyo.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">app.varenne.cl</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Remitente de correos</b>
                      <span>Con SPF, DKIM y DMARC verificados.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">ops@varenne.cl · verificado</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Pie legal y advertencias</b>
                      <span>Por audiencia: cliente, regulador, interno.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Editar textos
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-RPT-BRD-01</div>
                </section>
              ) : null}
              {is_ask ? (
                <section className="card aj-s" aria-labelledby="aj-ask">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-ask">
                        Ask varenne e inteligencia artificial
                      </h2>
                      <div className="card-s">
                        varenne prepara; la decisión es tuya. El modelo nunca escribe datos por su
                        cuenta.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Ask varenne</b>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Ask varenne"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Qué puede ver</b>
                      <span>El mismo alcance que tú, nunca más.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Tu alcance</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Acciones que propone</b>
                      <span>
                        Todo borrador muestra el antes y el después, y espera tu confirmación.
                      </span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Acciones que propone">
                        <option>Proponer y esperar confirmación</option>
                        <option>Solo responder preguntas</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Clasificación automática de movimientos</b>
                      <span>Bajo este nivel de certeza, el caso pasa a una persona.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Clasificación automática de movimientos">
                        <option>Certeza mínima 95 %</option>
                        <option>90 %</option>
                        <option>99 %</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Propuestas de equivalencias</b>
                      <span>
                        Las propone varenne; las aprueba una persona distinta de quien las propone.
                      </span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Propuestas de equivalencias"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Datos personales</b>
                      <span>RUT, correos y cuentas no se envían al modelo.</span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Siempre enmascarados</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Registro</b>
                      <span>Cada respuesta guarda sus fuentes, alcance y fecha.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Ver registro
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-AI-CHT-01 · CAP-AI-GWY-01 · CAP-AI-SKL-01
                  </div>
                </section>
              ) : null}
              {is_dat ? (
                <section className="card aj-s" aria-labelledby="aj-dat">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-dat">
                        Datos y retención
                      </h2>
                      <div className="card-s">
                        Cuánto se conserva cada tipo de dato y cómo se pide una exportación o un
                        borrado.
                      </div>
                    </div>
                    <div className="ph-acts">
                      <span className="x-pill aj-gv">Política vigente desde 1 ene 2026</span>
                      <button className="btn btn-primary" type="button" onClick={avisarAccion}>
                        Proponer nueva versión
                      </button>
                    </div>
                  </div>
                  <p className="aj-nt">
                    Este ajuste es una política con vigencia: no se edita, se propone una versión
                    nueva y la aprueba una persona distinta. Lo que cambies aquí queda como
                    propuesta.
                  </p>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Plazos de conservación</b>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>Cartolas y archivos de custodios</b>
                          <span>10 años desde el cierre del período</span>
                          <i />
                        </div>
                        <div>
                          <b>Cálculos y reportes publicados</b>
                          <span>10 años</span>
                          <i />
                        </div>
                        <div>
                          <b>Mensajes y tickets</b>
                          <span>6 años desde el cierre del caso</span>
                          <i />
                        </div>
                        <div>
                          <b>Registro de accesos</b>
                          <span>2 años</span>
                          <i />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Retención legal</b>
                      <span>
                        Suspende cualquier borrado mientras haya un reclamo o una investigación.
                      </span>
                    </div>
                    <div className="aj-c">
                      <span className="aj-ro">Sin retenciones activas</span>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Exportar mis datos</b>
                      <span>Entrega en 5 días hábiles, verificando identidad y alcance.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Solicitar exportación
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Solicitar borrado</b>
                      <span>
                        Lo que la ley obliga a conservar no se borra; se te informa qué queda y por
                        qué.
                      </span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Solicitar
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Evidencia de borrado</b>
                      <span>Cada borrado deja constancia de qué, cuándo y bajo qué regla.</span>
                    </div>
                    <div className="aj-c">
                      <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                        Ver constancias
                      </button>
                    </div>
                  </div>
                  <div className="aj-ref">Fuente en el SDD: CAP-DAT-RET-01 · CAP-CMP-ASS-01</div>
                </section>
              ) : null}
              {is_int ? (
                <section className="card aj-s" aria-labelledby="aj-int">
                  <div className="aj-h">
                    <div>
                      <h2 className="card-t" id="aj-int">
                        Integraciones
                      </h2>
                      <div className="card-s">
                        Lo que varenne conecta con tus otras herramientas.
                      </div>
                    </div>
                    <span className="mini">Se guarda solo, al cambiar.</span>
                  </div>
                  <div className="aj-r wide">
                    <div className="aj-l">
                      <b>Conexiones</b>
                    </div>
                    <div className="aj-c">
                      <div className="aj-li">
                        <div>
                          <b>ClickUp</b>
                          <span>tareas internas desde un caso · conectado</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Configurar
                          </button>
                        </div>
                        <div>
                          <b>Correo</b>
                          <span>envío de cartolas y avisos · verificado</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Configurar
                          </button>
                        </div>
                        <div>
                          <b>Calendario</b>
                          <span>cortes, cierres y reuniones · sin conectar</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Conectar
                          </button>
                        </div>
                        <div>
                          <b>Contabilidad</b>
                          <span>exportación de asientos · sin conectar</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Conectar
                          </button>
                        </div>
                        <div>
                          <b>Firma electrónica</b>
                          <span>propuestas y acuerdos · sin conectar</span>
                          <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                            Conectar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Asistentes de IA externos</b>
                      <span>Solo lectura, solo lo publicado, con la sesión de cada persona.</span>
                    </div>
                    <div className="aj-c">
                      <button
                        type="button"
                        className="aj-sw"
                        role="switch"
                        data-vk-switch="1"
                        aria-checked="true"
                        aria-label="Asistentes de IA externos"
                      >
                        <i />
                      </button>
                    </div>
                  </div>
                  <div className="aj-r">
                    <div className="aj-l">
                      <b>Exportación programada</b>
                      <span>Posiciones y movimientos a tu propio almacén.</span>
                    </div>
                    <div className="aj-c">
                      <select aria-label="Exportación programada">
                        <option>No exportar</option>
                        <option>Diaria, tras el cierre</option>
                        <option>Semanal</option>
                      </select>
                    </div>
                  </div>
                  <div className="aj-ref">
                    Fuente en el SDD: CAP-MCP-CLI-01 · CAP-IDV-PRV-01 · CAP-ACC-PST-01
                  </div>
                </section>
              ) : null}
              {is_apa ? (
                <div style={{ display: 'grid', gap: '18px' }}>
                  <section className="card" aria-labelledby="aj-color">
                    <div>
                      <div className="card-t" id="aj-color">
                        Color de tu espacio
                      </div>
                      <div className="card-s">
                        Tiñe el velo de la parte alta, la selección, el foco y la serie en foco de
                        los gráficos. Nunca el texto ni los botones.
                      </div>
                    </div>{' '}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                      {(swatches ?? []).map((s: any, i48: number) => (
                        <button
                          key={i48}
                          type="button"
                          onClick={s?.pick}
                          aria-pressed={s?.on}
                          aria-label={s?.name}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '8px',
                            border: '0',
                            background: 'none',
                            padding: '4px',
                            cursor: 'pointer',
                            font: '500 12px/1 var(--font-sans)',
                            color: 'var(--p-n-600)',
                          }}
                        >
                          <span
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: s?.fill,
                              boxShadow: s?.ring,
                            }}
                          />
                          {s?.name}
                        </button>
                      ))}
                    </div>
                  </section>{' '}
                  <section className="card" aria-labelledby="aj-velo">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '16px',
                      }}
                    >
                      <div>
                        <div className="card-t" id="aj-velo">
                          {'Color del velo izquierdo '}
                          <span style={{ fontWeight: '400', color: 'var(--p-n-600)' }}>
                            · opcional
                          </span>
                        </div>
                        <div className="card-s">
                          Por defecto el velo usa tu color en los dos lados. Si quieres, el lado
                          izquierdo puede llevar otro.
                        </div>
                      </div>{' '}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={leftOnStr}
                        aria-label="Usar otro color a la izquierda"
                        onClick={toggleLeft}
                        style={{
                          flex: 'none',
                          width: '48px',
                          height: '28px',
                          borderRadius: '99px',
                          border: '0',
                          padding: '3px',
                          cursor: 'pointer',
                          background: switchBg,
                          display: 'flex',
                          justifyContent: switchJustify,
                        }}
                      >
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            background: 'var(--p-n-0)',
                            boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                          }}
                        />
                      </button>
                    </div>{' '}
                    {leftOn ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                        {(leftSwatches ?? []).map((l: any, i49: number) => (
                          <button
                            key={i49}
                            type="button"
                            onClick={l?.pick}
                            aria-pressed={l?.on}
                            aria-label={l?.name}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '8px',
                              border: '0',
                              background: 'none',
                              padding: '4px',
                              cursor: 'pointer',
                              font: '500 12px/1 var(--font-sans)',
                              color: 'var(--p-n-600)',
                            }}
                          >
                            <span
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: l?.fill,
                                boxShadow: l?.ring,
                              }}
                            />
                            {l?.name}
                          </button>
                        ))}
                      </div>
                    ) : null}{' '}
                    {leftOff ? (
                      <div className="mini">
                        {'Usa tu color · '}
                        {cname}.
                      </div>
                    ) : null}
                  </section>{' '}
                  <section className="card" aria-labelledby="aj-prev">
                    <div className="card-t" id="aj-prev">
                      Vista previa
                    </div>{' '}
                    <div
                      style={{
                        position: 'relative',
                        height: '170px',
                        borderRadius: '18px',
                        overflow: 'hidden',
                        background: 'var(--p-n-0)',
                        boxShadow: '0 0 0 1px var(--p-n-200)',
                        isolation: 'isolate',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: '0',
                          zIndex: '-1',
                          background: `radial-gradient(60% 110% at 10% 0%,${washL ?? ''} 0%,rgba(255,255,255,0) 72%),radial-gradient(50% 100% at 90% 0%,${washR ?? ''} 0%,rgba(255,255,255,0) 72%)`,
                        }}
                      />{' '}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          padding: '14px 18px',
                          borderBottom: '1px solid rgba(11,11,12,.06)',
                          background: 'rgba(255,255,255,.5)',
                        }}
                      >
                        <img
                          src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'}
                          alt="varenne"
                          style={{ height: '13px', width: 'auto' }}
                        />
                        <span
                          style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--p-n-600)' }}
                        >
                          Visión general
                        </span>
                        <span style={{ marginLeft: 'auto' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              borderRadius: '99px',
                              background: 'var(--p-n-0)',
                              boxShadow: '0 0 0 1px var(--p-n-200)',
                              color: 'var(--p-st-info-ink)',
                              font: '600 12px/1 var(--font-sans)',
                            }}
                          >
                            <i
                              style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                background: 'var(--p-st-info-ink)',
                                display: 'inline-block',
                              }}
                            />
                            Ask varenne
                          </span>
                        </span>
                        <span
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: 'var(--p-n-900)',
                            color: 'var(--p-n-0)',
                            font: '500 10px/24px var(--font-sans)',
                            textAlign: 'center',
                          }}
                        >
                          MV
                        </span>
                      </div>{' '}
                      <div style={{ padding: '18px', display: 'grid', gap: '10px' }}>
                        <b
                          style={{ font: '500 22px/1.2 var(--font-sans)', letterSpacing: '-.4px' }}
                        >
                          El patrimonio creció a 48.213,6 M CLP.
                        </b>{' '}
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 11px',
                              borderRadius: '99px',
                              border: '1px solid var(--p-n-900)',
                              font: '500 12px/1 var(--font-sans)',
                            }}
                          >
                            <i
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: accent,
                                display: 'inline-block',
                              }}
                            />
                            Toda la firma
                          </span>
                          <span
                            style={{
                              height: '6px',
                              width: '180px',
                              borderRadius: '3px',
                              background: 'var(--p-n-200)',
                              overflow: 'hidden',
                            }}
                          >
                            <i
                              style={{
                                display: 'block',
                                height: '100%',
                                width: '68%',
                                background: accent,
                              }}
                            />
                          </span>
                          <span
                            style={{
                              padding: '8px 14px',
                              borderRadius: '99px',
                              background: 'var(--p-n-900)',
                              color: 'var(--p-n-0)',
                              font: '500 12px/1 var(--font-sans)',
                            }}
                          >
                            Exportar
                          </span>
                        </div>
                      </div>
                    </div>{' '}
                    <div className="mini">
                      Así se verá en todas tus pantallas. Datos de ejemplo.
                    </div>
                  </section>{' '}
                  <section className="card" aria-labelledby="aj-reglas">
                    <div className="card-t" id="aj-reglas">
                      Qué cambia y qué no
                    </div>
                    <div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '14px minmax(0,1fr)',
                          gap: '12px',
                          alignItems: 'start',
                          padding: '12px 0',
                          borderTop: '1px solid var(--p-n-200)',
                        }}
                      >
                        <span
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            marginTop: '4px',
                            background: 'var(--p-n-900)',
                          }}
                        />
                        <div>
                          <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Negro siempre</b>
                          <div
                            style={{
                              font: '400 13px/1.45 var(--font-sans)',
                              color: 'var(--p-n-600)',
                            }}
                          >
                            Logo, texto, cifras y botones principales.
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '14px minmax(0,1fr)',
                          gap: '12px',
                          alignItems: 'start',
                          padding: '12px 0',
                          borderTop: '1px solid var(--p-n-200)',
                        }}
                      >
                        <span
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            marginTop: '4px',
                            background: accent,
                          }}
                        />
                        <div>
                          <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Tu color</b>
                          <div
                            style={{
                              font: '400 13px/1.45 var(--font-sans)',
                              color: 'var(--p-n-600)',
                            }}
                          >
                            Solo acentos: el velo, la selección, el foco y la serie en foco de los
                            gráficos.
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '14px minmax(0,1fr)',
                          gap: '12px',
                          alignItems: 'start',
                          padding: '12px 0',
                          borderTop: '1px solid var(--p-n-200)',
                        }}
                      >
                        <span
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            marginTop: '4px',
                            background: 'var(--p-st-info-ink)',
                          }}
                        />
                        <div>
                          <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>
                            Azul, solo varenne
                          </b>
                          <div
                            style={{
                              font: '400 13px/1.45 var(--font-sans)',
                              color: 'var(--p-n-600)',
                            }}
                          >
                            Ask varenne y lo que varenne responde o recomienda.
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '14px minmax(0,1fr)',
                          gap: '12px',
                          alignItems: 'start',
                          padding: '12px 0',
                          borderTop: '1px solid var(--p-n-200)',
                        }}
                      >
                        <span
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            marginTop: '4px',
                            background: 'var(--p-st-ok-ink)',
                          }}
                        />
                        <div>
                          <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Estados</b>
                          <div
                            style={{
                              font: '400 13px/1.45 var(--font-sans)',
                              color: 'var(--p-n-600)',
                            }}
                          >
                            Un punto y una palabra: a favor, en proceso, atención.
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>{' '}
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button className="btn btn-secondary" type="button" onClick={reset}>
                      Restablecer
                    </button>
                    <span className="mini" style={{ alignSelf: 'center' }}>
                      Se guarda solo, al elegir.
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
