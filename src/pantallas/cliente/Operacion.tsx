// Origen: Operacion.dc.html (O0 · Operación · Operación en vivo)
// Las cifras del corte salen de Quillay (vistas-cliente-extra, vistas-main); la historia de publicación de noviembre es el
// dato propio de ejemplo de Calidad y SLA (src/datos/extra/cierresla.json), para que ambas pantallas digan lo mismo.
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import { contadoresMenu } from '@/datos/vistas-barra'
import Component from './Operacion.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Operacion.css?inline'
import { mesDe, type CeldaDia, type Compromiso } from './CierreSLA.datos'
import { preguntasPendientes, resumenOperacion, type ResumenOperacion } from '@/datos/vistas-cliente-extra'
import { custodiosDia } from '@/datos/vistas-main'
import { CORTE, SIN_DATO } from '@/datos/vistas'
import { DATOS, compararDecimal } from '@/varenne/lectura'
import { fecha, mesCorto, numero } from '@/varenne/formato'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Operacion(props: any) {
  useDC(Component, props)
  const R = resumenOperacion()
  const pendientes = preguntasPendientes()
  const nov = mesDe(CORTE.slice(0, 7))
  const kpiNov = nov.kpis['firma'] ?? []
  const dias = nov.cells.filter((c) => c.d > 0 && c.cls !== 'off' && c.cls !== 'out')
  const horas = dias.filter((c) => esHora(c.t)).map((c) => minutos(c.t))
  const sla = nov.slas[0]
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
                    <b>{contadoresMenu().porRevisar}</b>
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
                    <b>{contadoresMenu().tickets}</b>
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
                {seg(R.preguntas, 'una pregunta espera', `${R.preguntas} preguntas esperan`)} tu respuesta.
              </h1>{' '}
              <div className="pg-meta">
                Corte {fecha(CORTE)} · corrida generada el {R.generado} · {R.familias} familias · {R.carteras} carteras · {R.custodios} custodios ·{' '}
                {R.cuentas} cuentas · dato de ejemplo
              </div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary" href="/cliente/cierresla">
                Ver calidad y SLA
              </a>
              <a className="btn btn-primary" href="/cliente/clivalidar">
                Responder {seg(R.preguntas, '1 ticket', `${R.preguntas} tickets`)}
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
            <p className="mini">{textoEspera(R)}</p>
          </section>{' '}
          <div className="x-g">
            <section className="x-card c3 ogk ">
              <span className="l">{kpiNov[0]?.l ?? 'Cierres publicados a tiempo'}</span>
              <div className="ogv">
                <b className="num">
                  {kpiNov[0]?.v ?? SIN_DATO}
                  <small />
                </b>
                <div className="dots">
                  {dias.map((c) => (
                    <i key={c.d} className={c.cls === 'late' ? 'late' : c.cls === 'run' ? 'now' : ''} title={`${c.d} nov · ${c.t}`} />
                  ))}
                </div>
              </div>
              <span className="s">{kpiNov[0]?.s ?? SIN_DATO} · ejemplo de noviembre</span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">{kpiNov[1]?.l ?? 'Hora media de publicación'}</span>
              <div className="ogv">
                <b className="num">
                  {kpiNov[1]?.v ?? SIN_DATO}
                  <small />
                </b>
                <svg viewBox="0 0 150 38" width="150" height="38" aria-hidden="true">
                  <polyline points={horas.map((h, i) => `${(2 + (i * 146) / Math.max(1, horas.length - 1)).toFixed(1)},${(36 - (h - 540) * 0.33).toFixed(1)}`).join(' ')} fill="none" stroke="#3E4E66" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="s">{kpiNov[1]?.s ?? SIN_DATO}</span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Cuentas que cuadran con el custodio</span>
              <div className="ogv">
                <b className="num">
                  {R.cuentasCuadran}
                  <small>de {R.cuentasDia}</small>
                </b>
                <svg viewBox="0 0 58 58" width="58" height="58" role="img" aria-label={`${R.cuentasCuadran} de ${R.cuentasDia} cuentas cuadran`}>
                  <circle cx="29" cy="29" r="24" fill="none" stroke="#E8EAED" strokeWidth="5" />
                  <circle cx="29" cy="29" r="24" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${((150.8 * R.cuentasCuadran) / Math.max(1, R.cuentasDia)).toFixed(1)} 150.8`} transform="rotate(-90 29 29)" />
                </svg>
              </div>
              <span className="s">
                {R.sinAjuste} sin ajuste · {R.cuentasCuadran - R.sinAjuste} con ajuste · corte {fecha(CORTE)}
              </span>
            </section>
            <section className="x-card c3 ogk ">
              <span className="l">Preguntas esperando tu respuesta</span>
              <div className="ogv">
                <b className="num">
                  {R.preguntas}
                  <small>{R.preguntas === 1 ? 'pregunta' : 'preguntas'}</small>
                </b>
              </div>
              <span className="s">
                {pendientes.length > 0 ? `la más antigua, abierta el ${pendientes.map((p) => p.abiertaEn).sort()[0]?.slice(0, 10).split('-').reverse().join('-')}` : 'nada pendiente'} · cada día de espera retrasa un cierre
              </span>
            </section>{' '}
            <section className="x-card c8" id="o-pub" aria-labelledby="o-pub-t">
              <div className="x-h">
                <div>
                  <h2 id="o-pub-t">{tituloPublicacion(dias)}</h2>
                  <div className="x-s">Hora de publicación de cada cierre de noviembre · la línea punteada es el compromiso · ejemplo propio, el mismo de Calidad y SLA</div>
                </div>
              </div>
              <GraficoPublicacion dias={dias} />
            </section>{' '}
            <section className="x-card c4" id="o-todo" aria-labelledby="o-todo-t">
              <div className="x-h">
                <div>
                  <h2 id="o-todo-t">{pendientes.length === 0 ? 'Nada espera por ti.' : `${seg(pendientes.length, 'Una pregunta espera', `${palabra(pendientes.length)} preguntas esperan`)} por ti.`}</h2>
                  <div className="x-s">Lo que frena un cierre cuando no se responde · cola de Quillay, {R.rotulo.toLowerCase()}</div>
                </div>
              </div>
              <ul className="td">
                {pendientes.map((p) => (
                  <li key={p.codigo}>
                    <span className="x-pill o">Abierta el {p.abierta}</span>
                    <div>
                      <b>{p.titulo}</b>
                      <span>
                        {p.familia} · {p.codigo} · {p.siNoResponde}
                      </span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/clivalidar">
                      Responder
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
                  <div className="x-s">Archivos del corte por custodio · cada cuadro es un archivo de saldos o de movimientos · {R.rotulo}</div>
                </div>
              </div>
              <GraficoCustodios />
            </section>{' '}
            <section className="x-card c4" id="o-dif" aria-labelledby="o-dif-t">
              <div className="x-h">
                <div>
                  <h2 id="o-dif-t">
                    {R.diferencias.length === 0
                      ? 'Todas las cuentas cuadran.'
                      : `${R.diferencias.length} cuentas siguen abiertas: ${R.descuadran} con diferencia y ${R.sinEvaluar} sin evaluar.`}
                  </h2>
                  <div className="x-s">Cuentas sin cuadrar al corte · cada moneda por separado · {R.rotulo}</div>
                </div>
              </div>
              <ul className="td">
                {R.diferencias.map((d) => (
                  <li key={d.cartera + d.custodio}>
                    <div>
                      <b>
                        {d.cartera}
                      </b>
                      <span>
                        {d.custodio} · {d.texto}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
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
                  <div className="x-s">Cierres publicados a tiempo por mes · meta {sla ? numero(sla.meta, 0) : SIN_DATO} % · ejemplo propio, el mismo de Calidad y SLA</div>
                </div>
              </div>
              <GraficoMeses sla={sla} />
            </section>{' '}
            <section className="x-card c6" id="o-vol" aria-labelledby="o-vol-t">
              <div className="x-h">
                <div>
                  <h2 id="o-vol-t">Lo que varenne procesó por ti en el corte de noviembre.</h2>
                  <div className="x-s">{R.rotulo} · el ejemplo trae un solo corte, sin serie diaria</div>
                </div>
              </div>
              <div className="vol">
                <div>
                  <span className="l">Cartolas recibidas</span>
                  <b className="num">{R.cartolas.replace(' cartolas', '')}</b>
                </div>
                <div>
                  <span className="l">Movimientos de noviembre</span>
                  <b className="num">{numero(String(R.movimientosCorte))}</b>
                </div>
                <div>
                  <span className="l">Precios al corte</span>
                  <b className="num">{numero(String(R.precios))}</b>
                </div>
                <div>
                  <span className="l">Posiciones valorizadas</span>
                  <b className="num">{numero(String(R.posiciones))}</b>
                </div>
              </div>
            </section>{' '}
            <section className="x-card c6" id="o-hit" aria-labelledby="o-hit-t">
              <div className="x-h">
                <div>
                  <h2 id="o-hit-t">Lo que viene.</h2>
                  <div className="x-s">Próximos hitos del servicio · calendario de ejemplo</div>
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
                  <span>operando · cartolas de los custodios y proveedores de precios de ejemplo</span>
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

function textoEspera(r: ResumenOperacion): string {
  const espera = [...new Set(preguntasPendientes().map((p) => sinFamilia(p.familia)))]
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
  const tarde = dias.filter((c) => c.cls === 'late').map((c) => String(c.d))
  if (tarde.length === 0) return 'Todos los cierres de noviembre salieron a tiempo.'
  return tarde.length === 1
    ? `Un solo cierre salió tarde en noviembre: el día ${tarde[0]}.`
    : `${palabra(tarde.length)} cierres salieron tarde en noviembre: los días ${enLista(tarde)}.`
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

function GraficoCustodios() {
  const cs = custodiosDia()
  return (
    <svg viewBox={`0 0 520 ${cs.length * 46}`} role="img" aria-label="Archivos del corte recibidos por custodio" style={{ display: 'block', overflow: 'visible' }}>
      {cs.map((c, k) => (
        <g key={c.nombre}>
          <text x="0" y={k * 46 + 16} fontSize="12.5" fill="#0B0B0C">
            {c.nombre}
          </text>
          <text x="0" y={k * 46 + 31} fontSize="11" fill="#6B6B70">
            {c.cuenta} · {c.sub}
          </text>
          {c.cuadros.map((q, i) => (
            <rect key={i} x={196 + i * 9} y={k * 46 + 10} width="7" height="14" rx="2" fill={q === 'ok' ? '#212E42' : '#C98612'}>
              <title>{q === 'ok' ? 'archivo recibido' : 'archivo pendiente'}</title>
            </rect>
          ))}
        </g>
      ))}
    </svg>
  )
}

const MES_SERIE = (i: number, n: number): string => {
  const m = Number(CORTE.slice(5, 7)) - (n - 1 - i)
  return mesCorto(`${CORTE.slice(0, 4)}-${String(m).padStart(2, '0')}-01`).split(' ')[0] ?? ''
}

function tituloMeses(sla: Compromiso | undefined): string {
  if (!sla) return 'Cierres a tiempo por mes: Sin dato.'
  const bajo = sla.serie.map((v) => compararDecimal(v, sla.meta) < 0)
  const n = sla.serie.length
  if (bajo[n - 1] && !bajo.slice(0, -1).some(Boolean)) return `${MES_SERIE(n - 1, n) === 'nov' ? 'Noviembre' : 'El último mes'} es el primer mes bajo la meta de ${numero(sla.meta, 0)} %.`
  return `Cierres publicados a tiempo: ${numero(sla.res, 1)} % en noviembre.`
}

function GraficoMeses({ sla }: { sla: Compromiso | undefined }) {
  if (!sla) return <p className="mini">Sin dato</p>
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
            <rect x={x} y={168 - h} width={w} height={h} rx="3" fill={i === n - 1 ? 'var(--accent)' : '#5A6B84'}>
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
  { dia: '31', mes: 'dic', titulo: 'Cierre mensual de diciembre', texto: `Último día del mes. varenne certifica el mes de las ${DATOS.familias.length} familias.` },
]
