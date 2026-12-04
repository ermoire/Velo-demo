// Origen: Propuestas.dc.html (G4 · Gerencial · Propuestas (en construcción))
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Propuestas.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Propuestas.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Propuestas.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Propuestas(props: any) {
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
              <div className="vk-list" style={{ '--y0': '193px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a
                  className="vk-r"
                  href="/cliente/insights"
                  data-i="0"
                  data-n="1"
                  style={{ '--i': '0' }}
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
                  className="vk-r cur"
                  href="/cliente/propuestas"
                  data-i="4"
                  data-n="5"
                  style={{ '--i': '4' }}
                  aria-current="page"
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
            <b>Propuestas</b>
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
        <div className="pg">
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>
                Propuestas: de un perfil y un monto a una propuesta de inversión lista para enviar.
              </h1>{' '}
              <div className="pg-meta">
                Módulo en construcción · vista previa con datos ficticios · las cifras esperadas no
                vienen del motor
              </div>
            </div>
          </div>{' '}
          <div className="wip-b">
            <span className="vx-tag a">En construcción</span>
            <span>
              Esto es una maqueta para conversar el alcance. Ninguna propuesta de esta pantalla es
              real.
            </span>
            <span className="vx-fsp" />
            <a className="vx-ib" href="/cliente/clisolic">
              Cuéntanos qué necesitas
            </a>
          </div>{' '}
          <section className="vx-s" aria-labelledby="pr-l">
            <div className="vx-sh">
              <div>
                <h2 id="pr-l">
                  Cuatro propuestas en curso por 5.300,0 M CLP; una espera respuesta hace una
                  semana.
                </h2>
                <p>Propuestas por estado · M CLP</p>
              </div>
            </div>{' '}
            <div className="vk-w" data-vk-w="ux-propuestas-1">
              <div className="vk-tt" data-vk-for="ux-propuestas-1" />
              <div className="vx-ox">
                <div
                  className="vx-g"
                  style={{ minWidth: '820px' }}
                  data-vk="ux-propuestas-1"
                  data-vk-name="Cuatro propuestas en curso por 5.300,0 M CLP; una espera respuesta hace una sema"
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label="Cuatro propuestas en curso por 5.300,0 M CLP; una espera respuesta hace una sema"
                >
                  <div
                    className="vx-r h"
                    style={{ gridTemplateColumns: 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr' }}
                  >
                    <span>Familia o prospecto</span>
                    <span>Perfil</span>
                    <span className="n">Monto</span>
                    <span>Estado</span>
                    <span>Banquero</span>
                    <span>Actualizada</span>
                  </div>{' '}
                  <div
                    className="vx-r on"
                    style={{ gridTemplateColumns: 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr' }}
                  >
                    <span>
                      Familia Echeverría<small>cliente nuevo · aporte inicial sin invertir</small>
                    </span>
                    <span>Moderado</span>
                    <span className="n">1.900,0</span>
                    <span>
                      <span className="vx-tag">Borrador</span>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span>21 sep</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr' }}
                  >
                    <span>
                      Familia Zegers<small>prospecto</small>
                    </span>
                    <span>Conservador</span>
                    <span className="n">800,0</span>
                    <span>
                      <span className="vx-tag w">Enviada hace 7 días</span>
                    </span>
                    <span>Paula Recabarren</span>
                    <span>15 sep</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr' }}
                  >
                    <span>
                      Familia Undurraga<small>rebalanceo · renta variable sobre su máximo</small>
                    </span>
                    <span>Agresivo</span>
                    <span className="n">500,0</span>
                    <span>
                      <span className="vx-tag">Borrador</span>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span>19 sep</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr' }}
                  >
                    <span>
                      Inversiones Calafquén<small>prospecto · en cierre</small>
                    </span>
                    <span>Moderado</span>
                    <span className="n">2.100,0</span>
                    <span>
                      <span className="vx-tag a">Aceptada</span>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span>17 sep</span>
                  </div>
                </div>
              </div>
            </div>
          </section>{' '}
          <div className="vx-2">
            <section className="vx-s" aria-labelledby="pr-c">
              <div className="vx-sh">
                <div>
                  <h2 id="pr-c">
                    Familia Echeverría: de 100 % en caja a una cartera moderada en tres pasos.
                  </h2>
                  <p>
                    Propuesta en borrador · 1.900,0 M CLP · % del patrimonio · hoy en gris claro,
                    propuesta en oscuro
                  </p>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="ux-propuestas-2">
                <div className="vk-tt" data-vk-for="ux-propuestas-2" />
                <div
                  className="vx-g"
                  data-vk="ux-propuestas-2"
                  data-vk-name="Familia Echeverría: de 100 % en caja a una cartera moderada en tres pasos."
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label="Familia Echeverría: de 100 % en caja a una cartera moderada en tres pasos."
                >
                  <div
                    className="vx-r h"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px',
                    }}
                  >
                    <span>Clase de activo</span>
                    <span />
                    <span className="n">Hoy</span>
                    <span className="n">Propuesta</span>
                    <span className="n">Monto</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px',
                    }}
                  >
                    <span>Renta fija</span>
                    <span className="vx-bar">
                      <i style={{ width: '50%' }} />
                    </span>
                    <span className="n">0 %</span>
                    <span className="n">50 %</span>
                    <span className="n">950,0</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px',
                    }}
                  >
                    <span>Renta variable</span>
                    <span className="vx-bar">
                      <i style={{ width: '32%' }} />
                    </span>
                    <span className="n">0 %</span>
                    <span className="n">32 %</span>
                    <span className="n">608,0</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px',
                    }}
                  >
                    <span>Alternativos</span>
                    <span className="vx-bar">
                      <i style={{ width: '12%' }} />
                    </span>
                    <span className="n">0 %</span>
                    <span className="n">12 %</span>
                    <span className="n">228,0</span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{
                      gridTemplateColumns: 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px',
                    }}
                  >
                    <span>Caja</span>
                    <span className="vx-bar">
                      <i className="q" style={{ width: '100%' }} />
                      <i style={{ width: '6%' }} />
                    </span>
                    <span className="n">100 %</span>
                    <span className="n">6 %</span>
                    <span className="n">114,0</span>
                  </div>
                </div>
              </div>{' '}
              <div className="vx-k">
                <div>
                  <span className="l">Rentabilidad esperada</span>
                  <span className="v">UF + 3,4 %</span>
                  <span className="s">supuesto ficticio de la maqueta</span>
                </div>{' '}
                <div>
                  <span className="l">Volatilidad esperada</span>
                  <span className="v">6,8 %</span>
                  <span className="s">anual</span>
                </div>{' '}
                <div>
                  <span className="l">Costo total</span>
                  <span className="v">0,94 %</span>
                  <span className="s">comisión 0,62 % más fondos 0,32 %</span>
                </div>
              </div>
            </section>{' '}
            <section className="vx-s" aria-labelledby="pr-n">
              <div className="vx-sh">
                <div>
                  <h2 id="pr-n">Lo que tendrá este módulo</h2>
                  <p>Orden propuesto de construcción</p>
                </div>
              </div>{' '}
              <ol className="wip-ul">
                <li>Carteras modelo por perfil, con las franjas de la política de la firma.</li>
                <li>
                  Propuesta para un cliente: su cartera de hoy frente a la propuesta, con costos e
                  impuestos.
                </li>
                <li>
                  Documento para enviar, con la marca de la firma, y registro de la aceptación.
                </li>
                <li>
                  Al aceptarse, las órdenes pasan a operación y la propuesta queda ligada a la
                  cartola.
                </li>
              </ol>{' '}
              <p className="vx-note">
                Ask varenne podrá armar el borrador desde una frase: «propuesta moderada para
                Echeverría, 1.900 millones, sin alternativos ilíquidos».
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
