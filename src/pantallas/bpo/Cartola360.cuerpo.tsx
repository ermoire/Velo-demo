// Cuerpo de la Cartola 360 (BPO): título, filtros y los bloques. Todo sale de modeloCartola360().
// Multi-cliente: con «Todos los clientes» se ve el bosque (las 4 firmas y sus 72 familias); al elegir un cliente o una
// familia se abre su cartola (alcance en ?alcance=). «Guardar vista» y «Enviar a revisión» quedan en la sesión.
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BosqueBpo from '@/comp/BosqueBpo'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { abrirEnFirma, useFirmaBpo } from '@/comp/firma-bpo'
import { definirMapa, haceCuanto, useAhora, useMapa } from '@/comp/sesion'
import { useClienteBpo } from '@/datos/cliente-bpo'
import { ANALISTA_ID, HEAD_ID } from '@/datos/vistas-bpo'
import { nombrePersona } from '@/varenne/lectura'
import { SIN_DATO } from '@/datos/vistas'
import { modeloCartola360, opcionesAlcance, opcionesVentana, resumenDe } from '@/datos/vistas-cartola360'
import type { Kpi } from '@/datos/vistas-cartola360'
import { DATOS } from '@/datos/vistas'
import { etiquetaMoneda, numero, porcentaje } from '@/varenne/formato'
import { Apilada, BarrasH, BarrasMeses, CascadaPuente, COLORES_APILADA, LineaSerie, SinDatoBloque } from './Cartola360.graficos'
import { BarrasContribucion, BarrasLiquidez, CurvaCaida, FlujosEsperados, RentaFijaBloque } from '@/comp/GraficosRendimiento'
import { fecha } from '@/varenne/formato'

const SECCIONES: [string, string][] = [
  ['Resumen', 's-res'],
  ['Patrimonio', 's-evo'],
  ['Rentabilidad', 's-ren'],
  ['Composición', 's-com'],
  ['Atribución', 's-atr'],
  ['Riesgo y liquidez', 's-rie'],
  ['Flujos y renta fija', 's-fl'],
  ['Alternativos y costos', 's-alt'],
  ['Posiciones', 's-pos'],
  ['Señales y calidad', 's-sig'],
]

// Rótulo corto de cada línea del puente bajo su barra (como la cascada de referencia).
const CORTA: Record<string, string> = {
  'Patrimonio inicial': 'Valor inicial',
  'Dividendos e intereses': 'Rentas',
  'Gastos y comisiones': 'Gastos',
  Valorización: 'Mercado',
  'Efecto cambiario': 'Moneda',
  'Pendiente de confirmar': 'Por confirmar',
  'Patrimonio final': 'Valor final',
}

const ESTADO_RANGO = { dentro: 'en rango', sobre: 'sobre el máximo', bajo: 'bajo el mínimo' } as const

const irA = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

const Cifra = ({ k }: { k: Kpi }) => (
  <>
    <span className="l">{k.l}</span>
    <b className="num">
      {k.n}
      {k.u ? <small>{k.u}</small> : null}
    </b>
    <span className="s">{k.s}</span>
  </>
)

function Tabla({ cols, nombre, children }: { cols: string; nombre: string; children: React.ReactNode }) {
  // Enganchada al kit de tablas solo para que «Exportar › Excel» la incluya (sin ordenar ni filtrar: el DOM es de React).
  const id = `c360-${nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')}`
  return (
    <div className="vk-w" data-vk-w={id}>
      <div
        className="x-t"
        style={{ '--cols': cols } as React.CSSProperties}
        role="table"
        aria-label={nombre}
        data-vk={id}
        data-vk-name={nombre}
        data-vk-h=".x-th"
        data-vk-r=".x-tr"
        data-vk-off="sort,filter,full"
        data-vk-inline="1"
      >
        {children}
      </div>
    </div>
  )
}

