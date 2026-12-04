// Origen: Insights.dc.html (G0 · Gerencia · Insights (visión general + insights))
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Insights.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Insights.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import { contadoresMenu } from '@/datos/vistas-barra'
import { kpis, encabezado, hero, seriePatrimonio, capturaMensual, tituloPatrimonio, lineasIngreso, textoIngresos, rentabilidad, exposicion, tituloExposicion, pieExposicion, banqueros, totalFirma, tituloBanqueros, movimientosGrandes, aMirar, feed, pie, rotuloCorte, ROTULO, marcasPatrimonio } from './Insights.datos'
import { porcentaje } from '@/varenne/formato'
import { crearEscala, puntos } from './Insights.graficos'
import { avisarAccion } from '@/comp/Aviso'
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
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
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
                    <b>{contadoresMenu().mensajes}</b>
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
        <div className="pg in">
          <div className="page-head">
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Insights</h1>{' '}
              <div className="pg-meta">{encabezado()}</div>
            </div>{' '}
            <div className="ph-acts">
              <a className="btn btn-secondary" href="/cliente/cartola">
                Abrir Cartola 360
              </a>
              <button className="btn btn-accent" type="button" onClick={avisarAccion}>
                Preguntar a varenne
              </button>
            </div>
          </div>{' '}
          <div className="x-g">
            {kpis().map((k) => (
              <section key={k.clave} className={`x-card kp ${k.cls}`}>
                <span className="l">{k.etiqueta}</span>
                <b className="num">
                  {k.valor}
                  <small>{k.unidad}</small>
                </b>
                <span className="s">{k.sub}</span>
              </section>
            ))}{' '}
            <Hero />
            <Patrimonio />
            <Ingresos />
            <Rentabilidad />
            <Exposicion />
            <Banqueros />
            <Movimientos />
            <AMirar />
          </div>{' '}
          <Feed />
          <p className="pg-meta">{pie()}</p>
        </div>
      </div>
    </>
  )
}

function Hero() {
  const h = hero()
  if (!h) return null
  return (
    <section className="x-card c12" id="i-hero" aria-labelledby="i-hero-t">
      <div className="x-h">
        <div>
          <h2 id="i-hero-t">{h.titulo}</h2>
          <div className="x-s">La señal más importante · De tus carteras · perfil de la cartera · {rotuloCorte()}</div>
        </div>
        <a className="btn btn-secondary" href="/cliente/carteras">
          Ver exposición
        </a>
      </div>
      <div className="hero-g">
        <p>{h.texto}</p>
        <div className="hero-v">
          <span className="l">Caja · objetivo del perfil {h.perfil}: {h.objetivo}</span>
          <b className="num">{h.peso}</b>
          <span className="x-pill o">
            <i className="x-dot" style={{ background: 'var(--p-st-err)' }} /> Sobre el objetivo
          </span>
          <svg viewBox="0 0 300 40" width="100%" role="img" aria-label={`Caja ${h.peso}, objetivo ${h.objetivo}`} style={{ display: 'block', overflow: 'visible' }}>
            <rect x="0" y="16" width="300" height="6" rx="3" fill="#E8EAED" />
            <rect x={h.objetivoX - 2} y="12" width="4" height="14" rx="2" fill="#6B6B70" />
            <circle cx={h.pesoX} cy="19" r="8" fill="#D92F38" stroke="#fff" strokeWidth="2" />
            <text x={h.objetivoX} y="38" textAnchor="middle" fontSize="11" fill="#6B6B70">objetivo</text>
          </svg>
        </div>
      </div>
    </section>
  )
}

