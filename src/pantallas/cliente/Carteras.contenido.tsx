// Contenido de «Carteras»: todo sale de src/datos/vistas-carteras-cliente.ts (lecturas del conjunto de Quillay).
// Ningún bloque calcula: todo llega armado desde vistaCarteras().
import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { avisarAccion } from '@/comp/Aviso'
import AuditoriaCartera from '@/comp/AuditoriaCartera'
import {
  SEL_CARTERAS,
  SIN_DATO,
  opcionesAlcance,
  vistaCarteras,
  type Kpi,
  type PestanaCarteras,
  type SelCarteras,
  type TramoApilado,
} from '@/datos/vistas-carteras-cliente'
import { anchoBarra, numero, mesCorto } from '@/varenne/formato'
import { BarrasMensuales, LineaPatrimonio, PuenteBarras, intensidad, mayorAbsoluto } from './Cartola.graficos'

const MESES = Array.from({ length: 12 }, (_, i) => mesCorto(`2026-${String(i + 1).padStart(2, '0')}-01`).slice(0, 3))

function Tarjeta({ id, titulo, sub, children }: { id: string; titulo: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="card" aria-labelledby={id}>
      <div className="card-h">
        <div>
          <div className="card-t" id={id}>
            {titulo}
          </div>
          <div className="card-s">{sub}</div>
        </div>
      </div>
      {children}
    </section>
  )
}

const SinDato = ({ motivo }: { motivo: string }) => (
  <p className="ca-nn" style={{ marginTop: 8 }}>
    <b style={{ fontWeight: 500 }}>{SIN_DATO}.</b> {motivo}
  </p>
)

function Apilada({ etiqueta, tramos }: { etiqueta: string; tramos: TramoApilado[] }) {
  return (
    <div className="ca-stk">
      <small>{etiqueta}</small>
      <div className="ca-stack" role="img" aria-label={etiqueta}>
        {tramos.filter((t) => !t.peso.startsWith('-') && t.peso !== '0.0').map((t, i) => (
          <span key={t.etiqueta} style={{ width: `${t.peso}%`, background: t.tono, color: i < 4 ? '#FFFFFF' : '#0B0B0C' }} title={`${t.etiqueta}: ${numero(t.peso, 1)} %`}>
            {numero(t.peso, 0)} %
          </span>
        ))}
      </div>
    </div>
  )
}

const kpiVal = (k: Kpi) => (
  <>
    {k.v}
    {k.u ? <small>{k.u}</small> : null}
  </>
)

