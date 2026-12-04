// Origen: Operacion.dc.html (O0 · Operación · Operación en vivo)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Operacion.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Operacion.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Operacion.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Operacion(props: any) {
  const dc_ = useDC(Component, props)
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
                  className="vk-r vk-c cur"
                  aria-current="page"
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
                  className="vk-r"
                  href="/cliente/cuboops"
                  data-n="4"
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
            {'Operación › Cierre › '}
            <b>Operación en vivo</b>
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
        <div className="pg op">
          <div className="page-head">
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>
                varenne Ops va en el paso 6 de 7: el cierre completo de hoy sale cerca de las 10:55.
              </h1>{' '}
              <div className="pg-meta">
                Martes 22 sep 2026 · 10:42 · 12 familias · 40 carteras · 4 custodios · parcial
                publicado a las 09:30 para 9 familias · datos de ejemplo
              </div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary" href="/cliente/cierresla">
                Ver calidad y SLA
              </a>
              <a className="btn btn-primary" href="/cliente/clivalidar">
                Responder 2 tickets
              </a>
            </div>
          </div>{' '}
          <section className="x-card hero" aria-label="El cierre de hoy, paso a paso">
            <div className="x-h">
              <div>
                <h2>El cierre de hoy, paso a paso.</h2>
                <div className="x-s">
                  Cada paso con su hora y lo que encontró · el compromiso de publicación es 09:30
                </div>
              </div>
              <span className="x-pill">
                <i className="x-dot" style={{ background: 'var(--accent)' }} />
                En curso
              </span>
            </div>
            <ol className="pp">
              <li className="done">
                <span className="t num">06:10</span>
                <i />
                <b>Recepción de cartolas</b>
                <span className="d">51 de 54 · faltan 3</span>
              </li>
              <li className="done">
                <span className="t num">07:15</span>
                <i />
                <b>Carga de precios</b>
                <span className="d">1.284 precios · 0 desfasados</span>
              </li>
              <li className="warn">
                <span className="t num">07:50</span>
                <i />
                <b>Conciliación de posiciones</b>
                <span className="d">37 de 40 carteras cuadran</span>
              </li>
              <li className="done">
                <span className="t num">08:20</span>
                <i />
                <b>Caja y movimientos</b>
                <span className="d">244 movimientos calzados</span>
              </li>
              <li className="done">
                <span className="t num">08:40</span>
                <i />
                <b>Clasificación</b>
                <span className="d">242 automáticos · 2 a mano</span>
              </li>
              <li className="now">
                <span className="t num">10:40</span>
                <i />
                <b>Rentabilidad y control</b>
                <span className="d">en curso · termina 10:55</span>
              </li>
              <li className="todo">
                <span className="t num">—</span>
                <i />
                <b>Publicación completa</b>
                <span className="d">parcial 09:30 · 9 de 12 familias</span>
              </li>
            </ol>{' '}
            <p className="mini">
              Tres familias esperan: Cifuentes y Donoso por una respuesta tuya, Altamira por una
              diferencia de 4,4 M CLP que varenne está investigando.
            </p>
          </section>{' '}
          <div className="x-g">
            <section className="x-card c3 ogk ">
              <span className="l">Cierres publicados a tiempo</span>
              <div className="ogv">
                <b className="num">
                  13 de 14
                  <small />
                </b>
                <div className="dots">
                  <i className="" title="1 sep · 09:09" />
                  <i className="" title="2 sep · 09:16" />
                  <i className="" title="3 sep · 09:23" />
                  <i className="" title="4 sep · 09:10" />
                  <i className="" title="7 sep · 09:03" />
                  <i className="late" title="8 sep · 10:42" />
                  <i className="" title="9 sep · 09:17" />
                  <i className="" title="10 sep · 09:24" />
                  <i className="" title="11 sep · 09:07" />
                  <i className="" title="14 sep · 09:04" />
                  <i className="" title="15 sep · 09:15" />
                  <i className="" title="16 sep · 09:18" />
                  <i className="" title="17 sep · 09:25" />
                  <i className="" title="21 sep · 09:09" />
                  <i className="now" title="22 sep · en curso" />
                </div>
              </div>
              <span className="s">
                92,9 % en septiembre · meta 95 % · el día 8 salió a las 10:42
              </span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Hora media de publicación</span>
              <div className="ogv">
                <b className="num">
                  09:20
                  <small />
                </b>
                <svg viewBox="0 0 150 38" width="150" height="38" aria-hidden="true">
                  <polyline
                    points="2.0,33.1 13.2,30.8 24.5,28.5 35.7,32.7 46.9,35.0 58.2,3.0 69.4,30.5 80.6,28.2 91.8,33.7 103.1,34.7 114.3,31.1 125.5,30.2 136.8,27.9 148.0,33.1"
                    fill="none"
                    stroke="#3E4E66"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="148" cy="33.1" r="2.5" fill="#3E4E66" />
                </svg>
              </div>
              <span className="s">10 minutos antes del compromiso de las 09:30</span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Concilió sin intervención</span>
              <div className="ogv">
                <b className="num">
                  97,2<small>%</small>
                </b>
                <svg viewBox="0 0 58 58" width="58" height="58" role="img" aria-label="97,2 %">
                  <circle
                    cx="29.0"
                    cy="29.0"
                    r="24.0"
                    fill="none"
                    stroke="#E8EAED"
                    strokeWidth="5"
                  />
                  <circle
                    cx="29.0"
                    cy="29.0"
                    r="24.0"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="146.6 150.8"
                    transform="rotate(-90 29.0 29.0)"
                  />
                </svg>
              </div>
              <span className="s">544 de 560 carteras-día cuadraron solas</span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Tu equipo responde en</span>
              <div className="ogv">
                <b className="num">
                  1,4<small>días</small>
                </b>
                <div style={{ width: '150px', flex: 'none' }}>
                  <svg
                    viewBox="0 0 220 96"
                    width="100%"
                    role="img"
                    aria-label="Días que tarda tu equipo en responder"
                    style={{ display: 'block', overflow: 'visible' }}
                  >
                    <line x1="8" x2="220" y1="74.0" y2="74.0" stroke="#E8EAED" />
                    <rect x="14.4" y="14.0" width="22.6" height="60.0" rx="3" fill="#8393AB">
                      <title>abr: 2,1</title>
                    </rect>
                    <text x="25.7" y="10.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      2,1
                    </text>
                    <text x="25.7" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      abr
                    </text>
                    <rect x="49.7" y="22.6" width="22.6" height="51.4" rx="3" fill="#8393AB">
                      <title>may: 1,8</title>
                    </rect>
                    <text x="61.0" y="18.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      1,8
                    </text>
                    <text x="61.0" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      may
                    </text>
                    <rect x="85.0" y="19.7" width="22.6" height="54.3" rx="3" fill="#8393AB">
                      <title>jun: 1,9</title>
                    </rect>
                    <text x="96.3" y="15.7" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      1,9
                    </text>
                    <text x="96.3" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      jun
                    </text>
                    <rect x="120.4" y="28.3" width="22.6" height="45.7" rx="3" fill="#8393AB">
                      <title>jul: 1,6</title>
                    </rect>
                    <text x="131.7" y="24.3" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      1,6
                    </text>
                    <text x="131.7" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      jul
                    </text>
                    <rect x="155.7" y="31.1" width="22.6" height="42.9" rx="3" fill="#8393AB">
                      <title>ago: 1,5</title>
                    </rect>
                    <text x="167.0" y="27.1" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      1,5
                    </text>
                    <text x="167.0" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      ago
                    </text>
                    <rect x="191.0" y="34.0" width="22.6" height="40.0" rx="3" fill="var(--accent)">
                      <title>sep: 1,4</title>
                    </rect>
                    <text x="202.3" y="30.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                      1,4
                    </text>
                    <text x="202.3" y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      sep
                    </text>
                  </svg>
                </div>
              </div>
              <span className="s">
                baja desde 2,1 en abril · cada día de espera retrasa un cierre
              </span>
            </section>{' '}
            <section className="x-card c8" id="o-pub" aria-labelledby="o-pub-t">
              <div className="x-h">
                <div>
                  <h2 id="o-pub-t">
                    Un solo cierre salió tarde en septiembre: el día 8, a las 10:42.
                  </h2>
                  <div className="x-s">
                    Hora de publicación de cada cierre · la línea punteada es el compromiso
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 860 250"
                width="100%"
                role="img"
                aria-label="Hora de publicación del cierre por día, septiembre 2026"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="46" x2="860" y1="199.3" y2="199.3" stroke="#E8EAED" />
                <text x="38" y="203.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  09:00
                </text>
                <line x1="46" x2="860" y1="149.3" y2="149.3" stroke="#E8EAED" />
                <text x="38" y="153.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  09:30
                </text>
                <line x1="46" x2="860" y1="99.3" y2="99.3" stroke="#E8EAED" />
                <text x="38" y="103.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  10:00
                </text>
                <line x1="46" x2="860" y1="49.3" y2="49.3" stroke="#E8EAED" />
                <text x="38" y="53.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  10:30
                </text>
                <line
                  x1="46"
                  x2="860"
                  y1="149.3"
                  y2="149.3"
                  stroke="#0B0B0C"
                  strokeDasharray="5 4"
                />
                <text
                  x="860"
                  y="143.3"
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="500"
                  fill="#0B0B0C"
                >
                  compromiso 09:30
                </text>
                <text x="86.7" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  1
                </text>
                <line
                  x1="86.7"
                  x2="86.7"
                  y1="222"
                  y2="184.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="86.7" cy="184.3" r="5" fill="#3E4E66">
                  <title>1 sep: publicado a las 09:09</title>
                </circle>
                <text x="140.0" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2
                </text>
                <line
                  x1="140.0"
                  x2="140.0"
                  y1="222"
                  y2="172.7"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="140.0" cy="172.7" r="5" fill="#3E4E66">
                  <title>2 sep: publicado a las 09:16</title>
                </circle>
                <text x="193.3" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  3
                </text>
                <line
                  x1="193.3"
                  x2="193.3"
                  y1="222"
                  y2="161.0"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="193.3" cy="161.0" r="5" fill="#3E4E66">
                  <title>3 sep: publicado a las 09:23</title>
                </circle>
                <text x="246.7" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  4
                </text>
                <line
                  x1="246.7"
                  x2="246.7"
                  y1="222"
                  y2="182.7"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="246.7" cy="182.7" r="5" fill="#3E4E66">
                  <title>4 sep: publicado a las 09:10</title>
                </circle>
                <text x="300.0" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  7
                </text>
                <line
                  x1="300.0"
                  x2="300.0"
                  y1="222"
                  y2="194.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="300.0" cy="194.3" r="5" fill="#3E4E66">
                  <title>7 sep: publicado a las 09:03</title>
                </circle>
                <text x="353.3" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  8
                </text>
                <line
                  x1="353.3"
                  x2="353.3"
                  y1="222"
                  y2="29.3"
                  stroke="#D92F38"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="353.3" cy="29.3" r="5" fill="#D92F38">
                  <title>8 sep: publicado a las 10:42</title>
                </circle>
                <text
                  x="353.3"
                  y="19.3"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="500"
                  fill="#D92F38"
                >
                  10:42
                </text>
                <text x="406.7" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  9
                </text>
                <line
                  x1="406.7"
                  x2="406.7"
                  y1="222"
                  y2="171.0"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="406.7" cy="171.0" r="5" fill="#3E4E66">
                  <title>9 sep: publicado a las 09:17</title>
                </circle>
                <text x="460.0" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  10
                </text>
                <line
                  x1="460.0"
                  x2="460.0"
                  y1="222"
                  y2="159.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="460.0" cy="159.3" r="5" fill="#3E4E66">
                  <title>10 sep: publicado a las 09:24</title>
                </circle>
                <text x="513.3" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  11
                </text>
                <line
                  x1="513.3"
                  x2="513.3"
                  y1="222"
                  y2="187.7"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="513.3" cy="187.7" r="5" fill="#3E4E66">
                  <title>11 sep: publicado a las 09:07</title>
                </circle>
                <text x="566.7" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  14
                </text>
                <line
                  x1="566.7"
                  x2="566.7"
                  y1="222"
                  y2="192.7"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="566.7" cy="192.7" r="5" fill="#3E4E66">
                  <title>14 sep: publicado a las 09:04</title>
                </circle>
                <text x="620.0" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  15
                </text>
                <line
                  x1="620.0"
                  x2="620.0"
                  y1="222"
                  y2="174.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="620.0" cy="174.3" r="5" fill="#3E4E66">
                  <title>15 sep: publicado a las 09:15</title>
                </circle>
                <text x="673.3" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  16
                </text>
                <line
                  x1="673.3"
                  x2="673.3"
                  y1="222"
                  y2="169.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="673.3" cy="169.3" r="5" fill="#3E4E66">
                  <title>16 sep: publicado a las 09:18</title>
                </circle>
                <text x="726.7" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  17
                </text>
                <line
                  x1="726.7"
                  x2="726.7"
                  y1="222"
                  y2="157.7"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="726.7" cy="157.7" r="5" fill="#3E4E66">
                  <title>17 sep: publicado a las 09:25</title>
                </circle>
                <text x="780.0" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  21
                </text>
                <line
                  x1="780.0"
                  x2="780.0"
                  y1="222"
                  y2="184.3"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  opacity=".35"
                />
                <circle cx="780.0" cy="184.3" r="5" fill="#3E4E66">
                  <title>21 sep: publicado a las 09:09</title>
                </circle>
                <text x="833.3" y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  22
                </text>
                <circle
                  cx="833.3"
                  cy="149.3"
                  r="5"
                  fill="#fff"
                  stroke="var(--accent)"
                  strokeWidth="2"
                >
                  <title>22 sep: en curso, parcial publicado a las 09:30</title>
                </circle>
              </svg>
            </section>{' '}
            <section className="x-card c4" id="o-todo" aria-labelledby="o-todo-t">
              <div className="x-h">
                <div>
                  <h2 id="o-todo-t">Tres cosas esperan por ti.</h2>
                  <div className="x-s">Lo que frena un cierre cuando no se responde</div>
                </div>
              </div>
              <ul className="td">
                <li>
                  <span className="x-pill o">Vence hoy 18:00</span>
                  <div>
                    <b>Movimiento sin clasificar del 16 sep</b>
                    <span>
                      Familia Cifuentes · sin respuesta, la familia queda fuera del cierre de hoy
                    </span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/clivalidar">
                    Responder
                  </a>
                </li>
                <li>
                  <span className="x-pill ">Mañana 18:00</span>
                  <div>
                    <b>Dos movimientos del 15 sep con la misma referencia</b>
                    <span>Familia Donoso · si no respondes se conserva uno</span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/clivalidar">
                    Responder
                  </a>
                </li>
                <li>
                  <span className="x-pill v">Pregunta de varenne</span>
                  <div>
                    <b>¿Hubo una transferencia de 200 unidades de BCU-0300-01-28?</b>
                    <span>Familia Altamira · diferencia de 4,4 M CLP</span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/main">
                    Ver el caso
                  </a>
                </li>
              </ul>
            </section>{' '}
            <section className="x-card c5" id="o-cus" aria-labelledby="o-cus-t">
              <div className="x-h">
                <div>
                  <h2 id="o-cus-t">Llegaron 51 de 54 cartolas, todas dentro de su ventana.</h2>
                  <div className="x-s">
                    Llegada por custodio · la barra gris es la ventana acordada, el punto es la hora
                    real
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 520 202"
                width="100%"
                role="img"
                aria-label="Llegada de cartolas por custodio frente a su ventana esperada"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="201.4" x2="201.4" y1="0" y2="184" stroke="#E8EAED" />
                <text x="201.4" y="198" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  07:00
                </text>
                <line x1="278.6" x2="278.6" y1="0" y2="184" stroke="#E8EAED" />
                <text x="278.6" y="198" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  07:30
                </text>
                <line x1="355.7" x2="355.7" y1="0" y2="184" stroke="#E8EAED" />
                <text x="355.7" y="198" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  08:00
                </text>
                <line x1="432.9" x2="432.9" y1="0" y2="184" stroke="#E8EAED" />
                <text x="432.9" y="198" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  08:30
                </text>
                <text x="0" y="18" fontSize="12.5" fill="#0B0B0C">
                  Andes Custodia
                </text>
                <text x="0" y="33" fontSize="11" fill="#6B6B70">
                  21 de 23 · faltan 2 de Echeverría
                </text>
                <rect x="201.4" y="10" width="77.1" height="14" rx="7" fill="#E8EAED">
                  <title>ventana esperada 07:00–07:30</title>
                </rect>
                <circle cx="232.3" cy="17" r="6" fill="#212E42" stroke="#fff" strokeWidth="2">
                  <title>llegó 07:12</title>
                </circle>
                <text x="0" y="64" fontSize="12.5" fill="#0B0B0C">
                  Puerto Valores
                </text>
                <text x="0" y="79" fontSize="11" fill="#6B6B70">
                  completo · 07:30
                </text>
                <rect x="278.6" y="56" width="115.7" height="14" rx="7" fill="#E8EAED">
                  <title>ventana esperada 07:30–08:15</title>
                </rect>
                <circle cx="278.6" cy="63" r="6" fill="#212E42" stroke="#fff" strokeWidth="2">
                  <title>llegó 07:30</title>
                </circle>
                <text x="0" y="110" fontSize="12.5" fill="#0B0B0C">
                  Atlas Global Custody
                </text>
                <text x="0" y="125" fontSize="11" fill="#6B6B70">
                  9 de 10 · falta 1 de Cifuentes
                </text>
                <rect x="355.7" y="102" width="77.1" height="14" rx="7" fill="#E8EAED">
                  <title>ventana esperada 08:00–08:30</title>
                </rect>
                <circle cx="409.7" cy="109" r="6" fill="#212E42" stroke="#fff" strokeWidth="2">
                  <title>llegó 08:21</title>
                </circle>
                <text x="0" y="156" fontSize="12.5" fill="#0B0B0C">
                  Proveedor de precios de ejemplo
                </text>
                <text x="0" y="171" fontSize="11" fill="#6B6B70">
                  completo · 07:12
                </text>
                <rect x="201.4" y="148" width="77.1" height="14" rx="7" fill="#E8EAED">
                  <title>ventana esperada 07:00–07:30</title>
                </rect>
                <circle cx="232.3" cy="155" r="6" fill="#212E42" stroke="#fff" strokeWidth="2">
                  <title>llegó 07:12</title>
                </circle>
              </svg>
            </section>{' '}
            <section className="x-card c4" id="o-dif" aria-labelledby="o-dif-t">
              <div className="x-h">
                <div>
                  <h2 id="o-dif-t">Las diferencias abiertas bajaron de 9 a 3 carteras.</h2>
                  <div className="x-s">
                    Carteras con diferencia sin explicar · 30 días · hoy suman 6,3 M CLP
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 420 170"
                width="100%"
                role="img"
                aria-label="Carteras con diferencias abiertas, 30 días"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="44" x2="420" y1="134.9" y2="134.9" stroke="#E8EAED" />
                <text x="36" y="138.9" textAnchor="end" fontSize="11" fill="#6B6B70">
                  0
                </text>
                <line x1="44" x2="420" y1="97.0" y2="97.0" stroke="#E8EAED" />
                <text x="36" y="101.0" textAnchor="end" fontSize="11" fill="#6B6B70">
                  3
                </text>
                <line x1="44" x2="420" y1="59.0" y2="59.0" stroke="#E8EAED" />
                <text x="36" y="63.0" textAnchor="end" fontSize="11" fill="#6B6B70">
                  6
                </text>
                <line x1="44" x2="420" y1="21.1" y2="21.1" stroke="#E8EAED" />
                <text x="36" y="25.1" textAnchor="end" fontSize="11" fill="#6B6B70">
                  9
                </text>
                <text x="44.0" y="164" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  24 ago
                </text>
                <text x="221.7" y="164" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  7 sep
                </text>
                <text x="412.0" y="164" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  22 sep
                </text>
                <polygon
                  points="44.0,144 44.0,21.1 56.7,33.7 69.4,33.7 82.1,46.4 94.8,21.1 107.4,33.7 120.1,59.0 132.8,59.0 145.5,46.4 158.2,71.7 170.9,59.0 183.6,71.7 196.3,71.7 209.0,84.3 221.7,59.0 234.3,71.7 247.0,84.3 259.7,84.3 272.4,71.7 285.1,84.3 297.8,97.0 310.5,84.3 323.2,97.0 335.9,97.0 348.6,84.3 361.2,97.0 373.9,97.0 386.6,109.6 399.3,97.0 412.0,97.0 412.0,144"
                  fill="#3E4E66"
                  opacity=".10"
                />
                <polyline
                  points="44.0,21.1 56.7,33.7 69.4,33.7 82.1,46.4 94.8,21.1 107.4,33.7 120.1,59.0 132.8,59.0 145.5,46.4 158.2,71.7 170.9,59.0 183.6,71.7 196.3,71.7 209.0,84.3 221.7,59.0 234.3,71.7 247.0,84.3 259.7,84.3 272.4,71.7 285.1,84.3 297.8,97.0 310.5,84.3 323.2,97.0 335.9,97.0 348.6,84.3 361.2,97.0 373.9,97.0 386.6,109.6 399.3,97.0 412.0,97.0"
                  fill="none"
                  stroke="#3E4E66"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Carteras con diferencia abierta</title>
                </polyline>
                <circle cx="412.0" cy="97.0" r="3.5" fill="#3E4E66" />
              </svg>
            </section>{' '}
            <section className="x-card c3" id="o-aut" aria-labelledby="o-aut-t">
              <div className="x-h">
                <div>
                  <h2 id="o-aut-t">242 de 244 movimientos se clasificaron solos.</h2>
                  <div className="x-s">Automatización de hoy</div>
                </div>
              </div>
              <svg
                viewBox="0 0 300 12"
                width="100%"
                role="img"
                aria-label=""
                style={{ display: 'block', overflow: 'visible' }}
              >
                <rect x="0.0" y="0" width="295.6" height="12" rx="3" fill="#212E42">
                  <title>Automáticos: 99,2 %</title>
                </rect>
                <rect x="297.6" y="0" width="1.0" height="12" rx="3" fill="#C98612">
                  <title>A mano: 0,8 %</title>
                </rect>
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--p-d-1)' }} />
                  automáticos 99,2 %
                </span>
                <span>
                  <i style={{ background: 'var(--p-st-warn)' }} />a mano 0,8 %
                </span>
              </div>
              <div className="au2">
                <div>
                  <b className="num">1.284</b>
                  <span>precios cargados, ninguno desfasado</span>
                </div>
                <div>
                  <b className="num">37 de 40</b>
                  <span>carteras cuadran contra el custodio</span>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c6" id="o-sla" aria-labelledby="o-sla-t">
              <div className="x-h">
                <div>
                  <h2 id="o-sla-t">Septiembre es el primer mes bajo la meta de 95 %.</h2>
                  <div className="x-s">Cierres publicados a tiempo por mes · meta 95 %</div>
                </div>
              </div>
              <svg
                viewBox="0 0 560 190"
                width="100%"
                role="img"
                aria-label="Cierres a tiempo por mes"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="8" x2="560" y1="168.0" y2="168.0" stroke="#E8EAED" />
                <rect x="24.6" y="18.5" width="58.9" height="149.5" rx="3" fill="#5A6B84">
                  <title>abr: 97,1 %</title>
                </rect>
                <text x="54.0" y="14.5" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  97,1 %
                </text>
                <text x="54.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <rect x="116.6" y="20.9" width="58.9" height="147.1" rx="3" fill="#5A6B84">
                  <title>may: 95,5 %</title>
                </rect>
                <text x="146.0" y="16.9" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  95,5 %
                </text>
                <text x="146.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <rect x="208.6" y="14.0" width="58.9" height="154.0" rx="3" fill="#5A6B84">
                  <title>jun: 100,0 %</title>
                </rect>
                <text x="238.0" y="10.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  100,0 %
                </text>
                <text x="238.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <rect x="300.6" y="20.6" width="58.9" height="147.4" rx="3" fill="#5A6B84">
                  <title>jul: 95,7 %</title>
                </rect>
                <text x="330.0" y="16.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  95,7 %
                </text>
                <text x="330.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <rect x="392.6" y="21.4" width="58.9" height="146.6" rx="3" fill="#5A6B84">
                  <title>ago: 95,2 %</title>
                </rect>
                <text x="422.0" y="17.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  95,2 %
                </text>
                <text x="422.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <rect x="484.6" y="24.9" width="58.9" height="143.1" rx="3" fill="#5A6B84">
                  <title>sep: 92,9 %</title>
                </rect>
                <text x="514.0" y="20.9" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  92,9 %
                </text>
                <text x="514.0" y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
              </svg>
            </section>{' '}
            <section className="x-card c6" id="o-vol" aria-labelledby="o-vol-t">
              <div className="x-h">
                <div>
                  <h2 id="o-vol-t">Lo que varenne procesó por ti en septiembre.</h2>
                  <div className="x-s">14 días hábiles · tendencia diaria</div>
                </div>
              </div>
              <div className="vol">
                <div>
                  <span className="l">Cartolas procesadas</span>
                  <b className="num">1.086</b>
                  <svg viewBox="0 0 130 30" width="130" height="30" aria-hidden="true">
                    <polyline
                      points="2.0,27.0 11.7,15.0 21.4,19.0 31.1,3.0 40.8,11.0 50.5,3.0 60.2,7.0 69.8,3.0 79.5,15.0 89.2,3.0 98.9,3.0 108.6,11.0 118.3,3.0 128.0,15.0"
                      fill="none"
                      stroke="#5A6B84"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="128" cy="15.0" r="2.5" fill="#5A6B84" />
                  </svg>
                </div>
                <div>
                  <span className="l">Movimientos conciliados</span>
                  <b className="num">3.412</b>
                  <svg viewBox="0 0 130 30" width="130" height="30" aria-hidden="true">
                    <polyline
                      points="2.0,23.5 11.7,9.1 21.4,17.5 31.1,13.7 40.8,12.0 50.5,27.0 60.2,8.5 69.8,14.9 79.5,10.5 89.2,12.8 98.9,15.4 108.6,11.4 118.3,3.0 128.0,13.7"
                      fill="none"
                      stroke="#5A6B84"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="128" cy="13.7" r="2.5" fill="#5A6B84" />
                  </svg>
                </div>
                <div>
                  <span className="l">Precios cargados</span>
                  <b className="num">17.976</b>
                  <svg viewBox="0 0 130 30" width="130" height="30" aria-hidden="true">
                    <polyline
                      points="2.0,27.0 11.7,8.1 21.4,3.0 31.1,3.0 40.8,11.6 50.5,3.0 60.2,3.0 69.8,9.9 79.5,3.0 89.2,3.0 98.9,3.0 108.6,4.7 118.3,3.0 128.0,3.0"
                      fill="none"
                      stroke="#5A6B84"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="128" cy="3.0" r="2.5" fill="#5A6B84" />
                  </svg>
                </div>
                <div>
                  <span className="l">Posiciones valorizadas</span>
                  <b className="num">8.540</b>
                  <svg viewBox="0 0 130 30" width="130" height="30" aria-hidden="true">
                    <polyline
                      points="2.0,27.0 11.7,19.0 21.4,15.0 31.1,7.0 40.8,7.0 50.5,11.0 60.2,5.0 69.8,3.0 79.5,7.0 89.2,3.0 98.9,5.0 108.6,3.0 118.3,7.0 128.0,7.0"
                      fill="none"
                      stroke="#5A6B84"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="128" cy="7.0" r="2.5" fill="#5A6B84" />
                  </svg>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c6" id="o-hit" aria-labelledby="o-hit-t">
              <div className="x-h">
                <div>
                  <h2 id="o-hit-t">Lo que viene.</h2>
                  <div className="x-s">Próximos hitos del servicio</div>
                </div>
              </div>
              <ul className="ht">
                <li>
                  <span className="dt num">
                    <b>30</b>sep
                  </span>
                  <div>
                    <b>Cierre mensual de septiembre</b>
                    <span>Último día hábil. varenne certifica el mes con 12 de 12 familias.</span>
                  </div>
                </li>
                <li>
                  <span className="dt num">
                    <b>5</b>oct
                  </span>
                  <div>
                    <b>Publicación de cartolas mensuales</b>
                    <span>Compromiso: quinto día hábil. Se envían a 12 familias.</span>
                  </div>
                </li>
                <li>
                  <span className="dt num">
                    <b>8</b>oct
                  </span>
                  <div>
                    <b>Informe trimestral de servicio</b>
                    <span>SLA, incidencias y mejoras del tercer trimestre.</span>
                  </div>
                </li>
                <li>
                  <span className="dt num">
                    <b>12</b>oct
                  </span>
                  <div>
                    <b>Feriado en Chile</b>
                    <span>No hay cierre. El del 9 oct se publica el 13.</span>
                  </div>
                </li>
              </ul>
            </section>{' '}
            <section className="x-card c6" id="o-svc" aria-labelledby="o-svc-t">
              <div className="x-h">
                <div>
                  <h2 id="o-svc-t">Todo operando, sin incidencias conocidas.</h2>
                  <div className="x-s">Estado de los servicios · actualizado 10:42</div>
                </div>
                <a className="btn btn-ghost" href="/cliente/cliestado">
                  Estado del servicio
                </a>
              </div>
              <div className="svs">
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Recepción de custodios</b>
                  <span>operando · 4 de 4 canales activos</span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Fuentes de precios</b>
                  <span>operando · CMF, Bolsa de Santiago y Bloomberg al día</span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Motor de cálculo</b>
                  <span>operando · corrida 2026-09-22-A en curso</span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Portal y cartolas</b>
                  <span>operando · sin incidencias en 30 días</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
