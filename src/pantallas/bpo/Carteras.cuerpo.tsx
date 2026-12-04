// Cuerpo de Carteras (BPO): alcance, período y moneda; todo sale de modeloCartola360() (datos de Quillay).
// Benchmark, atribución, riesgo y rangos de política vienen de src/datos/referencias, como en la Cartola 360.
import { useState } from 'react'
import { avisarAccion } from '@/comp/Aviso'
import AuditoriaCartera from '@/comp/AuditoriaCartera'
import { DATOS, SIN_DATO, rotuloCorte } from '@/datos/vistas'
import { modeloCartola360, opcionesAlcance, opcionesVentana, resumenDe } from '@/datos/vistas-cartola360'
import { etiquetaMoneda, fecha, numero, porcentaje } from '@/varenne/formato'
import { Apilada, BarrasMeses, COLORES_APILADA, LineaSerie, SinDatoBloque } from './Cartola360.graficos'
import { ETIQUETA_CLASE, carterasDe, perfilDe } from '@/varenne/lectura'
import { cifraUnidad } from '@/datos/vistas-auditoria'
import { twrCartera } from '@/datos/referencias'

const TABS = ['Rentabilidad', 'Exposición', 'Posiciones', 'Resumen'] as const
type Tab = (typeof TABS)[number]

const colsPeriodo = { gridTemplateColumns: 'minmax(0,1.6fr) repeat(3,minmax(0,.7fr))' }
const colsPos = { gridTemplateColumns: 'minmax(0,1.9fr) 110px 72px 88px 120px' }
const colsPuente = { gridTemplateColumns: 'minmax(0,1fr) 140px' }
const sel = { height: 40, borderRadius: 12, border: '1px solid var(--line-2)', background: 'var(--bg)', padding: '0 12px', font: 'inherit', color: 'var(--fg)' }