export default function CarterasContenido() {
  const [sel, setSel] = useState<SelCarteras>(SEL_CARTERAS)
  const [drawer, setDrawer] = useState(false)
  const [tabDrawer, setTabDrawer] = useState<'firma' | 'familia' | 'cartera'>('firma')
  const [q, setQ] = useState('')
  // Cartera abierta en la auditoría (posiciones por clase y linaje).
  const [auditada, setAuditada] = useState<string | null>(null)
  const v = useMemo(() => vistaCarteras(sel), [sel])
  const opciones = useMemo(opcionesAlcance, [])

  useEffect(() => {
    if (!drawer) return
    const alTecla = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', alTecla)
    return () => document.removeEventListener('keydown', alTecla)
  }, [drawer])

  const filtradas = opciones.filter((o) => o.grupo === tabDrawer && (q === '' || `${o.nombre} ${o.sub}`.toLowerCase().includes(q.toLowerCase())))
  const elegir = (scope: string) => {
    setSel({ ...sel, scope, todas: false })
    setDrawer(false)
    setQ('')
  }
  const cuenta = (g: 'firma' | 'familia' | 'cartera') => opciones.filter((o) => o.grupo === g).length
  const maxMapa = v.ren.mapa ? mayorAbsoluto(v.ren.mapa.flatMap((f) => f.celdas.map((c) => c.pct ?? '0'))) : '0'
  const pmc = 'minmax(0, 2.1fr) 120px repeat(7, minmax(66px, 1fr)) 68px 62px'

  return (
    <>
      <div className="pg ca-pg">
        <div className="ca-top">
          <div className="as-wrap">
            <button className="as-pill" type="button" aria-haspopup="dialog" aria-expanded={drawer} aria-label={`Alcance: ${v.pill.nombre}. Abre el panel para cambiarlo`} onClick={() => setDrawer(!drawer)}>
              <i className="as-ic">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 15V9l3.5-2.5L11 9l5-3.5V15" />
                  <path d="M4 15h12" />
                </svg>
              </i>{' '}
              <span className="as-tx">
                <small>Alcance</small>
                <b>
                  {v.pill.nombre}
                  {v.pill.sub ? <span> · {v.pill.sub}</span> : null}
                </b>
              </span>{' '}
              <svg className="pc-ic as-chev" viewBox="0 0 20 20" aria-hidden="true">
                <rect x="3.5" y="4.5" width="13" height="11" rx="2.5" />
                <path d="M12 4.5v11" />
              </svg>
            </button>
          </div>{' '}
          <div className="ca-topr">
            <button className="btn btn-secondary ca-b" type="button" onClick={avisarAccion}>
              Exportar PDF
            </button>
          </div>
        </div>{' '}
        <div className="ca-head">
          <h1>{v.titulo}</h1>{' '}
          <span className="pg-meta">
            {v.meta} · {v.rotulo}
          </span>
        </div>{' '}
        <div className="ca-strip" role="list" aria-label="Datos de la cartola">
          {v.strip.map((s) => (
            <div className="ca-sc" role="listitem" key={s.l}>
              <span className="eyebrow">{s.l}</span>
              <b>{s.v}</b>
              <small>{s.s}</small>
            </div>
          ))}
        </div>{' '}
        <div className="ca-kpis">
          {v.kpis.map((k, i) => (
            <div className={`ca-kpi ${['h-agua', 'h-menta', 'h-durazno', 'h-rosa'][i] ?? ''}`} key={k.k}>
              <span className="k">
                {k.k}
                <small>{k.kSub}</small>
              </span>
              <span className="v" style={k.v === SIN_DATO ? { color: 'var(--fg-muted)', fontSize: 24 } : undefined}>
                {kpiVal(k)}
              </span>
              <span className="s">{k.s}</span>
              <span className="s2">{k.s2}</span>
            </div>
          ))}
        </div>{' '}
        <div className="tabs ca-tabs" role="tablist" aria-label="Vista de la cartola">
          {v.tabs.map((t) => (
            <button key={t.id} className="tab" role="tab" type="button" aria-selected={sel.tab === t.id} onClick={() => setSel({ ...sel, tab: t.id as PestanaCarteras })}>
              {t.nombre}
            </button>
          ))}
        </div>{' '}
        {sel.tab === 'res' ? (
          <div className="ca-g ca-ga">
            <div className="ca-col">
              <Tarjeta id="ca-t11" titulo="Patrimonio mes a mes" sub={v.res.sub}>
                <LineaPatrimonio puntos={v.res.serie} moneda={v.moneda} />
              </Tarjeta>
            </div>
            <div className="ca-col">
              <Tarjeta id="ca-t12" titulo="De dónde viene el cambio" sub={v.res.subPuente}>
                <PuenteBarras lineas={v.res.puente} moneda={v.moneda} />
                <span className="ca-nn">{v.res.cuadra} Valorización es el cambio de precio y de moneda.</span>
              </Tarjeta>
            </div>
          </div>
        ) : null}
        {sel.tab === 'ren' ? (
          <>
            <div className="ca-g ca-ga">
              <div className="ca-col">
                <Tarjeta id="ca-t2" titulo="Rentabilidad mes a mes" sub={v.ren.subMensual}>
                  {v.ren.mensual ? <BarrasMensuales barras={v.ren.mensual} /> : <SinDato motivo="Este alcance aún no tiene cierres mensuales." />}
                </Tarjeta>
              </div>
              <div className="ca-col">
                <section className="card" aria-labelledby="ca-t3">
                  <div className="card-h">
                    <div>
                      <div className="card-t" id="ca-t3">
                        Rentabilidad por período
                      </div>
                      <div className="card-s">{v.ren.subPeriodos}</div>
                    </div>
                  </div>
                  {v.ren.periodos ? (
                    <div role="table" aria-label="Rentabilidad por período">
                      <div className="ca-tr ca-th ca-pt">
                        <span>Período</span>
                        <span className="n">Cartera</span>
                        <span className="n">Benchmark</span>
                        <span className="n">Diferencia</span>
                      </div>
                      {v.ren.periodos.map((p) => (
                        <div className="ca-tr ca-pt" key={p.sub}>
                          <span>
                            <b>{p.etiqueta}</b>
                          </span>
                          <span className={`n ${p.pct.startsWith('−') ? 'neg' : ''}`}>{p.pct}</span>
                          <span className="n">{p.ref}</span>
                          <span className={`n ${p.dif.startsWith('−') ? 'neg' : ''}`}>{p.dif}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <SinDato motivo="Este alcance aún no tiene cierres mensuales." />
                  )}
                </section>
              </div>
            </div>
            {v.ren.mapa ? (
              <section className="card" aria-labelledby="ca-t5">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t5">
                      Retornos por año y mes
                    </div>
                    <div className="card-s">TWR mensual de la cartera, % · año calendario de la cartera y de su benchmark</div>
                  </div>
                </div>
                <div role="table" aria-label="Retornos por año y mes">
                  <div className="ca-mx h">
                    <span>Año</span>
                    {MESES.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                    <span>Año</span>
                    <span>Bench.</span>
                  </div>
                  {v.ren.mapa.map((f, i, arr) => (
                    <div className={`ca-mx ${i === arr.length - 1 ? 'last' : ''}`} key={f.anio}>
                      <span>{f.anio}</span>
                      {f.celdas.map((c) => {
                        if (c.pct === null) return <span key={c.mes}>—</span>
                        const base = c.pct.startsWith('-') ? 'var(--p-st-err)' : 'var(--p-n-900)'
                        return (
                          <span key={c.mes} style={{ background: `color-mix(in srgb, ${base} ${intensidad(c.pct, maxMapa)}%, var(--p-n-0))`, borderRadius: 4 }}>
                            {numero(c.pct, 1, true)}
                          </span>
                        )
                      })}
                      <span className="t">{f.anual === SIN_DATO ? '—' : f.anual}</span>
                      <span className="t">{f.bench === SIN_DATO ? '—' : f.bench}</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            <section className="card" aria-labelledby="ca-t6">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t6">
                    Rentabilidad por cartera
                  </div>
                  <div className="card-s">{v.ren.subCarteras}</div>
                </div>
              </div>
              <div role="table" aria-label="Rentabilidad por cartera" data-vk="ca-bc" data-vk-name="Rentabilidad por cartera" data-vk-inline="1" data-vk-h=".ca-th">
                <div className="ca-tr ca-th ca-bc" style={{ gridTemplateColumns: 'minmax(0,1.8fr) 140px 100px 100px 100px' }}>
                  <span>Cartera</span>
                  <span className="n">Patrimonio</span>
                  <span className="n">En el año</span>
                  <span className="n">12 meses</span>
                  <span className="n">Desde el inicio</span>
                </div>
                {v.ren.filas.map((f) => (
                  <div className="ca-tr ca-bc" key={f.id} style={{ gridTemplateColumns: 'minmax(0,1.8fr) 140px 100px 100px 100px' }}>
                    <button className="au-lk" type="button" title={`Auditar ${f.nombre}`} onClick={() => setAuditada(f.id)}>
                      <b>{f.nombre}</b>
                      <span className="sub">{f.sub}</span>
                    </button>
                    <span className="n">{f.aum}</span>
                    <span className={`n ${f.neg ? 'neg' : ''}`}>{f.ytd}</span>
                    <span className="n">{f.doce}</span>
                    <span className="n">{f.inicio}</span>
                  </div>
                ))}
              </div>
              {v.ren.total > 8 ? (
                <button className="asd-lk" type="button" onClick={() => setSel({ ...sel, todas: !sel.todas })}>
                  {sel.todas ? 'Ver solo las 8 mayores' : `Ver las ${v.ren.total}`}
                </button>
              ) : null}
            </section>
          </>
        ) : null}
        {sel.tab === 'expo' ? (
          <>
            <section className="card pm" aria-labelledby="ca-t10">
              <div className="pm-top">
                <div className="pm-ti">
                  <div className="card-t" id="ca-t10">
                    Mapa de política por cartera
                  </div>
                  <div className="card-s">{v.expo.subMapa}</div>
                </div>
              </div>
              <div className="pm-scroll">
                <div className="pm-tbl" role="table" aria-label="Mapa de política por cartera" data-vk="pm-tbl" data-vk-name="Mapa de política por cartera" data-vk-inline="1" data-vk-h=".pm-hd" data-vk-r=".pm-r" style={{ '--pmc': pmc, minWidth: 980 } as CSSProperties}>
                  <div className="pm-r pm-hd" role="row">
                    <span role="columnheader">Cartera</span>
                    <span className="pm-x" role="columnheader">
                      Mandato
                    </span>
                    <span className="pm-x" role="columnheader">
                      Custodios
                    </span>
                    <span className="pm-c" role="columnheader">
                      Patrimonio
                    </span>
                    {v.expo.clases.map((c) => (
                      <span className="pm-c" role="columnheader" key={c.clave}>
                        {c.etiqueta}
                      </span>
                    ))}
                    <span className="pm-c" role="columnheader">
                      Total
                    </span>
                    <span className="pm-c" role="columnheader" title="Clases fuera del rango de la política de su perfil">
                      Desvíos
                    </span>
                  </div>
                  {v.expo.filas.map((f) => (
                    <div className="pm-r" role="row" key={f.id}>
                      <span className="pm-nm">
                        <button className="au-lk" type="button" title={`Auditar ${f.nombre}`} onClick={() => setAuditada(f.id)}>
                          <b>{f.nombre}</b>
                          <small>{f.sub}</small>
                        </button>
                      </span>
                      <span className="pm-x">{f.mandato}</span>
                      <span className="pm-x">{f.custodios}</span>
                      <span className="pm-c" style={{ whiteSpace: 'nowrap' }}>{f.aum}</span>
                      {f.celdas.map((c, i) => (
                        <span className={`pm-c${c.fuera ? ' o' : ''}`} key={i} title={c.rango}>
                          <i>obj {c.obj}</i>
                          {c.v}
                        </span>
                      ))}
                      <span className="pm-c pm-t">{f.total}</span>
                      <span className={`pm-c pm-d ${f.fuera ? 'o' : 'z'}`}>{f.desvios}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pm-ft">
                <div className="l">
                  <span>
                    Mostrando {v.expo.mostradas} de {v.expo.total} carteras · de mayor a menor patrimonio, por moneda
                  </span>
                  {v.expo.total > 8 ? (
                    <button className="asd-lk" type="button" onClick={() => setSel({ ...sel, todas: !sel.todas })}>
                      {sel.todas ? 'Ver solo las 8 mayores' : `Ver las ${v.expo.total}`}
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="pm-cf">Cada fila suma 100 % según el cierre. Para auditar las posiciones de una cartera y el linaje de cada cifra, elige su nombre.</div>
            </section>
            <div className="ca-g">
              <section className="card" aria-labelledby="ca-t7">
                <div className="card-h">
                  <div className="ca-hx">
                    <div className="card-t" id="ca-t7">
                      Exposición por {v.expo.vistas.find((x) => x.clave === sel.exView)?.etiqueta.toLowerCase()}
                    </div>
                    <div className="card-s">{v.expo.subExposicion}</div>
                  </div>
                  <div className="seg" role="group" aria-label="Ver la exposición por">
                    {v.expo.vistas.map((x) => (
                      <button key={x.clave} type="button" aria-pressed={sel.exView === x.clave} onClick={() => setSel({ ...sel, exView: x.clave })}>
                        {x.etiqueta}
                      </button>
                    ))}
                  </div>
                </div>
                <Apilada etiqueta="Asignación al corte" tramos={(v.expo.vistas.find((x) => x.clave === sel.exView)?.lineas ?? []).map((l) => ({ etiqueta: l.nombre, peso: l.peso, tono: l.tono }))} />
                <div>
                  {(v.expo.vistas.find((x) => x.clave === sel.exView)?.lineas ?? []).map((l, i, arr) => (
                    <div className={`ca-er ${i === arr.length - 1 ? 'last' : ''}`} key={l.nombre}>
                      <span className="ca-en">
                        <i style={{ background: l.tono }} />
                        <span>
                          <b>{l.nombre}</b>
                          <small>{l.sub}</small>
                        </span>
                      </span>
                      <span className="ca-eb">
                        <i className="tr" />
                        <i className="fl" style={{ width: `${anchoBarra(l.peso)}%` }} />
                      </span>
                      <span className="ca-ev">
                        <b>{l.valor}</b>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="card" aria-labelledby="ca-t8">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t8">
                      Al inicio y al cierre
                    </div>
                    <div className="card-s">cómo se movió la asignación en los últimos cierres</div>
                  </div>
                </div>
                <Apilada etiqueta={v.expo.inicio.rotulo} tramos={v.expo.inicio.tramos} />
                <Apilada etiqueta={v.expo.cierre.rotulo} tramos={v.expo.cierre.tramos} />
                <div className="ca-leg">
                  {v.expo.cierre.tramos.map((t) => (
                    <span key={t.etiqueta}>
                      <i className="sq" style={{ background: t.tono, boxShadow: 'inset 0 0 0 1px rgba(32,33,36,.2)' }} />
                      {t.etiqueta}
                    </span>
                  ))}
                </div>
                <span className="ca-nn">Los pesos cambian por flujos y por el efecto de mercado; el rebalanceo lo decide el asesor.</span>
              </section>
            </div>
          </>
        ) : null}
        {sel.tab === 'pos' ? (
          <>
            <div className="ca-kpis">
              {v.pos.kpis.map((k) => (
                <div className="ca-kpi" key={k.k}>
                  <span className="k">{k.k}</span>
                  <span className="v" style={k.v === SIN_DATO ? { color: 'var(--fg-muted)', fontSize: 24 } : undefined}>
                    {k.v}
                  </span>
                  <span className="s2">{k.s2}</span>
                </div>
              ))}
            </div>
            <section className="card" aria-labelledby="ca-t9">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t9">
                    Las diez posiciones de mayor valor
                  </div>
                  <div className="card-s">de {v.pos.todas} en el alcance · valor en {v.moneda}</div>
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {v.esCartera ? (
                    <button className="btn btn-ghost" type="button" onClick={() => setAuditada(sel.scope.slice('cartera:'.length))}>
                      Auditar la cartera
                    </button>
                  ) : null}
                  <a className="btn btn-ghost" href="/cliente/posiciones">
                    Ver todas en Posiciones
                  </a>
                </div>
              </div>
              <div role="table" aria-label="Posiciones del alcance" data-vk="ca-hl" data-vk-name="Posiciones del alcance" data-vk-inline="1" data-vk-h=".ca-th">
                <div className="ca-tr ca-th ca-hl" style={{ '--hc': 'minmax(0,2.2fr) 130px 72px 110px 110px' } as CSSProperties}>
                  <span>Instrumento</span>
                  <span className="n">Valor</span>
                  <span className="n">Peso</span>
                  <span className="n">Var. precio mes</span>
                  <span className="n">No realizado</span>
                </div>
                {v.pos.filas.map((f) => (
                  <Fragment key={f.id}>
                    <div className="ca-tr ca-hl" style={{ '--hc': 'minmax(0,2.2fr) 130px 72px 110px 110px' } as CSSProperties}>
                      <span className="ca-nm">
                        <span>
                          <b>{f.nombre}</b>
                          <span className="sub">{f.sub}</span>
                        </span>
                      </span>
                      <span className="n">{f.valor}</span>
                      <span className="n">{f.peso}</span>
                      <span className={`n ${f.neg ? 'neg' : ''}`}>{f.variacion}</span>
                      <span className="n">{f.noRealizado}</span>
                    </div>
                  </Fragment>
                ))}
                <div className="ca-tr ca-hl tot last" style={{ '--hc': 'minmax(0,2.2fr) 130px 72px 110px 110px' } as CSSProperties}>
                  <span>Total del alcance</span>
                  <span className="n">{v.pos.valorTotal}</span>
                  <span className="n">100,0 %</span>
                  <span className="n" />
                  <span className="n" />
                </div>
              </div>
              <span className="ca-nn">El valor total es el patrimonio del cierre; cinco y diez mayores suman el peso de las posiciones de mayor valor.</span>
            </section>
          </>
        ) : null}
        <section className="ca-notes" aria-label="Notas y metodología">
          <div className="eyebrow">Notas y metodología</div>{' '}
          <ol>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Rentabilidad.</b> TWR (rentabilidad ponderada por tiempo) de cada cartera en su moneda base, neta de gastos. Para una familia o la firma se encadena la de sus carteras, ponderada por su patrimonio al inicio de cada mes; el peso chileno y el dólar van por separado.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Benchmark.</b> Cada perfil tiene una referencia por moneda (Referencia Conservador, Moderado o Agresivo, en CLP y en USD), con serie mensual. Para varias carteras se combina la de cada una, ponderada por su patrimonio. Los rangos de política son los de la versión vigente de la política de inversión.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Monedas.</b> El peso chileno y el dólar nunca se suman: cada cartera va en su moneda base y las cifras de USD aparecen aparte.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Cierre.</b> {v.notas.cierre}
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Auditable.</b> Datos al {v.notas.corte}.
              </span>
            </li>
          </ol>{' '}
          <div className="ca-foot">
            <button className="btn btn-secondary ca-b" type="button" onClick={avisarAccion}>
              Exportar PDF
            </button>
            <span className="mini">varenne prepara; la decisión es tuya.</span>
          </div>
        </section>
      </div>
      {auditada ? <AuditoriaCartera carteraId={auditada} ventana="ytd" onCerrar={() => setAuditada(null)} /> : null}
      {drawer ? (
        <>
          <div className="asd-v" onClick={() => setDrawer(false)} />{' '}
          <aside className="asd" role="dialog" aria-modal="true" aria-label="Elegir alcance: firma, familia o cartera">
            <header className="asd-h">
              <div className="asd-t">
                <h3>Alcance</h3>
                <p>
                  {'Ahora ves '}
                  <b>{v.pill.nombre}</b>
                </p>
              </div>{' '}
              <div className="asd-s">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" />
                  <path d="M13 13l4 4" />
                </svg>{' '}
                <input className="as-q" type="search" placeholder="Busca por familia o cartera" aria-label="Buscar en todo el alcance" spellCheck="false" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>{' '}
              <button className="asd-x" type="button" aria-label="Cerrar el panel de alcance" onClick={() => setDrawer(false)}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                </svg>
              </button>{' '}
              <div className="tabs asd-tabs" role="tablist" aria-label="Cómo elegir el alcance">
                {(
                  [
                    ['firma', 'Toda la firma'],
                    ['familia', 'Familias'],
                    ['cartera', 'Carteras'],
                  ] as const
                ).map(([g, n]) => (
                  <button key={g} className="tab" role="tab" type="button" aria-selected={tabDrawer === g} onClick={() => setTabDrawer(g)}>
                    {n}
                    {g === 'firma' ? null : <span className="n">{cuenta(g)}</span>}
                  </button>
                ))}
              </div>
            </header>{' '}
            <div className="asd-bd">
              <div className="asd-main" role="tabpanel">
                <section className="asd-pn">
                  <p className="asd-lead">Elige una sola opción: la pantalla cambia al instante.</p>
                  <div className="asd-l1" role="radiogroup" aria-label="Alcance">
                    {filtradas.map((o) => (
                      <button key={o.valor} className="asd-r" type="button" role="radio" aria-checked={sel.scope === o.valor} onClick={() => elegir(o.valor)}>
                        <span className="asd-rt">
                          <b>{o.nombre}</b>
                          <small>{o.sub}</small>
                        </span>{' '}
                        <span className="asd-rr">
                          <b>{o.meta}</b>
                        </span>
                      </button>
                    ))}
                  </div>
                  {filtradas.length === 0 ? (
                    <div className="asd-none">
                      <p>
                        Nada coincide con «<b>{q}</b>».
                      </p>
                    </div>
                  ) : null}
                </section>
              </div>
              <aside className="asd-pv" aria-label="Resumen del alcance elegido">
                <div className="asd-pvb">
                  <div className="asd-ph">
                    <h4 className="asd-pt">{v.pill.nombre}</h4> <span className="asd-cur">Es tu alcance actual</span>
                  </div>
                  <dl className="asd-st">
                    <div>
                      <dt>Carteras</dt>
                      <dd>{v.nCarteras}</dd>
                    </div>
                    <div>
                      <dt>Patrimonio al corte</dt>
                      <dd>{v.kpis[0] ? kpiVal(v.kpis[0]) : null}</dd>
                    </div>
                  </dl>
                </div>
              </aside>
            </div>
          </aside>
        </>
      ) : null}
    </>
  )
}
