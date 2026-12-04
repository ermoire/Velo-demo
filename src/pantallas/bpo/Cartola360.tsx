// Origen: Cartola360.dc.html (Cartola 360 completa)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Cartola360.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Cartola360.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Cartola360.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Cartola360(props: any) {
  const dc_ = useDC(Component, props)
  const { secs } = dc_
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
              <div className="vk-list" style={{ '--y0': '403px' }}>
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
                  className="vk-r vk-c cur"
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
            {'Equipo › Carteras · vista del cliente › '}
            <b>Cartola 360</b>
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
                    Sesión de ejemplo. Vista gerencial de riesgos e insights.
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
        <div className="pg ct2">
          <div className="page-head">
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Familia Rojas ganó 8,12 % en 2026 y supera a su referencia por 1,32 puntos.</h1>{' '}
              <div className="pg-meta">
                Familia Rojas · ACC-1180 · 5 carteras · perfil moderado · 1 ene al 21 sep 2026 · CLP
                · corrida 2026-09-21-B · datos de ejemplo
              </div>
            </div>{' '}
            <div className="ph-acts">
              <button className="btn btn-secondary" type="button">
                Guardar vista
              </button>
              <button className="btn btn-secondary" type="button" data-vk-pgx="1">
                Exportar
              </button>
              <button className="btn btn-accent" type="button">
                Enviar a revisión
              </button>
            </div>
          </div>{' '}
          <div className="ct-f">
            <label>
              Alcance
              <select aria-label="Alcance">
                <option>Familia Rojas</option>
                <option>Balanceada · ACC-1180-01</option>
                <option>Renta · ACC-1180-02</option>
                <option>Crecimiento · ACC-1180-03</option>
              </select>
            </label>{' '}
            <label>
              Período
              <select aria-label="Período">
                <option>2026 al 21 sep</option>
                <option>Septiembre</option>
                <option>Tercer trimestre</option>
                <option>12 meses</option>
                <option>Desde el inicio</option>
              </select>
            </label>{' '}
            <label>
              Moneda
              <select aria-label="Moneda">
                <option>CLP</option>
                <option>USD</option>
                <option>UF</option>
              </select>
            </label>{' '}
            <label>
              Referencia
              <select aria-label="Referencia">
                <option>Política del perfil</option>
                <option>IPSA</option>
                <option>MSCI ACWI</option>
                <option>Depósitos a plazo</option>
              </select>
            </label>{' '}
            <label>
              Mirar a través de los fondos
              <select aria-label="Mirar a través de los fondos">
                <option>No</option>
                <option>Sí, exposición efectiva</option>
              </select>
            </label>
          </div>{' '}
          <nav className="ct-nav" aria-label="Secciones de la cartola">
            {(secs ?? []).map((s: any, i122: number) => (
              <button key={i122} type="button" onClick={s?.go}>
                {s?.l}
              </button>
            ))}
          </nav>{' '}
          <section className="kp" id="s-res" aria-label="Indicadores principales">
            <div className="k">
              <span className="l">Patrimonio al 21 sep</span>
              <b className="num ">
                9.519,4<small>M CLP</small>
              </b>
              <span className="s">inicial 8.587,0 · +932,4</span>
            </div>
            <div className="k">
              <span className="l">Rentabilidad 2026 (TWR)</span>
              <b className="num ">
                +8,12<small>%</small>
              </b>
              <span className="s">pondera por tiempo · neta de gastos</span>
            </div>
            <div className="k">
              <span className="l">Frente a la referencia</span>
              <b className="num ">
                +1,32<small>pts</small>
              </b>
              <span className="s">referencia +6,80 % · política moderada</span>
            </div>
            <div className="k">
              <span className="l">Rentabilidad del dinero (TIR)</span>
              <b className="num ">
                +8,41<small>%</small>
              </b>
              <span className="s">pondera por los aportes y retiros reales</span>
            </div>
            <div className="k">
              <span className="l">Resultado del período</span>
              <b className="num ">
                +697,4<small>M CLP</small>
              </b>
              <span className="s">
                mercado +520,3 · moneda +86,2 · rentas +133,6 · gastos −42,7
              </span>
            </div>
            <div className="k">
              <span className="l">Aportes netos</span>
              <b className="num ">
                +235,0<small>M CLP</small>
              </b>
              <span className="s">aportes 320,0 · retiros 85,0</span>
            </div>
          </section>{' '}
          <section className="kp2" aria-label="Riesgo, liquidez y costo">
            <div className="k2">
              <span className="l">Volatilidad anualizada</span>
              <b className="num">5,8 %</b>
              <span className="s">referencia 6,4 %</span>
            </div>
            <div className="k2">
              <span className="l">Máxima caída</span>
              <b className="num">−2,1 %</b>
              <span className="s">abr 2026 · recuperada en 23 días</span>
            </div>
            <div className="k2">
              <span className="l">Sharpe</span>
              <b className="num">1,12</b>
              <span className="s">tasa libre de riesgo 4,75 %</span>
            </div>
            <div className="k2">
              <span className="l">Beta frente a la referencia</span>
              <b className="num">0,91</b>
              <span className="s">correlación 0,94</span>
            </div>
            <div className="k2">
              <span className="l">Liquidez a 7 días</span>
              <b className="num">71,4 %</b>
              <span className="s">6.796,9 M CLP</span>
            </div>
            <div className="k2">
              <span className="l">Rentas próximas 12 meses</span>
              <b className="num">212,4 M</b>
              <span className="s">2,2 % del patrimonio</span>
            </div>
            <div className="k2">
              <span className="l">Costo total (TER)</span>
              <b className="num">0,62 %</b>
              <span className="s">42,7 M en 2026</span>
            </div>
            <div className="k2">
              <span className="l">Cumplimiento de política</span>
              <b className="num">5 de 6</b>
              <span className="s">alternativos sobre el máximo</span>
            </div>
          </section>{' '}
          <div className="x-g">
            <section className="x-card c7" id="s-evo" aria-labelledby="s-evo-t">
              <div className="x-h">
                <div>
                  <h2 id="s-evo-t">
                    El patrimonio creció 932,4 M: 235,0 son aportes netos y 697,4 resultado.
                  </h2>
                  <div className="x-s">Patrimonio y capital aportado · M CLP · 2026</div>
                </div>
              </div>
              <svg
                viewBox="0 0 820 260"
                width="100%"
                role="img"
                aria-label="Patrimonio y capital aportado, 2026"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="44" x2="820" y1="216.0" y2="216.0" stroke="#E8EAED" />
                <text x="36" y="220.0" textAnchor="end" fontSize="11" fill="#6B6B70">
                  8.600
                </text>
                <line x1="44" x2="820" y1="154.4" y2="154.4" stroke="#E8EAED" />
                <text x="36" y="158.4" textAnchor="end" fontSize="11" fill="#6B6B70">
                  8.900
                </text>
                <line x1="44" x2="820" y1="92.9" y2="92.9" stroke="#E8EAED" />
                <text x="36" y="96.9" textAnchor="end" fontSize="11" fill="#6B6B70">
                  9.200
                </text>
                <line x1="44" x2="820" y1="31.3" y2="31.3" stroke="#E8EAED" />
                <text x="36" y="35.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  9.500
                </text>
                <text x="44.0" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  1 ene
                </text>
                <text x="129.3" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <text x="214.7" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <text x="300.0" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <text x="385.3" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <text x="470.7" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <text x="556.0" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <text x="641.3" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <text x="726.7" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
                <text x="812.0" y="254" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  21 sep
                </text>
                <polygon
                  points="44.0,234 44.0,218.7 129.3,195.1 214.7,141.9 300.0,129.8 385.3,144.6 470.7,98.6 556.0,74.8 641.3,64.1 726.7,43.4 812.0,27.3 812.0,234"
                  fill="var(--accent)"
                  opacity=".10"
                />
                <polyline
                  points="44.0,218.7 129.3,195.1 214.7,141.9 300.0,129.8 385.3,144.6 470.7,98.6 556.0,74.8 641.3,64.1 726.7,43.4 812.0,27.3"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Patrimonio</title>
                </polyline>
                <circle cx="812.0" cy="27.3" r="3.5" fill="var(--accent)" />
                <polyline
                  points="44.0,218.7 129.3,206.4 214.7,181.7 300.0,181.7 385.3,187.9 470.7,177.6 556.0,177.6 641.3,170.5 726.7,170.5 812.0,170.5"
                  fill="none"
                  stroke="#0B0B0C"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                >
                  <title>Capital aportado</title>
                </polyline>
                <circle cx="812.0" cy="170.5" r="3.5" fill="#0B0B0C" />
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  Patrimonio
                </span>
                <span>
                  <i style={{ background: 'var(--p-n-900)' }} />
                  Capital aportado (valor inicial más aportes netos)
                </span>
              </div>
            </section>{' '}
            <section className="x-card c5" id="s-pte" aria-labelledby="s-pte-t">
              <div className="x-h">
                <div>
                  <h2 id="s-pte-t">De dónde viene el cambio.</h2>
                  <div className="x-s">Puente del patrimonio · 1 ene al 21 sep · M CLP</div>
                </div>
              </div>
              <svg
                viewBox="0 0 560 260"
                width="100%"
                role="img"
                aria-label="Puente del patrimonio 2026"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <rect x="9.8" y="166.7" width="50.4" height="51.3" rx="3" fill="#0B0B0C">
                  <title>Valor|inicial: 8.587,0</title>
                </rect>
                <text x="35.0" y="161.7" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  8.587,0
                </text>
                <line
                  x1="60.2"
                  x2="79.8"
                  y1="166.7"
                  y2="166.7"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="35.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Valor
                </text>
                <text x="35.0" y="247" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  inicial
                </text>
                <rect x="79.8" y="118.5" width="50.4" height="48.1" rx="3" fill="var(--accent)">
                  <title>Aportes: +320,0</title>
                </rect>
                <text x="105.0" y="113.5" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  +320,0
                </text>
                <line
                  x1="130.2"
                  x2="149.8"
                  y1="118.5"
                  y2="118.5"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="105.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Aportes
                </text>
                <rect x="149.8" y="118.5" width="50.4" height="12.8" rx="3" fill="#D92F38">
                  <title>Retiros: −85,0</title>
                </rect>
                <text x="175.0" y="113.5" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  −85,0
                </text>
                <line
                  x1="200.2"
                  x2="219.8"
                  y1="131.3"
                  y2="131.3"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="175.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Retiros
                </text>
                <rect x="219.8" y="111.2" width="50.4" height="20.1" rx="3" fill="var(--accent)">
                  <title>Rentas: +133,6</title>
                </rect>
                <text x="245.0" y="106.2" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  +133,6
                </text>
                <line
                  x1="270.2"
                  x2="289.8"
                  y1="111.2"
                  y2="111.2"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="245.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Rentas
                </text>
                <rect x="289.8" y="33.0" width="50.4" height="78.3" rx="3" fill="var(--accent)">
                  <title>Mercado: +520,3</title>
                </rect>
                <text x="315.0" y="28.0" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  +520,3
                </text>
                <line
                  x1="340.2"
                  x2="359.8"
                  y1="33.0"
                  y2="33.0"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="315.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Mercado
                </text>
                <rect x="359.8" y="20.0" width="50.4" height="13.0" rx="3" fill="var(--accent)">
                  <title>Moneda: +86,2</title>
                </rect>
                <text x="385.0" y="15.0" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  +86,2
                </text>
                <line
                  x1="410.2"
                  x2="429.8"
                  y1="20.0"
                  y2="20.0"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="385.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Moneda
                </text>
                <rect x="429.8" y="20.0" width="50.4" height="6.4" rx="3" fill="#D92F38">
                  <title>Gastos: −42,7</title>
                </rect>
                <text x="455.0" y="15.0" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  −42,7
                </text>
                <line
                  x1="480.2"
                  x2="499.8"
                  y1="26.4"
                  y2="26.4"
                  stroke="#BDC1C6"
                  strokeDasharray="2 3"
                />
                <text x="455.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Gastos
                </text>
                <rect x="499.8" y="26.4" width="50.4" height="191.6" rx="3" fill="#0B0B0C">
                  <title>Valor|final: 9.519,4</title>
                </rect>
                <text x="525.0" y="21.4" textAnchor="middle" fontSize="11" fill="#0B0B0C">
                  9.519,4
                </text>
                <text x="525.0" y="234" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Valor
                </text>
                <text x="525.0" y="247" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  final
                </text>
              </svg>
              <p className="mini">
                Mercado es cambio de precio en moneda local; moneda es el efecto del tipo de cambio;
                rentas son dividendos, cupones e intereses cobrados.
              </p>
            </section>{' '}
            <section className="x-card c7" id="s-ren" aria-labelledby="s-ren-t">
              <div className="x-h">
                <div>
                  <h2 id="s-ren-t">La cartera se despegó de su referencia desde mayo.</h2>
                  <div className="x-s">
                    Rentabilidad acumulada, base 100 al 1 ene · un solo mes negativo: abril
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 640 220"
                width="100%"
                role="img"
                aria-label="Rentabilidad acumulada base 100"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="44" x2="640" y1="181.4" y2="181.4" stroke="#E8EAED" />
                <text x="36" y="185.4" textAnchor="end" fontSize="11" fill="#6B6B70">
                  100
                </text>
                <line x1="44" x2="640" y1="142.8" y2="142.8" stroke="#E8EAED" />
                <text x="36" y="146.8" textAnchor="end" fontSize="11" fill="#6B6B70">
                  102
                </text>
                <line x1="44" x2="640" y1="104.2" y2="104.2" stroke="#E8EAED" />
                <text x="36" y="108.2" textAnchor="end" fontSize="11" fill="#6B6B70">
                  104
                </text>
                <line x1="44" x2="640" y1="65.5" y2="65.5" stroke="#E8EAED" />
                <text x="36" y="69.5" textAnchor="end" fontSize="11" fill="#6B6B70">
                  106
                </text>
                <line x1="44" x2="640" y1="26.9" y2="26.9" stroke="#E8EAED" />
                <text x="36" y="30.9" textAnchor="end" fontSize="11" fill="#6B6B70">
                  108
                </text>
                <text x="44.0" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  1 ene
                </text>
                <text x="109.3" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <text x="174.7" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <text x="240.0" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <text x="305.3" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <text x="370.7" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <text x="436.0" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <text x="501.3" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <text x="566.7" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <text x="632.0" y="214" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
                <polygon
                  points="44.0,194 44.0,181.4 109.3,163.7 174.7,142.6 240.0,128.6 305.3,146.5 370.7,115.4 436.0,91.2 501.3,73.4 566.7,47.5 632.0,24.6 632.0,194"
                  fill="var(--accent)"
                  opacity=".10"
                />
                <polyline
                  points="44.0,181.4 109.3,163.7 174.7,142.6 240.0,128.6 305.3,146.5 370.7,115.4 436.0,91.2 501.3,73.4 566.7,47.5 632.0,24.6"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Cartera</title>
                </polyline>
                <circle cx="632.0" cy="24.6" r="3.5" fill="var(--accent)" />
                <polyline
                  points="44.0,181.4 109.3,166.0 174.7,147.5 240.0,134.5 305.3,145.4 370.7,123.7 436.0,104.2 501.3,88.4 566.7,67.1 632.0,50.1"
                  fill="none"
                  stroke="#0B0B0C"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                >
                  <title>Referencia</title>
                </polyline>
                <circle cx="632.0" cy="50.1" r="3.5" fill="#0B0B0C" />
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  Cartera
                </span>
                <span>
                  <i style={{ background: 'var(--p-n-900)' }} />
                  Referencia: política del perfil moderado
                </span>
              </div>
              <svg
                viewBox="0 0 640 130"
                width="100%"
                role="img"
                aria-label="Rentabilidad mensual 2026"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="8" x2="640" y1="67.0" y2="67.0" stroke="#E8EAED" />
                <rect x="20.6" y="36.1" width="44.9" height="30.8" rx="3" fill="#8393AB">
                  <title>ene: +0,9</title>
                </rect>
                <text x="43.1" y="32.1" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +0,9
                </text>
                <text x="43.1" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <rect x="90.9" y="30.8" width="44.9" height="36.2" rx="3" fill="#8393AB">
                  <title>feb: +1,1</title>
                </rect>
                <text x="113.3" y="26.8" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +1,1
                </text>
                <text x="113.3" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <rect x="161.1" y="43.2" width="44.9" height="23.8" rx="3" fill="#8393AB">
                  <title>mar: +0,7</title>
                </rect>
                <text x="183.6" y="39.2" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +0,7
                </text>
                <text x="183.6" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <rect x="231.3" y="67.0" width="44.9" height="23.4" rx="3" fill="#D92F38">
                  <title>abr: −0,9</title>
                </rect>
                <text x="253.8" y="101.3" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  −0,9
                </text>
                <text x="253.8" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <rect x="301.5" y="14.0" width="44.9" height="53.0" rx="3" fill="#8393AB">
                  <title>may: +1,6</title>
                </rect>
                <text x="324.0" y="10.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +1,6
                </text>
                <text x="324.0" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <rect x="371.8" y="26.4" width="44.9" height="40.6" rx="3" fill="#8393AB">
                  <title>jun: +1,2</title>
                </rect>
                <text x="394.2" y="22.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +1,2
                </text>
                <text x="394.2" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <rect x="442.0" y="37.5" width="44.9" height="29.5" rx="3" fill="#8393AB">
                  <title>jul: +0,9</title>
                </rect>
                <text x="464.4" y="33.5" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +0,9
                </text>
                <text x="464.4" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <rect x="512.2" y="24.4" width="44.9" height="42.6" rx="3" fill="#8393AB">
                  <title>ago: +1,3</title>
                </rect>
                <text x="534.7" y="20.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +1,3
                </text>
                <text x="534.7" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <rect x="582.4" y="29.7" width="44.9" height="37.3" rx="3" fill="#8393AB">
                  <title>sep: +1,1</title>
                </rect>
                <text x="604.9" y="25.7" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  +1,1
                </text>
                <text x="604.9" y="125" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
              </svg>
            </section>{' '}
            <section className="x-card c5" id="s-per" aria-labelledby="s-per-t">
              <div className="x-h">
                <div>
                  <h2 id="s-per-t">Gana a la referencia en todos los plazos.</h2>
                  <div className="x-s">TWR neta de gastos · más de un año, anualizada</div>
                </div>
              </div>
              <div className="vk-w" data-vk-w="ct-per">
                <div className="vk-tt" data-vk-for="ct-per" />
                <div
                  className="x-t"
                  style={{ '--cols': 'minmax(0,1.6fr) repeat(3,minmax(0,.7fr))' }}
                  role="table"
                  aria-label="Rentabilidad por período"
                  data-vk="ct-per"
                  data-vk-name="Rentabilidad por período"
                  data-vk-h=".x-th"
                  data-vk-r=".x-tr"
                >
                  <div className="x-th" role="row">
                    <span className="">Período</span>
                    <span className="r">Cartera</span>
                    <span className="r">Referencia</span>
                    <span className="r">Exceso, pts</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Septiembre (al 21)</span>
                    <span className="r">+1,11 %</span>
                    <span className="r">+0,83 %</span>
                    <span className="r">
                      <span className="pos">+0,28</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Tercer trimestre</span>
                    <span className="r">+3,30 %</span>
                    <span className="r">+2,70 %</span>
                    <span className="r">
                      <span className="pos">+0,60</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">2026 a la fecha</span>
                    <span className="r">+8,12 %</span>
                    <span className="r">+6,80 %</span>
                    <span className="r">
                      <span className="pos">+1,32</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">12 meses</span>
                    <span className="r">+11,34 %</span>
                    <span className="r">+9,62 %</span>
                    <span className="r">
                      <span className="pos">+1,72</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">3 años, anualizado</span>
                    <span className="r">+7,92 %</span>
                    <span className="r">+7,05 %</span>
                    <span className="r">
                      <span className="pos">+0,87</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">5 años, anualizado</span>
                    <span className="r">+6,48 %</span>
                    <span className="r">+6,11 %</span>
                    <span className="r">
                      <span className="pos">+0,37</span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Desde el inicio (mar 2019), anualizado</span>
                    <span className="r">+6,86 %</span>
                    <span className="r">+6,20 %</span>
                    <span className="r">
                      <span className="pos">+0,66</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c12" id="s-hm" aria-labelledby="s-hm-t">
              <div className="x-h">
                <div>
                  <h2 id="s-hm-t">Cuatro años, mes a mes.</h2>
                  <div className="x-s">
                    Rentabilidad mensual · el color crece con el tamaño del resultado
                  </div>
                </div>
              </div>
              <div className="hm" role="table" aria-label="Rentabilidad mensual por año">
                <div className="hr hh" role="row">
                  <span />
                  <span>ene</span>
                  <span>feb</span>
                  <span>mar</span>
                  <span>abr</span>
                  <span>may</span>
                  <span>jun</span>
                  <span>jul</span>
                  <span>ago</span>
                  <span>sep</span>
                  <span>oct</span>
                  <span>nov</span>
                  <span>dic</span>
                  <span>Año</span>
                </div>
                <div className="hr" role="row">
                  <span className="hy">2023</span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 39%, var(--p-n-0))' }}
                  >
                    +1,2
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 30%, var(--p-n-0))' }}
                  >
                    −0,8
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 32%, var(--p-n-0))' }}
                  >
                    +0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 25%, var(--p-n-0))' }}
                  >
                    +0,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 37%, var(--p-n-0))' }}
                  >
                    −1,1
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 43%, var(--p-n-0))' }}
                  >
                    +1,4
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 34%, var(--p-n-0))' }}
                  >
                    +1,0
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 25%, var(--p-n-0))' }}
                  >
                    −0,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 41%, var(--p-n-0))' }}
                  >
                    −1,3
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 32%, var(--p-n-0))' }}
                  >
                    −0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 70%, var(--p-n-0))' }}
                  >
                    +2,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 54%, var(--p-n-0))' }}
                  >
                    +1,9
                  </span>
                  <span className="hc t num">+4,9</span>
                </div>
                <div className="hr" role="row">
                  <span className="hy">2024</span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 21%, var(--p-n-0))' }}
                  >
                    +0,4
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 41%, var(--p-n-0))' }}
                  >
                    +1,3
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 37%, var(--p-n-0))' }}
                  >
                    +1,1
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 43%, var(--p-n-0))' }}
                  >
                    −1,4
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 39%, var(--p-n-0))' }}
                  >
                    +1,2
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 30%, var(--p-n-0))' }}
                  >
                    +0,8
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 28%, var(--p-n-0))' }}
                  >
                    +0,7
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 32%, var(--p-n-0))' }}
                  >
                    +0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 25%, var(--p-n-0))' }}
                  >
                    +0,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 23%, var(--p-n-0))' }}
                  >
                    −0,5
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 48%, var(--p-n-0))' }}
                  >
                    +1,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 28%, var(--p-n-0))' }}
                  >
                    −0,7
                  </span>
                  <span className="hc t num">+6,1</span>
                </div>
                <div className="hr" role="row">
                  <span className="hy">2025</span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 37%, var(--p-n-0))' }}
                  >
                    +1,1
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 19%, var(--p-n-0))' }}
                  >
                    +0,3
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 48%, var(--p-n-0))' }}
                  >
                    −1,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 21%, var(--p-n-0))' }}
                  >
                    −0,4
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 54%, var(--p-n-0))' }}
                  >
                    +1,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 41%, var(--p-n-0))' }}
                  >
                    +1,3
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 25%, var(--p-n-0))' }}
                  >
                    +0,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 30%, var(--p-n-0))' }}
                  >
                    +0,8
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 34%, var(--p-n-0))' }}
                  >
                    +1,0
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 28%, var(--p-n-0))' }}
                  >
                    +0,7
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 32%, var(--p-n-0))' }}
                  >
                    +0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 23%, var(--p-n-0))' }}
                  >
                    +0,5
                  </span>
                  <span className="hc t num">+7,3</span>
                </div>
                <div className="hr" role="row">
                  <span className="hy">2026</span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 33%, var(--p-n-0))' }}
                  >
                    +0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 36%, var(--p-n-0))' }}
                  >
                    +1,1
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 28%, var(--p-n-0))' }}
                  >
                    +0,7
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--p-st-err) 32%, var(--p-n-0))' }}
                  >
                    −0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 47%, var(--p-n-0))' }}
                  >
                    +1,6
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 39%, var(--p-n-0))' }}
                  >
                    +1,2
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 32%, var(--p-n-0))' }}
                  >
                    +0,9
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 40%, var(--p-n-0))' }}
                  >
                    +1,3
                  </span>
                  <span
                    className="hc num"
                    style={{ background: 'color-mix(in srgb, var(--accent) 37%, var(--p-n-0))' }}
                  >
                    +1,1
                  </span>
                  <span className="hc e">·</span>
                  <span className="hc e">·</span>
                  <span className="hc e">·</span>
                  <span className="hc t num">+8,1</span>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c7" id="s-com" aria-labelledby="s-com-t">
              <div className="x-h">
                <div>
                  <h2 id="s-com-t">Cinco de seis clases están dentro de su política.</h2>
                  <div className="x-s">Peso actual, objetivo y rango acordado</div>
                </div>
              </div>
              <div className="bds">
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                    Renta fija local
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '44.4%', width: '44.4%' }} />
                    <i className="tg" style={{ left: '66.7%' }} />
                    <i className="ac" style={{ left: '64.2%' }} />
                  </div>
                  <b className="num">28,9 %</b>
                  <span className="mini num">20–40 %</span>
                  <span className="mini">en rango</span>
                </div>
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-2)' }} />
                    Renta fija internacional
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '11.1%', width: '33.3%' }} />
                    <i className="tg" style={{ left: '26.7%' }} />
                    <i className="ac" style={{ left: '28.0%' }} />
                  </div>
                  <b className="num">12,6 %</b>
                  <span className="mini num">5–20 %</span>
                  <span className="mini">en rango</span>
                </div>
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-3)' }} />
                    Renta variable local
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '11.1%', width: '33.3%' }} />
                    <i className="tg" style={{ left: '28.9%' }} />
                    <i className="ac" style={{ left: '28.4%' }} />
                  </div>
                  <b className="num">12,8 %</b>
                  <span className="mini num">5–20 %</span>
                  <span className="mini">en rango</span>
                </div>
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-4)' }} />
                    Renta variable internacional
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '33.3%', width: '44.4%' }} />
                    <i className="tg" style={{ left: '55.6%' }} />
                    <i className="ac" style={{ left: '57.6%' }} />
                  </div>
                  <b className="num">25,9 %</b>
                  <span className="mini num">15–35 %</span>
                  <span className="mini">en rango</span>
                </div>
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-5)' }} />
                    Alternativos
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '11.1%', width: '22.2%' }} />
                    <i className="tg" style={{ left: '26.7%' }} />
                    <i className="ac out" style={{ left: '34.7%' }} />
                  </div>
                  <b className="num">15,6 %</b>
                  <span className="mini num">5–15 %</span>
                  <span className="x-pill o">+0,6 pts sobre el máximo</span>
                </div>
                <div className="bd">
                  <span className="n">
                    <i className="x-dot" style={{ background: 'var(--p-d-6)' }} />
                    Caja
                  </span>
                  <div className="tr">
                    <i className="rg" style={{ left: '6.7%', width: '26.7%' }} />
                    <i className="tg" style={{ left: '17.8%' }} />
                    <i className="ac" style={{ left: '9.3%' }} />
                  </div>
                  <b className="num">4,2 %</b>
                  <span className="mini num">3–15 %</span>
                  <span className="mini">en rango</span>
                </div>
              </div>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--p-n-200)' }} />
                  rango de la política
                </span>
                <span>
                  <i style={{ background: 'var(--p-n-900)', width: '2px' }} />
                  objetivo
                </span>
                <span>
                  <i style={{ background: 'var(--accent)', borderRadius: '50%' }} />
                  peso actual
                </span>
              </div>
            </section>{' '}
            <section className="x-card c5" id="s-exp" aria-labelledby="s-exp-t">
              <div className="x-h">
                <div>
                  <h2 id="s-exp-t">Dónde está el patrimonio.</h2>
                  <div className="x-s">Exposición por moneda, región, custodio y cartera</div>
                </div>
              </div>
              <div className="sp">
                <div className="sp-h">
                  <b>Por moneda</b>
                </div>
                <svg
                  viewBox="0 0 520 14"
                  width="100%"
                  role="img"
                  aria-label=""
                  style={{ display: 'block', overflow: 'visible' }}
                >
                  <rect x="0.0" y="0" width="161.3" height="14" rx="3" fill="#212E42">
                    <title>CLP: 31,4 %</title>
                  </rect>
                  <rect x="163.3" y="0" width="118.1" height="14" rx="3" fill="#3E4E66">
                    <title>UF: 23,1 %</title>
                  </rect>
                  <rect x="283.4" y="0" width="212.8" height="14" rx="3" fill="#8393AB">
                    <title>USD: 41,3 %</title>
                  </rect>
                  <rect x="498.2" y="0" width="19.8" height="14" rx="3" fill="#CAD2DD">
                    <title>EUR: 4,2 %</title>
                  </rect>
                </svg>
                <div className="x-lg">
                  <span>
                    <i style={{ background: 'var(--p-d-1)' }} />
                    CLP 31,4 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-2)' }} />
                    UF 23,1 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-4)' }} />
                    USD 41,3 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-6)' }} />
                    EUR 4,2 %
                  </span>
                </div>
              </div>
              <div className="sp">
                <div className="sp-h">
                  <b>Por región</b>
                </div>
                <svg
                  viewBox="0 0 520 14"
                  width="100%"
                  role="img"
                  aria-label=""
                  style={{ display: 'block', overflow: 'visible' }}
                >
                  <rect x="0.0" y="0" width="296.0" height="14" rx="3" fill="#212E42">
                    <title>Chile: 57,3 %</title>
                  </rect>
                  <rect x="298.0" y="0" width="142.6" height="14" rx="3" fill="#5A6B84">
                    <title>Estados Unidos: 27,8 %</title>
                  </rect>
                  <rect x="442.5" y="0" width="36.5" height="14" rx="3" fill="#8393AB">
                    <title>Europa: 7,4 %</title>
                  </rect>
                  <rect x="481.0" y="0" width="24.5" height="14" rx="3" fill="#A9B5C8">
                    <title>Emergentes: 5,1 %</title>
                  </rect>
                  <rect x="507.5" y="0" width="10.5" height="14" rx="3" fill="#CAD2DD">
                    <title>Otros: 2,4 %</title>
                  </rect>
                </svg>
                <div className="x-lg">
                  <span>
                    <i style={{ background: 'var(--p-d-1)' }} />
                    Chile 57,3 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-3)' }} />
                    Estados Unidos 27,8 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-4)' }} />
                    Europa 7,4 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-5)' }} />
                    Emergentes 5,1 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-6)' }} />
                    Otros 2,4 %
                  </span>
                </div>
              </div>
              <div className="sp">
                <div className="sp-h">
                  <b>Por custodio</b>
                </div>
                <svg
                  viewBox="0 0 520 14"
                  width="100%"
                  role="img"
                  aria-label=""
                  style={{ display: 'block', overflow: 'visible' }}
                >
                  <rect x="0.0" y="0" width="229.9" height="14" rx="3" fill="#212E42">
                    <title>BTG Pactual: 44,6 %</title>
                  </rect>
                  <rect x="231.9" y="0" width="222.6" height="14" rx="3" fill="#5A6B84">
                    <title>Credicorp Capital: 43,2 %</title>
                  </rect>
                  <rect x="456.6" y="0" width="61.4" height="14" rx="3" fill="#A9B5C8">
                    <title>MBI: 12,2 %</title>
                  </rect>
                </svg>
                <div className="x-lg">
                  <span>
                    <i style={{ background: 'var(--p-d-1)' }} />
                    BTG Pactual 44,6 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-3)' }} />
                    Credicorp Capital 43,2 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-5)' }} />
                    MBI 12,2 %
                  </span>
                </div>
              </div>
              <div className="sp">
                <div className="sp-h">
                  <b>Por cartera</b>
                </div>
                <svg
                  viewBox="0 0 520 14"
                  width="100%"
                  role="img"
                  aria-label=""
                  style={{ display: 'block', overflow: 'visible' }}
                >
                  <rect x="0.0" y="0" width="195.6" height="14" rx="3" fill="#212E42">
                    <title>Balanceada: 38,0 %</title>
                  </rect>
                  <rect x="197.6" y="0" width="125.4" height="14" rx="3" fill="#3E4E66">
                    <title>Renta: 24,5 %</title>
                  </rect>
                  <rect x="325.0" y="0" width="101.5" height="14" rx="3" fill="#5A6B84">
                    <title>Crecimiento: 19,9 %</title>
                  </rect>
                  <rect x="428.5" y="0" width="67.7" height="14" rx="3" fill="#A9B5C8">
                    <title>Alternativos: 13,4 %</title>
                  </rect>
                  <rect x="498.2" y="0" width="19.8" height="14" rx="3" fill="#CAD2DD">
                    <title>Liquidez: 4,2 %</title>
                  </rect>
                </svg>
                <div className="x-lg">
                  <span>
                    <i style={{ background: 'var(--p-d-1)' }} />
                    Balanceada 38,0 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-2)' }} />
                    Renta 24,5 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-3)' }} />
                    Crecimiento 19,9 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-5)' }} />
                    Alternativos 13,4 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-6)' }} />
                    Liquidez 4,2 %
                  </span>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c6" id="s-atr" aria-labelledby="s-atr-t">
              <div className="x-h">
                <div>
                  <h2 id="s-atr-t">
                    La renta variable internacional explica la mitad del resultado.
                  </h2>
                  <div className="x-s">
                    Contribución a la rentabilidad de 2026 por clase · suma 8,12 puntos
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 560 184"
                width="100%"
                role="img"
                aria-label="Contribución por clase de activo"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <text x="0" y="19" fontSize="12.5" fill="#0B0B0C">
                  Renta fija local
                </text>
                <rect x="190.0" y="8" width="46.6" height="14" rx="3" fill="var(--accent)" />
                <text x="244.6" y="19" fontSize="12" fill="#0B0B0C">
                  +0,61
                </text>
                <text x="0" y="49" fontSize="12.5" fill="#0B0B0C">
                  Renta fija internacional
                </text>
                <rect x="190.0" y="38" width="29.0" height="14" rx="3" fill="var(--accent)" />
                <text x="227.0" y="49" fontSize="12" fill="#0B0B0C">
                  +0,38
                </text>
                <text x="0" y="79" fontSize="12.5" fill="#0B0B0C">
                  Renta variable local
                </text>
                <rect x="190.0" y="68" width="108.4" height="14" rx="3" fill="var(--accent)" />
                <text x="306.4" y="79" fontSize="12" fill="#0B0B0C">
                  +1,42
                </text>
                <text x="0" y="109" fontSize="12.5" fill="#0B0B0C">
                  Renta variable internacional
                </text>
                <rect x="190.0" y="98" width="310.0" height="14" rx="3" fill="var(--accent)" />
                <text x="508.0" y="109" fontSize="12" fill="#0B0B0C">
                  +4,06
                </text>
                <text x="0" y="139" fontSize="12.5" fill="#0B0B0C">
                  Alternativos
                </text>
                <rect x="190.0" y="128" width="113.0" height="14" rx="3" fill="var(--accent)" />
                <text x="311.0" y="139" fontSize="12" fill="#0B0B0C">
                  +1,48
                </text>
                <text x="0" y="169" fontSize="12.5" fill="#0B0B0C">
                  Caja
                </text>
                <rect x="190.0" y="158" width="13.0" height="14" rx="3" fill="var(--accent)" />
                <text x="211.0" y="169" fontSize="12" fill="#0B0B0C">
                  +0,17
                </text>
                <line x1="190.0" x2="190.0" y1="2" y2="180" stroke="#BDC1C6" />
              </svg>
            </section>{' '}
            <section className="x-card c6" id="s-top" aria-labelledby="s-top-t">
              <div className="x-h">
                <div>
                  <h2 id="s-top-t">Qué sumó y qué restó.</h2>
                  <div className="x-s">Contribución por posición · puntos de rentabilidad</div>
                </div>
              </div>
              <svg
                viewBox="0 0 560 244"
                width="100%"
                role="img"
                aria-label="Posiciones que más sumaron y restaron"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <text x="0" y="19" fontSize="12.5" fill="#0B0B0C">
                  Vanguard Total Stock Market ET
                </text>
                <rect x="337.5" y="8" width="162.5" height="14" rx="3" fill="var(--accent)" />
                <text x="508.0" y="19" fontSize="12" fill="#0B0B0C">
                  +1,84
                </text>
                <text x="0" y="49" fontSize="12.5" fill="#0B0B0C">
                  iShares MSCI ACWI ETF
                </text>
                <rect x="337.5" y="38" width="107.7" height="14" rx="3" fill="var(--accent)" />
                <text x="453.2" y="49" fontSize="12" fill="#0B0B0C">
                  +1,22
                </text>
                <text x="0" y="79" fontSize="12.5" fill="#0B0B0C">
                  FIP CHL Infraestructura
                </text>
                <rect x="337.5" y="68" width="62.7" height="14" rx="3" fill="var(--accent)" />
                <text x="408.2" y="79" fontSize="12" fill="#0B0B0C">
                  +0,71
                </text>
                <text x="0" y="109" fontSize="12.5" fill="#0B0B0C">
                  Banco de Chile · acción
                </text>
                <rect x="337.5" y="98" width="55.6" height="14" rx="3" fill="var(--accent)" />
                <text x="401.1" y="109" fontSize="12" fill="#0B0B0C">
                  +0,63
                </text>
                <text x="0" y="139" fontSize="12.5" fill="#0B0B0C">
                  Fondo Inmobiliario Rentas IV
                </text>
                <rect x="337.5" y="128" width="36.2" height="14" rx="3" fill="var(--accent)" />
                <text x="381.7" y="139" fontSize="12" fill="#0B0B0C">
                  +0,41
                </text>
                <text x="0" y="169" fontSize="12.5" fill="#0B0B0C">
                  Bono corp. CMPC 2031 (efecto precio)
                </text>
                <rect x="331.3" y="158" width="6.2" height="14" rx="3" fill="#D92F38" />
                <text x="345.5" y="169" fontSize="12" fill="#0B0B0C">
                  −0,14
                </text>
                <text x="0" y="199" fontSize="12.5" fill="#0B0B0C">
                  Colbún · acción
                </text>
                <rect x="333.5" y="188" width="4.0" height="14" rx="3" fill="#D92F38" />
                <text x="345.5" y="199" fontSize="12" fill="#0B0B0C">
                  −0,09
                </text>
                <text x="0" y="229" fontSize="12.5" fill="#0B0B0C">
                  Fondo Deuda Mercados Emergentes
                </text>
                <rect x="334.9" y="218" width="2.6" height="14" rx="3" fill="#D92F38" />
                <text x="345.5" y="229" fontSize="12" fill="#0B0B0C">
                  −0,06
                </text>
                <line x1="337.5" x2="337.5" y1="2" y2="240" stroke="#BDC1C6" />
              </svg>
            </section>{' '}
            <section className="x-card c4" id="s-rie" aria-labelledby="s-rie-t">
              <div className="x-h">
                <div>
                  <h2 id="s-rie-t">La mayor caída fue de 2,1 % y duró 23 días.</h2>
                  <div className="x-s">Caída desde el máximo previo · 2026</div>
                </div>
              </div>
              <svg
                viewBox="0 0 420 130"
                width="100%"
                role="img"
                aria-label="Caída desde el máximo, 2026"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="44" x2="420" y1="18.3" y2="18.3" stroke="#E8EAED" />
                <text x="36" y="22.3" textAnchor="end" fontSize="11" fill="#6B6B70">
                  0 %
                </text>
                <line x1="44" x2="420" y1="56.1" y2="56.1" stroke="#E8EAED" />
                <text x="36" y="60.1" textAnchor="end" fontSize="11" fill="#6B6B70">
                  −1 %
                </text>
                <line x1="44" x2="420" y1="93.9" y2="93.9" stroke="#E8EAED" />
                <text x="36" y="97.9" textAnchor="end" fontSize="11" fill="#6B6B70">
                  −2 %
                </text>
                <polyline
                  points="44.0,18.3 63.4,25.9 82.7,18.3 102.1,33.5 121.5,18.3 140.8,18.3 160.2,29.7 179.6,71.2 198.9,97.7 218.3,63.7 237.7,29.7 257.1,18.3 276.4,18.3 295.8,37.2 315.2,18.3 334.5,25.9 353.9,18.3 373.3,41.0 392.6,18.3 412.0,18.3"
                  fill="none"
                  stroke="#D92F38"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Caída desde el máximo</title>
                </polyline>
              </svg>
            </section>{' '}
            <section className="x-card c4" id="s-con" aria-labelledby="s-con-t">
              <div className="x-h">
                <div>
                  <h2 id="s-con-t">Ningún emisor supera el límite de 25 %.</h2>
                  <div className="x-s">Peso por emisor · siete mayores</div>
                </div>
              </div>
              <svg
                viewBox="0 0 420 214"
                width="100%"
                role="img"
                aria-label="Peso por emisor"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <text x="0" y="19" fontSize="12.5" fill="#0B0B0C">
                  Tesorería de Chile
                </text>
                <rect x="150.0" y="8" width="210.0" height="14" rx="3" fill="#5A6B84" />
                <text x="368.0" y="19" fontSize="12" fill="#0B0B0C">
                  23,1 %
                </text>
                <text x="0" y="49" fontSize="12.5" fill="#0B0B0C">
                  Vanguard
                </text>
                <rect x="150.0" y="38" width="125.5" height="14" rx="3" fill="#5A6B84" />
                <text x="283.5" y="49" fontSize="12" fill="#0B0B0C">
                  13,8 %
                </text>
                <text x="0" y="79" fontSize="12.5" fill="#0B0B0C">
                  BlackRock iShares
                </text>
                <rect x="150.0" y="68" width="91.8" height="14" rx="3" fill="#5A6B84" />
                <text x="249.8" y="79" fontSize="12" fill="#0B0B0C">
                  10,1 %
                </text>
                <text x="0" y="109" fontSize="12.5" fill="#0B0B0C">
                  BTG Pactual AGF
                </text>
                <rect x="150.0" y="98" width="87.3" height="14" rx="3" fill="#5A6B84" />
                <text x="245.3" y="109" fontSize="12" fill="#0B0B0C">
                  9,6 %
                </text>
                <text x="0" y="139" fontSize="12.5" fill="#0B0B0C">
                  Moneda Patria AGF
                </text>
                <rect x="150.0" y="128" width="70.9" height="14" rx="3" fill="#5A6B84" />
                <text x="228.9" y="139" fontSize="12" fill="#0B0B0C">
                  7,8 %
                </text>
                <text x="0" y="169" fontSize="12.5" fill="#0B0B0C">
                  CMPC
                </text>
                <rect x="150.0" y="158" width="60.9" height="14" rx="3" fill="#5A6B84" />
                <text x="218.9" y="169" fontSize="12" fill="#0B0B0C">
                  6,7 %
                </text>
                <text x="0" y="199" fontSize="12.5" fill="#0B0B0C">
                  Banco de Chile
                </text>
                <rect x="150.0" y="188" width="50.0" height="14" rx="3" fill="#5A6B84" />
                <text x="208.0" y="199" fontSize="12" fill="#0B0B0C">
                  5,5 %
                </text>
                <line x1="150.0" x2="150.0" y1="2" y2="210" stroke="#BDC1C6" />
              </svg>
            </section>{' '}
            <section className="x-card c4" id="s-liq" aria-labelledby="s-liq-t">
              <div className="x-h">
                <div>
                  <h2 id="s-liq-t">El 71,4 % puede ser caja en una semana.</h2>
                  <div className="x-s">Plazo para liquidar cada posición</div>
                </div>
              </div>
              <svg
                viewBox="0 0 420 150"
                width="100%"
                role="img"
                aria-label="Perfil de liquidez"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="8" x2="420" y1="128.0" y2="128.0" stroke="#E8EAED" />
                <rect x="22.8" y="14.0" width="52.7" height="114.0" rx="3" fill="#5A6B84">
                  <title>1 día: 52,3 %</title>
                </rect>
                <text x="49.2" y="10.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  52,3 %
                </text>
                <text x="49.2" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  1 día
                </text>
                <rect x="105.2" y="86.4" width="52.7" height="41.6" rx="3" fill="#5A6B84">
                  <title>7 días: 19,1 %</title>
                </rect>
                <text x="131.6" y="82.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  19,1 %
                </text>
                <text x="131.6" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  7 días
                </text>
                <rect x="187.6" y="107.5" width="52.7" height="20.5" rx="3" fill="#5A6B84">
                  <title>30 días: 9,4 %</title>
                </rect>
                <text x="214.0" y="103.5" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  9,4 %
                </text>
                <text x="214.0" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  30 días
                </text>
                <rect x="270.0" y="116.2" width="52.7" height="11.8" rx="3" fill="#5A6B84">
                  <title>90 días: 5,4 %</title>
                </rect>
                <text x="296.4" y="112.2" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  5,4 %
                </text>
                <text x="296.4" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  90 días
                </text>
                <rect x="352.4" y="97.9" width="52.7" height="30.1" rx="3" fill="#5A6B84">
                  <title>Sin ventana: 13,8 %</title>
                </rect>
                <text x="378.8" y="93.9" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  13,8 %
                </text>
                <text x="378.8" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  Sin ventana
                </text>
              </svg>
            </section>{' '}
            <section className="x-card c7" id="s-fl" aria-labelledby="s-fl-t">
              <div className="x-h">
                <div>
                  <h2 id="s-fl-t">Se esperan 410,7 M de caja en los próximos doce meses.</h2>
                  <div className="x-s">
                    Cupones, dividendos y vencimientos proyectados · M CLP · proyectado no es caja
                    disponible
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 640 190"
                width="100%"
                role="img"
                aria-label="Flujo de caja proyectado, próximos 12 meses"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="0" x2="640" y1="168" y2="168" stroke="#E8EAED" />
                <rect x="10.7" y="147.7" width="32.0" height="20.3" rx="2" fill="#3E4E66">
                  <title>oct: cupones e intereses 18,2 M</title>
                </rect>
                <rect x="10.7" y="143.1" width="32.0" height="4.6" rx="2" fill="#8393AB">
                  <title>oct: dividendos 4,1 M</title>
                </rect>
                <text x="26.7" y="138.1" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  22
                </text>
                <text x="26.7" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  oct
                </text>
                <rect x="64.0" y="160.9" width="32.0" height="7.1" rx="2" fill="#3E4E66">
                  <title>nov: cupones e intereses 6,4 M</title>
                </rect>
                <rect x="64.0" y="158.4" width="32.0" height="2.5" rx="2" fill="#8393AB">
                  <title>nov: dividendos 2,2 M</title>
                </rect>
                <text x="80.0" y="153.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  9
                </text>
                <text x="80.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  nov
                </text>
                <rect x="117.3" y="144.6" width="32.0" height="23.4" rx="2" fill="#3E4E66">
                  <title>dic: cupones e intereses 21,0 M</title>
                </rect>
                <rect x="117.3" y="138.1" width="32.0" height="6.5" rx="2" fill="#8393AB">
                  <title>dic: dividendos 5,8 M</title>
                </rect>
                <text x="133.3" y="133.1" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  27
                </text>
                <text x="133.3" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  dic
                </text>
                <rect x="170.7" y="157.9" width="32.0" height="10.1" rx="2" fill="#3E4E66">
                  <title>ene: cupones e intereses 9,1 M</title>
                </rect>
                <rect x="170.7" y="155.7" width="32.0" height="2.1" rx="2" fill="#8393AB">
                  <title>ene: dividendos 1,9 M</title>
                </rect>
                <rect x="170.7" y="22.0" width="32.0" height="133.7" rx="2" fill="var(--accent)">
                  <title>ene: vencimientos 120,0 M</title>
                </rect>
                <text x="186.7" y="17.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  131
                </text>
                <text x="186.7" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <rect x="224.0" y="149.4" width="32.0" height="18.6" rx="2" fill="#3E4E66">
                  <title>feb: cupones e intereses 16,7 M</title>
                </rect>
                <rect x="224.0" y="144.5" width="32.0" height="4.9" rx="2" fill="#8393AB">
                  <title>feb: dividendos 4,4 M</title>
                </rect>
                <text x="240.0" y="139.5" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  21
                </text>
                <text x="240.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <rect x="277.3" y="160.0" width="32.0" height="8.0" rx="2" fill="#3E4E66">
                  <title>mar: cupones e intereses 7,2 M</title>
                </rect>
                <rect x="277.3" y="157.1" width="32.0" height="2.9" rx="2" fill="#8393AB">
                  <title>mar: dividendos 2,6 M</title>
                </rect>
                <text x="293.3" y="152.1" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  10
                </text>
                <text x="293.3" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <rect x="330.7" y="146.4" width="32.0" height="21.6" rx="2" fill="#3E4E66">
                  <title>abr: cupones e intereses 19,4 M</title>
                </rect>
                <rect x="330.7" y="139.6" width="32.0" height="6.8" rx="2" fill="#8393AB">
                  <title>abr: dividendos 6,1 M</title>
                </rect>
                <text x="346.7" y="134.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  26
                </text>
                <text x="346.7" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <rect x="384.0" y="158.2" width="32.0" height="9.8" rx="2" fill="#3E4E66">
                  <title>may: cupones e intereses 8,8 M</title>
                </rect>
                <rect x="384.0" y="156.0" width="32.0" height="2.2" rx="2" fill="#8393AB">
                  <title>may: dividendos 2,0 M</title>
                </rect>
                <text x="400.0" y="151.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  11
                </text>
                <text x="400.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <rect x="437.3" y="148.1" width="32.0" height="19.9" rx="2" fill="#3E4E66">
                  <title>jun: cupones e intereses 17,9 M</title>
                </rect>
                <rect x="437.3" y="142.6" width="32.0" height="5.5" rx="2" fill="#8393AB">
                  <title>jun: dividendos 4,9 M</title>
                </rect>
                <rect x="437.3" y="47.9" width="32.0" height="94.7" rx="2" fill="var(--accent)">
                  <title>jun: vencimientos 85,0 M</title>
                </rect>
                <text x="453.3" y="42.9" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  108
                </text>
                <text x="453.3" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <rect x="490.7" y="160.3" width="32.0" height="7.7" rx="2" fill="#3E4E66">
                  <title>jul: cupones e intereses 6,9 M</title>
                </rect>
                <rect x="490.7" y="157.6" width="32.0" height="2.7" rx="2" fill="#8393AB">
                  <title>jul: dividendos 2,4 M</title>
                </rect>
                <text x="506.7" y="152.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  9
                </text>
                <text x="506.7" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <rect x="544.0" y="145.4" width="32.0" height="22.6" rx="2" fill="#3E4E66">
                  <title>ago: cupones e intereses 20,3 M</title>
                </rect>
                <rect x="544.0" y="139.2" width="32.0" height="6.1" rx="2" fill="#8393AB">
                  <title>ago: dividendos 5,5 M</title>
                </rect>
                <text x="560.0" y="134.2" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  26
                </text>
                <text x="560.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <rect x="597.3" y="157.3" width="32.0" height="10.7" rx="2" fill="#3E4E66">
                  <title>sep: cupones e intereses 9,6 M</title>
                </rect>
                <rect x="597.3" y="154.7" width="32.0" height="2.6" rx="2" fill="#8393AB">
                  <title>sep: dividendos 2,3 M</title>
                </rect>
                <text x="613.3" y="149.7" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  12
                </text>
                <text x="613.3" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--p-d-2)' }} />
                  Cupones e intereses
                </span>
                <span>
                  <i style={{ background: 'var(--p-d-4)' }} />
                  Dividendos
                </span>
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  Vencimientos de capital
                </span>
              </div>
            </section>{' '}
            <section className="x-card c5" id="s-rf" aria-labelledby="s-rf-t">
              <div className="x-h">
                <div>
                  <h2 id="s-rf-t">La renta fija rinde 5,42 % con duración 4,1.</h2>
                  <div className="x-s">Renta fija · 3.950,0 M CLP · 41,5 % del patrimonio</div>
                </div>
              </div>
              <div className="kp2 in">
                <div className="k2">
                  <span className="l">TIR</span>
                  <b className="num">5,42 %</b>
                  <span className="s">no se promedia: se calcula sobre los flujos</span>
                </div>
                <div className="k2">
                  <span className="l">Duración modificada</span>
                  <b className="num">4,1</b>
                  <span className="s">ponderada por valor</span>
                </div>
                <div className="k2">
                  <span className="l">DV01</span>
                  <b className="num">1,62 M</b>
                  <span className="s">por cada punto base</span>
                </div>
                <div className="k2">
                  <span className="l">Interés devengado</span>
                  <b className="num">38,4 M</b>
                  <span className="s">al 21 sep</span>
                </div>
              </div>
              <svg
                viewBox="0 0 460 150"
                width="100%"
                role="img"
                aria-label="Vencimientos de renta fija por año"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="8" x2="460" y1="128.0" y2="128.0" stroke="#E8EAED" />
                <rect x="18.2" y="119.7" width="36.2" height="8.3" rx="3" fill="#3E4E66">
                  <title>2026: 86</title>
                </rect>
                <text x="36.2" y="115.7" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  86
                </text>
                <text x="36.2" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2026
                </text>
                <rect x="74.7" y="108.3" width="36.2" height="19.7" rx="3" fill="#3E4E66">
                  <title>2027: 205</title>
                </rect>
                <text x="92.8" y="104.3" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  205
                </text>
                <text x="92.8" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2027
                </text>
                <rect x="131.2" y="88.4" width="36.2" height="39.6" rx="3" fill="#3E4E66">
                  <title>2028: 412</title>
                </rect>
                <text x="149.2" y="84.4" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  412
                </text>
                <text x="149.2" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2028
                </text>
                <rect x="187.7" y="66.6" width="36.2" height="61.4" rx="3" fill="#3E4E66">
                  <title>2029: 640</title>
                </rect>
                <text x="205.8" y="62.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  640
                </text>
                <text x="205.8" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2029
                </text>
                <rect x="244.2" y="14.0" width="36.2" height="114.0" rx="3" fill="#3E4E66">
                  <title>2030: 1.188</title>
                </rect>
                <text x="262.2" y="10.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  1.188
                </text>
                <text x="262.2" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2030
                </text>
                <rect x="300.7" y="74.3" width="36.2" height="53.7" rx="3" fill="#3E4E66">
                  <title>2031: 560</title>
                </rect>
                <text x="318.8" y="70.3" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  560
                </text>
                <text x="318.8" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2031
                </text>
                <rect x="357.2" y="66.6" width="36.2" height="61.4" rx="3" fill="#3E4E66">
                  <title>2032: 640</title>
                </rect>
                <text x="375.2" y="62.6" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  640
                </text>
                <text x="375.2" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2032
                </text>
                <rect x="413.7" y="107.0" width="36.2" height="21.0" rx="3" fill="#3E4E66">
                  <title>2033+: 219</title>
                </rect>
                <text x="431.8" y="103.0" textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  219
                </text>
                <text x="431.8" y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  2033+
                </text>
              </svg>
              <div className="sp">
                <div className="sp-h">
                  <b>Por clasificación de riesgo</b>
                </div>
                <svg
                  viewBox="0 0 520 14"
                  width="100%"
                  role="img"
                  aria-label=""
                  style={{ display: 'block', overflow: 'visible' }}
                >
                  <rect x="0.0" y="0" width="196.6" height="14" rx="3" fill="#212E42">
                    <title>AAA: 38,2 %</title>
                  </rect>
                  <rect x="198.6" y="0" width="161.8" height="14" rx="3" fill="#3E4E66">
                    <title>AA: 31,5 %</title>
                  </rect>
                  <rect x="362.4" y="0" width="91.1" height="14" rx="3" fill="#5A6B84">
                    <title>A: 17,9 %</title>
                  </rect>
                  <rect x="455.5" y="0" width="45.3" height="14" rx="3" fill="#A9B5C8">
                    <title>BBB: 9,1 %</title>
                  </rect>
                  <rect x="502.8" y="0" width="15.2" height="14" rx="3" fill="#CAD2DD">
                    <title>Sin clasificación: 3,3 %</title>
                  </rect>
                </svg>
                <div className="x-lg">
                  <span>
                    <i style={{ background: 'var(--p-d-1)' }} />
                    AAA 38,2 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-2)' }} />
                    AA 31,5 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-3)' }} />A 17,9 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-5)' }} />
                    BBB 9,1 %
                  </span>
                  <span>
                    <i style={{ background: 'var(--p-d-6)' }} />
                    Sin clasificación 3,3 %
                  </span>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c7" id="s-alt" aria-labelledby="s-alt-t">
              <div className="x-h">
                <div>
                  <h2 id="s-alt-t">Alternativos: 1.320 M llamados de 1.750 M comprometidos.</h2>
                  <div className="x-s">
                    Quedan 430,0 M por llamar · M CLP · el NAV conserva su fecha
                  </div>
                </div>
              </div>
              <div className="vk-w" data-vk-w="ct-alt">
                <div className="vk-tt" data-vk-for="ct-alt" />
                <div
                  className="x-t"
                  style={{ '--cols': 'minmax(0,1.5fr) repeat(6,minmax(0,.62fr))' }}
                  role="table"
                  aria-label="Alternativos"
                  data-vk="ct-alt"
                  data-vk-name="Alternativos"
                  data-vk-h=".x-th"
                  data-vk-r=".x-tr"
                >
                  <div className="x-th" role="row">
                    <span className="">Fondo</span>
                    <span className="r">Comprometido</span>
                    <span className="r">Llamado</span>
                    <span className="r">Distribuido</span>
                    <span className="r">Valor (NAV)</span>
                    <span className="r">TVPI</span>
                    <span className="r">TIR</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      FIP CHL Infraestructura<small>NAV del 30 jun · recibido 14 ago</small>
                    </span>
                    <span className="r">900,0</span>
                    <span className="r">640,0</span>
                    <span className="r">82,0</span>
                    <span className="r">742,5</span>
                    <span className="r">1,29×</span>
                    <span className="r">+9,4 %</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Fondo Inmobiliario Rentas IV<small>NAV del 30 jun · recibido 22 ago</small>
                    </span>
                    <span className="r">600,0</span>
                    <span className="r">520,0</span>
                    <span className="r">61,3</span>
                    <span className="r">571,2</span>
                    <span className="r">1,22×</span>
                    <span className="r">+7,1 %</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      FIP Deuda Privada Andes<small>NAV del 31 jul · recibido 2 sep</small>
                    </span>
                    <span className="r">250,0</span>
                    <span className="r">160,0</span>
                    <span className="r">12,4</span>
                    <span className="r">171,3</span>
                    <span className="r">1,15×</span>
                    <span className="r">+8,0 %</span>
                  </div>
                  <div className="x-tr tot" role="row">
                    <span className="">Total</span>
                    <span className="r">1.750,0</span>
                    <span className="r">1.320,0</span>
                    <span className="r">155,7</span>
                    <span className="r">1.485,0</span>
                    <span className="r">1,24×</span>
                    <span className="r">+8,4 %</span>
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c5" id="s-fee" aria-labelledby="s-fee-t">
              <div className="x-h">
                <div>
                  <h2 id="s-fee-t">El costo total es 0,62 % del patrimonio.</h2>
                  <div className="x-s">Comisiones y gastos de 2026</div>
                </div>
              </div>
              <div className="vk-w" data-vk-w="ct-fee">
                <div className="vk-tt" data-vk-for="ct-fee" />
                <div
                  className="x-t"
                  style={{ '--cols': 'minmax(0,1.2fr) 84px 84px minmax(0,1.7fr)' }}
                  role="table"
                  aria-label="Comisiones y gastos"
                  data-vk="ct-fee"
                  data-vk-name="Comisiones y gastos"
                  data-vk-h=".x-th"
                  data-vk-r=".x-tr"
                >
                  <div className="x-th" role="row">
                    <span className="">Concepto</span>
                    <span className="r">M CLP</span>
                    <span className="r">% patrim.</span>
                    <span className="">Cómo se calcula</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Asesoría de la firma</span>
                    <span className="r">21,4</span>
                    <span className="r">0,31 %</span>
                    <span className="">0,35 % anual sobre el patrimonio medio</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Custodia</span>
                    <span className="r">6,8</span>
                    <span className="r">0,10 %</span>
                    <span className="">tarifa de cada custodio</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Administración de fondos</span>
                    <span className="r">11,2</span>
                    <span className="r">0,16 %</span>
                    <span className="">implícita en el valor cuota</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">Transacciones e impuestos</span>
                    <span className="r">3,3</span>
                    <span className="r">0,05 %</span>
                    <span className="">corretaje, derechos e IVA</span>
                  </div>
                  <div className="x-tr tot" role="row">
                    <span className="">Total</span>
                    <span className="r">42,7</span>
                    <span className="r">0,62 %</span>
                    <span className="">cada peso tiene su origen</span>
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c12" id="s-pos" aria-labelledby="s-pos-t">
              <div className="x-h">
                <div>
                  <h2 id="s-pos-t">Diez posiciones concentran el 88,5 % del patrimonio.</h2>
                  <div className="x-s">Posiciones principales al 21 sep · M CLP</div>
                </div>
                <a className="btn btn-secondary" href="/bpo/posiciones">
                  Ver las 15 posiciones
                </a>
              </div>
              <div className="vk-w" data-vk-w="ct-pos">
                <div className="vk-tt" data-vk-for="ct-pos" />
                <div
                  className="x-t"
                  style={{
                    '--cols':
                      'minmax(0,2fr) minmax(0,1fr) repeat(4,minmax(0,.62fr)) minmax(0,.95fr)',
                  }}
                  role="table"
                  aria-label="Posiciones principales"
                  data-vk="ct-pos"
                  data-vk-name="Posiciones principales"
                  data-vk-h=".x-th"
                  data-vk-r=".x-tr"
                >
                  <div className="x-th" role="row">
                    <span className="">Posición</span>
                    <span className="">Clase</span>
                    <span className="r">Valor, M CLP</span>
                    <span className="r">Peso</span>
                    <span className="r">Rentab. 2026</span>
                    <span className="r">Aporte, pts</span>
                    <span className="">Estado</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Vanguard Total Stock Market ETF<small>VTI · USD · Credicorp</small>
                    </span>
                    <span className="">RV internacional</span>
                    <span className="r">1.310,2</span>
                    <span className="r">13,8 %</span>
                    <span className="r">
                      <span className="pos">+14,6 %</span>
                    </span>
                    <span className="r">+1,84</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Bono BTU-0190-0933<small>UF · BTG Pactual</small>
                    </span>
                    <span className="">RF local</span>
                    <span className="r">1.188,0</span>
                    <span className="r">12,5 %</span>
                    <span className="r">
                      <span className="pos">+3,1 %</span>
                    </span>
                    <span className="r">+0,38</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Bono BCU-0300-01-28<small>UF · Credicorp</small>
                    </span>
                    <span className="">RF local</span>
                    <span className="r">1.005,2</span>
                    <span className="r">10,6 %</span>
                    <span className="r">
                      <span className="pos">+1,8 %</span>
                    </span>
                    <span className="r">+0,19</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-st-err)' }} />
                        Con diferencia
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      iShares MSCI ACWI ETF<small>ACWI · USD · Credicorp</small>
                    </span>
                    <span className="">RV internacional</span>
                    <span className="r">962,4</span>
                    <span className="r">10,1 %</span>
                    <span className="r">
                      <span className="pos">+12,9 %</span>
                    </span>
                    <span className="r">+1,22</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      FM BTG Renta Local<small>CLP · BTG Pactual</small>
                    </span>
                    <span className="">RF local</span>
                    <span className="r">913,9</span>
                    <span className="r">9,6 %</span>
                    <span className="r">
                      <span className="pos">+5,2 %</span>
                    </span>
                    <span className="r">+0,04</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      FIP CHL Infraestructura<small>CLP · BTG Pactual</small>
                    </span>
                    <span className="">Alternativos</span>
                    <span className="r">742,5</span>
                    <span className="r">7,8 %</span>
                    <span className="r">
                      <span className="pos">+9,4 %</span>
                    </span>
                    <span className="r">+0,71</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-st-warn)' }} />
                        Precio desfasado
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Fondo Inmobiliario Rentas IV<small>CLP · BTG Pactual</small>
                    </span>
                    <span className="">Alternativos</span>
                    <span className="r">571,2</span>
                    <span className="r">6,0 %</span>
                    <span className="r">
                      <span className="pos">+7,1 %</span>
                    </span>
                    <span className="r">+0,41</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-st-warn)' }} />
                        Precio desfasado
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Bono corp. CMPC 2031<small>USD · Credicorp</small>
                    </span>
                    <span className="">RF internacional</span>
                    <span className="r">639,7</span>
                    <span className="r">6,7 %</span>
                    <span className="r">
                      <span className="neg">−1,6 %</span>
                    </span>
                    <span className="r">+0,11</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      Banco de Chile · acción<small>CLP · MBI</small>
                    </span>
                    <span className="">RV local</span>
                    <span className="r">524,8</span>
                    <span className="r">5,5 %</span>
                    <span className="r">
                      <span className="pos">+11,8 %</span>
                    </span>
                    <span className="r">+0,63</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr" role="row">
                    <span className="">
                      US Treasury 2030<small>USD · Credicorp</small>
                    </span>
                    <span className="">RF internacional</span>
                    <span className="r">559,8</span>
                    <span className="r">5,9 %</span>
                    <span className="r">
                      <span className="pos">+4,4 %</span>
                    </span>
                    <span className="r">+0,27</span>
                    <span className="">
                      <span>
                        <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                        Conciliada
                      </span>
                    </span>
                  </div>
                  <div className="x-tr tot" role="row">
                    <span className="">10 de 15 posiciones</span>
                    <span className="" />
                    <span className="r">8.417,7</span>
                    <span className="r">88,5 %</span>
                    <span className="r" />
                    <span className="r">+5,80</span>
                    <span className="" />
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c7" id="s-sig" aria-labelledby="s-sig-t">
              <div className="x-h">
                <div>
                  <h2 id="s-sig-t">Lo que varenne miraría.</h2>
                  <div className="x-s">
                    Señales calculadas sobre esta cartola · varenne prepara, la decisión es tuya
                  </div>
                </div>
              </div>
              <ul className="sg">
                <li>
                  <span className="x-pill v">Política</span>
                  <div>
                    <b>Alternativos está 0,6 puntos sobre su máximo de 15 %.</b>
                    <p>
                      Sube por el NAV del FIP CHL Infraestructura. Para volver al rango habría que
                      reducir 57 M o esperar la distribución de diciembre.
                    </p>
                  </div>
                  <a className="btn btn-ghost" href="/bpo/carteras">
                    Ver política
                  </a>
                </li>
                <li>
                  <span className="x-pill v">Vencimiento</span>
                  <div>
                    <b>Vencen 120 M en enero y no hay instrucción de reinversión.</b>
                    <p>
                      Depósito a plazo del Banco de Chile. Sin instrucción queda en caja, que hoy ya
                      está en 4,2 %.
                    </p>
                  </div>
                  <a className="btn btn-ghost" href="/bpo/movimientos">
                    Ver flujos
                  </a>
                </li>
                <li>
                  <span className="x-pill v">Dato</span>
                  <div>
                    <b>Dos alternativos valorizan con un NAV de junio.</b>
                    <p>
                      El 13,8 % del patrimonio usa valores con más de 60 días. La rentabilidad de
                      esas posiciones es provisional.
                    </p>
                  </div>
                  <a className="btn btn-ghost" href="/bpo/precios">
                    Ver precios
                  </a>
                </li>
                <li>
                  <span className="x-pill v">Concentración</span>
                  <div>
                    <b>Tesorería de Chile pesa 23,1 %; el límite por emisor es 25 %.</b>
                    <p>Está a 1,9 puntos del límite. La alerta se enciende a 2 puntos.</p>
                  </div>
                  <a className="btn btn-ghost" href="/bpo/posiciones">
                    Ver posiciones
                  </a>
                </li>
              </ul>
            </section>{' '}
            <section className="x-card c5" id="s-cal" aria-labelledby="s-cal-t">
              <div className="x-h">
                <div>
                  <h2 id="s-cal-t">Qué tan firme es cada cifra.</h2>
                  <div className="x-s">Calidad del dato y supuestos</div>
                </div>
              </div>
              <div className="qs">
                <div className="q">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <div>
                    <b>Corrida 2026-09-21-B, publicada el 22 sep a las 09:09.</b>
                    <span>
                      Todas las cifras de esta cartola salen de esa corrida; nada se recalcula en
                      pantalla.
                    </span>
                  </div>
                </div>
                <div className="q">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <div>
                    <b>14 de 15 posiciones conciliadas con el custodio.</b>
                    <span>
                      Queda una diferencia de 200 unidades en el Bono BCU-0300-01-28 (4,4 M CLP),
                      con pregunta abierta.
                    </span>
                  </div>
                </div>
                <div className="q">
                  <i className="x-dot" style={{ background: 'var(--p-st-warn)' }} />
                  <div>
                    <b>2 precios desfasados: 13,8 % del patrimonio.</b>
                    <span>Alternativos con NAV del 30 jun. El resto usa precio del 21 sep.</span>
                  </div>
                </div>
                <div className="q">
                  <i className="x-dot" style={{ background: 'var(--p-d-5)' }} />
                  <div>
                    <b>Por confirmar con la firma: 4,4 M CLP.</b>
                    <span>No cuenta como rentabilidad hasta que se confirme.</span>
                  </div>
                </div>
                <div className="q">
                  <i className="x-dot" style={{ background: 'var(--p-d-5)' }} />
                  <div>
                    <b>Tipo de cambio: dólar observado del Banco Central.</b>
                    <span>1 USD = 934,18 CLP al 21 sep · 968,20 al 1 ene. UF 39.412,07.</span>
                  </div>
                </div>
              </div>
              <details className="mt">
                <summary>Cómo se calcula cada cifra</summary>
                <p>
                  <b>TWR</b>
                  {
                    ' encadena la rentabilidad diaria y neutraliza aportes y retiros: mide la gestión. '
                  }
                  <b>TIR</b>
                  {
                    ' pondera por las fechas y montos reales de tus flujos: mide el resultado de tu dinero. '
                  }
                  <b>Referencia</b>
                  {
                    ': 30 % RF local, 12 % RF internacional, 13 % RV local, 25 % RV internacional, 12 % alternativos y 8 % caja, rebalanceada cada mes. '
                  }
                  <b>Volatilidad</b>
                  {': desviación estándar de retornos diarios, anualizada. '}
                  <b>Máxima caída</b>
                  {': mayor baja desde un máximo previo. '}
                  <b>Liquidez</b>: plazo declarado para convertir cada posición en caja.
                  Rentabilidades de más de un año van anualizadas. Rentabilidad pasada no asegura
                  rentabilidad futura.
                </p>
              </details>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