/** Vista guardada en la sesión (alcance, período y moneda), por firma. */
interface VistaGuardada {
  nombre: string
  clave: string
  ventana: string
  moneda: string
  en: number
}
const VISTAS_360 = definirMapa<VistaGuardada>('bpo.cartola360.vistas')
/** Cartola enviada a revisión del Head del BPO, por firma, alcance y período. */
interface EnRevision {
  personaId: string
  revisorId: string
  en: number
}
const REVISION_360 = definirMapa<EnRevision>('bpo.cartola360.revision')

const ALCANCE_INICIAL = 'cartera:C01'

export default function Cartola360Cuerpo() {
  const f = useFirmaBpo()
  const [, setQs] = useSearchParams()
  const [, elegir] = useClienteBpo()
  if (f.cargando)
    return (
      <div className="pg ct2" role="status">
        Abriendo el cliente elegido…
      </div>
    )
  if (f.todas)
    return (
      <BosqueBpo
        modo="familias"
        pantalla="Cartola 360"
        onFirma={(id) => {
          if (id !== f.firmaId) return abrirEnFirma(id, '/bpo/cartola360?alcance=organizacion')
          elegir(id)
          setQs({ alcance: 'organizacion' })
        }}
        onFamilia={(x) => {
          const alc = `familia:${x.familiaId}`
          if (x.firmaId !== f.firmaId) return abrirEnFirma(x.firmaId, `/bpo/cartola360?alcance=${alc}`)
          elegir(x.firmaId)
          setQs({ alcance: alc })
        }}
      />
    )
  return <Detalle firmaId={f.firmaId} />
}

