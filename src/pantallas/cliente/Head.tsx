// Origen: Head.dc.html (H1 · Head o socio · Hoy)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Head.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Head.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Head.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Head(props: any) {
  const dc_ = useDC(Component, props)
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="app dense gnav" style={{ minHeight: '1100px' }}>
        <div className="app-main">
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
                    href="/cliente/head"
                    data-i="0"
                    data-n="1"
                    style={{ '--i': '0' }}
                    aria-current="page"
                  >
                    <span className="vk-l">Inicio</span>
                  </a>
                  <a
                    className="vk-r"
                    href="#aprobaciones"
                    data-i="1"
                    data-n="2"
                    style={{ '--i': '1' }}
                  >
                    <span className="vk-l">Aprobaciones</span>
                    <span className="vk-s">
                      <b>1</b>
                      {' por aprobar'}
                    </span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/carteras"
                    data-i="2"
                    data-n="3"
                    style={{ '--i': '2' }}
                  >
                    <span className="vk-l">Carteras</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/cartola"
                    data-i="3"
                    data-n="4"
                    style={{ '--i': '3' }}
                  >
                    <span className="vk-l">Reporting</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/cubo"
                    data-i="4"
                    data-n="5"
                    style={{ '--i': '4' }}
                  >
                    <span className="vk-l">Cubo</span>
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
              {'Head › '}
              <b>Inicio</b>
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
                  <a className="gr" href="/cliente/head" data-k="pantallas ir a">
                    <b>Inicio</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/carteras" data-k="pantallas ir a">
                    <b>Carteras</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/cartola" data-k="pantallas ir a">
                    <b>Reporting</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/cubo" data-k="pantallas ir a">
                    <b>Cubo</b>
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
                  <a className="gr" href="/cliente/head" data-k="clientes">
                    <b>Familia Rojas</b>
                    <span>Cliente</span>
                  </a>
                  <a className="gr" href="/cliente/head" data-k="clientes">
                    <b>Fundación Lirquén</b>
                    <span>Cliente</span>
                  </a>
                  <a className="gr" href="/cliente/head" data-k="clientes">
                    <b>Familia Aliaga</b>
                    <span>Cliente</span>
                  </a>
                  <a className="gr" href="/cliente/head" data-k="clientes">
                    <b>Familia Undurraga</b>
                    <span>Cliente</span>
                  </a>
                  <a className="gr" href="/cliente/head" data-k="clientes">
                    <b>Inversiones Pehuén</b>
                    <span>Cliente</span>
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
                    aria-label="Aprobaciones, 1 por aprobar"
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="10" cy="10" r="6.5" />
                      <path d="M7.2 10l2 2 3.6-4" />
                    </svg>
                    <span className="gb">1</span>
                  </button>
                  <div className="gp gp-R gp-w" role="menu">
                    <span className="gp-h">
                      <b>Aprobaciones</b>
                      <em>1 por aprobar</em>
                    </span>
                    <div className="gp-list">
                      <span className="gp-s">
                        <b>Cierre de agosto · Familia Rojas</b>
                        <span>Espera tu firma · lo preparó MV el 21 sep</span>
                      </span>
                    </div>
                    <a className="gp-cta" role="menuitem" href="#aprobaciones">
                      Abrir aprobaciones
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
                  aria-label="JP · Socio · menú de tu cuenta"
                >
                  <span className="gm">JP</span>
                </button>
                <div className="gp gp-R" role="menu">
                  <div className="gp-top">
                    <span className="gp-h">
                      <b>JP · Socio</b>
                    </span>
                    <span className="gp-d">Sesión de ejemplo.</span>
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
                    <button
                      className="gp-s gp-out"
                      type="button"
                      role="menuitem"
                      data-vk-logout="1"
                    >
                      <b>Cerrar sesión</b>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>{' '}
          <div className="content" style={{ gap: '20px' }}>
            <div className="page-head" style={{ alignItems: 'center' }}>
              <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
                <h1
                  style={{
                    margin: '0',
                    font: '400 24px/1.33 var(--font-sans)',
                    letterSpacing: '-0.24px',
                  }}
                >
                  El AUM creció 1,8 % en septiembre: 1,1 % es captación y 0,7 % es mercado. Dos
                  clientes a mirar.
                </h1>{' '}
                <div style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}>
                  Corte 21 sep 2026 · cierre de ago publicado · corrida 2026-09-21-B · moneda base
                  CLP · datos de ejemplo
                </div>
              </div>{' '}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="select-pill" type="button">
                  CLP
                </button>{' '}
                <button
                  data-vk-pgx="1"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  className="btn btn-secondary"
                  type="button"
                >
                  Exportar
                </button>
              </div>
            </div>{' '}
            <section
              id="aprobaciones"
              className="panel"
              style={{
                padding: '16px 20px',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto',
                gap: '16px',
                alignItems: 'center',
                background: 'var(--surface-1)',
                border: '0',
              }}
              aria-label="Esperan tu firma"
            >
              <span className="chip c-wait">Espera tu firma</span>{' '}
              <div style={{ display: 'grid', gap: '2px', minWidth: '0' }}>
                <span style={{ font: '500 14px/1.3 var(--font-sans)' }}>
                  Publicar el cierre de agosto de la familia Rojas · 9.519,4 M CLP · TWR +2,25 %
                </span>{' '}
                <span style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}>
                  Preparó MV el 21 sep 16:10 · 5 cuentas conciliadas · 0 diferencias · 4,4 M por
                  confirmar en fila propia
                </span>
              </div>{' '}
              <div style={{ display: 'flex', gap: '8px' }}>
                <a className="btn btn-secondary" href="/cliente/cartola">
                  Ver el cierre
                </a>
                <button className="btn btn-accent" type="button">
                  Aprobar y publicar
                </button>
              </div>
            </section>{' '}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
                gap: '24px',
                alignItems: 'start',
              }}
            >
              <div style={{ display: 'grid', gap: '20px' }}>
                <section
                  className="panel"
                  style={{ padding: '20px', display: 'grid', gap: '12px' }}
                  aria-labelledby="t-aum"
                >
                  <div className="hd">
                    <h2 id="t-aum">
                      El AUM pasó de 42,1 a 48,2 M M CLP en doce meses; el 62 % del crecimiento fue
                      captación.
                    </h2>
                    <span>oct 2025 a sep 2026 · M M CLP · dato de ejemplo</span>
                  </div>{' '}
                  <svg
                    className="ch"
                    viewBox="0 0 760 240"
                    role="img"
                    aria-label="AUM consolidado por mes y su apertura en captación y mercado"
                    style={{ width: '100%', height: 'auto' }}
                  >
                    <line className="grid" x1="40" y1="20" x2="740" y2="20" />
                    <line className="grid" x1="40" y1="60" x2="740" y2="60" />
                    <line className="grid" x1="40" y1="100" x2="740" y2="100" />
                    <line className="grid" x1="40" y1="140" x2="740" y2="140" />
                    <text x="0" y="24">
                      48
                    </text>
                    <text x="0" y="64">
                      46
                    </text>
                    <text x="0" y="104">
                      44
                    </text>
                    <text x="0" y="144">
                      42
                    </text>
                    <path
                      className="area"
                      d="M60 138 L120 124 L180 102 L240 96 L300 82 L360 74 L420 78 L480 60 L540 48 L600 40 L660 32 L720 16 L720 140 L60 140 Z"
                    />
                    <path
                      className="focus"
                      d="M60 138 L120 124 L180 102 L240 96 L300 82 L360 74 L420 78 L480 60 L540 48 L600 40 L660 32 L720 16"
                    />
                    <circle cx="720" cy="16" r="4" style={{ fill: 'var(--accent)' }} />
                    <text className="v" x="690" y="10">
                      48.213,6
                    </text>
                    <line
                      className="grid"
                      x1="40"
                      y1="200"
                      x2="740"
                      y2="200"
                      style={{ stroke: 'var(--line-2)' }}
                    />
                    <rect className="b1" x="50" y="190" width="9" height="10" rx="2" />
                    <rect className="b2" x="61" y="194" width="9" height="6" rx="2" />
                    <rect className="b1" x="110" y="186" width="9" height="14" rx="2" />
                    <rect className="b2" x="121" y="192" width="9" height="8" rx="2" />
                    <rect className="b1" x="170" y="180" width="9" height="20" rx="2" />
                    <rect className="b2" x="181" y="188" width="9" height="12" rx="2" />
                    <rect className="b1" x="230" y="194" width="9" height="6" rx="2" />
                    <rect className="b2" x="241" y="192" width="9" height="8" rx="2" />
                    <rect className="b1" x="290" y="184" width="9" height="16" rx="2" />
                    <rect className="b2" x="301" y="190" width="9" height="10" rx="2" />
                    <rect className="b1" x="350" y="188" width="9" height="12" rx="2" />
                    <rect className="b2" x="361" y="194" width="9" height="6" rx="2" />
                    <rect className="b1" x="410" y="196" width="9" height="4" rx="2" />
                    <rect className="neg" x="421" y="200" width="9" height="10" rx="2" />
                    <rect className="b1" x="470" y="182" width="9" height="18" rx="2" />
                    <rect className="b2" x="481" y="190" width="9" height="10" rx="2" />
                    <rect className="b1" x="530" y="186" width="9" height="14" rx="2" />
                    <rect className="b2" x="541" y="192" width="9" height="8" rx="2" />
                    <rect className="b1" x="590" y="190" width="9" height="10" rx="2" />
                    <rect className="b2" x="601" y="194" width="9" height="6" rx="2" />
                    <rect className="b1" x="650" y="192" width="9" height="8" rx="2" />
                    <rect className="b2" x="661" y="196" width="9" height="4" rx="2" />
                    <rect className="b1" x="710" y="180" width="9" height="20" rx="2" />
                    <rect className="b2" x="721" y="188" width="9" height="12" rx="2" />
                    <text x="52" y="228">
                      oct
                    </text>
                    <text x="112" y="228">
                      nov
                    </text>
                    <text x="172" y="228">
                      dic
                    </text>
                    <text x="232" y="228">
                      ene
                    </text>
                    <text x="292" y="228">
                      feb
                    </text>
                    <text x="352" y="228">
                      mar
                    </text>
                    <text x="412" y="228">
                      abr
                    </text>
                    <text x="472" y="228">
                      may
                    </text>
                    <text x="532" y="228">
                      jun
                    </text>
                    <text x="592" y="228">
                      jul
                    </text>
                    <text x="652" y="228">
                      ago
                    </text>
                    <text x="712" y="228">
                      sep
                    </text>
                  </svg>{' '}
                  <div
                    style={{
                      display: 'flex',
                      gap: '20px',
                      font: '400 12px/1.33 var(--font-sans)',
                      color: 'var(--fg-muted)',
                    }}
                  >
                    <span>
                      <span className="pc-dot" style={{ background: 'var(--accent)' }} />
                      Aportes netos (captación)
                    </span>
                    <span>
                      <span className="pc-dot" style={{ background: 'var(--chart-gray-2)' }} />
                      Efecto de mercado
                    </span>
                    <span>
                      <span className="pc-dot err" />
                      Negativo
                    </span>
                    <span style={{ marginLeft: 'auto' }}>
                      sep: +0,55 captación · +0,33 mercado · −0,02 retiros netos
                    </span>
                  </div>
                </section>{' '}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <section
                    className="panel"
                    style={{ padding: '20px', display: 'grid', gap: '12px' }}
                    aria-labelledby="t-rent"
                  >
                    <div className="hd">
                      <h2 id="t-rent">Dos de tres perfiles superan su referencia en septiembre.</h2>
                    </div>{' '}
                    <div className="vk-w" data-vk-w="ux-head-1">
                      <div className="vk-tt" data-vk-for="ux-head-1" />
                      <div
                        className="vxt"
                        style={{ '--n': '5' }}
                        data-vk="ux-head-1"
                        data-vk-name="Dos de tres perfiles superan su referencia en septiembre."
                        data-vk-h=".vxt-h"
                        data-vk-r=".vxt-r:not(.vxt-h):not(.vxt-t)"
                        role="table"
                        aria-label="Dos de tres perfiles superan su referencia en septiembre."
                      >
                        <div className="vxt-r vxt-h" role="row">
                          <span role="columnheader">Perfil</span>
                          <span role="columnheader" className="n">
                            TWR sep
                          </span>
                          <span role="columnheader" className="n">
                            Referencia
                          </span>
                          <span role="columnheader" className="n">
                            Brecha, pts
                          </span>
                          <span role="columnheader" className="n">
                            AUM, M CLP
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Conservador</span>
                          <span role="cell" className="n">
                            +0,41 %
                          </span>
                          <span role="cell" className="n">
                            +0,38 %
                          </span>
                          <span role="cell" className="n">
                            +0,03
                          </span>
                          <span role="cell" className="n">
                            14.620,1
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            +0,92 %
                          </span>
                          <span role="cell" className="n">
                            +0,74 %
                          </span>
                          <span role="cell" className="n">
                            +0,18
                          </span>
                          <span role="cell" className="n">
                            22.811,4
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Agresivo</span>
                          <span role="cell" className="n">
                            +1,48 %
                          </span>
                          <span role="cell" className="n">
                            +1,61 %
                          </span>
                          <span role="cell" className="n" style={{ color: 'var(--err)' }}>
                            −0,13
                          </span>
                          <span role="cell" className="n">
                            10.782,1
                          </span>
                        </div>
                        <div className="vxt-r vxt-t" role="row">
                          <span role="cell">Consolidado</span>
                          <span role="cell" className="n">
                            +0,92 %
                          </span>
                          <span role="cell" className="n">
                            +0,74 %
                          </span>
                          <span role="cell" className="n">
                            +0,18
                          </span>
                          <span role="cell" className="n">
                            48.213,6
                          </span>
                        </div>
                      </div>
                    </div>{' '}
                    <span
                      style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                    >
                      Referencias por perfil según la política de la firma · sobre flujo consolidado
                      · dato de ejemplo
                    </span>
                  </section>{' '}
                  <section
                    className="panel"
                    style={{ padding: '20px', display: 'grid', gap: '12px' }}
                    aria-labelledby="t-comp"
                  >
                    <div className="hd">
                      <h2 id="t-comp">
                        La renta fija pesa 51 % y Chile concentra el 68 % del AUM.
                      </h2>
                    </div>{' '}
                    <div style={{ display: 'grid', gap: '14px' }}>
                      <div>
                        <div
                          style={{
                            font: '500 12px/1.33 var(--font-sans)',
                            color: 'var(--fg-muted)',
                            marginBottom: '6px',
                          }}
                        >
                          Por clase de activo
                        </div>
                        <div className="alloc">
                          <div style={{ '--w': '51' }}>
                            <span className="lbl">
                              {'Renta fija '}
                              <b>51 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--accent)' }} />
                          </div>
                          <div style={{ '--w': '31' }}>
                            <span className="lbl">
                              {'Renta variable '}
                              <b>31 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-1)' }} />
                          </div>
                          <div style={{ '--w': '12' }}>
                            <span className="lbl">
                              {'Alternativos '}
                              <b>12 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-2)' }} />
                          </div>
                          <div style={{ '--w': '6' }} className="small">
                            <span className="lbl">
                              {'Caja '}
                              <b>6 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-3)' }} />
                          </div>
                        </div>
                      </div>{' '}
                      <div>
                        <div
                          style={{
                            font: '500 12px/1.33 var(--font-sans)',
                            color: 'var(--fg-muted)',
                            marginBottom: '6px',
                          }}
                        >
                          Por moneda
                        </div>
                        <div className="alloc">
                          <div style={{ '--w': '68' }}>
                            <span className="lbl">
                              {'CLP y UF '}
                              <b>68 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--accent)' }} />
                          </div>
                          <div style={{ '--w': '29' }}>
                            <span className="lbl">
                              {'USD '}
                              <b>29 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-1)' }} />
                          </div>
                          <div style={{ '--w': '3' }} className="small">
                            <span className="lbl">
                              {'Otras '}
                              <b>3 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-3)' }} />
                          </div>
                        </div>
                      </div>{' '}
                      <div>
                        <div
                          style={{
                            font: '500 12px/1.33 var(--font-sans)',
                            color: 'var(--fg-muted)',
                            marginBottom: '6px',
                          }}
                        >
                          Por custodio
                        </div>
                        <div className="alloc">
                          <div style={{ '--w': '44' }}>
                            <span className="lbl">
                              {'BTG '}
                              <b>44 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--accent)' }} />
                          </div>
                          <div style={{ '--w': '33' }}>
                            <span className="lbl">
                              {'Credicorp '}
                              <b>33 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-1)' }} />
                          </div>
                          <div style={{ '--w': '18' }}>
                            <span className="lbl">
                              {'MBI '}
                              <b>18 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-2)' }} />
                          </div>
                          <div style={{ '--w': '5' }} className="small">
                            <span className="lbl">
                              {'Otros '}
                              <b>5 %</b>
                            </span>
                            <span className="bar" style={{ '--c': 'var(--chart-gray-3)' }} />
                          </div>
                        </div>
                      </div>{' '}
                      <span className="alloc-note">
                        Caja 6 %, otras monedas 3 % y otros custodios 5 % se nombran aquí por su
                        tamaño.
                      </span>
                    </div>
                  </section>
                </div>{' '}
                <section
                  className="panel"
                  style={{ padding: '20px', display: 'grid', gap: '12px' }}
                  aria-labelledby="t-cli"
                >
                  <div className="hd">
                    <h2 id="t-cli">
                      Los 10 mayores clientes pesan 78 % del AUM. Una alta y ninguna baja en
                      septiembre.
                    </h2>
                    <span>12 clientes activos</span>
                  </div>{' '}
                  <div className="tbl-scroll" style={{ '--tbl-h': '240px' }}>
                    <div className="vk-w" data-vk-w="ux-head-2">
                      <div className="vk-tt" data-vk-for="ux-head-2" />
                      <div
                        className="vxt"
                        style={{ '--n': '7' }}
                        data-vk="ux-head-2"
                        data-vk-name="Los 10 mayores clientes pesan 78 % del AUM. Una alta y ninguna baja en septiembr"
                        data-vk-h=".vxt-h"
                        data-vk-r=".vxt-r:not(.vxt-h):not(.vxt-t)"
                        role="table"
                        aria-label="Los 10 mayores clientes pesan 78 % del AUM. Una alta y ninguna baja en septiembr"
                      >
                        <div className="vxt-r vxt-h" role="row">
                          <span role="columnheader">Cliente</span>
                          <span role="columnheader">Perfil</span>
                          <span role="columnheader" className="n">
                            AUM, M CLP
                          </span>
                          <span role="columnheader" className="n">
                            Peso
                          </span>
                          <span role="columnheader" className="n">
                            Var. 12 m
                          </span>
                          <span role="columnheader" className="n">
                            Aportes netos sep
                          </span>
                          <span role="columnheader">Cierre sep</span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Rojas</span>
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            9.519,4
                          </span>
                          <span role="cell" className="n">
                            19,7 %
                          </span>
                          <span role="cell" className="n">
                            +6,2 %
                          </span>
                          <span role="cell" className="n">
                            +120,0
                          </span>
                          <span role="cell">
                            <span className="chip c-stale">Precio desfasado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Fundación Lirquén</span>
                          <span role="cell">Conservador</span>
                          <span role="cell" className="n">
                            7.102,8
                          </span>
                          <span role="cell" className="n">
                            14,7 %
                          </span>
                          <span role="cell" className="n">
                            +3,1 %
                          </span>
                          <span role="cell" className="n">
                            0,0
                          </span>
                          <span role="cell">
                            <span className="chip chip-err">Con diferencias</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Aliaga</span>
                          <span role="cell">Agresivo</span>
                          <span role="cell" className="n">
                            6.480,2
                          </span>
                          <span role="cell" className="n">
                            13,4 %
                          </span>
                          <span role="cell" className="n" style={{ color: 'var(--err)' }}>
                            −4,8 %
                          </span>
                          <span role="cell" className="n" style={{ color: 'var(--err)' }}>
                            −310,0
                          </span>
                          <span role="cell">
                            <span className="chip c-wait">Esperan respuesta</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Inversiones Pehuén</span>
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            5.214,0
                          </span>
                          <span role="cell" className="n">
                            10,8 %
                          </span>
                          <span role="cell" className="n">
                            +2,4 %
                          </span>
                          <span role="cell" className="n">
                            +45,0
                          </span>
                          <span role="cell">
                            <span className="chip c-resp">Sigue descuadrado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Bravo Contreras</span>
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            3.890,6
                          </span>
                          <span role="cell" className="n">
                            8,1 %
                          </span>
                          <span role="cell" className="n">
                            +1,9 %
                          </span>
                          <span role="cell" className="n">
                            0,0
                          </span>
                          <span role="cell">
                            <span className="chip c-stale">Precio desfasado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Agrícola Nahuelbuta</span>
                          <span role="cell">Conservador</span>
                          <span role="cell" className="n">
                            3.412,3
                          </span>
                          <span role="cell" className="n">
                            7,1 %
                          </span>
                          <span role="cell" className="n">
                            +0,8 %
                          </span>
                          <span role="cell" className="n">
                            +200,0
                          </span>
                          <span role="cell">
                            <span className="chip c-proc">En proceso</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Undurraga</span>
                          <span role="cell">Agresivo</span>
                          <span role="cell" className="n">
                            2.980,0
                          </span>
                          <span role="cell" className="n">
                            6,2 %
                          </span>
                          <span role="cell" className="n">
                            +9,4 %
                          </span>
                          <span role="cell" className="n">
                            +500,0
                          </span>
                          <span role="cell">
                            <span className="chip c-proc">En proceso</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Montt</span>
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            2.641,5
                          </span>
                          <span role="cell" className="n">
                            5,5 %
                          </span>
                          <span role="cell" className="n">
                            +2,0 %
                          </span>
                          <span role="cell" className="n">
                            0,0
                          </span>
                          <span role="cell">
                            <span className="chip c-ok">Conciliado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Sucesión Lagos</span>
                          <span role="cell">Conservador</span>
                          <span role="cell" className="n">
                            1.985,0
                          </span>
                          <span role="cell" className="n">
                            4,1 %
                          </span>
                          <span role="cell" className="n" style={{ color: 'var(--err)' }}>
                            −1,1 %
                          </span>
                          <span role="cell" className="n" style={{ color: 'var(--err)' }}>
                            −25,0
                          </span>
                          <span role="cell">
                            <span className="chip c-ok">Conciliado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Fundación Río Claro</span>
                          <span role="cell">Conservador</span>
                          <span role="cell" className="n">
                            1.720,0
                          </span>
                          <span role="cell" className="n">
                            3,6 %
                          </span>
                          <span role="cell" className="n">
                            +1,2 %
                          </span>
                          <span role="cell" className="n">
                            0,0
                          </span>
                          <span role="cell">
                            <span className="chip c-ok">Conciliado</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Familia Echeverría · alta sep</span>
                          <span role="cell">Moderado</span>
                          <span role="cell" className="n">
                            1.900,0
                          </span>
                          <span role="cell" className="n">
                            3,9 %
                          </span>
                          <span role="cell" className="n">
                            —
                          </span>
                          <span role="cell" className="n">
                            +1.900,0
                          </span>
                          <span role="cell">
                            <span className="chip">Pendiente</span>
                          </span>
                        </div>
                        <div className="vxt-r" role="row">
                          <span role="cell">Inmobiliaria Cuncumén</span>
                          <span role="cell">Agresivo</span>
                          <span role="cell" className="n">
                            1.367,8
                          </span>
                          <span role="cell" className="n">
                            2,8 %
                          </span>
                          <span role="cell" className="n">
                            +0,4 %
                          </span>
                          <span role="cell" className="n">
                            0,0
                          </span>
                          <span role="cell">
                            <span className="chip">Pendiente</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>{' '}
              <div style={{ display: 'grid', gap: '20px' }}>
                <section
                  className="panel"
                  style={{ padding: '20px', display: 'grid', gap: '4px' }}
                  aria-labelledby="t-watch"
                >
                  <div className="hd" style={{ marginBottom: '8px' }}>
                    <h2 id="t-watch">Clientes a mirar</h2>
                    <span>2</span>
                  </div>{' '}
                  <a className="watch" href="#cliente-aliaga">
                    <span className="t">
                      <span>Familia Aliaga</span>
                      <span className="chip chip-err">AUM en caída</span>
                    </span>
                    <span className="c">
                      −4,8 % en 12 meses y retiro de 310 M CLP en sep. Hay una pregunta de varenne
                      sin responder desde el 19 sep.
                    </span>
                  </a>{' '}
                  <a className="watch" href="#cliente-undurraga" style={{ borderBottom: '0' }}>
                    <span className="t">
                      <span>Familia Undurraga</span>
                      <span className="chip c-dif">Fuera de perfil</span>
                    </span>
                    <span className="c">
                      Renta variable 71 % frente a un máximo de 65 % del perfil agresivo. Aporte de
                      500 M CLP el 12 sep aún sin asignar.
                    </span>
                  </a>
                </section>{' '}
                <section
                  className="panel"
                  style={{ padding: '20px', display: 'grid', gap: '4px' }}
                  aria-labelledby="t-op"
                >
                  <div className="hd" style={{ marginBottom: '8px' }}>
                    <h2 id="t-op">Operación</h2>
                    <a
                      href="/cliente/main"
                      style={{ font: '500 14px/1.43 var(--font-sans)', textDecoration: 'none' }}
                    >
                      Ver el detalle
                    </a>
                  </div>{' '}
                  <div className="oprow">
                    <span>Cumplimiento del servicio, sep</span>
                    <span className="n">94 % a tiempo</span>
                    <span
                      style={{
                        gridColumn: '1 / -1',
                        font: '400 12px/1.33 var(--font-sans)',
                        color: 'var(--fg-muted)',
                        marginTop: '-6px',
                      }}
                    >
                      2 cartolas tarde: Fundación Lirquén, Familia Aliaga · meta 95 %
                    </span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-ok" />
                      Conciliados
                    </span>
                    <span className="n">3</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-stale" />
                      Conciliados con precio desfasado
                    </span>
                    <span className="n">2</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-proc" />
                      En proceso
                    </span>
                    <span className="n">2</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-wait" />
                      Esperan respuesta
                    </span>
                    <span className="n">1</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-resp" />
                      Respondida · sigue descuadrado
                    </span>
                    <span className="n">1</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-err" />
                      Con diferencias
                    </span>
                    <span className="n">1</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>
                      <span className="pc-dot o-pend" />
                      Pendientes · sin cartola
                    </span>
                    <span className="n">2</span>
                  </div>{' '}
                  <div className="oprow">
                    <span>Excepciones escaladas o vencidas</span>
                    <span className="n">1</span>
                  </div>{' '}
                  <div className="oprow" style={{ borderBottom: '0' }}>
                    <span>Mensajes de clientes sin respuesta más de 2 días</span>
                    <span className="n">1</span>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
