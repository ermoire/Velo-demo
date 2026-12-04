// Origen: CRM.dc.html (G3 · Gerencial · CRM (en construcción))
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./CRM.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './CRM.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './CRM.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function CRM(props: any) {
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
              <div className="vk-list" style={{ '--y0': '151px' }}>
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
                  className="vk-r cur"
                  href="/cliente/crm"
                  data-i="3"
                  data-n="4"
                  style={{ '--i': '3' }}
                  aria-current="page"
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
            <b>CRM</b>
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
              <h1>CRM: cada familia, sus personas y lo próximo que hay que hacer.</h1>{' '}
              <div className="pg-meta">
                Módulo en construcción · vista previa con datos ficticios · todavía no está
                conectado a tu operación
              </div>
            </div>
          </div>{' '}
          <div className="wip-b">
            <span className="vx-tag a">En construcción</span>
            <span>
              Esto es una maqueta para conversar el alcance. Nada de lo que ves aquí se guarda ni se
              envía.
            </span>
            <span className="vx-fsp" />
            <a className="vx-ib" href="/cliente/clisolic">
              Cuéntanos qué necesitas
            </a>
          </div>{' '}
          <div className="vx-k">
            <div>
              <span className="l">Prospectos activos</span>
              <span className="v">7</span>
              <span className="s">3 llegaron por referidos</span>
            </div>{' '}
            <div>
              <span className="l">Patrimonio en conversación</span>
              <span className="v">
                6.400,0<small>M CLP</small>
              </span>
              <span className="s">13 % del patrimonio actual</span>
            </div>{' '}
            <div>
              <span className="l">Reuniones esta semana</span>
              <span className="v">5</span>
              <span className="s">2 son revisiones trimestrales</span>
            </div>{' '}
            <div>
              <span className="l">Seguimientos vencidos</span>
              <span className="v vx-warn">2</span>
              <span className="s">el más antiguo, hace 9 días</span>
            </div>
          </div>{' '}
          <section className="vx-s" aria-labelledby="crm-p">
            <div className="vx-sh">
              <div>
                <h2 id="crm-p">
                  Siete prospectos, uno en cierre: Inversiones Calafquén por 2.100,0 M CLP.
                </h2>
                <p>Embudo de prospectos por etapa · M CLP estimados</p>
              </div>
            </div>{' '}
            <div className="wip-cols">
              <div className="wip-col">
                <h3>
                  {'Primer contacto '}
                  <span>3</span>
                </h3>{' '}
                <div className="wip-card">
                  Familia Larraín Vial
                  <small>referida por Familia Rojas · 900,0 · Catalina Errázuriz</small>
                </div>{' '}
                <div className="wip-card">
                  Sociedad Agrícola Ñuble<small>evento de mayo · 450,0 · Tomás Valdivieso</small>
                </div>{' '}
                <div className="wip-card">
                  Familia Ossandón<small>sitio web · 300,0 · sin asignar</small>
                </div>
              </div>{' '}
              <div className="wip-col">
                <h3>
                  {'Diagnóstico '}
                  <span>2</span>
                </h3>{' '}
                <div className="wip-card">
                  Fundación Educacional Maipo
                  <small>espera estados financieros · 1.200,0 · Tomás Valdivieso</small>
                </div>{' '}
                <div className="wip-card">
                  Familia Irarrázaval
                  <small>perfil de riesgo pendiente · 650,0 · Ignacio Subercaseaux</small>
                </div>
              </div>{' '}
              <div className="wip-col">
                <h3>
                  {'Propuesta enviada '}
                  <span>1</span>
                </h3>{' '}
                <div className="wip-card">
                  Familia Zegers<small>enviada el 15 sep · 800,0 · Paula Recabarren</small>
                </div>
              </div>{' '}
              <div className="wip-col">
                <h3>
                  {'Cierre '}
                  <span>1</span>
                </h3>{' '}
                <div className="wip-card">
                  Inversiones Calafquén
                  <small>contrato en revisión legal · 2.100,0 · Catalina Errázuriz</small>
                </div>
              </div>
            </div>
          </section>{' '}
          <div className="vx-2">
            <section className="vx-s" aria-labelledby="crm-a">
              <div className="vx-sh">
                <div>
                  <h2 id="crm-a">
                    Dos seguimientos están vencidos y hay cinco reuniones esta semana.
                  </h2>
                  <p>Próximas actividades con clientes y prospectos</p>
                </div>
              </div>{' '}
              <div className="vk-w" data-vk-w="ux-crm-1">
                <div className="vk-tt" data-vk-for="ux-crm-1" />
                <div
                  className="vx-g"
                  data-vk="ux-crm-1"
                  data-vk-name="Dos seguimientos están vencidos y hay cinco reuniones esta semana."
                  data-vk-h=".vx-r.h"
                  data-vk-r=".vx-r:not(.h):not(.t)"
                  role="table"
                  aria-label="Dos seguimientos están vencidos y hay cinco reuniones esta semana."
                >
                  <div
                    className="vx-r h"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>Fecha</span>
                    <span>Con quién y para qué</span>
                    <span>Banquero</span>
                    <span />
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>13 sep</span>
                    <span>
                      Familia Irarrázaval<small>enviar el cuestionario de perfil de riesgo</small>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span>
                      <span className="vx-tag w">Vencido</span>
                    </span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>18 sep</span>
                    <span>
                      Familia Aliaga
                      <small>llamar por el retiro del 9 sep y el ticket VAL-0205</small>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span>
                      <span className="vx-tag w">Vencido</span>
                    </span>
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>23 sep</span>
                    <span>
                      Familia Rojas<small>revisión trimestral · llevar la cartola del 3T</small>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span />
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>24 sep</span>
                    <span>
                      Familia Undurraga<small>decidir el destino del aporte de 500,0 M CLP</small>
                    </span>
                    <span>Ignacio Subercaseaux</span>
                    <span />
                  </div>{' '}
                  <div
                    className="vx-r"
                    style={{ gridTemplateColumns: '76px minmax(0,2.4fr) minmax(0,1fr) 110px' }}
                  >
                    <span>25 sep</span>
                    <span>
                      Familia Echeverría<small>bienvenida y presentación de la propuesta</small>
                    </span>
                    <span>Catalina Errázuriz</span>
                    <span />
                  </div>
                </div>
              </div>
            </section>{' '}
            <section className="vx-s" aria-labelledby="crm-n">
              <div className="vx-sh">
                <div>
                  <h2 id="crm-n">Lo que tendrá este módulo</h2>
                  <p>Orden propuesto de construcción</p>
                </div>
              </div>{' '}
              <ol className="wip-ul">
                <li>
                  Ficha de la familia: personas, sociedades, apoderados y documentos, junto a su
                  cartola.
                </li>
                <li>Embudo de prospectos con monto estimado, etapa y banquero.</li>
                <li>Agenda, minutas y tareas; Ask varenne redacta la minuta desde tus notas.</li>
                <li>Avisos: cumpleaños, vencimientos de mandatos y documentos por renovar.</li>
              </ol>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