export default function CarterasCuerpo() {
  const [clave, setClave] = useState('cartera:C01')
  const [ventana, setVentana] = useState(DATOS.ventanas[0]?.id ?? '2026-11')
  const [moneda, setMoneda] = useState('CLP')
  const [tab, setTab] = useState<Tab>('Rentabilidad')
  // Cartera abierta en la auditoría (posiciones por clase y linaje), en el período elegido.
  const [auditada, setAuditada] = useState<string | null>(null)
  const m = modeloCartola360(clave, ventana, moneda)
  const monedas = m ? [...new Set(m.alcance.monedas.map((x) => x.moneda))] : ['CLP']
  const monSel = m ? (resumenDe(m.alcance, moneda)?.moneda ?? monedas[0] ?? 'CLP') : 'CLP'

  return (
    <div className="pg ca-pg">
      <div className="ca-top">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select aria-label="Alcance" style={sel} value={clave} onChange={(e) => setClave(e.target.value)}>
            {opcionesAlcance().map((g) => (
              <optgroup key={g.grupo} label={g.grupo}>
                {g.items.map((o) => (
                  <option key={o.clave} value={o.clave}>
                    {o.nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <select aria-label="Período" style={sel} value={ventana} onChange={(e) => setVentana(e.target.value)}>
            {opcionesVentana().map((v) => (
              <option key={v.id} value={v.id}>
                {v.rotulo}
              </option>
            ))}
          </select>
          <select aria-label="Moneda" style={sel} value={monSel} onChange={(e) => setMoneda(e.target.value)}>
            {monedas.map((x) => (
              <option key={x} value={x}>
                {etiquetaMoneda(x)}
              </option>
            ))}
          </select>
        </div>
        <div className="ca-topr">
          {m?.esCartera ? (
            <button className="btn btn-secondary ca-b" type="button" onClick={() => setAuditada(clave.slice('cartera:'.length))}>
              Auditar la cartera
            </button>
          ) : null}
          <button className="btn btn-secondary ca-b" type="button" onClick={avisarAccion}>
            Exportar PDF
          </button>
        </div>
      </div>
      {!m ? (
        <div className="ca-emp">
          <h2>Este alcance aún no tiene cartolas cerradas</h2>
          <p>{SIN_DATO}</p>
        </div>
      ) : (
        <>
          <div className="ca-head">
            <h1>{m.titulo}</h1>
            <span className="pg-meta">{m.meta}</span>
          </div>
          <div className="ca-strip" role="list" aria-label="Datos de la cartola">
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Alcance</span>
              <b>{m.alcance.nombre}</b>
              <small>{m.esCartera ? 'una cartera' : 'varias carteras'}</small>
            </div>
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Período</span>
              <b>{m.ventanaRotulo}</b>
              <small>cierres mensuales</small>
            </div>
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Moneda base</span>
              <b>{etiquetaMoneda(m.moneda)}</b>
              <small>monedas siempre separadas</small>
            </div>
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Corte</span>
              <b>{fecha(DATOS.firma.corte)}</b>
              <small>{rotuloCorte()}</small>
            </div>
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Benchmark</span>
              <b>{m.benchmark.nombre}</b>
              <small>{m.benchmark.s}</small>
            </div>
          </div>
          <div className="ca-kpis">
            {m.kpis.slice(0, 4).map((k) => (
              <div className="ca-kpi" key={k.l}>
                <span className="k">{k.l}</span>
                <span className="v">
                  {k.n}
                  {k.u ? <small>{k.u}</small> : null}
                </span>
                <span className="s">{k.s}</span>
              </div>
            ))}
          </div>
          <div className="tabs ca-tabs" role="tablist" aria-label="Vista de la cartola">
            {TABS.map((t) => (
              <button key={t} className="tab" role="tab" type="button" aria-selected={tab === t ? 'true' : 'false'} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>

          {tab === 'Rentabilidad' ? (
            <div className="ca-g ca-ga">
              <div className="ca-col">
                <section className="card" aria-labelledby="ca-t1">
                  <div className="card-h">
                    <div>
                      <div className="card-t" id="ca-t1">
                        {m.evolucion.titulo}
                      </div>
                      <div className="card-s">{m.evolucion.sub}</div>
                    </div>
                  </div>
                  <LineaSerie puntos={m.evolucion.puntos} moneda={m.moneda} etiqueta="Patrimonio al cierre de cada mes" />
                  <span className="ca-nn">
                    Benchmark: {m.benchmark.nombre}, {m.benchmark.s}. Capital aportado: {m.capitalAportado}.
                  </span>
                </section>
                <section className="card" aria-labelledby="ca-t2">
                  <div className="card-h">
                    <div>
                      <div className="card-t" id="ca-t2">
                        {m.meses ? m.meses.titulo : 'Rentabilidad mensual'}
                      </div>
                      <div className="card-s">{m.meses ? m.meses.sub : 'TWR mensual'}</div>
                    </div>
                  </div>
                  {m.meses ? <BarrasMeses barras={m.meses.barras} /> : <SinDatoBloque titulo="Sin cierres" texto="Este alcance aún no tiene cierres mensuales." />}
                </section>
              </div>
              <section className="card" aria-labelledby="ca-t3">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t3">
                      {m.periodos.titulo}
                    </div>
                    <div className="card-s">{m.periodos.sub}</div>
                  </div>
                </div>
                <div role="table" aria-label={m.periodos.titulo}>
                  <div className="ca-tr ca-th" style={colsPeriodo}>
                    <span>{m.periodos.col1}</span>
                    <span className="n">TWR</span>
                    <span className="n">Referencia</span>
                    <span className="n">Exceso, pts</span>
                  </div>
                  {m.periodos.filas.map((f) => (
                    <div className="ca-tr" style={colsPeriodo} key={f.etiqueta}>
                      <span>{f.etiqueta}</span>
                      <span className="n">{f.cartera}</span>
                      <span className="n">{f.referencia}</span>
                      <span className="n">{f.exceso}</span>
                    </div>
                  ))}
                </div>
                <span className="ca-nn">
                  Atribución por clase, {m.ventanaRotulo.toLowerCase()}:{' '}
                  {m.atribucion.filas.map((f) => `${ETIQUETA_CLASE[f.clase]} ${numero(f.puntos, 2, true)}`).join(' · ')} puntos.
                </span>
              </section>
            </div>
          ) : null}

          {tab === 'Exposición' ? (
            <div className="ca-g ca-ga">
              <section className="card" aria-labelledby="ca-t4">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t4">
                      {m.composicion.titulo}
                    </div>
                    <div className="card-s">{m.composicion.sub}</div>
                  </div>
                </div>
                <div role="table" aria-label="Composición frente al perfil">
                  <div className="ca-tr ca-th" style={colsPeriodo}>
                    <span>Clase</span>
                    <span className="n">Peso</span>
                    <span className="n">Objetivo</span>
                    <span className="n">Rango</span>
                  </div>
                  {m.composicion.filas.map((f) => (
                    <div className="ca-tr" style={colsPeriodo} key={f.clave}>
                      <span>{f.etiqueta}</span>
                      <span className="n">{porcentaje(f.peso, 1)}</span>
                      <span className="n">{f.objetivo === null ? 'por cartera' : `${numero(f.objetivo, 0)} %`}</span>
                      <span className="n">{f.objetivo === null ? 'por cartera' : f.rango.replace('rango ', '')}</span>
                    </div>
                  ))}
                </div>
                <span className="ca-nn">{m.composicion.sub}</span>
              </section>
              <section className="card" aria-labelledby="ca-t5">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t5">
                      Dónde está el patrimonio
                    </div>
                    <div className="card-s">por moneda, custodio y cartera</div>
                  </div>
                </div>
                {(
                  [
                    ['Por moneda', m.exposicion.moneda],
                    ['Por custodio', m.exposicion.custodio],
                    ['Por cartera', m.exposicion.cartera],
                  ] as const
                ).map(([t, tramos]) =>
                  tramos.length === 0 ? null : (
                    <div key={t} style={{ display: 'grid', gap: 6, marginBottom: 14 }}>
                      <b style={{ fontWeight: 500 }}>{t}</b>
                      <Apilada tramos={tramos.slice(0, 6)} etiqueta={t} />
                      <div className="ca-leg">
                        {tramos.slice(0, 6).map((x, i) => (
                          <span key={x.etiqueta}>
                            <i className="sq" style={{ background: COLORES_APILADA[i % COLORES_APILADA.length] ?? 'var(--p-d-1)' }} />
                            {x.etiqueta} {numero(x.peso, 1)} %
                          </span>
                        ))}
                      </div>
                    </div>
                  ),
                )}
              </section>
            </div>
          ) : null}

          {tab === 'Posiciones' && !m.esCartera ? (
            <section className="card" aria-labelledby="ca-t9">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t9">
                    Auditar una cartera
                  </div>
                  <div className="card-s">posiciones por clase de activo y linaje de cada cifra · {m.ventanaRotulo.toLowerCase()}</div>
                </div>
              </div>
              <div role="table" aria-label="Carteras del alcance">
                <div className="ca-tr ca-th ca-au">
                  <span>Cartera</span>
                  <span className="n ca-au-p">Patrimonio</span>
                  <span className="n">TWR</span>
                  <span />
                </div>
                {carterasDe(m.alcance).map((c) => {
                  const t = twrCartera(c.id, ventana)
                  return (
                    <div className="ca-tr ca-au" key={c.id}>
                      <button className="au-lk" type="button" title={`Auditar ${c.nombre}`} onClick={() => setAuditada(c.id)}>
                        <b>{c.nombre}</b>
                        <span className="sub">
                          {c.codigo} · {perfilDe(c.perfilId)?.nombre ?? ''} · {etiquetaMoneda(c.monedaBase)}
                        </span>
                      </button>
                      <span className="n ca-au-p">{cifraUnidad(DATOS.alcances[`cartera:${c.id}`]?.monedas[0]?.patrimonio ?? '0', c.monedaBase)}</span>
                      <span className={`n ${t?.startsWith('-') ? 'neg' : ''}`}>{t === null ? '—' : porcentaje(t, 2, true)}</span>
                      <button className="btn btn-ghost" type="button" onClick={() => setAuditada(c.id)}>
                        Auditar
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          ) : null}

          {tab === 'Posiciones' ? (
            <section className="card" aria-labelledby="ca-t6">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t6">
                    Mayores posiciones
                  </div>
                  <div className="card-s">
                    {numero(String(m.posiciones.filas.length))} de {numero(String(m.posiciones.total))} posiciones · {rotuloCorte()}
                  </div>
                </div>
              </div>
              <div role="table" aria-label="Posiciones del alcance">
                <div className="ca-tr ca-th" style={colsPos}>
                  <span>Instrumento</span>
                  <span className="n">Valor</span>
                  <span className="n">Peso</span>
                  <span className="n">Var. precio</span>
                  <span className="n">Precio</span>
                </div>
                {m.posiciones.filas.map((f) => (
                  <div className="ca-tr" style={colsPos} key={f.id}>
                    <span>
                      <b>{f.nombre}</b>
                      <span className="sub">{f.sub}</span>
                    </span>
                    <span className="n">{f.valor}</span>
                    <span className="n">{f.peso}</span>
                    <span className="n">{f.variacion}</span>
                    <span className="n">{f.estado}</span>
                  </div>
                ))}
              </div>
              <span className="ca-nn">
                Concentración: cinco mayores {m.concentracion.cinco}, diez mayores {m.concentracion.diez}.
              </span>
            </section>
          ) : null}

          {tab === 'Resumen' ? (
            <div className="ca-g ca-ga">
              <section className="card" aria-labelledby="ca-t7">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t7">
                      Del valor inicial al valor final
                    </div>
                    <div className="card-s">{m.puente.sub}</div>
                  </div>
                </div>
                <div role="table" aria-label="Puente del patrimonio">
                  {m.puente.lineas.map((l) => (
                    <div className={`ca-br${l.total ? ' t' : ''}`} key={l.etiqueta} style={colsPuente}>
                      <span>
                        {l.etiqueta}
                        {l.monto === null && l.motivo ? <small style={{ display: 'block', color: 'var(--fg-muted)' }}>{l.motivo}</small> : null}
                      </span>
                      <span className="n">{l.monto === null ? '—' : numero(l.monto, m.moneda === 'CLP' ? 0 : 2, !l.total)}</span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="card" aria-labelledby="ca-t8">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t8">
                      Notas y metodología
                    </div>
                  </div>
                </div>
                <span className="ca-nn">{m.metodo}</span>
                <span className="ca-nn">Quillay Patrimonial. {rotuloCorte()}.</span>
              </section>
            </div>
          ) : null}
        </>
      )}
      {auditada ? <AuditoriaCartera carteraId={auditada} ventana={ventana} onCerrar={() => setAuditada(null)} /> : null}
    </div>
  )
}
