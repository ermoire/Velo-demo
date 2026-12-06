// Origen: Insights.dc.html (G0 · Gerencia · Insights (visión general + insights))
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Insights.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import Component from './Insights.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import { kpis, encabezado, hero, seriePatrimonio, capturaMensual, tituloPatrimonio, lineasIngreso, textoIngresos, rentabilidad, exposicion, tituloExposicion, pieExposicion, banqueros, totalFirma, tituloBanqueros, movimientosGrandes, aMirar, feed, pie, rotuloCorte, ROTULO, marcasPatrimonio, mesMayorCaptacion } from './Insights.datos'
import { mesLargo } from '@/varenne/formato'
import { CORTE } from '@/datos/vistas'
import { crearEscala, puntos } from './Insights.graficos'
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
              <a className="btn btn-accent" href="/cliente/home">
                Preguntar a varenne
              </a>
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
        <a className="btn btn-accent" href="/cliente/carteras">
          Ver exposición
        </a>
      </div>
      <div className="hero-g">
        <p>{h.texto}</p>
        <div className="hero-v">
          <span className="l">
            Caja · objetivo del perfil {h.perfil}: {h.objetivo}
            {h.banda ? ` · política ${h.banda.min.replace(' %', '')}–${h.banda.max}` : ''}
          </span>
          <b className="num">{h.peso}</b>
          <span className="x-pill o">
            <i className="x-dot" style={{ background: 'var(--p-st-err)' }} /> Sobre el objetivo
          </span>
          <div className="hero-track" aria-hidden="true">
            <i className="ht-rail" />
            {h.banda ? <i className="ht-band" style={{ left: `${h.banda.x0 / 3}%`, width: `${(h.banda.x1 - h.banda.x0) / 3}%` }} /> : null}
            <i className="ht-obj" style={{ left: `${h.objetivoX / 3}%` }} />
            <i className="ht-dot" style={{ left: `${h.pesoX / 3}%` }} />
            {h.banda ? (
              <>
                <span className="ht-l" style={{ left: `${h.banda.x0 / 3}%` }}>{h.banda.min}</span>
                <span className="ht-l" style={{ left: `${h.banda.x1 / 3}%` }}>{h.banda.max}</span>
              </>
            ) : null}
          </div>
          <span className="sr-only">{`Caja ${h.peso}, objetivo ${h.objetivo}${h.banda ? `, política entre ${h.banda.min} y ${h.banda.max}` : ''}`}</span>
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
  const mayor = mesMayorCaptacion(cap)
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
              <rect x={x} y={neg ? ec.yCero : y} width={Math.min(37.8, paso - 14)} height={Math.max(1, Math.abs(y - ec.yCero))} rx="3" fill={neg ? '#D92F38' : c === mayor ? '#0B0B0C' : '#3E4E66'}>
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
        {mayor && Number(mayor.valor) > 0 ? (
          <span>
            <i style={{ background: '#0B0B0C' }} /> Mes más grande: {mayor.etiqueta}
          </span>
        ) : null}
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
  const vals = r.puntos.flatMap((p) => [p.cartera, p.referencia])
  // Eje en pasos de 2 puntos que contienen la serie (y el cero); solo presentación.
  const lo = Math.min(0, Math.floor(Math.min(...vals.map(Number)) / 2) * 2)
  const hi = Math.max(2, Math.ceil(Math.max(...vals.map(Number)) / 2) * 2)
  const marcas: string[] = []
  for (let m = lo; m <= hi; m += 2) marcas.push(String(m))
  const e = crearEscala([String(lo), String(hi)], [64, 704], [16, 150])
  const x = (i: number) => 64 + (i * 640) / Math.max(1, r.puntos.length - 1)
  const linea = (k: 'cartera' | 'referencia') => r.puntos.map((p, i) => `${x(i).toFixed(1)},${e.y(p[k]).toFixed(1)}`).join(' ')
  const ult = r.puntos[r.puntos.length - 1]
  const n = r.puntos.length - 1
  return (
    <section className="x-card c7" id="i-rent" aria-labelledby="i-rent-t">
      <div className="x-h">
        <div>
          <h2 id="i-rent-t">{r.titulo}</h2>
          <div className="x-s">{r.sub}</div>
        </div>
        <a className="btn btn-ghost" href="/cliente/carteras">
          Ver detalle
        </a>
      </div>
      {r.puntos.length > 0 ? (
        <svg viewBox="0 0 720 176" width="100%" role="img" aria-label="Rentabilidad acumulada en el año de la firma frente a su referencia, en pesos" style={{ display: 'block', overflow: 'visible' }}>
          {marcas.map((m) => (
            <g key={m}>
              <line x1="64" x2="712" y1={e.y(m)} y2={e.y(m)} stroke={m === '0' ? '#BDC1C6' : '#E8EAED'} />
              <text x="52" y={e.y(m) + 4} textAnchor="end" fontSize="11" fill="#6B6B70">
                {`${m.replace('-', '−')} %`}
              </text>
            </g>
          ))}
          {r.puntos.map((p, i) => (
            <text key={p.etiqueta} x={x(i)} y="172" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {p.etiqueta}
            </text>
          ))}
          <polygon points={`64,${e.y('0')} ${linea('cartera')} ${x(n)},${e.y('0')}`} fill="#3E4E66" opacity=".08" />
          <polyline points={linea('referencia')} fill="none" stroke="#9AA0A6" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round">
            <title>Referencia</title>
          </polyline>
          <polyline points={linea('cartera')} fill="none" stroke="#3E4E66" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round">
            <title>Firma</title>
          </polyline>
          {r.puntos.map((p, i) => (
            <circle key={p.etiqueta} cx={x(i)} cy={e.y(p.cartera)} r={i === n ? 4 : 2.5} fill="#3E4E66" stroke="#fff" strokeWidth={i === n ? 1.5 : 0}>
              <title>{p.texto}</title>
            </circle>
          ))}
          {ult ? <circle cx={x(n)} cy={e.y(ult.referencia)} r="3.5" fill="#9AA0A6" stroke="#fff" strokeWidth="1.5"><title>{ult.texto}</title></circle> : null}
        </svg>
      ) : null}
      <div className="x-lg">
        <span>
          <i style={{ background: '#3E4E66' }} /> Firma en CLP
        </span>
        <span>
          <i style={{ background: '#9AA0A6' }} /> Referencia combinada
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
          <div className="x-s">Movimientos más grandes del mes · MM CLP · {rotuloCorte()}</div>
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
            <span className="r">Monto MM CLP</span>
          </div>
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
          <h2 id="i-feed-t">Insights de hoy.</h2>
          <div className="x-s">carteras al cierre de {mesLargo(CORTE)} · según tu alcance · {rotuloCorte()}</div>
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
