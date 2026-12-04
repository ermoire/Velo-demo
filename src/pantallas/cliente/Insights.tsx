// Origen: Insights.dc.html (G0 · Gerencia · Insights (visión general + insights))
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Insights.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Insights.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Insights.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Insights(props: any) {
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
              <img src="/recursos/wordmark-negro.svg" alt="varenne" />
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
                  href="/cliente/insights"
                  data-i="0"
                  data-n="1"
                  style={{ '--i': '0' }}
                  aria-current="page"
                >
                  <span className="vk-l">Insights</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/home"
                  data-i="1"
                  data-n="2"
                  style={{ '--i': '1' }}
                >
                  <span className="vk-l">Ask varenne</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/cartola"
                  data-i="2"
                  data-n="3"
                  style={{ '--i': '2' }}
                >
                  <span className="vk-l">Cartola 360</span>
                  <span className="vk-s vk-d">reporte completo</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/crm"
                  data-i="3"
                  data-n="4"
                  style={{ '--i': '3' }}
                >
                  <span className="vk-l">CRM</span>
                  <span className="vk-s vk-d">en construcción</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/propuestas"
                  data-i="4"
                  data-n="5"
                  style={{ '--i': '4' }}
                >
                  <span className="vk-l">Propuestas</span>
                  <span className="vk-s vk-d">en construcción</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/cubo"
                  data-i="5"
                  data-n="6"
                  style={{ '--i': '5' }}
                >
                  <span className="vk-l">Cubo</span>
                </a>
                <a
                  className="vk-r"
                  href="/cliente/preguntas"
                  data-i="6"
                  data-n="7"
                  style={{ '--i': '6' }}
                >
                  <span className="vk-l">Mensajes</span>
                  <span className="vk-s">
                    <b>4</b>
                    {' sin responder'}
                  </span>
                </a>
              </div>
              <div className="vk-f">
                <a href="/cliente/ajustes">Ajustes</a>
                <a href="#ayuda">Ayuda</a>
                <span className="vk-h">Teclas 1 a 7 abren una opción</span>
              </div>
            </nav>
          </div>
          <div className="crumbs gx">
            {'Gerencial › '}
            <b>Insights</b>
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
                  <path d="M13 13l3.5 3.5" />
                </svg>
              </label>
              <input
                id="gq"
                className="gq"
                type="search"
                placeholder="Buscar pantalla, cliente o mensaje"
                autoComplete="off"
                aria-label="Buscar pantalla, cliente o mensaje"
              />
              <kbd className="gk">esc</kbd>
              <div className="gres" role="listbox" aria-label="Resultados">
                <div className="gh">Pantallas</div>
                <a className="gr" href="/cliente/insights" data-k="pantallas ir a">
                  <b>Insights</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/home" data-k="pantallas ir a">
                  <b>Ask varenne</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cartola" data-k="pantallas ir a">
                  <b>Cartola 360</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/crm" data-k="pantallas ir a">
                  <b>CRM</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/propuestas" data-k="pantallas ir a">
                  <b>Propuestas</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/cubo" data-k="pantallas ir a">
                  <b>Cubo</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/cliente/preguntas" data-k="pantallas ir a">
                  <b>Mensajes</b>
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
                <a className="gr" href="/cliente/crm" data-k="clientes">
                  <b>Familia Rojas</b>
                  <span>Ficha en CRM</span>
                </a>
                <a className="gr" href="/cliente/crm" data-k="clientes">
                  <b>Fundación Lirquén</b>
                  <span>Ficha en CRM</span>
                </a>
                <a className="gr" href="/cliente/crm" data-k="clientes">
                  <b>Familia Aliaga</b>
                  <span>Ficha en CRM</span>
                </a>
                <a className="gr" href="/cliente/crm" data-k="clientes">
                  <b>Familia Undurraga</b>
                  <span>Ficha en CRM</span>
                </a>
                <a className="gr" href="/cliente/crm" data-k="clientes">
                  <b>Inversiones Pehuén</b>
                  <span>Ficha en CRM</span>
                </a>
                <div className="gh">Mensajes</div>
                <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                  <b>Familia Rojas</b>
                  <span>2 sin responder</span>
                </a>
                <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                  <b>Familia Aliaga</b>
                  <span>1 pregunta pendiente</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con un cliente o una pantalla.
                </div>
                <div className="gres-f">Resultados de ejemplo · corte 21 sep 2026</div>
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
                  aria-label="Mensajes, 4 sin responder"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 5.5h12v8H9.5L6 16v-2.5H4z" />
                  </svg>
                  <span className="gb">4</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Mensajes</b>
                    <em>4 sin responder</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>Familia Rojas</b>
                      <span>2 sin responder</span>
                    </span>
                    <span className="gp-s">
                      <b>Familia Aliaga</b>
                      <span>1 pregunta pendiente</span>
                    </span>
                    <span className="gp-s">
                      <b>Inversiones Pehuén</b>
                      <span>1 sin responder</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/cliente/preguntas">
                    Abrir Mensajes
                  </a>
                  <span className="gp-ft">Datos de ejemplo · corte 21 sep 2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Macarena Vial · Gerencia · menú de tu cuenta"
              >
                <span className="gm">MV</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Macarena Vial · Gerencia</b>
                  </span>
                  <span className="gp-d">
                    Sesión de ejemplo. Ves la firma completa y tus clientes.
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
        <div className="pg in">
          <div className="page-head">
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Insights</h1>{' '}
              <div className="pg-meta">
                Pondera administra 48.213,6 M CLP: en 2026 captó 2.888,8 y generó 270,8 de ingresos
                · corte 21 sep 2026 · las señales de carteras usan el último cierre, agosto (cerrado
                el 10 sep) · datos de ejemplo
              </div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary" href="/cliente/cartola">
                Abrir Cartola 360
              </a>
              <a className="btn btn-accent" href="/cliente/home">
                Preguntar a varenne
              </a>
            </div>
          </div>{' '}
          <div className="x-g">
            <section className="x-card kp c3">
              <span className="l">Patrimonio administrado</span>
              <b className="num">
                48.213,6<small>M CLP</small>
              </b>
              <span className="s">+14,5 % en doce meses · 62 % es captación</span>
            </section>{' '}
            <section className="x-card kp c3">
              <span className="l">Captación neta, 2026</span>
              <b className="num">
                +2.888,8<small>M CLP</small>
              </b>
              <span className="s">aportes 3.715,0 · retiros 826,2</span>
            </section>{' '}
            <section className="x-card kp c2">
              <span className="l">Ingresos por comisiones</span>
              <b className="num">
                270,8<small>M CLP</small>
              </b>
              <span className="s">78 puntos base al año sobre el patrimonio</span>
            </section>{' '}
            <section className="x-card kp c2">
              <span className="l">Rentabilidad ponderada (TWR)</span>
              <b className="num">
                +5,89<small>%</small>
              </b>
              <span className="s">referencia +5,80 % · +0,08 puntos</span>
            </section>{' '}
            <section className="x-card kp c2">
              <span className="l">Fuera de política</span>
              <b className="num">
                2<small>de 12</small>
              </b>
              <span className="s">Familia Undurraga y una más · ver el cierre de agosto abajo</span>
            </section>{' '}
            <section className="x-card c12" id="i-hero" aria-labelledby="i-hero-t">
              <div className="x-h">
                <div>
                  <h2 id="i-hero-t">
                    Familia Undurraga: renta variable local al 33,1 %, 3,1 pts sobre el máximo de su
                    política.
                  </h2>
                  <div className="x-s">
                    La señal más importante de hoy · De tus carteras · política · cierre de agosto
                  </div>
                </div>
                <a className="btn btn-accent" href="/cliente/carteras">
                  Ver exposición
                </a>
              </div>
              <div className="hero-g">
                <p>
                  El mandato Crecimiento permite entre 15 y 30 % en renta variable local. Lo más
                  pesado de la clase es Banco de Chile · acción (23,8 % de la cartera). El
                  rebalanceo lo decide el asesor.
                </p>
                <div className="hero-v">
                  <span className="l">Renta variable local · política 15–30 %</span>
                  <b className="num">
                    33,1<small>%</small>
                  </b>
                  <span className="x-pill o">
                    <i className="x-dot" style={{ background: 'var(--p-st-err)' }} />
                    Fuera de política
                  </span>
                  <svg
                    viewBox="0 0 300 40"
                    width="100%"
                    role="img"
                    aria-label="Renta variable local 33,1 %, política entre 15 y 30 %"
                    style={{ display: 'block', overflow: 'visible' }}
                  >
                    <rect x="0" y="16" width="300" height="6" rx="3" fill="#E8EAED" />
                    <rect x="60" y="13" width="90" height="12" rx="3" fill="#BDC1C6" />
                    <circle cx="198.6" cy="19" r="8" fill="#D92F38" stroke="#fff" strokeWidth="2" />
                    <text x="60" y="38" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      15 %
                    </text>
                    <text x="150" y="38" textAnchor="middle" fontSize="11" fill="#6B6B70">
                      30 %
                    </text>
                  </svg>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c8" id="i-pat" aria-labelledby="i-pat-t">
              <div className="x-h">
                <div>
                  <h2 id="i-pat-t">
                    El patrimonio pasó de 42.100 a 48.213,6 M CLP en doce meses; el 62 % del
                    crecimiento fue captación.
                  </h2>
                  <div className="x-s">
                    Toda la firma · oct 2025 a sep 2026 · la línea es el patrimonio, las barras son
                    aportes y retiros netos de cada mes · M CLP
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 760 210"
                width="100%"
                role="img"
                aria-label="Patrimonio administrado, doce meses"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="52" x2="760" y1="172.1" y2="172.1" stroke="#E8EAED" />
                <text x="44" y="176.1" textAnchor="end" fontSize="11" fill="#6B6B70">
                  42.000
                </text>
                <line x1="52" x2="760" y1="124.4" y2="124.4" stroke="#E8EAED" />
                <text x="44" y="128.4" textAnchor="end" fontSize="11" fill="#6B6B70">
                  44.000
                </text>
                <line x1="52" x2="760" y1="76.7" y2="76.7" stroke="#E8EAED" />
                <text x="44" y="80.7" textAnchor="end" fontSize="11" fill="#6B6B70">
                  46.000
                </text>
                <line x1="52" x2="760" y1="29.0" y2="29.0" stroke="#E8EAED" />
                <text x="44" y="33.0" textAnchor="end" fontSize="11" fill="#6B6B70">
                  48.000
                </text>
                <text x="52.0" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep 25
                </text>
                <text x="110.3" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  oct
                </text>
                <text x="168.7" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  nov
                </text>
                <text x="227.0" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  dic
                </text>
                <text x="285.3" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <text x="343.7" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <text x="402.0" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <text x="460.3" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <text x="518.7" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <text x="577.0" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <text x="635.3" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <text x="693.7" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <text x="752.0" y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
                <polygon
                  points="52.0,184 52.0,169.8 110.3,158.5 168.7,156.1 227.0,141.1 285.3,131.1 343.7,131.5 402.0,120.3 460.3,126.8 518.7,115.1 577.0,107.2 635.3,100.3 693.7,89.7 752.0,23.9 752.0,184"
                  fill="#0B0B0C"
                  opacity=".10"
                />
                <polyline
                  points="52.0,169.8 110.3,158.5 168.7,156.1 227.0,141.1 285.3,131.1 343.7,131.5 402.0,120.3 460.3,126.8 518.7,115.1 577.0,107.2 635.3,100.3 693.7,89.7 752.0,23.9"
                  fill="none"
                  stroke="#0B0B0C"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Patrimonio</title>
                </polyline>
                <circle cx="752.0" cy="23.9" r="3.5" fill="#0B0B0C" />
              </svg>
              <svg
                viewBox="0 0 760 110"
                width="100%"
                role="img"
                aria-label="Captación neta por mes"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="52" x2="760" y1="54.6" y2="54.6" stroke="#E8EAED" />
                <rect x="62.6" y="49.2" width="37.8" height="5.3" rx="3" fill="#3E4E66">
                  <title>oct: +320</title>
                </rect>
                <text x="81.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  oct
                </text>
                <rect x="121.6" y="51.6" width="37.8" height="3.0" rx="3" fill="#3E4E66">
                  <title>nov: +180</title>
                </rect>
                <text x="140.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  nov
                </text>
                <rect x="180.6" y="47.9" width="37.8" height="6.7" rx="3" fill="#3E4E66">
                  <title>dic: +401</title>
                </rect>
                <text x="199.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  dic
                </text>
                <rect x="239.6" y="53.1" width="37.8" height="1.5" rx="3" fill="#3E4E66">
                  <title>ene: +90</title>
                </rect>
                <text x="258.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <rect x="298.6" y="54.6" width="37.8" height="2.2" rx="3" fill="#D92F38">
                  <title>feb: −160</title>
                </rect>
                <text x="317.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <rect x="357.6" y="52.4" width="37.8" height="2.2" rx="3" fill="#3E4E66">
                  <title>mar: +130</title>
                </rect>
                <text x="376.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <rect x="416.6" y="54.2" width="37.8" height="1.0" rx="3" fill="#3E4E66">
                  <title>abr: +20</title>
                </rect>
                <text x="435.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <rect x="475.6" y="52.7" width="37.8" height="1.8" rx="3" fill="#3E4E66">
                  <title>may: +110</title>
                </rect>
                <text x="494.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <rect x="534.6" y="53.6" width="37.8" height="1.0" rx="3" fill="#3E4E66">
                  <title>jun: +60</title>
                </rect>
                <text x="553.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <rect x="593.6" y="52.6" width="37.8" height="2.0" rx="3" fill="#3E4E66">
                  <title>jul: +120</title>
                </rect>
                <text x="612.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <rect x="652.6" y="53.1" width="37.8" height="1.5" rx="3" fill="#3E4E66">
                  <title>ago: +89</title>
                </rect>
                <text x="671.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <rect x="711.6" y="14.0" width="37.8" height="40.6" rx="3" fill="var(--accent)">
                  <title>sep: +2.430</title>
                </rect>
                <text x="730.5" y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  sep
                </text>
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--p-d-1)' }} />
                  Patrimonio
                </span>
                <span>
                  <i style={{ background: 'var(--p-d-2)' }} />
                  Captación neta del mes
                </span>
                <span>
                  <i style={{ background: 'var(--p-st-err)' }} />
                  Retiro neto
                </span>
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  Mes más grande: sep
                </span>
              </div>
            </section>{' '}
            <section className="x-card c4" id="i-inc" aria-labelledby="i-inc-t">
              <div className="x-h">
                <div>
                  <h2 id="i-inc-t">
                    La comisión de administración explica el 75 % de los ingresos.
                  </h2>
                  <div className="x-s">Ingresos devengados por tipo · 2026 al 21 sep · M CLP</div>
                </div>
              </div>
              <svg
                viewBox="0 0 420 140"
                width="100%"
                role="img"
                aria-label="Ingresos devengados por tipo, M CLP"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <text x="0" y="19" fontSize="12.5" fill="#0B0B0C">
                  Comisión de administración
                </text>
                <rect x="190.0" y="8" width="170.0" height="14" rx="3" fill="#3E4E66" />
                <text x="368.0" y="19" fontSize="12" fill="#0B0B0C">
                  203,3
                </text>
                <text x="0" y="53" fontSize="12.5" fill="#0B0B0C">
                  Honorario family office
                </text>
                <rect x="190.0" y="42" width="32.8" height="14" rx="3" fill="#3E4E66" />
                <text x="230.8" y="53" fontSize="12" fill="#0B0B0C">
                  39,2
                </text>
                <text x="0" y="87" fontSize="12.5" fill="#0B0B0C">
                  Retrocesiones de fondos
                </text>
                <rect x="190.0" y="76" width="18.0" height="14" rx="3" fill="#3E4E66" />
                <text x="216.0" y="87" fontSize="12" fill="#0B0B0C">
                  21,5
                </text>
                <text x="0" y="121" fontSize="12.5" fill="#0B0B0C">
                  Comisión de éxito
                </text>
                <rect x="190.0" y="110" width="5.7" height="14" rx="3" fill="#3E4E66" />
                <text x="203.7" y="121" fontSize="12" fill="#0B0B0C">
                  6,8
                </text>
                <line x1="190.0" x2="190.0" y1="2" y2="136" stroke="#BDC1C6" />
              </svg>
              <p className="mini">
                Total devengado 270,8. Margen de 78 puntos base al año. La familia Echeverría entró
                el 3 sep y aún casi no aporta ingresos.
              </p>
            </section>{' '}
            <section className="x-card c7" id="i-rent" aria-labelledby="i-rent-t">
              <div className="x-h">
                <div>
                  <h2 id="i-rent-t">
                    La cartera rinde 0,4 pts sobre su benchmark en lo que va del año.
                  </h2>
                  <div className="x-s">
                    Rentabilidad acumulada, año a la fecha · al cierre de agosto · cartera +6,2 %
                    frente a benchmark +5,8 %
                  </div>
                </div>
                <a className="btn btn-ghost" href="/cliente/carteras">
                  Ver detalle
                </a>
              </div>
              <svg
                viewBox="0 0 520 190"
                width="100%"
                role="img"
                aria-label="Rentabilidad acumulada contra el benchmark, año a la fecha"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <line x1="44" x2="520" y1="153.5" y2="153.5" stroke="#E8EAED" />
                <text x="36" y="157.5" textAnchor="end" fontSize="11" fill="#6B6B70">
                  0 %
                </text>
                <line x1="44" x2="520" y1="111.2" y2="111.2" stroke="#E8EAED" />
                <text x="36" y="115.2" textAnchor="end" fontSize="11" fill="#6B6B70">
                  2 %
                </text>
                <line x1="44" x2="520" y1="69.0" y2="69.0" stroke="#E8EAED" />
                <text x="36" y="73.0" textAnchor="end" fontSize="11" fill="#6B6B70">
                  4 %
                </text>
                <line x1="44" x2="520" y1="26.7" y2="26.7" stroke="#E8EAED" />
                <text x="36" y="30.7" textAnchor="end" fontSize="11" fill="#6B6B70">
                  6 %
                </text>
                <text x="44.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ene
                </text>
                <text x="110.9" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  feb
                </text>
                <text x="177.7" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  mar
                </text>
                <text x="244.6" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  abr
                </text>
                <text x="311.4" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  may
                </text>
                <text x="378.3" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jun
                </text>
                <text x="445.1" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  jul
                </text>
                <text x="512.0" y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                  ago
                </text>
                <polygon
                  points="44.0,164 44.0,123.9 110.9,100.7 177.7,85.9 244.6,102.8 311.4,88.0 378.3,50.0 445.1,28.8 512.0,22.5 512.0,164"
                  fill="var(--accent)"
                  opacity=".10"
                />
                <polyline
                  points="44.0,123.9 110.9,100.7 177.7,85.9 244.6,102.8 311.4,88.0 378.3,50.0 445.1,28.8 512.0,22.5"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <title>Cartera</title>
                </polyline>
                <circle cx="512.0" cy="22.5" r="3.5" fill="var(--accent)" />
                <polyline
                  points="44.0,128.2 110.9,104.9 177.7,90.1 244.6,104.9 311.4,92.2 378.3,56.3 445.1,35.2 512.0,30.9"
                  fill="none"
                  stroke="#8C939A"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                >
                  <title>Benchmark</title>
                </polyline>
                <circle cx="512.0" cy="30.9" r="3.5" fill="#8C939A" />
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--accent)' }} />
                  Cartera
                </span>
                <span>
                  <i style={{ background: 'var(--p-d-ref)' }} />
                  Benchmark
                </span>
              </div>
            </section>{' '}
            <section className="x-card c5" id="i-exp" aria-labelledby="i-exp-t">
              <div className="x-h">
                <div>
                  <h2 id="i-exp-t">
                    El 43 % está en renta fija y 3 carteras están fuera de su política.
                  </h2>
                  <div className="x-s">Exposición por clase de activo · al cierre de agosto</div>
                </div>
                <a className="btn btn-ghost" href="/cliente/carteras">
                  Ver exposición
                </a>
              </div>
              <svg
                viewBox="0 0 520 14"
                width="100%"
                role="img"
                aria-label="Exposición por clase de activo"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <rect x="0.0" y="0" width="168.0" height="14" rx="3" fill="#212E42">
                  <title>RF local: 32,7 %</title>
                </rect>
                <rect x="170.0" y="0" width="51.6" height="14" rx="3" fill="#3E4E66">
                  <title>RF internacional: 10,3 %</title>
                </rect>
                <rect x="223.6" y="0" width="71.8" height="14" rx="3" fill="#5A6B84">
                  <title>RV local: 14,2 %</title>
                </rect>
                <rect x="297.4" y="0" width="125.9" height="14" rx="3" fill="#8393AB">
                  <title>RV internacional: 24,6 %</title>
                </rect>
                <rect x="425.4" y="0" width="46.9" height="14" rx="3" fill="#A9B5C8">
                  <title>Alternativos: 9,4 %</title>
                </rect>
                <rect x="474.2" y="0" width="43.8" height="14" rx="3" fill="#CAD2DD">
                  <title>Caja: 8,8 %</title>
                </rect>
              </svg>
              <ul className="el">
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <span>RF local</span>
                  <b className="num">32,7 %</b>
                </li>
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-2)' }} />
                  <span>RF internacional</span>
                  <b className="num">10,3 %</b>
                </li>
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-3)' }} />
                  <span>RV local</span>
                  <b className="num">14,2 %</b>
                </li>
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-4)' }} />
                  <span>RV internacional</span>
                  <b className="num">24,6 %</b>
                </li>
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-5)' }} />
                  <span>Alternativos</span>
                  <b className="num">9,4 %</b>
                </li>
                <li>
                  <i className="x-dot" style={{ background: 'var(--p-d-6)' }} />
                  <span>Caja</span>
                  <b className="num">8,8 %</b>
                </li>
              </ul>
              <p className="mini">
                <i className="x-dot" style={{ background: 'var(--p-st-err)' }} />
                Mayor desvío: renta variable local +3,1 pts sobre el máximo, Familia Undurraga. 3
                desvíos en total.
              </p>
            </section>{' '}
            <section className="x-card c12" id="i-bk" aria-labelledby="i-bk-t">
              <div className="x-h">
                <div>
                  <h2 id="i-bk-t">
                    Catalina Errázuriz trajo la mayor captación; Ignacio Subercaseaux va bajo la
                    referencia.
                  </h2>
                  <div className="x-s">
                    Desempeño por banquero · 2026 al 21 sep · margen: ingresos anualizados sobre el
                    patrimonio · rentabilidad: TWR de cada cliente ponderado por patrimonio
                  </div>
                </div>
              </div>
              <div className="tw">
                <div
                  className="x-t"
                  style={{
                    '--cols':
                      'minmax(150px,1.6fr) 56px 90px 56px 90px 70px 70px 80px 76px minmax(120px,1.4fr)',
                  }}
                  role="table"
                  aria-label="Desempeño por banquero"
                >
                  <div className="x-th" role="row">
                    <span>Banquero</span>
                    <span className="r">Clientes</span>
                    <span className="r">Patrimonio M CLP</span>
                    <span className="r">Peso</span>
                    <span className="r">Captación neta</span>
                    <span className="r">Ingresos</span>
                    <span className="r">Margen bps</span>
                    <span className="r">TWR</span>
                    <span className="r">Contra ref.</span>
                    <span>Atención</span>
                  </div>
                  <a className="x-tr lnk" role="row" href="/cliente/crm">
                    <span>
                      <i className="av">CE</i>Catalina Errázuriz
                    </span>
                    <span className="r">4</span>
                    <span className="r">17.951,5</span>
                    <span className="r">37,2 %</span>
                    <span className="r">
                      <span className="">+2.165,0</span>
                    </span>
                    <span className="r">72,6</span>
                    <span className="r">56</span>
                    <span className="r">+7,65 %</span>
                    <span className="r">
                      <span className="">+0,85</span>
                    </span>
                    <span>1 fuera de política</span>
                  </a>
                  <a className="x-tr lnk" role="row" href="/cliente/crm">
                    <span>
                      <i className="av">TV</i>Tomás Valdivieso
                    </span>
                    <span className="r">4</span>
                    <span className="r">14.220,1</span>
                    <span className="r">29,5 %</span>
                    <span className="r">
                      <span className="">+110,0</span>
                    </span>
                    <span className="r">46,3</span>
                    <span className="r">45</span>
                    <span className="r">+3,81 %</span>
                    <span className="r">
                      <span className="">+0,67</span>
                    </span>
                    <span>1 ticket abierto</span>
                  </a>
                  <a className="x-tr lnk" role="row" href="/cliente/crm">
                    <span>
                      <i className="av">IS</i>Ignacio Subercaseaux
                    </span>
                    <span className="r">3</span>
                    <span className="r">10.828,0</span>
                    <span className="r">22,5 %</span>
                    <span className="r">
                      <span className="">+428,8</span>
                    </span>
                    <span className="r">61,1</span>
                    <span className="r">78</span>
                    <span className="r">+5,09 %</span>
                    <span className="r">
                      <span className="neg">−2,07</span>
                    </span>
                    <span>1 fuera de política · 1 ticket</span>
                  </a>
                  <a className="x-tr lnk" role="row" href="/cliente/crm">
                    <span>
                      <i className="av">PR</i>Paula Recabarren
                    </span>
                    <span className="r">1</span>
                    <span className="r">5.214,0</span>
                    <span className="r">10,8 %</span>
                    <span className="r">
                      <span className="">+185,0</span>
                    </span>
                    <span className="r">23,4</span>
                    <span className="r">62</span>
                    <span className="r">+7,12 %</span>
                    <span className="r">
                      <span className="">+0,32</span>
                    </span>
                    <span>1 ticket abierto</span>
                  </a>
                  <div className="x-tr tot" role="row">
                    <span>Toda la firma</span>
                    <span className="r">12</span>
                    <span className="r">48.213,6</span>
                    <span className="r">100,0 %</span>
                    <span className="r">+2.888,8</span>
                    <span className="r">203,3</span>
                    <span className="r">58</span>
                    <span className="r">+5,89 %</span>
                    <span className="r">+0,08</span>
                    <span />
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c7" id="i-mv" aria-labelledby="i-mv-t">
              <div className="x-h">
                <div>
                  <h2 id="i-mv-t">
                    La alta de la familia Echeverría explica el 78 % de la captación de septiembre.
                  </h2>
                  <div className="x-s">Movimientos más grandes de septiembre · M CLP</div>
                </div>
                <a className="btn btn-ghost" href="/cliente/movimientos">
                  Ver todos
                </a>
              </div>
              <div className="tw">
                <div
                  className="x-t"
                  style={{ '--cols': '56px minmax(0,1.8fr) minmax(0,1fr) 90px' }}
                  role="table"
                  aria-label="Movimientos más grandes de septiembre"
                >
                  <div className="x-th" role="row">
                    <span>Fecha</span>
                    <span>Cliente y movimiento</span>
                    <span>Banquero</span>
                    <span className="r">Monto M CLP</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>3 sep</span>
                    <span>
                      Familia Echeverría<small>Alta de cliente · aporte inicial</small>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span className="r ">+1.900,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>12 sep</span>
                    <span>
                      Familia Undurraga<small>Aporte · aún sin asignar a la cartera</small>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span className="r ">+500,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>9 sep</span>
                    <span>
                      Familia Aliaga<small>Retiro a cuenta corriente</small>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span className="r neg">−310,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>15 sep</span>
                    <span>
                      Agrícola Nahuelbuta<small>Aporte por venta de un campo</small>
                    </span>
                    <span>Tomás Valdivieso</span>
                    <span className="r ">+200,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>4 sep</span>
                    <span>
                      Familia Rojas<small>Aporte mensual</small>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span className="r ">+120,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>10 sep</span>
                    <span>
                      Inversiones Pehuén<small>Aporte</small>
                    </span>
                    <span>Paula Recabarren</span>
                    <span className="r ">+45,0</span>
                  </div>
                  <div className="x-tr" role="row">
                    <span>17 sep</span>
                    <span>
                      Sucesión Lagos<small>Retiro · pago de impuesto de herencia</small>
                    </span>
                    <span>Tomás Valdivieso</span>
                    <span className="r neg">−25,0</span>
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c5" id="i-w" aria-labelledby="i-w-t">
              <div className="x-h">
                <div>
                  <h2 id="i-w-t">Dos clientes a mirar y una operación que va bajo su meta.</h2>
                  <div className="x-s">Lo que pide una decisión tuya esta semana</div>
                </div>
              </div>
              <ul className="wl">
                <li>
                  <span className="x-pill e">Patrimonio en caída</span>
                  <div>
                    <b>Familia Aliaga</b>
                    <span>
                      Patrimonio −4,8 % en 12 meses y retiro de 310,0 M CLP el 9 sep. Va bajo su
                      referencia y hay un ticket sin responder desde el 19 sep.
                    </span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/crm">
                    Ver
                  </a>
                </li>
                <li>
                  <span className="x-pill e">Fuera de política</span>
                  <div>
                    <b>Familia Undurraga</b>
                    <span>
                      Renta variable 71 % frente a un máximo de 65 % de su perfil. Aporte de 500,0 M
                      CLP del 12 sep aún sin asignar.
                    </span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/crm">
                    Ver
                  </a>
                </li>
                <li>
                  <span className="x-pill w">Bajo la meta</span>
                  <div>
                    <b>Cierre diario de varenne Ops</b>
                    <span>
                      13 de 14 cierres de septiembre salieron antes de las 09:30 (92,9 %, meta 95
                      %). El atraso del 8 sep vino de la cartola de MBI.
                    </span>
                  </div>
                  <a className="btn btn-secondary" href="/cliente/operacion">
                    Ver
                  </a>
                </li>
              </ul>
            </section>
          </div>{' '}
          <section aria-labelledby="i-feed-t" className="feed">
            <div className="x-h">
              <div>
                <h2 id="i-feed-t">Insights de hoy.</h2>
                <div className="x-s">
                  martes 22 sep · carteras al cierre de agosto · según tu alcance · datos de ejemplo
                </div>
              </div>
            </div>
            <div className="fg">
              <section className="fc" aria-label="De tus carteras">
                <div className="fh">
                  <h3>De tus carteras</h3>
                  <span>13 señales</span>
                </div>
                <ul>
                  <li>
                    <div className="fk">
                      <b className="num">−0,9 pts</b>
                      <span className="x-pill o">Bajo benchmark</span>
                    </div>
                    <div className="fb">
                      <b>Familia Aliaga queda 0,9 pts bajo su benchmark en lo que va del año</b>
                      <span>
                        Rinde +5,9 % frente a +6,9 % de su benchmark (mandato crecimiento). El mes
                        más lejano fue abr 2026 (−0,9 pts).
                      </span>
                      <a href="/cliente/carteras">
                        {'Ver rentabilidad '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">20,0 %</b>
                    </div>
                    <div className="fb">
                      <b>Depósito a plazo Banco Estado pesa 20,0 % de Fundación Lirquén</b>
                      <span>
                        Es la mayor posición única de la cartera. Su rentabilidad en lo que va del
                        año fue +2,6 %, así que mueve el resultado de la cartera.
                      </span>
                      <a href="/cliente/posiciones">
                        {'Ver posiciones '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">7,1 %</b>
                      <span className="x-pill o">Fuera de política</span>
                    </div>
                    <div className="fb">
                      <b>
                        Familia Montt: renta fija internacional al 7,1 %, 0,9 pts bajo el mínimo de
                        su política
                      </b>
                      <span>
                        El mandato Balanceado permite entre 8 y 20 % en renta fija internacional. Lo
                        más pesado de la clase es Fondo Deuda…
                      </span>
                      <a href="/cliente/carteras">
                        {'Ver exposición '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                </ul>
              </section>
              <section className="fc" aria-label="Del mercado">
                <div className="fh">
                  <h3>Del mercado</h3>
                  <span>datos de ejemplo</span>
                </div>
                <ul>
                  <li>
                    <div className="fk">
                      <b className="num">+0,3 %</b>
                    </div>
                    <div className="fb">
                      <b>IPC de agosto +0,3 % y TPM sin cambios en 4,50 %</b>
                      <span>
                        La UF reajusta con el IPC hasta el 9 oct, así que los bonos en UF suben su
                        valor en pesos.
                      </span>
                      <a href="/cliente/precios">
                        {'Ver precios '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">$934,18</b>
                    </div>
                    <div className="fb">
                      <b>Dólar observado en $934,18 al 21 sep; el IPSA cae 0,6 % en la semana</b>
                      <span>
                        En tu alcance, 0,4 % está en moneda extranjera y 14,2 % en renta variable
                        local; ambos mueven el resultado.
                      </span>
                      <a href="/cliente/carteras">
                        {'Ver exposición '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">3 días</b>
                    </div>
                    <div className="fb">
                      <b>El viernes 18 fue feriado en Chile y no hay precios locales de ese día</b>
                      <span>
                        La renta fija local repite el precio del jueves 17 hasta el lunes 21. El
                        cierre de septiembre ya lo considera.
                      </span>
                      <a href="/cliente/precios">
                        {'Ver precios '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                </ul>
              </section>
              <section className="fc" aria-label="De la operación">
                <div className="fh">
                  <h3>De la operación</h3>
                  <span>hoy</span>
                </div>
                <ul>
                  <li>
                    <div className="fk">
                      <b className="num">51 de 54</b>
                      <span className="x-pill o">Atrasado</span>
                    </div>
                    <div className="fb">
                      <b>
                        Credicorp y Santander AM entregaron completo; faltan cartolas de BTG Pactual
                        y MBI
                      </b>
                      <span>
                        A las 09:30 llegaron 51 de 54 cartolas del corte del 21 sep. Faltan 2 de BTG
                        Pactual (Familia Echeverría) y 1 de MBI.
                      </span>
                      <a href="/cliente/operacion">
                        {'Ver Operación en vivo '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">5 de 12</b>
                      <span className="x-pill ">En proceso</span>
                    </div>
                    <div className="fb">
                      <b>El cierre de septiembre sigue en curso: 5 de 12 clientes al día</b>
                      <span>
                        Lo cerrado de agosto no cambia. Septiembre se suma a Inicio y a Carteras
                        cuando cierre.
                      </span>
                      <a href="/cliente/operacion">
                        {'Ver el cierre '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="fk">
                      <b className="num">3 días</b>
                      <span className="x-pill o">Atrasado</span>
                    </div>
                    <div className="fb">
                      <b>El precio del FIP CHL Infraestructura llega con 3 días de atraso</b>
                      <span>
                        Pedido SUP-0417: varenne ya lo leyó. Las carteras que lo tienen se
                        recalculan solas cuando llegue el precio.
                      </span>
                      <a href="/cliente/precios">
                        {'Ver precios '}
                        <i aria-hidden="true">›</i>
                      </a>
                    </div>
                  </li>
                </ul>
              </section>
            </div>
          </section>{' '}
          <p className="pg-meta">
            Datos de ejemplo de Pondera con corte al 21 sep 2026 · corrida 2026-09-21-B. Los
            ingresos son devengados, no facturados. varenne prepara; la decisión es tuya.
          </p>
        </div>
      </div>
    </>
  )
}