function Patrimonio() {
  const serie = seriePatrimonio()
  const cap = capturaMensual()
  const vals = serie.map((p) => p.valor)
  const e = crearEscala(vals, [52, 752], [24, 172])
  const pts = puntos(vals, e)
  const ultimo = serie[serie.length - 1]
  const ec = crearEscala(cap.map((c) => c.valor), [0, 1], [10, 90], true)
  const paso = 700 / Math.max(1, serie.length)
  return (
    <section className="x-card c8" id="i-pat" aria-labelledby="i-pat-t">
      <div className="x-h">
        <div>
          <h2 id="i-pat-t">{tituloPatrimonio()}</h2>
          <div className="x-s">Toda la firma en CLP · la línea es el patrimonio al cierre de cada mes, las barras son aportes y retiros netos de cada mes · {rotuloCorte()}</div>
        </div>
      </div>
      <svg viewBox="0 0 760 210" width="100%" role="img" aria-label="Patrimonio administrado en pesos, doce cierres" style={{ display: 'block', overflow: 'visible' }}>
        {marcasPatrimonio(serie).map((p) => (
          <g key={p.texto}>
            <line x1="52" x2="760" y1={e.y(p.valor)} y2={e.y(p.valor)} stroke="#E8EAED" />
            <text x="0" y={e.y(p.valor) + 4} fontSize="11" fill="#6B6B70">
              {p.eje}
            </text>
          </g>
        ))}
        {serie.map((p, i) => (
          <text key={p.texto} x={e.x(i)} y="204" textAnchor="middle" fontSize="11" fill="#6B6B70">{p.etiqueta}</text>
        ))}
        <polygon points={`52,184 ${pts} 752,184`} fill="#0B0B0C" opacity=".10" />
        <polyline points={pts} fill="none" stroke="#0B0B0C" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <title>Patrimonio</title>
        </polyline>
        {serie.map((p, i) => (
          <circle key={p.texto} cx={e.x(i)} cy={e.y(p.valor)} r={i === serie.length - 1 ? 3.5 : 2} fill="#0B0B0C">
            <title>{p.texto}</title>
          </circle>
        ))}
        {ultimo ? <text x="752" y={e.y(ultimo.valor) - 10} textAnchor="end" fontSize="11" fill="#0B0B0C">{ultimo.texto}</text> : null}
      </svg>
      <svg viewBox="0 0 760 110" width="100%" role="img" aria-label="Captación neta por mes, doce cierres" style={{ display: 'block', overflow: 'visible' }}>
        <line x1="52" x2="760" y1={ec.yCero} y2={ec.yCero} stroke="#E8EAED" />
        {cap.map((c, i) => {
          const neg = Number(c.valor) < 0
          const y = ec.y(c.valor)
          const x = 52 + (serie.length - cap.length + i) * paso + 12
          return (
            <g key={c.texto}>
              <rect x={x} y={neg ? ec.yCero : y} width={Math.min(37.8, paso - 14)} height={Math.max(1, Math.abs(y - ec.yCero))} rx="3" fill={neg ? '#D92F38' : '#3E4E66'}>
                <title>{c.texto}</title>
              </rect>
              <text x={x + 18} y="105" textAnchor="middle" fontSize="11" fill="#6B6B70">{c.etiqueta}</text>
            </g>
          )
        })}
      </svg>
      <div className="x-lg">
        <span>
          <i style={{ background: 'var(--p-d-1)' }} /> Patrimonio
        </span>
        <span>
          <i style={{ background: 'var(--p-d-2)' }} /> Captación neta del mes
        </span>
        <span>
          <i style={{ background: 'var(--p-st-err)' }} /> Retiro neto
        </span>
      </div>
    </section>
  )
}

function Ingresos() {
  const ls = lineasIngreso()
  const max = ls[0]?.valor ?? '1'
  const t = textoIngresos()
  return (
    <section className="x-card c4" id="i-inc" aria-labelledby="i-inc-t">
      <div className="x-h">
        <div>
          <h2 id="i-inc-t">{t.titulo}</h2>
          <div className="x-s">{t.sub} · {ROTULO}</div>
        </div>
      </div>
      <svg viewBox="0 0 420 140" width="100%" role="img" aria-label="Ingresos devengados por tipo, MM CLP" style={{ display: 'block', overflow: 'visible' }}>
        {ls.map((l, i) => {
          const w = Math.max(3, (Number(l.valor) / Number(max)) * 170)
          return (
            <g key={l.etiqueta}>
              <text x="0" y={19 + i * 34} fontSize="12.5" fill="#0B0B0C">{l.etiqueta}</text>
              <rect x="190" y={8 + i * 34} width={w} height="14" rx="3" fill="#3E4E66" />
              <text x={198 + w} y={19 + i * 34} fontSize="12" fill="#0B0B0C">{l.monto}</text>
            </g>
          )
        })}
        <line x1="190" x2="190" y1="2" y2="136" stroke="#BDC1C6" />
      </svg>
      <p className="mini">{t.pie}</p>
    </section>
  )
}

