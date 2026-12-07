// Contenido de la Cartola 360: todo sale de src/datos/vistas-cartola-cliente.ts (lecturas del conjunto de Quillay).
// Ningún bloque calcula: busca, ordena y formatea lo que ya viene armado.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { avisarAccion } from '@/comp/Aviso'
import {
  SEL_INICIAL,
  SIN_DATO,
  normalizar,
  opcionesAlcance,
  opcionesMoneda,
  opcionesVentana,
  vistaCartola,
  type Kpi,
  type SelCartola,
} from '@/datos/vistas-cartola-cliente'
import { etiquetaMoneda, fecha, mesCorto, numero } from '@/varenne/formato'
import { BarrasContribucion, BarrasLiquidez, CurvaCaida, FlujosEsperados, RentaFijaBloque } from '@/comp/GraficosRendimiento'
import { CORTE as CORTE_CARTOLA } from '@/datos/vistas'
import { BarraApilada, BarrasConSigno, BarrasMensuales, BarrasPeso, LineaPatrimonio, PuenteBarras, intensidad, mayorAbsoluto } from './Cartola.graficos'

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

const irA = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function Tarjeta({ id, ancho, titulo, sub, derecha, children }: { id: string; ancho: string; titulo: string; sub?: string; derecha?: ReactNode; children: ReactNode }) {
  return (
    <section className={`x-card ${ancho}`} id={id} aria-labelledby={`${id}-t`}>
      <div className="x-h">
        <div>
          <h2 id={`${id}-t`}>{titulo}</h2>
          {sub ? <div className="x-s">{sub}</div> : null}
        </div>
        {derecha}
      </div>
      {children}
    </section>
  )
}

/** Bloque cuya cifra no existe en el ejemplo: lo dice y explica por qué. */
function BloqueSinDato({ id, ancho, titulo, sub, motivo }: { id: string; ancho: string; titulo: string; sub: string; motivo: string }) {
  return (
    <Tarjeta id={id} ancho={ancho} titulo={titulo} sub={sub}>
      <p className="sd-b">
        <b>{SIN_DATO}</b>
        <span>{motivo}</span>
      </p>
    </Tarjeta>
  )
}

const celdaKpi = (k: Kpi, clase: string, esKp: boolean): ReactNode => (
  <div className={esKp ? 'k' : 'k2'} key={k.l}>
    <span className="l">{k.l}</span>
    <b className={`${clase}${k.v === SIN_DATO ? ' sd' : ''}`}>
      {k.v}
      {k.u ? <small>{k.u}</small> : null}
    </b>
    <span className="s">{k.s}</span>
  </div>
)

const COLORES_ESTADO = { ok: 'var(--p-st-ok)', aviso: 'var(--p-st-warn)', neutro: 'var(--p-d-5)' } as const

