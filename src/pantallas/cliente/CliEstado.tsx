// Origen: CliEstado.dc.html (O9 · Ops · Estado del servicio)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./CliEstado.logica.ts
import { useDC } from '@/comp/dc'
import {
  RESPUESTAS_PREGUNTAS,
  SEGUIMIENTO_SOLICITUDES,
  TICKETS,
  useAhora,
  useMapa,
} from '@/comp/sesion'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import Component from './CliEstado.logica'
import { CORTE, FIRMA } from '@/datos/vistas'
import { fecha } from '@/varenne/formato'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './CliEstado.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function CliEstado(props: any) {
  // Preguntas respondidas y solicitudes de la sesión (mismas claves que CliValidar, Mensajes y Mis solicitudes).
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const tickets = useMapa(TICKETS)
  const seguimiento = useMapa(SEGUIMIENTO_SOLICITUDES)
  const ahora = useAhora()
  const dc_ = useDC(Component, { ...props, respuestas, tickets, seguimiento, ahora })
  const { meta, pend, slaRows, team, tiles } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
        <div className="gbar">
          <div className="gb-l">
            <MenuCliente />
          </div>
          <MigasCliente />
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
                <PaletaPantallas />
                <ResultadosBusqueda />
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
              <MenuPendientes />
            </div>
            <MenuCuenta />
          </div>
        </div>{' '}
        <div className="pg">
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ minWidth: '0' }}>
              <h1>Estado del servicio</h1>{' '}
              <p className="tk-sub">
                {`Cómo va varenne con tus solicitudes y tu cierre. Las preguntas salen de la cola de ${FIRMA} al corte ${fecha(CORTE)}; los plazos por prioridad son referencia interna.`}
              </p>
            </div>
          </div>{' '}
          <div className="eq-sum" role="group" aria-label="Indicadores del servicio">
            {(tiles ?? []).map((t: any, i82: number) => (
              <div key={i82} className="eq-t">
                <span className="k">
                  <i className={`sq ${t?.sq ?? ''}`} />
                  {t?.name}
                </span>
                <span className="v">{t?.v}</span>
                <span className="s">{t?.sub}</span>
              </div>
            ))}
          </div>{' '}
          <div className="eq-two">
            <div style={{ display: 'grid', gap: '28px', minWidth: '0' }}>
              <div className="cl-sec">
                <h2>Plazos por prioridad</h2>{' '}
                <div className="vk-w" data-vk-w="cli-sla">
                  <div className="vk-tt" data-vk-for="cli-sla" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols': '104px minmax(220px,1.7fr) 104px 92px 76px 76px 150px',
                      '--w': '860px',
                    }}
                    role="table"
                    aria-label="Cumplimiento de plazos por prioridad, últimos 30 días"
                    data-vk="cli-sla"
                    data-vk-name="Plazos por prioridad"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                    data-vk-off="sort"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Prioridad</span>
                      <span role="columnheader">Qué significa</span>
                      <span role="columnheader">Primera respuesta</span>
                      <span role="columnheader">Resolución</span>
                      <span role="columnheader" className="n">
                        Resueltas
                      </span>
                      <span role="columnheader" className="n">
                        A tiempo
                      </span>
                      <span role="columnheader">Cumplimiento</span>
                    </div>{' '}
                    {(slaRows ?? []).map((r: any, i83: number) => (
                      <div key={i83} className={`eqr cl-r ${r?.cls ?? ''}`} role="row">
                        <span>{r?.sev}</span> <span className="muted">{r?.what}</span>{' '}
                        <span>{r?.o1}</span> <span>{r?.o2}</span>{' '}
                        <span className="n">{r?.res}</span> <span className="n">{r?.met}</span>{' '}
                        <span className="sl-w">
                          <span className="sla">
                            <i className={`sq ${r?.sq ?? ''}`} />
                            {r?.pct}
                          </span>
                          <span className={`slab ${r?.barCls ?? ''}`}>
                            <i style={{ width: `${r?.w ?? ''}%` }} />
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>{' '}
                <span className="mini">
                  {'Meta del servicio: '}
                  {meta}
                  {
                    ' de los plazos cumplidos. Los plazos cuentan horas hábiles, de lunes a viernes de 09:00 a 18:00, y se detienen mientras varenne espera una respuesta tuya.'
                  }
                </span>
              </div>{' '}
              <div className="cl-sec">
                <h2>Lo que espera tu respuesta</h2>{' '}
                <div className="vk-w" data-vk-w="ux-cliestado-1">
                  <div className="vk-tt" data-vk-for="ux-cliestado-1" />
                  <div
                    className="eqt"
                    style={{ '--cols': '150px minmax(0,1.5fr) 250px', '--w': '640px' }}
                    role="table"
                    aria-label="Pendientes tuyos"
                    data-vk="ux-cliestado-1"
                    data-vk-name="Lo que espera tu respuesta"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Número</span>
                      <span role="columnheader">Qué es</span>
                      <span role="columnheader">Cuándo</span>
                    </div>{' '}
                    {(pend ?? []).map((p: any, i84: number) => (
                      <a key={i84} className="eqr" role="row" href={p?.href}>
                        <span className="tk-id">{p?.id}</span>{' '}
                        <span>
                          <span
                            style={{
                              fontWeight: '500',
                              display: 'block',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {p?.title}
                          </span>
                          <span className="sub">
                            {p?.kind}
                            {' · '}
                            {p?.fam}
                          </span>
                        </span>{' '}
                        <span>
                          <span className="pdt">
                            <i className={`sq ${p?.sq ?? ''}`} />
                            {p?.when}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>{' '}
            <div style={{ display: 'grid', gap: '28px', alignContent: 'start', minWidth: '0' }}>
              <div className="cl-sec">
                <h2>Tu equipo en varenne</h2>{' '}
                <div className="cl-box">
                  <ul className="cl-ppl">
                    {(team ?? []).map((m: any, i85: number) => (
                      <li key={i85}>
                        <span className="tk-av v">{m?.ini}</span>
                        <div>
                          <b>{m?.n}</b>
                          <span>{m?.r}</span>
                        </div>
                      </li>
                    ))}
                  </ul>{' '}
                  <span className="mini">
                    Te responden en horas hábiles. Si algo es urgente, márcalo así al crear la
                    solicitud.
                  </span>
                </div>
              </div>{' '}
              <div className="cl-sec">
                <h2>Incidencias conocidas</h2>{' '}
                <div className="cl-empty">
                  <b>No hay incidencias conocidas hoy.</b>
                  <span>
                    Si varenne detecta un problema que afecte tus cifras, lo verás aquí con lo que
                    hacemos mientras tanto y cuándo esperamos corregirlo.
                  </span>
                </div>
              </div>
            </div>
          </div>{' '}
          <div className="tk-note">
            {`Preguntas: cola de ${FIRMA}, corte ${fecha(CORTE)}. Solicitudes y plazos por prioridad: referencia interna de la pantalla, no vienen de un cálculo del producto.`}
          </div>
        </div>
      </div>
    </>
  )
}