function Rentabilidad() {
  const r = rentabilidad()
  const e = crearEscala([r.max, r.min], [0, 1], [26, 150], true)
  const paso = 640 / Math.max(1, r.barras.length)
  const marcas = [...new Set([r.max, '0', r.min])]
  return (
    <section className="x-card c7" id="i-rent" aria-labelledby="i-rent-t">
      <div className="x-h">
        <div>
          <h2 id="i-rent-t">{r.titulo}</h2>
          <div className="x-s">{r.sub}</div>
        </div>
        <a className="btn btn-ghost" href="/cliente/head">
          Ver detalle
        </a>
      </div>
      {r.barras.length === 0 ? (
        <p className="mini">Sin dato</p>
      ) : (
        <svg viewBox="0 0 720 176" width="100%" role="img" aria-label="TWR de noviembre por cartera en pesos" style={{ display: 'block', overflow: 'visible' }}>
          {marcas.map((m) => (
            <g key={m}>
              <line x1="64" x2="720" y1={e.y(m)} y2={e.y(m)} stroke={m === '0' ? '#BDC1C6' : '#E8EAED'} />
              <text x="56" y={e.y(m) + 4} textAnchor="end" fontSize="11" fill="#6B6B70">
                {porcentaje(m, m === '0' ? 0 : 2, true)}
              </text>
            </g>
          ))}
          {r.barras.map((b, i) => {
            const y = e.y(b.pct)
            const neg = Number(b.pct) < 0
            return (
              <rect key={b.cartera} x={72 + i * paso} y={neg ? e.yCero : y} width={Math.max(2, paso - 6)} height={Math.max(1, Math.abs(y - e.yCero))} rx="2" fill={neg ? '#D92F38' : '#3E4E66'}>
                <title>{b.texto}</title>
              </rect>
            )
          })}
          <text x="72" y="172" fontSize="11" fill="#6B6B70">
            mejor TWR
          </text>
          <text x="712" y="172" textAnchor="end" fontSize="11" fill="#6B6B70">
            peor TWR
          </text>
        </svg>
      )}
      <div className="x-lg">
        <span>
          <i style={{ background: 'var(--p-d-1)' }} /> Una barra por cartera en CLP
        </span>
        <span>
          <i style={{ background: 'var(--p-st-err)' }} /> TWR negativo
        </span>
      </div>
    </section>
  )
}

function Exposicion() {
  const ls = exposicion()
  let x = 0
  return (
    <section className="x-card c5" id="i-exp" aria-labelledby="i-exp-t">
      <div className="x-h">
        <div>
          <h2 id="i-exp-t">{tituloExposicion()}</h2>
          <div className="x-s">Exposición por clase de activo, CLP · {rotuloCorte()}</div>
        </div>
        <a className="btn btn-ghost" href="/cliente/carteras">
          Ver exposición
        </a>
      </div>
      <svg viewBox="0 0 520 14" width="100%" role="img" aria-label="Exposición por clase de activo" style={{ display: 'block', overflow: 'visible' }}>
        {ls.map((l) => {
          const w = Number(l.ancho) * 5.2
          const rect = w > 0 ? (
            <rect key={l.clave} x={x} y="0" width={Math.max(0, w - 2)} height="14" rx="3" fill={`var(--p-d-${l.tono})`}>
              <title>{`${l.etiqueta}: ${l.peso}`}</title>
            </rect>
          ) : null
          x += w
          return rect
        })}
      </svg>
      <ul className="el">
        {ls.map((l) => (
          <li key={l.clave}>
            <i className="x-dot" style={{ background: `var(--p-d-${l.tono})` }} />
            <span>{l.etiqueta}</span>
            <b className="num">{l.peso}</b>
          </li>
        ))}
      </ul>
      <p className="mini">
        <i className="x-dot" style={{ background: 'var(--p-st-err)' }} /> {pieExposicion()}
      </p>
    </section>
  )
}

function Banqueros() {
  const bs = banqueros()
  const t = totalFirma()
  return (
    <section className="x-card c12" id="i-bk" aria-labelledby="i-bk-t">
      <div className="x-h">
        <div>
          <h2 id="i-bk-t">{tituloBanqueros()}</h2>
          <div className="x-s">Desempeño por banquero · en el año al corte · patrimonio y captación por moneda, sin convertir · ingresos y margen son referencia interna de la pantalla · TWR en el año y diferencia con la referencia, por moneda</div>
        </div>
      </div>
      <div className="tw">
        <div className="x-t" style={{ '--cols': 'minmax(150px,1.6fr) 56px 130px 110px 130px 70px 70px 104px 92px minmax(110px,1.2fr)' } as React.CSSProperties} role="table" aria-label="Desempeño por banquero">
          <div className="x-th" role="row">
            <span>Banquero</span>
            <span className="r">Clientes</span>
            <span className="r">Patrimonio</span>
            <span className="r">Peso CLP · USD</span>
            <span className="r">Captación neta</span>
            <span className="r">Ingresos MM CLP</span>
            <span className="r">Margen bps</span>
            <span className="r">TWR</span>
            <span className="r">Contra ref.</span>
            <span>Atención</span>
          </div>
          {bs.map((b) => (
            <a key={b.id} className="x-tr lnk" role="row" href="/cliente/crm">
              <span>
                <i className="av">{b.iniciales}</i>
                {b.nombre}
              </span>
              <span className="r">{b.clientes}</span>
              <span className="r">{b.patrimonio.map((p) => <span key={p} style={{ display: 'block' }}>{p}</span>)}</span>
              <span className="r">{b.peso}</span>
              <span className="r">
                {b.captacion.map((p) => (
                  <span key={p} className={b.captacionNeg ? 'neg' : ''} style={{ display: 'block' }}>{p}</span>
                ))}
              </span>
              <span className="r">{b.ingresos}</span>
              <span className="r">{b.margen}</span>
              <span className="r">{b.twr.map((p) => <span key={p} style={{ display: 'block' }}>{p}</span>)}</span>
              <span className="r">{b.contraRef.map((p, i) => <span key={`${p}-${i}`} style={{ display: 'block' }}>{p}</span>)}</span>
              <span>{b.atencion}</span>
            </a>
          ))}
          <div className="x-tr tot" role="row">
            <span>Toda la firma</span>
            <span className="r">{t.clientes}</span>
            <span className="r">{t.patrimonio.map((p) => <span key={p} style={{ display: 'block' }}>{p}</span>)}</span>
            <span className="r">100,0 % · 100,0 %</span>
            <span className="r">{t.captacion.map((p) => <span key={p} style={{ display: 'block' }}>{p}</span>)}</span>
            <span className="r">{t.ingresos}</span>
            <span className="r">{t.margen}</span>
            <span className="r">{t.twr.map((p) => <span key={p} style={{ display: 'block' }}>{p}</span>)}</span>
            <span className="r">{t.contraRef.map((p, i) => <span key={`${p}-${i}`} style={{ display: 'block' }}>{p}</span>)}</span>
            <span />
          </div>
        </div>
      </div>
    </section>
  )
}