export default function CartolaContenido() {
  const [sel, setSel] = useState<SelCartola>(SEL_INICIAL)
  const s = useMemo(() => normalizar(sel), [sel])
  const v = useMemo(() => vistaCartola(s), [s])
  const alcances = useMemo(opcionesAlcance, [])
  const ventanas = useMemo(opcionesVentana, [])
  const monedas = opcionesMoneda(s.alcance)

  const maxMapa = v.mapa ? mayorAbsoluto(v.mapa.flatMap((f) => f.celdas.map((c) => c.pct ?? '0'))) : '0'

  return (
    <div className="pg ct2">
      <div className="page-head">
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>{v.titulo}</h1>{' '}
          <div className="pg-meta">
            {v.meta} · {v.rotulo}
          </div>
        </div>{' '}
        <div className="ph-acts">
          <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
            Guardar vista
          </button>
          <button className="btn btn-secondary" type="button" data-vk-pgx="1">
            Exportar
          </button>
          <button className="btn btn-primary" type="button" onClick={avisarAccion}>
            Enviar al cliente
          </button>
        </div>
      </div>{' '}
      <div className="ct-f">
        <label>
          Alcance
          <select aria-label="Alcance" value={s.alcance} onChange={(e) => setSel({ ...s, alcance: e.target.value })}>
            {alcances.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Período
          <select aria-label="Período" value={s.ventana} onChange={(e) => setSel({ ...s, ventana: e.target.value })}>
            {ventanas.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Moneda
          <select aria-label="Moneda" value={s.moneda} onChange={(e) => setSel({ ...s, moneda: e.target.value })}>
            {monedas.map((m) => (
              <option key={m} value={m}>
                {etiquetaMoneda(m)}
              </option>
            ))}
          </select>
        </label>
      </div>{' '}
      <nav className="ct-nav" aria-label="Secciones de la cartola">
        {SECCIONES.map(([l, id]) => (
          <button key={id} type="button" onClick={irA(id)}>
            {l}
          </button>
        ))}
      </nav>{' '}
      <section className="kp" id="s-res" aria-label="Indicadores principales">
        {v.kpis.map((k) => celdaKpi(k, 'num', true))}
      </section>{' '}
      <section className="kp2" aria-label="Riesgo, liquidez y costo">
        {v.kpis2.map((k) => celdaKpi(k, 'num', false))}
      </section>{' '}
      <div className="x-g">
        <Tarjeta id="s-evo" ancho="c7" titulo={v.evo.titulo} sub={v.evo.sub}>
          <LineaPatrimonio puntos={v.evo.puntos} moneda={v.moneda} />
          <div className="x-lg">
            <span>
              <i style={{ background: 'var(--p-d-1)' }} />
              Patrimonio
            </span>
            <span>Capital aportado: {v.capitalAportado}</span>
          </div>
        </Tarjeta>{' '}
        <Tarjeta id="s-pte" ancho="c5" titulo="De dónde viene el cambio." sub={v.puente.sub}>
          <PuenteBarras lineas={v.puente.lineas} moneda={v.moneda} />
          <p className="mini">
            {v.puente.cuadra} Valorización es el cambio de precio y de moneda; ingresos son dividendos, cupones e intereses cobrados.
          </p>
        </Tarjeta>{' '}
        {v.mensual ? (
          <Tarjeta id="s-ren" ancho="c7" titulo="Rentabilidad mes a mes." sub={v.mensual.sub}>
            <BarrasMensuales barras={v.mensual.barras} />
          </Tarjeta>
        ) : (
          <BloqueSinDato id="s-ren" ancho="c7" titulo="Rentabilidad mes a mes." sub="TWR neta de gastos" motivo="Este alcance aún no tiene cierres mensuales." />
        )}{' '}
        <Tarjeta id="s-per" ancho="c5" titulo="Rentabilidad por período." sub={v.subPeriodos}>
          {v.periodos ? (
            <div className="vk-w" data-vk-w="ct-per">
              <div className="vk-tt" data-vk-for="ct-per" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.5fr) repeat(3,minmax(0,.8fr))' } as CSSProperties}
                role="table"
                aria-label="Rentabilidad por período"
                data-vk="ct-per"
                data-vk-name="Rentabilidad por período"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Período</span>
                  <span className="r">TWR</span>
                  <span className="r">Referencia</span>
                  <span className="r">Exceso, pts</span>
                </div>
                {v.periodos.map((p) => (
                  <div className="x-tr" role="row" key={p.etiqueta}>
                    <span>{p.etiqueta}</span>
                    <span className="r">{p.pct}</span>
                    <span className="r">{p.ref}</span>
                    <span className="r">{p.exceso}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="sd-b">
              <b>Sin cierres</b>
              <span>Este alcance aún no tiene cierres mensuales.</span>
            </p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-hm" ancho="c12" titulo="Tres años, mes a mes." sub={v.mapa ? 'Rentabilidad mensual · el tono crece con el tamaño del resultado · año calendario de la cartera' : 'Rentabilidad mensual de cada cartera'}>
          {v.mapa ? (
            <div className="hm" role="table" aria-label="Rentabilidad mensual por año">
              <div className="hr hh" role="row">
                <span />
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i}>{mesCorto(`2026-${String(i + 1).padStart(2, '0')}-01`).slice(0, 3)}</span>
                ))}
                <span>Año</span>
              </div>
              {v.mapa.map((f) => (
                <div className="hr" role="row" key={f.anio}>
                  <span className="hy">{f.anio}</span>
                  {f.celdas.map((c) => {
                    if (c.pct === null) {
                      return (
                        <span className="hc num" key={c.mes} style={{ color: 'var(--fg-muted)' }}>
                          —
                        </span>
                      )
                    }
                    const neg = c.pct.startsWith('-')
                    const base = neg ? 'var(--p-st-err)' : 'var(--p-n-900)'
                    return (
                      <span className="hc num" key={c.mes} style={{ background: `color-mix(in srgb, ${base} ${intensidad(c.pct, maxMapa)}%, var(--p-n-0))` }}>
                        {numero(c.pct, 1, true)}
                      </span>
                    )
                  })}
                  <span className={`hc num${f.anual === SIN_DATO ? ' sd' : ''}`}>{f.anual === SIN_DATO ? '—' : f.anual}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="sd-b">
              <b>Por cartera</b>
              <span>El mapa de tres años es de una cartera: elige una cartera en Alcance para verlo.</span>
            </p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-com" ancho="c7" titulo={v.composicion.titulo} sub={v.composicion.sub}>
          <div className="bds">
            {v.composicion.filas.map((f) => (
              <div className="bd" key={f.clave}>
                <span className="n">
                  <i className="x-dot" style={{ background: `var(--p-d-${(f.indice % 6) + 1})` }} />
                  {f.etiqueta}
                </span>
                <div className="tr">
                  {f.objetivo !== SIN_DATO ? <i className="tg" style={{ left: `${f.objetivo.replace(/[^\d]/g, '')}%` }} /> : null}
                  <i className="ac" style={{ left: `${f.peso}%` }} />
                </div>
                <b className="num">{numero(f.peso, 1)} %</b>
                <span className="mini num">{f.objetivo !== SIN_DATO ? `objetivo ${f.objetivo}` : 'objetivo por cartera'}</span>
                <span className="mini">{f.rango}</span>
              </div>
            ))}
          </div>
        </Tarjeta>{' '}
        <Tarjeta id="s-exp" ancho="c5" titulo="Dónde está el patrimonio." sub="Exposición por moneda, región, custodio y cartera">
          <div className="sp">
            <div className="sp-h">
              <b>Por moneda del instrumento</b>
            </div>
            <BarraApilada partes={v.exposicion.moneda} />
          </div>
          <div className="sp">
            <div className="sp-h">
              <b>Por región</b>
            </div>
            <BarraApilada partes={v.exposicion.region} />
          </div>
          <div className="sp">
            <div className="sp-h">
              <b>Por custodio</b>
            </div>
            <BarraApilada partes={v.exposicion.custodio} />
          </div>
          {v.exposicion.cartera ? (
            <div className="sp">
              <div className="sp-h">
                <b>Por cartera</b>
              </div>
              <BarraApilada partes={v.exposicion.cartera} />
            </div>
          ) : null}
        </Tarjeta>{' '}
        <Tarjeta id="s-atr" ancho="c6" titulo={v.atribucion.titulo} sub={v.atribucion.sub}>
          <BarrasContribucion filas={v.atribucion.filas} />
        </Tarjeta>{' '}
        <Tarjeta id="s-top" ancho="c6" titulo="Qué subió y qué bajó." sub="Variación de precio del mes por posición · las cuatro que más subieron y las cuatro que más bajaron">
          {v.movedores.length > 0 ? <BarrasConSigno filas={v.movedores} rotulo="Posiciones con mayor variación de precio" /> : <p className="mini">{SIN_DATO}</p>}
        </Tarjeta>{' '}
        {v.caida ? (
          <Tarjeta id="s-rie" ancho="c4" titulo={v.caida.titulo} sub={v.caida.sub}>
            <CurvaCaida puntos={v.caida.puntos} />
          </Tarjeta>
        ) : null}{' '}
        <Tarjeta id="s-con" ancho="c4" titulo="Mayores posiciones por peso." sub={`Peso dentro del alcance · límite por emisor: ${v.limiteEmisor}`}>
          <BarrasPeso filas={v.mayoresPorPeso} rotulo="Peso por instrumento" />
        </Tarjeta>{' '}
        {v.liquidez ? (
          <Tarjeta id="s-liq" ancho="c4" titulo={v.liquidez.titulo} sub="Plazo para convertir cada posición en caja">
            <BarrasLiquidez plazos={v.liquidez.plazos} />
          </Tarjeta>
        ) : null}{' '}
        {v.esperados ? (
          <Tarjeta id="s-fe" ancho="c12" titulo={v.esperados.titulo} sub={v.esperados.sub}>
            <FlujosEsperados meses={v.esperados.meses} moneda={v.moneda} />
          </Tarjeta>
        ) : null}{' '}
        <Tarjeta id="s-fl" ancho="c7" titulo="Flujos de caja de los últimos meses." sub={`Por cartera · ${etiquetaMoneda(v.moneda)} · la proyección a doce meses está arriba`}>
          <div className="vk-w" data-vk-w="ct-fl">
            <div className="vk-tt" data-vk-for="ct-fl" />
            <div
              className="x-t"
              style={{ '--cols': 'minmax(0,.7fr) minmax(0,1.5fr) repeat(5,minmax(0,.9fr))' } as CSSProperties}
              role="table"
              aria-label="Flujos de caja"
              data-vk="ct-fl"
              data-vk-name="Flujos de caja"
              data-vk-h=".x-th"
              data-vk-r=".x-tr"
            >
              <div className="x-th" role="row">
                <span>Mes</span>
                <span>Cartera</span>
                <span className="r">Aportes</span>
                <span className="r">Retiros</span>
                <span className="r">Ingresos</span>
                <span className="r">Gastos</span>
                <span className="r">Caja al cierre</span>
              </div>
              {v.flujos.map((f, i) => (
                <div className="x-tr" role="row" key={`${f.mes}-${f.cartera}-${i}`}>
                  <span>{f.mes}</span>
                  <span>{f.cartera}</span>
                  <span className="r">{f.aportes}</span>
                  <span className="r">{f.retiros}</span>
                  <span className="r">{f.ingresos}</span>
                  <span className="r">{f.gastos}</span>
                  <span className="r">{f.caja}</span>
                </div>
              ))}
            </div>
          </div>
        </Tarjeta>{' '}
        {v.rentaFija ? (
          <Tarjeta id="s-rf" ancho="c5" titulo={v.rentaFija.titulo} sub={v.rentaFija.sub}>
            <RentaFijaBloque rf={v.rentaFija.rf} moneda={v.moneda} corte={fecha(CORTE_CARTOLA)} />
          </Tarjeta>
        ) : (
          <Tarjeta id="s-rf" ancho="c5" titulo="Renta fija." sub="TIR, duración, DV01 y clasificación de riesgo">
            <p className="mini">Este alcance no tiene renta fija.</p>
          </Tarjeta>
        )}{' '}
        <Tarjeta id="s-alt" ancho="c7" titulo="Alternativos." sub="Compromiso, llamado, distribuido y valor (NAV) en la moneda de cada fondo · sin totales entre monedas">
          {v.alternativos.length > 0 ? (
            <div className="vk-w" data-vk-w="ct-alt">
              <div className="vk-tt" data-vk-for="ct-alt" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.6fr) repeat(6,minmax(0,.7fr))' } as CSSProperties}
                role="table"
                aria-label="Alternativos"
                data-vk="ct-alt"
                data-vk-name="Alternativos"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Fondo</span>
                  <span className="r">Comprometido</span>
                  <span className="r">Llamado</span>
                  <span className="r">Distribuido</span>
                  <span className="r">Valor (NAV)</span>
                  <span className="r">TVPI</span>
                  <span className="r">TIR</span>
                </div>
                {v.alternativos.map((f) => (
                  <div className="x-tr" role="row" key={f.nombre}>
                    <span>
                      {f.nombre}
                      <small>{f.sub}</small>
                    </span>
                    <span className="r">{f.compromiso}</span>
                    <span className="r">{f.llamado}</span>
                    <span className="r">{f.distribuido}</span>
                    <span className="r">{f.nav}</span>
                    <span className="r">{f.tvpi}</span>
                    <span className="r">{f.tir}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mini">Este alcance no tiene fondos privados con compromiso de capital.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-fee" ancho="c5" titulo={v.costosRef?.titulo ?? 'Gastos y comisiones.'} sub={`Gastos del período en el puente: ${v.gastosPeriodo} · costo total (TER) a 12 meses: ${v.ter}`}>
          {v.costosRef ? (
            <div className="vk-w" data-vk-w="ct-fee">
              <div className="vk-tt" data-vk-for="ct-fee" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.5fr) minmax(0,.8fr) minmax(0,.6fr)' } as CSSProperties}
                role="table"
                aria-label="Comisiones y gastos"
                data-vk="ct-fee"
                data-vk-name="Comisiones y gastos"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Concepto</span>
                  <span className="r">Monto</span>
                  <span className="r">% patrim.</span>
                </div>
                {v.costosRef.lineas.map((c) => (
                  <div className="x-tr" role="row" key={c.concepto}>
                    <span>
                      {c.concepto}
                      <small>{c.como}</small>
                    </span>
                    <span className="r">{c.monto}</span>
                    <span className="r">{c.pct}</span>
                  </div>
                ))}
                <div className="x-tr tot" role="row">
                  <span>Total</span>
                  <span className="r">{v.costosRef.total}</span>
                  <span className="r">{v.costosRef.pct}</span>
                </div>
              </div>
            </div>
          ) : v.costos.length > 0 ? (
            <div className="vk-w" data-vk-w="ct-fee">
              <div className="vk-tt" data-vk-for="ct-fee" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.6fr) minmax(0,.7fr) minmax(0,.8fr)' } as CSSProperties}
                role="table"
                aria-label="Comisiones"
                data-vk="ct-fee"
                data-vk-name="Comisiones"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Concepto</span>
                  <span>Fecha</span>
                  <span className="r">Monto</span>
                </div>
                {v.costos.map((c, i) => (
                  <div className="x-tr" role="row" key={`${c.fecha}-${i}`}>
                    <span>
                      {c.concepto}
                      <small>{c.sub}</small>
                    </span>
                    <span>{c.fecha}</span>
                    <span className="r">{c.monto}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mini">No hay comisiones registradas como movimiento en este período.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta
          id="s-pos"
          ancho="c12"
          titulo={`Las ${v.posiciones.fila.length} posiciones de mayor valor.`}
          sub={`Posiciones principales al corte · ${etiquetaMoneda(v.moneda)} · ${v.posiciones.total} en el alcance`}
          derecha={
            <a className="btn btn-secondary" href="/cliente/posiciones">
              Ver las {v.posiciones.carteraFilas} posiciones
            </a>
          }
        >
          <div className="vk-w" data-vk-w="ct-pos">
            <div className="vk-tt" data-vk-for="ct-pos" />
            <div
              className="x-t"
              style={{ '--cols': 'minmax(0,2fr) minmax(0,1fr) repeat(4,minmax(0,.7fr)) minmax(0,1fr)' } as CSSProperties}
              role="table"
              aria-label="Posiciones principales"
              data-vk="ct-pos"
              data-vk-name="Posiciones principales"
              data-vk-h=".x-th"
              data-vk-r=".x-tr"
            >
              <div className="x-th" role="row">
                <span>Posición</span>
                <span>Clase</span>
                <span className="r">{`Valor, ${etiquetaMoneda(v.moneda)}`}</span>
                <span className="r">Peso</span>
                <span className="r">Var. precio mes</span>
                <span className="r">No realizado</span>
                <span>Estado del precio</span>
              </div>
              {v.posiciones.fila.map((p) => (
                <div className="x-tr" role="row" key={p.id}>
                  <span>
                    {p.nombre}
                    <small>{p.sub}</small>
                  </span>
                  <span>{p.clase}</span>
                  <span className="r">{p.valor}</span>
                  <span className="r">{p.peso}</span>
                  <span className="r">
                    <span className={p.variacionPct?.startsWith('-') ? 'neg' : 'pos'}>{p.variacion}</span>
                  </span>
                  <span className="r">{p.noRealizadoPct}</span>
                  <span>
                    <span>
                      <i className="x-dot" style={{ background: p.estadoOk ? 'var(--p-d-1)' : 'var(--p-st-warn)' }} />
                      {p.estado}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Tarjeta>{' '}
        <Tarjeta id="s-sig" ancho="c7" titulo="Lo que varenne miraría." sub="Preguntas abiertas y precios que no son del día · varenne prepara, la decisión es tuya">
          {v.senales.length > 0 ? (
            <ul className="sg">
              {v.senales.map((g, i) => (
                <li key={`${g.titulo}-${i}`}>
                  <span className="x-pill v">{g.etiqueta}</span>
                  <div>
                    <b>{g.titulo}</b>
                    <p>{g.detalle}</p>
                  </div>
                  <a className="btn btn-ghost" href={g.href}>
                    {g.enlace}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mini">Sin señales abiertas para este alcance al corte.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-cal" ancho="c5" titulo="Qué tan firme es cada cifra." sub="Calidad del dato y supuestos">
          <div className="qs">
            {v.calidad.map((q, i) => (
              <div className="q" key={`${q.titulo}-${i}`}>
                <i className="x-dot" style={{ background: COLORES_ESTADO[q.tono] }} />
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
              <b>Método del cierre:</b> {v.metodo}. Las cifras vienen calculadas en el cierre; la pantalla no las recalcula. Rentabilidad pasada no asegura rentabilidad futura.
            </p>
          </details>
        </Tarjeta>
      </div>
    </div>
  )
}
