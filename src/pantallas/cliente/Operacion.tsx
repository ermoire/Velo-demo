// Origen: Operacion.dc.html (O0 · Operación · Operación en vivo)
// Las cifras del corte salen de Quillay (vistas-cliente-extra, vistas-main); la historia de publicación de noviembre es el
// dato propio de ejemplo de Calidad y SLA (src/datos/extra/cierresla.json), para que ambas pantallas digan lo mismo.
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import Component from './Operacion.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Operacion.css?inline'
import { mesDe, type CeldaDia, type Compromiso, type MesCierre } from './CierreSLA.datos'
import { preguntasPendientes, resumenOperacion, type PreguntaFirma, type ResumenOperacion } from '@/datos/vistas-cliente-extra'
import { DECISIONES_CIERRE, RESPUESTAS_PREGUNTAS, haceCuanto, useAhora, useMapa, type DecisionCierre, type RespuestaPregunta } from '@/comp/sesion'
import { textoDecision } from '@/datos/cierre-sesion'
import { custodiosDia } from '@/datos/vistas-main'
import { CORTE } from '@/datos/vistas'
import { venceRespuesta } from '@/datos/operacion'
import { diariosOperacion, diferenciasPorDia, respuestaPorMes } from '@/datos/operacion-cliente'
import { ventanaDe } from '@/datos/ventanas'
import { DATOS, compararDecimal, nombreFamilia } from '@/varenne/lectura'
import { fecha, fechaCorta, fechaHora, mesCorto, numero } from '@/varenne/formato'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Operacion(props: any) {
  useDC(Component, props)
  const R = resumenOperacion()
  // Lo respondido en la sesión (Tickets o Cierre de hoy) deja de esperar: la misma cifra del menú y de Main.
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const decisiones = useMapa(DECISIONES_CIERRE)
  const ahora = useAhora()
  const pendientes = preguntasPendientes().filter((p) => !respuestas[p.codigo])
  const nPreguntas = pendientes.length
  const nov = mesDe(CORTE.slice(0, 7))
  const kpiNov = nov.kpis['firma'] ?? []
  const dias = nov.cells.filter((c) => c.d > 0 && c.cls !== 'off' && c.cls !== 'out')
  const horas = dias.filter((c) => esHora(c.t)).map((c) => minutos(c.t))
  const sla = nov.slas[0]
  const kpiSin = kpiNov[2]
  const [solas = 0, totalDias = 1] = (kpiSin?.s.match(/\d[\d.]*/g) ?? []).map((x) => Number(x.replace(/\./g, '')))
  const resp = respuestaPorMes()
  const respHoy = resp[resp.length - 1]
  const tareas = tareasPendientes(R, pendientes, respuestas, decisiones, ahora)
  const nEspera = tareas.filter((t) => !t.hecha).length
  const difs = diferenciasPorDia()
  const difMax = Math.max(...difs.map((d) => d.carteras))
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
        <div className="pg op">
          <div className="page-head">
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>
                El cierre del {fecha(CORTE)} va en el último paso: {R.cuentasCuadran} de {R.cuentasDia} cuentas cuadran y{' '}
                {nPreguntas === 0 ? 'ninguna pregunta espera' : seg(nPreguntas, 'una pregunta espera', `${nPreguntas} preguntas esperan`)} tu respuesta.
              </h1>{' '}
              <div className="pg-meta">
                Corte {fecha(CORTE)} · corrida generada el {R.generado} · {R.familias} familias · {R.carteras} carteras · {R.custodios} custodios ·{' '}
                {R.cuentas} cuentas
              </div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary" href="/cliente/cierresla">
                Ver calidad y SLA
              </a>
              <a className="btn btn-accent" href="/cliente/clivalidar">
                {nPreguntas === 0 ? 'Ver tickets' : `Responder ${seg(nPreguntas, '1 ticket', `${nPreguntas} tickets`)}`}
              </a>
            </div>
          </div>{' '}
          <section className="x-card hero" aria-label="El cierre del corte, paso a paso">
            <div className="x-h">
              <div>
                <h2>El cierre del corte, paso a paso.</h2>
                <div className="x-s">Cuentas en cada etapa del cierre y lo que encontró · {R.rotulo}</div>
              </div>
              <span className="x-pill">
                <i className="x-dot" style={{ background: 'var(--accent)' }} />
                Espera tu firma
              </span>
            </div>
            <ol className="pp">
              {R.pasos.map((p) => (
                <li key={p.etapa} className={p.estado}>
                  <span className="t num">{p.cuentas}</span>
                  <i />
                  <b>{p.etapa}</b>
                  <span className="d">{p.detalle}</span>
                </li>
              ))}
            </ol>{' '}
            <p className="mini">{textoEspera(R, pendientes)}</p>
          </section>{' '}
          <div className="x-g">
            <section className="x-card c3 ogk ">
              <span className="l">{kpiNov[0]?.l ?? 'Cierres publicados a tiempo'}</span>
              <div className="ogv">
                <b className="num">
                  {kpiNov[0]?.v}
                  <small />
                </b>
                <div className="dots">
                  {dias.map((c) => (
                    <i key={c.d} className={c.cls === 'late' ? 'late' : c.cls === 'run' ? 'now' : ''} title={`${c.d} nov · ${esHora(c.t) ? c.t : c.t.toLowerCase()}`} />
                  ))}
                </div>
              </div>
              <span className="s">
                {kpiNov[0]?.s} en noviembre{textoTarde(dias)}
              </span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">{kpiNov[1]?.l ?? 'Hora media de publicación'}</span>
              <div className="ogv">
                <b className="num">
                  {kpiNov[1]?.v}
                  <small />
                </b>
                <Chispa valores={horas} ancho={150} alto={38} color="#3E4E66" />
              </div>
              <span className="s">{kpiNov[1]?.s}</span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Concilió sin intervención</span>
              <div className="ogv">
                <b className="num">
                  {kpiSin?.v.replace(' %', '')}
                  <small>%</small>
                </b>
                <svg viewBox="0 0 58 58" width="58" height="58" role="img" aria-label={kpiSin?.v}>
                  <circle cx="29" cy="29" r="24" fill="none" stroke="#E8EAED" strokeWidth="5" />
                  <circle cx="29" cy="29" r="24" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${((150.8 * solas) / Math.max(1, totalDias)).toFixed(1)} 150.8`} transform="rotate(-90 29 29)" />
                </svg>
              </div>
              <span className="s">
                {kpiSin?.s} en noviembre · hoy {R.cuentasCuadran} de {R.cuentasDia} cuentas cuadran
              </span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Tu equipo responde en</span>
              <div className="ogv">
                <b className="num">
                  {respHoy ? numero(respHoy.dias, 1) : ''}
                  <small>días</small>
                </b>
                <div style={{ width: '150px', flex: 'none' }}>
                  <BarrasRespuesta />
                </div>
              </div>
              <span className="s">
                {resp[0] && respHoy ? `${compararDecimal(respHoy.dias, resp[0].dias) < 0 ? 'baja' : 'sube'} desde ${numero(resp[0].dias, 1)} en ${nombreMes(resp[0].mes)} · ` : ''}
                {pendientes.length > 0 ? `${seg(pendientes.length, 'una pregunta espera', `${pendientes.length} preguntas esperan`)} hoy · ` : ''}cada día de espera retrasa un cierre
              </span>
            </section>{' '}
            <section className="x-card c8" id="o-pub" aria-labelledby="o-pub-t">
              <div className="x-h">
                <div>
                  <h2 id="o-pub-t">{tituloPublicacion(dias)}</h2>
                  <div className="x-s">Hora de publicación de cada cierre de noviembre · la línea punteada es el compromiso · el mismo dato de Calidad y SLA</div>
                </div>
              </div>
              <GraficoPublicacion dias={dias} />
            </section>{' '}
            <section className="x-card c4" id="o-todo" aria-labelledby="o-todo-t">
              <div className="x-h">
                <div>
                  <h2 id="o-todo-t">{nEspera === 0 ? 'Nada espera por ti.' : `${seg(nEspera, 'Una cosa espera', `${palabra(nEspera)} cosas esperan`)} por ti.`}</h2>
                  <div className="x-s">Lo que frena un cierre cuando no se responde · {R.rotulo}</div>
                </div>
              </div>
              <ul className="td">
                {tareas.map((t) => (
                  <li key={t.clave} data-hecha={t.hecha ? '1' : undefined} style={t.hecha ? { opacity: 0.72 } : undefined}>
                    <span className={`x-pill ${t.pill}`}>{t.etiqueta}</span>
                    <div>
                      <b>{t.titulo}</b>
                      <span>{t.sub}</span>
                    </div>
                    <a className="btn btn-secondary" href={t.href}>
                      {t.accion}
                    </a>
                  </li>
                ))}
              </ul>
            </section>{' '}
            <section className="x-card c5" id="o-cus" aria-labelledby="o-cus-t">
              <div className="x-h">
                <div>
                  <h2 id="o-cus-t">
                    Llegaron {R.cartolas}: {seg(R.entregasTarde, '1 tarde', `${R.entregasTarde} tarde`)} y {seg(R.entregasFaltan, 'falta 1', `faltan ${R.entregasFaltan}`)}.
                  </h2>
                  <div className="x-s">Llegada por custodio · la barra gris es la ventana acordada, cada punto es un archivo y su hora real</div>
                </div>
              </div>
              <GraficoCustodios />
            </section>{' '}
            <section className="x-card c4" id="o-dif" aria-labelledby="o-dif-t">
              <div className="x-h">
                <div>
                  <h2 id="o-dif-t">{tituloDiferencias(difMax, difs[difs.length - 1]?.carteras ?? 0)}</h2>
                  <div className="x-s">
                    Carteras con diferencia sin explicar · 30 días · hoy {textoDiferenciasHoy(R)}
                  </div>
                </div>
              </div>
              <GraficoDiferencias />
              <div className="x-lg">
                {R.diferencias.map((d) => (
                  <span key={d.cartera + d.custodio} title={`${d.custodio} · ${d.texto}`}>
                    <i style={{ background: d.descuadra ? 'var(--p-st-warn)' : 'var(--p-d-3)' }} />
                    {d.cartera}
                  </span>
                ))}
              </div>
            </section>{' '}
            <section className="x-card c3" id="o-aut" aria-labelledby="o-aut-t">
              <div className="x-h">
                <div>
                  <h2 id="o-aut-t">
                    {R.movimientosConfirmados} de {R.movimientosCorte} movimientos de noviembre están confirmados.
                  </h2>
                  <div className="x-s">Movimientos del corte · {R.rotulo}</div>
                </div>
              </div>
              <svg viewBox="0 0 300 12" role="img" aria-label={`${R.movimientosConfirmados} de ${R.movimientosCorte} movimientos confirmados`} style={{ display: 'block', overflow: 'visible' }}>
                <rect x="0" y="0" width={((298 * R.movimientosConfirmados) / Math.max(1, R.movimientosCorte)).toFixed(1)} height="12" rx="3" fill="#212E42" />
                <rect x={((298 * R.movimientosConfirmados) / Math.max(1, R.movimientosCorte) + 2).toFixed(1)} y="0" width={Math.max(2, (298 * R.movimientosPorConfirmar) / Math.max(1, R.movimientosCorte)).toFixed(1)} height="12" rx="3" fill="#C98612" />
              </svg>
              <div className="x-lg">
                <span>
                  <i style={{ background: 'var(--p-d-1)' }} />
                  confirmados {R.movimientosConfirmados}
                </span>
                <span>
                  <i style={{ background: 'var(--p-st-warn)' }} />
                  por confirmar o clasificar {R.movimientosPorConfirmar}
                </span>
              </div>
              <div className="au2">
                <div>
                  <b className="num">{R.precios}</b>
                  <span>precios al corte · {R.preciosFueraDePolitica} fuera de política</span>
                </div>
                <div>
                  <b className="num">
                    {R.carterasCuadran} de {R.carteras}
                  </b>
                  <span>carteras cuadran contra el custodio</span>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c6" id="o-sla" aria-labelledby="o-sla-t">
              <div className="x-h">
                <div>
                  <h2 id="o-sla-t">{tituloMeses(sla)}</h2>
                  <div className="x-s">Cierres publicados a tiempo por mes · meta {sla ? numero(sla.meta, 0) : '95'} % · el mismo dato de Calidad y SLA</div>
                </div>
              </div>
              <GraficoMeses sla={sla} />
            </section>{' '}
            <section className="x-card c6" id="o-vol" aria-labelledby="o-vol-t">
              <div className="x-h">
                <div>
                  <h2 id="o-vol-t">Lo que varenne procesó por ti en noviembre.</h2>
                  <div className="x-s">
                    {volumen(nov).dias} días hábiles · tendencia diaria · hoy {R.cartolas}, {numero(String(R.precios))} precios y {numero(String(R.posiciones))} posiciones
                  </div>
                </div>
              </div>
              <div className="vol">
                {volumen(nov).series.map((v) => (
                  <div key={v.l}>
                    <span className="l">{v.l}</span>
                    <b className="num">{numero(String(v.valores.reduce((a, b) => a + b, 0)))}</b>
                    <Chispa valores={v.valores} ancho={130} alto={30} color="#5A6B84" />
                  </div>
                ))}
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
                {HITOS.map((h) => (
                  <li key={h.titulo}>
                    <span className="dt num">
                      <b>{h.dia}</b>
                      {h.mes}
                    </span>
                    <div>
                      <b>{h.titulo}</b>
                      <span>{h.texto}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>{' '}
            <section className="x-card c6" id="o-svc" aria-labelledby="o-svc-t">
              <div className="x-h">
                <div>
                  <h2 id="o-svc-t">Todo operando, sin incidencias conocidas.</h2>
                  <div className="x-s">Estado de los servicios · corrida generada el {R.generado}</div>
                </div>
                <a className="btn btn-ghost" href="/cliente/cliestado">
                  Estado del servicio
                </a>
              </div>
              <div className="svs">
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Recepción de custodios</b>
                  <span>
                    operando · {R.custodios} custodios · {R.cartolas}
                  </span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Fuentes de precios</b>
                  <span>operando · cartolas de los custodios y proveedores de precios</span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Motor de cálculo</b>
                  <span>operando · corrida {R.runId}</span>
                </div>
                <div className="sv">
                  <i className="x-dot" style={{ background: 'var(--p-d-1)' }} />
                  <b>Portal y cartolas</b>
                  <span>operando · sin incidencias conocidas</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}

// ───────────────────────── piezas de la pantalla (solo presentación) ─────────────────────────

/** Elige singular o plural (el número va dentro del texto). */
const seg = (n: number, uno: string, varios: string): string => (n === 1 ? uno : varios)
const PALABRAS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']
const palabra = (n: number): string => PALABRAS[n] ?? String(n)
const sinFamilia = (f: string) => f.replace('Familia ', '')
const enLista = (xs: string[]): string => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)

function textoEspera(r: ResumenOperacion, pendientes: PreguntaFirma[]): string {
  const espera = [...new Set(pendientes.map((p) => sinFamilia(p.familia)))]
  const dif = r.diferencias.filter((d) => d.descuadra).map((d) => `${sinFamilia(d.familia)} (${d.texto.replace('Diferencia de ', '')})`)
  const partes = [
    espera.length ? `${enLista(espera)} ${espera.length === 1 ? 'espera' : 'esperan'} una respuesta tuya` : '',
    dif.length ? `${enLista(dif)} ${dif.length === 1 ? 'tiene una diferencia' : 'tienen diferencias'} que varenne está investigando` : '',
  ].filter(Boolean)
  return partes.length ? `${partes.join('; ')}.` : 'Nada frena el cierre.'
}

/** «09:25» → minutos del día. Solo para ubicar puntos en el gráfico. */
const minutos = (t: string): number => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const esHora = (t: string) => /^\d\d:\d\d$/.test(t)

function tituloPublicacion(dias: CeldaDia[]): string {
  const tarde = dias.filter((c) => c.cls === 'late')
  if (tarde.length === 0) return 'Todos los cierres de noviembre salieron a tiempo.'
  return tarde.length === 1
    ? `Un solo cierre salió tarde en noviembre: el día ${tarde[0]?.d}, a las ${tarde[0]?.t}.`
    : `${palabra(tarde.length)} cierres salieron tarde en noviembre: ${enLista(tarde.map((c) => `el ${c.d} a las ${c.t}`))}.`
}

/** « · el día 9 salió a las 10:42», o nada si no hubo atrasos. */
function textoTarde(dias: CeldaDia[]): string {
  const tarde = dias.filter((c) => c.cls === 'late')
  if (tarde.length === 0) return ''
  return ` · ${enLista(tarde.map((c) => `el día ${c.d} salió a las ${c.t}`))}`
}

/** Línea de tendencia con punto final (mismo trazo que las chispas del HTML). */
function Chispa({ valores, ancho, alto, color }: { valores: number[]; ancho: number; alto: number; color: string }) {
  if (valores.length === 0) return null
  const min = Math.min(...valores)
  const max = Math.max(...valores)
  const rango = max - min
  const pts = valores.map((v, i) => [2 + (i * (ancho - 4)) / Math.max(1, valores.length - 1), rango === 0 ? 3 : alto - 3 - ((v - min) * (alto - 6)) / rango] as const)
  const ult = pts[pts.length - 1] ?? [0, 0]
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} aria-hidden="true" style={{ flex: 'none', maxWidth: '100%' }}>
      <polyline points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={ult[0].toFixed(1)} cy={ult[1].toFixed(1)} r="2.5" fill={color} />
    </svg>
  )
}

const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const nombreMes = (aaaamm: string): string => MESES_LARGOS[Number(aaaamm.slice(5, 7)) - 1] ?? aaaamm
const mesCortoDe = (aaaamm: string): string => mesCorto(`${aaaamm}-01`).split(' ')[0] ?? ''

/** Días que tarda el equipo de la familia en responder, por mes (el último mes en acento). */
function BarrasRespuesta() {
  const rs = respuestaPorMes()
  const max = Math.max(...rs.map((r) => Number(r.dias)), 0.1)
  const paso = 212 / Math.max(1, rs.length)
  return (
    <svg viewBox="0 0 220 96" width="100%" role="img" aria-label="Días que tarda tu equipo en responder" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="8" x2="220" y1="74" y2="74" stroke="#E8EAED" />
      {rs.map((r, i) => {
        const h = (Number(r.dias) / max) * 60
        const x = 8 + i * paso + paso * 0.18
        const w = paso * 0.64
        const ult = i === rs.length - 1
        return (
          <g key={r.mes}>
            <rect x={x.toFixed(1)} y={(74 - h).toFixed(1)} width={w.toFixed(1)} height={h.toFixed(1)} rx="3" fill={ult ? 'var(--accent)' : '#8393AB'}>
              <title>{`${mesCortoDe(r.mes)}: ${numero(r.dias, 1)} días`}</title>
            </rect>
            <text x={(x + w / 2).toFixed(1)} y={(70 - h).toFixed(1)} textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
              {numero(r.dias, 1)}
            </text>
            <text x={(x + w / 2).toFixed(1)} y="91" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {mesCortoDe(r.mes)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

interface Tarea {
  clave: string
  pill: string
  etiqueta: string
  titulo: string
  sub: string
  href: string
  accion: string
  /** Ya la resolviste en la sesión: se ve como hecha y no cuenta en «esperan por ti». */
  hecha?: boolean
}
/**
 * Lo que espera por ti: las preguntas de varenne (la que vence antes, destacada) y las diferencias que varenne
 * investiga. Lo que respondiste o decidiste en la sesión queda al final como hecho («Tú respondiste · ahora»).
 */
function tareasPendientes(
  r: ResumenOperacion,
  pendientes: PreguntaFirma[],
  respuestas: Readonly<Record<string, RespuestaPregunta>>,
  decisiones: Readonly<Record<string, DecisionCierre>>,
  ahora: number,
): Tarea[] {
  const hechas: Tarea[] = [
    ...preguntasPendientes()
      .filter((p) => respuestas[p.codigo])
      .map((p) => ({
        clave: p.codigo,
        pill: '',
        etiqueta: 'Respondida',
        titulo: p.titulo,
        sub: `${p.familia} · ${p.codigo} · Tú respondiste ${haceCuanto(respuestas[p.codigo]!.en, ahora)} · varenne la revisa`,
        href: '/cliente/clivalidar',
        accion: 'Ver',
        hecha: true,
      })),
    ...Object.entries(decisiones).map(([familiaId, d]) => ({
      clave: `dec-${familiaId}`,
      pill: '',
      etiqueta: 'Decidido',
      titulo: `${nombreFamilia(familiaId)} · ${d.codigo}`,
      sub: `${textoDecision(d)} ${haceCuanto(d.en, ahora)} · el cierre vuelve a En proceso`,
      href: '/cliente/main',
      accion: 'Ver',
      hecha: true,
    })),
  ]
  const preguntas = pendientes
    .map((p) => ({ p, vence: venceRespuesta(p.codigo) }))
    .sort((a, b) => a.vence.split('-').reverse().join('').localeCompare(b.vence.split('-').reverse().join('')))
    .map(({ p, vence }, k) => ({
      clave: p.codigo,
      pill: k === 0 ? 'o' : '',
      etiqueta: vence === '—' ? `Abierta el ${p.abierta}` : `Vence el ${vence}`,
      titulo: p.titulo,
      sub: `${p.familia} · ${p.codigo} · ${p.siNoResponde}`,
      href: '/cliente/clivalidar',
      accion: 'Responder',
    }))
  const difs = r.diferencias.filter((d) => d.descuadra)
  const casos: Tarea[] = difs.length
    ? [
        {
          clave: 'diferencias',
          pill: 'v',
          etiqueta: 'La investiga varenne',
          titulo: difs.length === 1 ? `${difs[0]?.texto} en ${difs[0]?.cartera}` : `${palabra(difs.length)} diferencias de caja contra la cartola`,
          sub: `${enLista(difs.map((d) => `${d.cartera} (${d.texto.replace('Diferencia de ', '')})`))} · no necesita nada de ti por ahora`,
          href: '/cliente/main',
          accion: 'Ver el caso',
        },
      ]
    : []
  return [...preguntas, ...casos, ...hechas]
}

function tituloDiferencias(max: number, hoy: number): string {
  if (hoy === 0) return 'Hoy no hay diferencias abiertas.'
  if (max > hoy) return `Las diferencias abiertas bajaron de ${max} a ${hoy} carteras.`
  return `${hoy} carteras siguen con diferencia abierta.`
}
function textoDiferenciasHoy(r: ResumenOperacion): string {
  const montos = r.diferencias.filter((d) => d.descuadra).map((d) => d.texto.replace('Diferencia de ', ''))
  const partes = [montos.length ? `${enLista(montos)} con diferencia` : '', r.sinEvaluar ? `${r.sinEvaluar} sin evaluar` : ''].filter(Boolean)
  return partes.join(' y ')
}

/** Carteras con diferencia abierta, día a día durante 30 días hasta el corte. */
function GraficoDiferencias() {
  const ds = diferenciasPorDia()
  const max = Math.max(9, ...ds.map((d) => d.carteras))
  const tope = Math.ceil(max / 3) * 3
  const y = (v: number) => 134.9 - (v * 113.8) / tope
  const x = (i: number) => 44 + (i * 368) / Math.max(1, ds.length - 1)
  const pts = ds.map((d, i) => `${x(i).toFixed(1)},${y(d.carteras).toFixed(1)}`).join(' ')
  const marcas = [0, Math.floor((ds.length - 1) / 2), ds.length - 1]
  const ult = ds[ds.length - 1]
  return (
    <svg viewBox="0 0 420 170" width="100%" role="img" aria-label="Carteras con diferencias abiertas, 30 días" style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: tope / 3 + 1 }, (_, k) => k * 3).map((v) => (
        <g key={v}>
          <line x1="44" x2="420" y1={y(v).toFixed(1)} y2={y(v).toFixed(1)} stroke="#E8EAED" />
          <text x="36" y={(y(v) + 4).toFixed(1)} textAnchor="end" fontSize="11" fill="#6B6B70">
            {v}
          </text>
        </g>
      ))}
      {marcas.map((i) => (
        <text key={i} x={x(i).toFixed(1)} y="164" textAnchor="middle" fontSize="11" fill="#6B6B70">
          {ds[i] ? fechaCorta(ds[i].fecha) : ''}
        </text>
      ))}
      <polygon points={`${x(0).toFixed(1)},${y(0).toFixed(1)} ${pts} ${x(ds.length - 1).toFixed(1)},${y(0).toFixed(1)}`} fill="#3E4E66" opacity=".10" />
      <polyline points={pts} fill="none" stroke="#3E4E66" strokeWidth="2" strokeLinejoin="round">
        <title>Carteras con diferencia abierta</title>
      </polyline>
      {ds.map((d, i) => (
        <circle key={d.fecha} cx={x(i).toFixed(1)} cy={y(d.carteras).toFixed(1)} r="6" fill="transparent">
          <title>{`${fechaCorta(d.fecha)}: ${d.carteras} ${d.carteras === 1 ? 'cartera' : 'carteras'}`}</title>
        </circle>
      ))}
      {ult && <circle cx={x(ds.length - 1).toFixed(1)} cy={y(ult.carteras).toFixed(1)} r="3.5" fill="#3E4E66" />}
    </svg>
  )
}

/** Volumen del mes por día hábil: movimientos del paso de conciliación de Calidad y SLA, precios y posiciones del corte. */
function volumen(mes: MesCierre): { dias: number; series: { l: string; valores: number[] }[] } {
  const ds = diariosOperacion()
  const movs = ds.map((d) => {
    const paso = mes.dias[String(Number(d.fecha.slice(8, 10)))]?.steps[3]?.d ?? ''
    return Number(paso.match(/^(\d+) movimientos/)?.[1] ?? 0)
  })
  return {
    dias: ds.length,
    series: [
      { l: 'Cartolas procesadas', valores: ds.map((d) => d.cartolas) },
      { l: 'Movimientos conciliados', valores: movs },
      { l: 'Precios cargados', valores: ds.map(() => DATOS.precios.length) },
      { l: 'Posiciones valorizadas', valores: ds.map((d) => d.posiciones) },
    ],
  }
}

function GraficoPublicacion({ dias }: { dias: CeldaDia[] }) {
  const y = (t: string) => 199.3 - ((minutos(t) - 540) * 50) / 30
  const x = (i: number) => 66 + (i * 780) / Math.max(1, dias.length - 1)
  return (
    <svg viewBox="0 0 860 250" width="100%" role="img" aria-label="Hora de publicación del cierre por día, noviembre 2026" style={{ display: 'block', overflow: 'visible' }}>
      {['09:00', '09:30', '10:00', '10:30'].map((t) => (
        <g key={t}>
          <line x1="46" x2="860" y1={y(t)} y2={y(t)} stroke="#E8EAED" />
          <text x="38" y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6B6B70">
            {t}
          </text>
        </g>
      ))}
      <line x1="46" x2="860" y1={y('09:30')} y2={y('09:30')} stroke="#0B0B0C" strokeDasharray="5 4" />
      <text x="860" y={y('09:30') - 6} textAnchor="end" fontSize="11" fontWeight="500" fill="#0B0B0C">
        compromiso 09:30
      </text>
      {dias.map((c, i) => {
        const tarde = c.cls === 'late'
        const color = tarde ? '#D92F38' : '#3E4E66'
        return (
          <g key={c.d}>
            <text x={x(i)} y="242" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {c.d}
            </text>
            {esHora(c.t) ? (
              <>
                <line x1={x(i)} x2={x(i)} y1="222" y2={y(c.t)} stroke={color} strokeWidth="2" opacity=".35" />
                <circle cx={x(i)} cy={y(c.t)} r="5" fill={color}>
                  <title>{`${c.d} nov: publicado a las ${c.t}${c.cls === 'obs' ? ', con observación' : ''}`}</title>
                </circle>
                {tarde && (
                  <text x={x(i)} y={y(c.t) - 10} textAnchor="middle" fontSize="11" fontWeight="500" fill="#D92F38">
                    {c.t}
                  </text>
                )}
              </>
            ) : (
              <circle cx={x(i)} cy={y('09:30')} r="5" fill="#fff" stroke="var(--accent)" strokeWidth="2">
                <title>{`${c.d} nov: ${c.t.toLowerCase()} · ${c.s}`}</title>
              </circle>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Llegada de los archivos de cada custodio frente a su ventana pactada (ventanas.json) y su hora real (Quillay). */
function GraficoCustodios() {
  const cs = custodiosDia()
  const ini = minutos('06:00') - 15
  const fin = minutos('09:30')
  const x0 = 210
  const x1 = 470
  const x = (m: number) => x0 + ((Math.min(Math.max(m, ini), fin) - ini) * (x1 - x0)) / (fin - ini)
  const fila = 46
  const alto = DATOS.custodios.length * fila
  const horas = ['06:00', '07:00', '08:00', '09:00']
  return (
    <svg viewBox={`0 0 520 ${alto + 18}`} width="100%" role="img" aria-label="Llegada de cartolas por custodio frente a su ventana pactada" style={{ display: 'block', overflow: 'visible' }}>
      {horas.map((h) => (
        <g key={h}>
          <line x1={x(minutos(h))} x2={x(minutos(h))} y1="0" y2={alto} stroke="#E8EAED" />
          <text x={x(minutos(h))} y={alto + 14} textAnchor="middle" fontSize="11" fill="#6B6B70">
            {h}
          </text>
        </g>
      ))}
      <text x={x1 + 26} y={alto + 14} textAnchor="middle" fontSize="11" fill="#6B6B70">
        tarde
      </text>
      {DATOS.custodios.map((cu, k) => {
        const c = cs[k]
        const v = ventanaDe(cu.id)
        const es = DATOS.entregas.filter((e) => e.custodioId === cu.id && e.recibidoEn)
        const yc = k * fila + 17
        return (
          <g key={cu.id}>
            <text x="0" y={k * fila + 18} fontSize="12.5" fill="#0B0B0C">
              {c?.nombre ?? cu.nombre}
            </text>
            <text x="0" y={k * fila + 33} fontSize="11" fill="#6B6B70">
              {c ? `${c.cuenta} · ${c.sub}` : ''}
            </text>
            {v && (
              <rect x={x(minutos(v.desde))} y={yc - 7} width={x(minutos(v.hasta)) - x(minutos(v.desde))} height="14" rx="7" fill="#E8EAED">
                <title>{`ventana pactada ${v.desde}–${v.hasta} · ${v.canal} · corte ${v.corte}`}</title>
              </rect>
            )}
            {es.map((e) => {
              const tarde = e.recepcion === 'tarde'
              const hora = (e.recibidoEn ?? '').slice(11, 16)
              return (
                <circle key={e.id} cx={tarde ? x1 + 26 : x(minutos(hora))} cy={yc} r="4.5" fill={tarde ? '#C98612' : '#212E42'} stroke="#fff" strokeWidth="1.5">
                  <title>{`${e.tipoArchivo} de ${e.cuentaId}: llegó ${tarde ? `tarde, el ${fechaHora(e.recibidoEn ?? '')}` : `a las ${hora}`}`}</title>
                </circle>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

const MES_SERIE = (i: number, n: number): string => {
  const m = Number(CORTE.slice(5, 7)) - (n - 1 - i)
  return mesCorto(`${CORTE.slice(0, 4)}-${String(m).padStart(2, '0')}-01`).split(' ')[0] ?? ''
}

function tituloMeses(sla: Compromiso | undefined): string {
  if (!sla) return 'Cierres publicados a tiempo por mes.'
  const bajo = sla.serie.map((v) => compararDecimal(v, sla.meta) < 0)
  const n = sla.serie.length
  if (bajo[n - 1] && !bajo.slice(0, -1).some(Boolean)) return `${MES_SERIE(n - 1, n) === 'nov' ? 'Noviembre' : 'El último mes'} es el primer mes bajo la meta de ${numero(sla.meta, 0)} %.`
  return `Cierres publicados a tiempo: ${numero(sla.res, 1)} % en noviembre.`
}

function GraficoMeses({ sla }: { sla: Compromiso | undefined }) {
  if (!sla) return null
  const n = sla.serie.length
  const paso = 552 / n
  return (
    <svg viewBox="0 0 560 190" role="img" aria-label="Cierres a tiempo por mes" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="8" x2="560" y1="168" y2="168" stroke="#E8EAED" />
      {sla.serie.map((v, i) => {
        const h = (Number(v) / 100) * 154
        const x = 8 + i * paso + paso * 0.15
        const w = paso * 0.7
        const mes = MES_SERIE(i, n)
        const bajo = compararDecimal(v, sla.meta) < 0
        return (
          <g key={mes}>
            <rect x={x} y={168 - h} width={w} height={h} rx="3" fill="#5A6B84">
              <title>{`${mes}: ${numero(v, 1)} %${bajo ? ', bajo la meta' : ''}`}</title>
            </rect>
            <text x={x + w / 2} y={164 - h} textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
              {numero(v, 1)} %
            </text>
            <text x={x + w / 2} y="185" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {mes}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

const HITOS: { dia: string; mes: string; titulo: string; texto: string }[] = [
  { dia: '7', mes: 'dic', titulo: 'Cartola mensual de noviembre', texto: 'Compromiso: quinto día hábil. Sale cuando apruebes el cierre de noviembre.' },
  { dia: '8', mes: 'dic', titulo: 'Feriado en Chile', texto: 'No hay precios locales de ese día: la renta fija local repite el precio del 7.' },
  { dia: '10', mes: 'dic', titulo: 'Informe mensual de servicio', texto: 'SLA, incidencias y mejoras de noviembre.' },
  { dia: '31', mes: 'dic', titulo: 'Cierre mensual de diciembre', texto: `Último día del mes. varenne certifica el mes de las ${DATOS.familias.length} familias.` },
]