function Movimientos() {
  const ms = movimientosGrandes()
  return (
    <section className="x-card c7" id="i-mv" aria-labelledby="i-mv-t">
      <div className="x-h">
        <div>
          <h2 id="i-mv-t">Aportes y retiros más grandes de noviembre, en pesos.</h2>
          <div className="x-s">Movimientos del corte en CLP · {rotuloCorte()}</div>
        </div>
        <a className="btn btn-ghost" href="/cliente/movimientos">
          Ver todos
        </a>
      </div>
      <div className="tw">
        <div className="x-t" style={{ '--cols': '56px minmax(0,1.8fr) minmax(0,1fr) 110px' } as React.CSSProperties} role="table" aria-label="Movimientos más grandes de noviembre">
          <div className="x-th" role="row">
            <span>Fecha</span>
            <span>Cliente y movimiento</span>
            <span>Banquero</span>
            <span className="r">Monto CLP</span>
          </div>
          {ms.length === 0 ? <div className="x-tr" role="row"><span>Sin dato</span></div> : null}
          {ms.map((m) => (
            <div key={m.fecha + m.cliente + m.monto} className="x-tr" role="row">
              <span>{m.fecha}</span>
              <span>
                {m.cliente}
                <small>{m.detalle}</small>
              </span>
              <span>{m.banquero}</span>
              <span className={`r ${m.neg ? 'neg' : ''}`}>{m.monto}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AMirar() {
  const xs = aMirar()
  return (
    <section className="x-card c5" id="i-w" aria-labelledby="i-w-t">
      <div className="x-h">
        <div>
          <h2 id="i-w-t">Tres casos abiertos que piden una decisión del equipo.</h2>
          <div className="x-s">Lo que sigue abierto en la cola de la firma · {rotuloCorte()}</div>
        </div>
      </div>
      <ul className="wl">
        {xs.map((x) => (
          <li key={x.familia}>
            <span className={`x-pill ${x.tono}`}>{x.etiqueta}</span>
            <div>
              <b>{x.familia}</b>
              <span>{x.texto}</span>
            </div>
            <a className="btn btn-secondary" href={x.href}>
              Ver
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Feed() {
  return (
    <section aria-labelledby="i-feed-t" className="feed">
      <div className="x-h">
        <div>
          <h2 id="i-feed-t">Insights del corte.</h2>
          <div className="x-s">según tu alcance · {rotuloCorte()}</div>
        </div>
      </div>
      <div className="fg">
        {feed().map((c) => (
          <section key={c.titulo} className="fc" aria-label={c.titulo}>
            <div className="fh">
              <h3>{c.titulo}</h3>
              <span>{c.rotulo}</span>
            </div>
            <ul>
              {c.senales.map((s) => (
                <li key={s.titulo}>
                  <div className="fk">
                    <b className="num">{s.cifra}</b>
                    {s.pill ? <span className={`x-pill ${s.pillTono ?? ''}`}>{s.pill}</span> : null}
                  </div>
                  <div className="fb">
                    <b>{s.titulo}</b>
                    <span>{s.texto}</span>
                    <a href={s.href}>
                      {s.enlace + ' '}
                      <i aria-hidden="true">›</i>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