function Detalle({ firmaId }: { firmaId: string }) {
  const [qs, setQs] = useSearchParams()
  const pedido = qs.get('alcance')
  const clave = pedido && DATOS.alcances[pedido] ? pedido : ALCANCE_INICIAL
  const setClave = (c: string) => setQs((q) => (q.set('alcance', c), q), { replace: true })
  const [ventana, setVentana] = useState(DATOS.ventanas[0]?.id ?? '2026-11')
  const [moneda, setMoneda] = useState('CLP')
  const vistas = useMapa(VISTAS_360)
  const revision = useMapa(REVISION_360)
  const ahora = useAhora()
  const m = modeloCartola360(clave, ventana, moneda)
  const opciones = opcionesAlcance()
  if (!m) return <div className="pg ct2">{SIN_DATO}</div>
  const monedas = [...new Set(m.alcance.monedas.map((x) => x.moneda))]
  const monSel = resumenDe(m.alcance, moneda)?.moneda ?? monedas[0] ?? 'CLP'
  const rotVentana = opcionesVentana().find((v) => v.id === ventana)?.rotulo ?? ventana
  const claveVista = `${firmaId}/${clave}|${ventana}|${monSel}`
  const guardada = vistas[claveVista]
  const misVistas = Object.entries(vistas)
    .filter(([k]) => k.startsWith(`${firmaId}/`))
    .sort((a, b) => a[1].en - b[1].en)
  const claveRev = `${firmaId}/${clave}|${ventana}`
  const enRev = revision[claveRev]
  const guardar = () =>
    VISTAS_360.hacer(claveVista, { nombre: `${m.alcance.nombre} · ${rotVentana} · ${etiquetaMoneda(monSel)}`, clave, ventana, moneda: monSel, en: Date.now() }, 'Vista guardada', {
      detalle: `${m.alcance.nombre} · ${rotVentana} · ${etiquetaMoneda(monSel)}`,
    })
  const aplicar = (v: VistaGuardada) => {
    setClave(v.clave)
    setVentana(v.ventana)
    setMoneda(v.moneda)
  }
  const enviar = () =>
    REVISION_360.hacer(claveRev, { personaId: ANALISTA_ID, revisorId: HEAD_ID, en: Date.now() }, `Cartola enviada a revisión · ${m.alcance.nombre}`, {
      detalle: `La revisa ${nombrePersona(HEAD_ID)} (Head del BPO) antes de liberarla · ${rotVentana}`,
    })

  return (
    <div className="pg ct2">
      <div className="page-head">
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>{m.tituloRef}</h1>
          <div className="pg-meta">{m.meta}</div>
        </div>
        <div className="ph-acts">
          <button className="btn btn-secondary" type="button" onClick={guardar} disabled={!!guardada} title={guardada ? 'Esta combinación ya está en tus vistas' : undefined}>
            {guardada ? `Vista guardada · ${haceCuanto(guardada.en, ahora)}` : 'Guardar vista'}
          </button>
          <button className="btn btn-secondary" type="button" data-vk-pgx="1">
            Exportar
          </button>
          <button className="btn btn-accent" type="button" onClick={enviar} disabled={!!enRev}>
            {enRev ? `En revisión · ${haceCuanto(enRev.en, ahora)}` : 'Enviar a revisión'}
          </button>
        </div>
      </div>
      {enRev ? (
        <div className="c360-nota" role="status">
          <span>
            <b>Enviada a revisión</b> de {nombrePersona(enRev.revisorId)} (Head del BPO) · {haceCuanto(enRev.en, ahora)}. La cartola de {m.alcance.nombre} ({rotVentana}) espera su segunda firma.
          </span>
          <button
            className="btn btn-secondary tk-sm"
            type="button"
            onClick={() => REVISION_360.hacer(claveRev, undefined, `Revisión retirada · ${m.alcance.nombre}`, { detalle: 'Vuelve a quedar en tus manos' })}
          >
            Retirar de revisión
          </button>
        </div>
      ) : null}
      <div className="ct-f">
        <SelectorClienteBpo variante="caja" />
        <label>
          Alcance
          <select aria-label="Alcance" value={clave} onChange={(e) => setClave(e.target.value)}>
            {opciones.map((g) => (
              <optgroup key={g.grupo} label={g.grupo}>
                {g.items.map((o) => (
                  <option key={o.clave} value={o.clave}>
                    {o.nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          Período
          <select aria-label="Período" value={ventana} onChange={(e) => setVentana(e.target.value)}>
            {opcionesVentana().map((v) => (
              <option key={v.id} value={v.id}>
                {v.rotulo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Moneda
          <select aria-label="Moneda" value={monSel} onChange={(e) => setMoneda(e.target.value)}>
            {monedas.map((x) => (
              <option key={x} value={x}>
                {etiquetaMoneda(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Referencia
          <select aria-label="Referencia" defaultValue="perfil">
            <option value="perfil">Política del perfil</option>
          </select>
        </label>
      </div>
      {misVistas.length ? (
        <div className="c360-vistas" aria-label="Tus vistas guardadas">
          <span>Tus vistas</span>
          {misVistas.map(([k, v]) => (
            <span key={k} className={`c360-v ${k === claveVista ? 'on' : ''}`}>
              <button type="button" onClick={() => aplicar(v)} aria-pressed={k === claveVista}>
                {v.nombre}
              </button>
              <button type="button" aria-label={`Quitar la vista ${v.nombre}`} onClick={() => VISTAS_360.hacer(k, undefined, 'Vista quitada', { detalle: v.nombre })}>
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <nav className="ct-nav" aria-label="Secciones de la cartola">
        {SECCIONES.map(([l, id]) => (
          <button key={id} type="button" onClick={irA(id)}>
            {l}
          </button>
        ))}
      </nav>
      <section className="kp" id="s-res" aria-label="Indicadores principales">
        {m.kpis.map((k) => (
          <div className="k" key={k.l}>
            <Cifra k={k} />
          </div>
        ))}
      </section>
      <section className="kp2" aria-label="Riesgo, liquidez y costo">
        {m.kpis2.map((k) => (
          <div className="k2" key={k.l}>
            <Cifra k={k} />
          </div>
        ))}
      </section>
      <div className="x-g">
        <section className="x-card c7" id="s-evo" aria-labelledby="s-evo-t">
          <div className="x-h">
            <div>
              <h2 id="s-evo-t">{m.evolucion.titulo}</h2>
              <div className="x-s">{m.evolucion.sub}</div>
            </div>
          </div>
          <LineaSerie puntos={m.evolucion.puntos} moneda={m.moneda} etiqueta="Patrimonio al cierre de cada mes" />
          <div className="x-lg">
            <span>
              <i style={{ background: 'var(--p-d-1)' }} />
              Patrimonio
            </span>
            <span>Capital aportado: {m.capitalAportado} (apertura más aportes netos)</span>
          </div>
        </section>

        <section className="x-card c5" id="s-pte" aria-labelledby="s-pte-t">
          <div className="x-h">
            <div>
              <h2 id="s-pte-t">De dónde viene el cambio.</h2>
              <div className="x-s">{m.puente.sub}</div>
            </div>
          </div>
          <CascadaPuente lineas={m.puente.lineas.map((l) => ({ ...l, corta: CORTA[l.etiqueta] }))} moneda={m.moneda} />
          <p className="mini">
            Mercado es el cambio de precio en moneda local; moneda es el efecto del tipo de cambio; rentas son dividendos, cupones e
            intereses cobrados. Cifras en millones de {etiquetaMoneda(m.moneda)}.
          </p>
          <details className="mt">
            <summary>Ver el puente al peso</summary>
            <Tabla cols="minmax(0,1.5fr) minmax(0,1fr)" nombre="Puente del patrimonio">
              <div className="x-th" role="row">
                <span>Concepto</span>
                <span className="r">Monto, {etiquetaMoneda(m.moneda)}</span>
              </div>
              {m.puente.lineas.map((l) => (
                <div className={`x-tr${l.total ? ' tot' : ''}`} role="row" key={l.etiqueta}>
                  <span>
                    {l.etiqueta}
                    {l.monto === null && l.motivo ? <small>{l.motivo}</small> : null}
                  </span>
                  <span className="r">{l.monto === null ? '—' : numero(l.monto, m.moneda === 'CLP' ? 0 : 2, !l.total)}</span>
                </div>
              ))}
            </Tabla>
          </details>
        </section>

        <section className="x-card c7" id="s-ren" aria-labelledby="s-ren-t">
          <div className="x-h">
            <div>
              <h2 id="s-ren-t">{m.meses ? m.meses.titulo : 'Rentabilidad mes a mes.'}</h2>
              <div className="x-s">{m.meses ? m.meses.sub : 'TWR mensual'}</div>
            </div>
          </div>
          {m.meses ? <BarrasMeses barras={m.meses.barras} /> : <SinDatoBloque titulo="Sin cierres" texto="Este alcance aún no tiene cierres mensuales." />}
          {m.meses ? (
            <div className="x-lg">
              <span>
                <i style={{ background: '#0B0B0C' }} />
                TWR del mes
              </span>
              <span>
                <i style={{ background: '#8393AB', height: 2 }} />
                Referencia
              </span>
            </div>
          ) : null}
        </section>

        <section className="x-card c5" id="s-per" aria-labelledby="s-per-t">
          <div className="x-h">
            <div>
              <h2 id="s-per-t">{m.periodos.titulo}</h2>
              <div className="x-s">{m.periodos.sub}</div>
            </div>
          </div>
          <Tabla cols="minmax(0,1.6fr) repeat(3,minmax(0,.7fr))" nombre={m.periodos.titulo}>
            <div className="x-th" role="row">
              <span>{m.periodos.col1}</span>
              <span className="r">TWR</span>
              <span className="r">Referencia</span>
              <span className="r">Exceso, pts</span>
            </div>
            {m.periodos.filas.map((f, i) => (
              <div className="x-tr" role="row" key={`${f.etiqueta}-${i}`}>
                <span>{f.etiqueta}</span>
                <span className="r">{f.cartera}</span>
                <span className="r">{f.referencia}</span>
                <span className="r">{f.exceso}</span>
              </div>
            ))}
          </Tabla>
        </section>

        <section className="x-card c12" id="s-hm" aria-labelledby="s-hm-t">
          <div className="x-h">
            <div>
              <h2 id="s-hm-t">{m.calor ? 'Años cerrados, mes a mes.' : 'Mes a mes, por cartera.'}</h2>
              <div className="x-s">Rentabilidad mensual (TWR, %) · el tono crece con el tamaño del resultado · positivos en tinta, negativos en rojo</div>
            </div>
          </div>
          {m.calor ? (
            <div className="hm" role="table" aria-label="Rentabilidad mensual por año">
              <div className="hr hh" role="row">
                <span />
                {['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'].map((x) => (
                  <span key={x}>{x}</span>
                ))}
                <span>Año</span>
              </div>
              {m.calor.anios.map((a) => (
                <div className="hr" role="row" key={a.anio}>
                  <span className="hy">{a.anio}</span>
                  {a.celdas.map((c, i) => (
                    <span
                      key={i}
                      className={`hc num${c.tipo === 'e' ? ' e' : ''}`}
                      style={
                        c.tipo === 'e'
                          ? undefined
                          : {
                              background: `color-mix(in srgb, ${c.tipo === 'n' ? 'var(--p-st-err)' : 'var(--p-n-900)'} ${Math.round(c.intensidad / 2)}%, var(--p-n-0))`,
                            }
                      }
                    >
                      {c.tipo === 'e' ? '·' : c.texto}
                    </span>
                  ))}
                  <span className="hc num t">{a.total}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mini">El mapa de años y meses es de una cartera: elige una cartera en Alcance para verlo.</p>
          )}
        </section>

        <section className="x-card c7" id="s-com" aria-labelledby="s-com-t">
          <div className="x-h">
            <div>
              <h2 id="s-com-t">{m.composicion.titulo}</h2>
              <div className="x-s">{m.composicion.sub}</div>
            </div>
          </div>
          <div className="bds">
            {m.composicion.filas.map((f, i) => (
              <div className="bd" key={f.clave}>
                <span className="n">
                  <i className="x-dot" style={{ background: `var(--p-d-${Math.min(i + 1, 6)})` }} />
                  {f.etiqueta}
                </span>
                <div className="tr" title={f.objetivo !== null ? `objetivo ${numero(f.objetivo, 0)} %` : undefined}>
                  {f.min !== null && f.max !== null ? (
                    <i className="rg" style={{ left: `${f.posMin}%`, width: `${Math.max(f.posMax - f.posMin, 0.5)}%` }} />
                  ) : null}
                  {f.objetivo !== null ? <i className="tg" style={{ left: `${f.posObjetivo}%` }} /> : null}
                  {f.peso !== null ? (
                    <i className={`ac${f.estado === 'sobre' || f.estado === 'bajo' ? ' out' : ''}`} style={{ left: `${f.posPeso}%` }} />
                  ) : null}
                </div>
                <b className="num">{porcentaje(f.peso, 1)}</b>
                <span className="mini num">
                  {f.min !== null && f.max !== null ? `${numero(f.min, 0)}–${numero(f.max, 0)} %` : f.rango}
                </span>
                {f.estado === null ? (
                  <span className="mini">objetivo de cada cartera</span>
                ) : f.estado === 'dentro' ? (
                  <span className="mini">{ESTADO_RANGO.dentro}</span>
                ) : (
                  <span>
                    <span className="x-pill o">{ESTADO_RANGO[f.estado]}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="x-lg">
            <span>
              <i style={{ background: 'var(--p-n-200)', width: '18px', borderRadius: '7px' }} />
              rango de la política
            </span>
            <span>
              <i style={{ background: 'var(--p-n-900)', width: '2px' }} />
              objetivo del perfil
            </span>
            <span>
              <i style={{ background: 'var(--accent)', borderRadius: '50%' }} />
              peso actual
            </span>
          </div>
        </section>

        <section className="x-card c5" id="s-exp" aria-labelledby="s-exp-t">
          <div className="x-h">
            <div>
              <h2 id="s-exp-t">Dónde está el patrimonio.</h2>
              <div className="x-s">Exposición por moneda, región, custodio y cartera</div>
            </div>
          </div>
          {(
            [
              ['Por moneda', m.exposicion.moneda],
              ['Por región', m.exposicion.region],
              ['Por custodio', m.exposicion.custodio],
              ['Por cartera', m.exposicion.cartera],
            ] as const
          ).map(([t, tramos]) =>
            tramos.length === 0 ? null : (
              <div className="sp" key={t}>
                <div className="sp-h">
                  <b>{t}</b>
                </div>
                <Apilada tramos={tramos.slice(0, 6)} etiqueta={t} />
                <div className="x-lg">
                  {tramos.slice(0, 6).map((x, i) => (
                    <span key={x.etiqueta}>
                      <i style={{ background: COLORES_APILADA[i % COLORES_APILADA.length] ?? 'var(--p-d-1)' }} />
                      {x.etiqueta} {numero(x.peso, 1)} %
                    </span>
                  ))}
                </div>
              </div>
            ),
          )}
        </section>

        <section className="x-card c6" id="s-atr" aria-labelledby="s-atr-t">
          <div className="x-h">
            <div>
              <h2 id="s-atr-t">{m.atribucion.titulo}</h2>
              <div className="x-s">{m.atribucion.sub}</div>
            </div>
          </div>
          <BarrasContribucion filas={m.atribucion.filas} />
        </section>

        <section className="x-card c6" id="s-top" aria-labelledby="s-top-t">
          <div className="x-h">
            <div>
              <h2 id="s-top-t">{m.movedores.titulo}</h2>
              <div className="x-s">{m.movedores.sub}</div>
            </div>
          </div>
          <BarrasH
            filas={m.movedores.filas.map((f) => ({
              nombre: f.nombre,
              valor: f.pct,
              texto: f.pct === SIN_DATO ? SIN_DATO : `${numero(f.pct, 2, true)} %`,
              neg: !f.positivo,
            }))}
            color="#0B0B0C"
          />
        </section>

        <section className="x-card c4" id="s-rie" aria-labelledby="s-rie-t">
          <div className="x-h">
            <div>
              <h2 id="s-rie-t">{m.caida?.titulo ?? 'Máxima caída.'}</h2>
              <div className="x-s">{m.caida?.sub ?? 'Caída desde el máximo previo'}</div>
            </div>
          </div>
          {m.caida ? <CurvaCaida puntos={m.caida.puntos} /> : null}
        </section>

        <section className="x-card c4" id="s-con" aria-labelledby="s-con-t">
          <div className="x-h">
            <div>
              <h2 id="s-con-t">{m.concentracion.titulo}</h2>
              <div className="x-s">{m.concentracion.sub}</div>
            </div>
          </div>
          <BarrasH
            ancho={420}
            filas={m.concentracion.filas.map((f) => ({ nombre: f.nombre, valor: f.peso, texto: `${numero(f.peso, 1)} %` }))}
          />
          <p className="mini">
            Cinco mayores: {m.concentracion.cinco} · diez mayores: {m.concentracion.diez}
          </p>
        </section>

        <section className="x-card c4" id="s-liq" aria-labelledby="s-liq-t">
          <div className="x-h">
            <div>
              <h2 id="s-liq-t">{m.liquidez?.titulo ?? 'Liquidez.'}</h2>
              <div className="x-s">Plazo para convertir cada posición en caja</div>
            </div>
          </div>
          {m.liquidez ? <BarrasLiquidez plazos={m.liquidez.plazos} /> : null}
        </section>

        <section className="x-card c7" id="s-fl" aria-labelledby="s-fl-t">
          <div className="x-h">
            <div>
              <h2 id="s-fl-t">{m.esperados?.titulo ?? 'Flujos esperados.'}</h2>
              <div className="x-s">{m.esperados?.sub ?? 'Cupones, dividendos y vencimientos proyectados'}</div>
            </div>
          </div>
          {m.esperados ? <FlujosEsperados meses={m.esperados.meses} moneda={m.moneda} /> : null}
        </section>

        <section className="x-card c5" id="s-rf" aria-labelledby="s-rf-t">
          <div className="x-h">
            <div>
              <h2 id="s-rf-t">{m.rentaFija?.titulo ?? 'Renta fija: rendimiento y duración.'}</h2>
              <div className="x-s">{m.rentaFija?.sub ?? 'TIR, duración y vencimientos'}</div>
            </div>
          </div>
          {m.rentaFija ? <RentaFijaBloque rf={m.rentaFija.rf} moneda={m.moneda} corte={fecha(DATOS.firma.corte)} /> : <p className="mini">Este alcance no tiene renta fija.</p>}
        </section>

        <section className="x-card c7" id="s-alt" aria-labelledby="s-alt-t">
          <div className="x-h">
            <div>
              <h2 id="s-alt-t">Alternativos: compromiso, llamado y distribución.</h2>
              <div className="x-s">{m.alternativosSub}</div>
            </div>
          </div>
          {m.alternativos.length === 0 ? (
            <SinDatoBloque titulo="Sin fondos privados" texto="Este alcance no tiene inversiones en fondos privados." />
          ) : (
            <Tabla cols="minmax(0,1.5fr) repeat(7,minmax(0,.62fr))" nombre="Alternativos">
              <div className="x-th" role="row">
                <span>Fondo</span>
                <span className="r">Comprometido</span>
                <span className="r">Llamado</span>
                <span className="r">Distribuido</span>
                <span className="r">NAV</span>
                <span className="r">Valor en cartera</span>
                <span className="r">TVPI</span>
                <span className="r">TIR</span>
              </div>
              {m.alternativos.map((f, i) => (
                <div className="x-tr" role="row" key={`${f.nombre}-${i}`}>
                  <span>
                    {f.nombre}
                    <small>{f.sub}</small>
                  </span>
                  <span className="r">{f.comprometido}</span>
                  <span className="r">{f.llamado}</span>
                  <span className="r">{f.distribuido}</span>
                  <span className="r">{f.nav}</span>
                  <span className="r">{f.valor}</span>
                  <span className="r">{f.tvpi}</span>
                  <span className="r">{f.tir}</span>
                </div>
              ))}
            </Tabla>
          )}
        </section>

        <section className="x-card c5" id="s-fee" aria-labelledby="s-fee-t">
          <div className="x-h">
            <div>
              <h2 id="s-fee-t">{m.costosRef?.titulo ?? 'Costos del período.'}</h2>
              <div className="x-s">
                Comisiones y gastos · {m.ventanaRotulo} · {etiquetaMoneda(m.moneda)} · gastos del puente {m.costos.gastos} · TER a 12 meses: {m.ter}
              </div>
            </div>
          </div>
          {m.costosRef ? (
            <Tabla cols="minmax(0,1.3fr) minmax(0,.8fr) 84px minmax(0,1.3fr)" nombre="Comisiones y gastos">
              <div className="x-th" role="row">
                <span>Concepto</span>
                <span className="r">Monto</span>
                <span className="r">% patrim.</span>
                <span>Cómo se calcula</span>
              </div>
              {m.costosRef.lineas.map((c) => (
                <div className="x-tr" role="row" key={c.concepto}>
                  <span>{c.concepto}</span>
                  <span className="r">{c.monto}</span>
                  <span className="r">{c.pct}</span>
                  <span>{c.como}</span>
                </div>
              ))}
              <div className="x-tr tot" role="row">
                <span>Total</span>
                <span className="r">{m.costosRef.total}</span>
                <span className="r">{m.costosRef.pct}</span>
                <span />
              </div>
            </Tabla>
          ) : null}
        </section>

        <section className="x-card c12" id="s-pos" aria-labelledby="s-pos-t">
          <div className="x-h">
            <div>
              <h2 id="s-pos-t">
                {m.posiciones.pesoDiez !== null && m.posiciones.total > 10
                  ? `Diez posiciones concentran el ${porcentaje(m.posiciones.pesoDiez, 1)} del patrimonio.`
                  : 'Las posiciones de mayor valor.'}
              </h2>
              <div className="x-s">
                {numero(String(m.posiciones.filas.length))} de {numero(String(m.posiciones.total))} posiciones · valor en {etiquetaMoneda(m.moneda)} · corte{' '}
                {DATOS.firma.corte.split('-').reverse().join('-')}
              </div>
            </div>
            <a className="btn btn-secondary" href="/bpo/posiciones">
              Ver las {numero(String(m.posiciones.total))} posiciones
            </a>
          </div>
          <Tabla cols="minmax(0,2fr) minmax(0,1fr) repeat(4,minmax(0,.7fr)) minmax(0,.95fr)" nombre="Posiciones principales">
            <div className="x-th" role="row">
              <span>Posición</span>
              <span>Clase</span>
              <span className="r">Valor</span>
              <span className="r">Peso</span>
              <span className="r">Var. precio del mes</span>
              <span className="r">No realizado</span>
              <span>Estado del precio</span>
            </div>
            {m.posiciones.filas.map((f) => (
              <div className="x-tr" role="row" key={f.id}>
                <span>
                  {f.nombre}
                  <small>{f.sub}</small>
                </span>
                <span>{f.clase}</span>
                <span className="r">{f.valor}</span>
                <span className="r">{f.peso}</span>
                <span className="r">{f.variacion}</span>
                <span className="r">{f.noRealizado}</span>
                <span>
                  <i className="x-dot" style={{ background: f.estadoOk ? 'var(--p-d-1)' : 'var(--p-st-warn)' }} />
                  {f.estado}
                </span>
              </div>
            ))}
            <div className="x-tr tot" role="row">
              <span>
                {numero(String(m.posiciones.filas.length))} de {numero(String(m.posiciones.total))} posiciones
              </span>
              <span />
              <span />
              <span className="r">{m.posiciones.pesoDiez === null ? '—' : porcentaje(m.posiciones.pesoDiez, 1)}</span>
              <span />
              <span />
              <span />
            </div>
          </Tabla>
        </section>

        <section className="x-card c7" id="s-sig" aria-labelledby="s-sig-t">
          <div className="x-h">
            <div>
              <h2 id="s-sig-t">Lo que varenne miraría.</h2>
              <div className="x-s">Casos abiertos de este alcance · varenne prepara, la decisión es tuya</div>
            </div>
          </div>
          {m.senales.length === 0 ? (
            <SinDatoBloque titulo="Sin casos abiertos" texto="No hay casos abiertos para este alcance." />
          ) : (
            <ul className="sg">
              {m.senales.map((s, i) => (
                <li key={`${s.titulo}-${i}`}>
                  <span className="x-pill v">{s.pill}</span>
                  <div>
                    <b>{s.titulo}</b>
                    <p>{s.detalle}</p>
                  </div>
                  <a className="btn btn-ghost" href={s.href}>
                    {s.verbo}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="x-card c5" id="s-cal" aria-labelledby="s-cal-t">
          <div className="x-h">
            <div>
              <h2 id="s-cal-t">Qué tan firme es cada cifra.</h2>
              <div className="x-s">Calidad del dato y supuestos</div>
            </div>
          </div>
          <div className="qs">
            {m.calidad.map((q) => (
              <div className="q" key={q.titulo}>
                <i
                  className="x-dot"
                  style={{ background: q.tono === 'ok' ? 'var(--p-d-1)' : q.tono === 'warn' ? 'var(--p-st-warn)' : 'var(--p-d-5)' }}
                />
                <div>
                  <b>{q.titulo}</b>
                  <span>{q.detalle}</span>
                </div>
              </div>
            ))}
          </div>
          <details className="mt">
            <summary>Cómo se calcula cada cifra</summary>
            <p>
              <b>Método</b>: {m.metodo}. <b>TWR</b> encadena la rentabilidad de cada mes y neutraliza aportes y retiros: mide la gestión; es
              preliminar hasta el cierre. <b>TIR</b> pondera por las fechas y montos reales de los flujos: mide el resultado del dinero.{' '}
              <b>Referencia</b>: {m.referencia} <b>Volatilidad</b>: desviación estándar de los retornos mensuales de doce meses, anualizada.{' '}
              <b>Máxima caída</b>: mayor baja desde un máximo previo. <b>Liquidez</b>: plazo declarado para convertir cada posición en caja.
              Las cifras en «MM» son millones. Rentabilidad pasada no asegura rentabilidad futura.
            </p>
          </details>
        </section>
      </div>
    </div>
  )
}
