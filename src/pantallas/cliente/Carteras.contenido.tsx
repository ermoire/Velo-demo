// Contenido de «Carteras» (Carteras.dc.html): todo sale de src/datos/vistas-carteras-cliente.ts.
// Pestañas Resumen, Rentabilidad, Exposición y Posiciones; panel de alcance; mapa de política con filtros, favoritas,
// agrupación por familia, orden y pantalla completa; panel de detalle por clase o instrumento; auditoría de cartera.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { avisarAccion } from '@/comp/Aviso'
import AuditoriaCartera from '@/comp/AuditoriaCartera'
import {
  SEL_CARTERAS,
  TONO_TINTA,
  detalleClase,
  detalleInstrumento,
  opcionesAlcance,
  vistaCarteras,
  vistaPrevia,
  type PestanaCarteras,
  type SelCarteras,
  type TramoApilado,
} from '@/datos/vistas-carteras-cliente'
import type { ClaseRaiz } from '@/varenne/tipos'
import { anchoBarra, numero } from '@/varenne/formato'
import { BarrasBenchmark, LineaAcumulada, PatrimonioAportes } from './Carteras.graficos'
import MapaPolitica from './Carteras.mapa'

const X = (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
  </svg>
)
const LUPA = (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="9" cy="9" r="5" />
    <path d="M13 13l4 4" />
  </svg>
)
const ESTRELLA = (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.8l-4.1 2.3.9-4.6L3.4 8.3 8 7.7z" />
  </svg>
)

function Tarjeta({ id, titulo, sub, extra, cls, children }: { id: string; titulo: string; sub: string; extra?: ReactNode; cls?: string; children: ReactNode }) {
  return (
    <section className={`card ${cls ?? ''}`} aria-labelledby={id}>
      <div className="card-h">
        <div className="ca-hx">
          <div className="card-t" id={id}>
            {titulo}
          </div>
          <div className="card-s">{sub}</div>
        </div>
        {extra}
      </div>
      {children}
    </section>
  )
}

function Apilada({ etiqueta, tramos, aria }: { etiqueta?: string; tramos: TramoApilado[]; aria: string }) {
  return (
    <div className="ca-stk">
      {etiqueta ? <small>{etiqueta}</small> : null}
      <div className="ca-stack" role="img" aria-label={aria}>
        {tramos.map((t, i) =>
          t.peso.startsWith('-') || Number(t.peso) === 0 ? null : (
            <span key={t.etiqueta} style={{ width: `${anchoBarra(t.peso)}%`, background: t.tono, color: TONO_TINTA(i) }} title={`${t.etiqueta} ${numero(t.peso, 1)} %`}>
              {Number(t.peso) >= 6 ? `${numero(t.peso, 0)} %` : ''}
            </span>
          ),
        )}
      </div>
    </div>
  )
}

type Detalle = { t: 'clase'; k: ClaseRaiz } | { t: 'pos'; id: string }
type TabAlcance = 'rapido' | 'familia' | 'cartera'
const NOMBRE_TAB: Record<TabAlcance, string> = { rapido: 'Alcance rápido', familia: 'Familias', cartera: 'Carteras' }
const LEAD: Record<TabAlcance, string> = {
  rapido: 'El alcance de siempre: toda la firma, con sus carteras en pesos y en dólares.',
  familia: 'Familias con varias carteras. Se miran juntas, como un solo patrimonio.',
  cartera: 'Una cartera sola. Las favoritas van arriba; márcalas con la estrella.',
}
const sinTildes = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function CarterasContenido() {
  const [sel, setSel] = useState<SelCarteras>(SEL_CARTERAS)
  // panel de alcance: borrador que se aplica o se cancela
  const [drawer, setDrawer] = useState(false)
  const [tabDrawer, setTabDrawer] = useState<TabAlcance>('rapido')
  const [q, setQ] = useState('')
  const [borrador, setBorrador] = useState<string>(SEL_CARTERAS.scope)
  // favoritas (preferencia de la sesión), con aviso y deshacer
  const [fav, setFav] = useState<ReadonlySet<string>>(new Set())
  const [toast, setToast] = useState<{ t: string; deshacer: ReadonlySet<string> | null } | null>(null)
  // auditoría y panel de detalle
  const [auditada, setAuditada] = useState<string | null>(null)
  const [detalle, setDetalle] = useState<Detalle | null>(null)
  const [drFull, setDrFull] = useState(false)
  const qRef = useRef<HTMLInputElement>(null)
  const pillRef = useRef<HTMLButtonElement>(null)

  const v = useMemo(() => vistaCarteras(sel), [sel])
  const opciones = useMemo(opcionesAlcance, [])
  const previa = useMemo(() => vistaPrevia(borrador), [borrador])

  const abrirAlcance = () => {
    setBorrador(sel.scope)
    setQ('')
    setTabDrawer(sel.scope.startsWith('familia:') ? 'familia' : sel.scope.startsWith('cartera:') ? 'cartera' : 'rapido')
    setDrawer(true)
    setTimeout(() => qRef.current?.focus(), 60)
  }
  const cerrarAlcance = () => {
    setDrawer(false)
    setQ('')
    setTimeout(() => pillRef.current?.focus(), 0)
  }
  const aplicar = (scope = borrador) => {
    setSel({ ...sel, scope, todas: false })
    setDetalle(null)
    cerrarAlcance()
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (drawer) cerrarAlcance()
        else if (detalle) {
          setDetalle(null)
          setDrFull(false)
        }
      }
      if (drawer && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        aplicar()
      }
    }
    document.addEventListener('keydown', alTecla)
    return () => document.removeEventListener('keydown', alTecla)
  })

  const marcarFav = (id: string, nombre: string) => {
    const antes = fav
    const nuevo = new Set(fav)
    const era = nuevo.has(id)
    if (era) nuevo.delete(id)
    else nuevo.add(id)
    setFav(nuevo)
    setToast({ t: era ? `${nombre} salió de tus favoritas` : `${nombre} quedó en tus favoritas`, deshacer: antes })
  }

  // listas del panel de alcance, filtradas por la búsqueda
  const nq = sinTildes(q.trim())
  const listas: Record<TabAlcance, typeof opciones> = {
    rapido: opciones.filter((o) => o.grupo === 'rapido' && (!nq || sinTildes(`${o.nombre} ${o.sub} firma todas`).includes(nq))),
    familia: opciones.filter((o) => o.grupo === 'familia' && (!nq || sinTildes(`${o.nombre} ${o.sub}`).includes(nq))),
    cartera: opciones
      .filter((o) => o.grupo === 'cartera' && (!nq || sinTildes(`${o.nombre} ${o.sub}`).includes(nq)))
      .sort((a, b) => (fav.has(a.carteras[0] ?? '') ? 0 : 1) - (fav.has(b.carteras[0] ?? '') ? 0 : 1) || a.nombre.localeCompare(b.nombre, 'es')),
  }
  const cambiarQ = (t: string) => {
    setQ(t)
    const n2 = sinTildes(t.trim())
    if (!n2) return
    const hay = (k: TabAlcance) =>
      opciones.some((o) => o.grupo === k && sinTildes(`${o.nombre} ${o.sub}${k === 'rapido' ? ' firma todas' : ''}`).includes(n2))
    if (!hay(tabDrawer)) {
      const primera = (['rapido', 'familia', 'cartera'] as const).find(hay)
      if (primera) setTabDrawer(primera)
    }
  }
  const lista = listas[tabDrawer]
  const sugerencias = (['rapido', 'familia', 'cartera'] as const).filter((k) => k !== tabDrawer && listas[k].length > 0)
  const moverFoco = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const bs = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
    const i = bs.indexOf(document.activeElement as HTMLButtonElement)
    const sig = bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]
    if (sig) {
      e.preventDefault()
      sig.focus()
    }
  }

  const vista = v.expo.vistas.find((x) => x.clave === sel.exView) ?? v.expo.vistas[0]!
  const vistaClase = v.expo.vistas[0]!
  const SC = 70
  const tab = sel.tab
  const irA = (t: PestanaCarteras, extra: Partial<SelCarteras> = {}) => {
    setSel({ ...sel, tab: t, ...extra })
    setDetalle(null)
  }
  const det = useMemo(() => (detalle ? (detalle.t === 'clase' ? detalleClase(v.clave, detalle.k) : detalleInstrumento(v.clave, detalle.id)) : null), [detalle, v.clave])
  const maxC = Math.max(0.01, ...v.pos.filas.map((f) => Math.abs(Number(f.contribX))))
  const aMax = Math.max(0.2, ...v.ret.atribucion.map((a) => Math.abs(Number(a.x))))

  // ── tarjetas
  const tarjetaExposicion = (conSeg: boolean) => {
    const vx = conSeg ? vista : vistaClase
    return (
      <Tarjeta
        id="ca-t7"
        titulo={vx.titulo}
        sub={vx.sub}
        extra={
          conSeg ? (
            <div className="seg" role="group" aria-label="Ver la exposición por">
              {v.expo.vistas.map((x) => (
                <button key={x.clave} type="button" aria-pressed={sel.exView === x.clave} onClick={() => setSel({ ...sel, exView: x.clave })}>
                  {x.etiqueta}
                </button>
              ))}
            </div>
          ) : (
            <button className="btn btn-ghost" type="button" onClick={() => irA('expo', { exView: 'clase' })}>
              Ver el detalle
            </button>
          )
        }
      >
        <Apilada tramos={v.expo.cierre.tramos} aria="Asignación por clase de activo" />
        {vx.clave === 'clase' ? (
          <>
            <div className="ca-leg">
              <span>
                <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                asignación
              </span>
              <span>
                <i className="sq" style={{ background: 'var(--err)' }} />
                fuera de rango
              </span>
              <span>
                <i className="sq" style={{ boxShadow: 'inset 0 0 0 1.5px var(--chart-gray-2)', background: 'transparent' }} />
                rango de la política
              </span>
            </div>
            <div>
              {vx.lineas.map((e, i, arr) => (
                <button
                  key={e.clave}
                  className={`ca-er ${i === arr.length - 1 ? 'last' : ''}`}
                  style={{ '--cm': e.tono } as CSSProperties}
                  type="button"
                  title={`Ver ${e.nombre.toLowerCase()} ${v.esCartera ? 'por instrumento' : 'por cartera'}`}
                  onClick={() => {
                    setDetalle({ t: 'clase', k: e.clave as ClaseRaiz })
                    setDrFull(false)
                  }}
                >
                  <span className="ca-en">
                    <i style={{ background: e.tono }} />
                    <span>
                      <b>{e.nombre}</b>
                      <small className={e.fuera ? 'o' : ''}>{e.sub}</small>
                    </span>
                  </span>
                  <span className="ca-eb">
                    <i className="tr" />
                    <i className={`fl ${e.pesoFuera ? 'o' : ''}`} style={{ width: `${Math.max(0, Math.min(100, (Number(e.peso) / SC) * 100)).toFixed(1)}%` }} />
                    {e.rango ? <i className="bd" style={{ left: `${((Number(e.rango.min) / SC) * 100).toFixed(1)}%`, width: `${(((Number(e.rango.max) - Number(e.rango.min)) / SC) * 100).toFixed(1)}%` }} /> : null}
                  </span>
                  <span className="ca-ev">
                    <b className={e.pesoFuera ? 'neg' : ''}>{e.valor}</b>
                    <small>{e.delta}</small>
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div>
            {vx.lineas.map((e, i, arr) => (
              <div className={`ca-er ${i === arr.length - 1 ? 'last' : ''}`} key={e.clave}>
                <span className="ca-en">
                  <i style={{ background: e.tono }} />
                  <span>
                    <b>{e.nombre}</b>
                    <small>{e.sub}</small>
                  </span>
                </span>
                <span className="ca-eb">
                  <i className="tr" />
                  <i className="fl" style={{ width: `${anchoBarra(e.peso)}%` }} />
                </span>
                <span className="ca-ev">
                  <b>{e.valor}</b>
                </span>
              </div>
            ))}
          </div>
        )}
        <span className="ca-nn">{vx.nota}</span>
      </Tarjeta>
    )
  }

  const tarjetaPosiciones = (ancha: boolean) => (
    <section className={`card ${ancha ? 'ca-hw' : 'ca-hn'}`} aria-labelledby="ca-t9">
      <div className="card-h">
        <div className="ca-hx">
          <div className="card-t" id="ca-t9">
            {ancha && sel.todas ? 'Todas las posiciones' : 'Principales posiciones'}
          </div>
          <div className="card-s">{v.pos.sub}</div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {v.esCartera && v.carteraId ? (
            <button className="btn btn-ghost" type="button" onClick={() => setAuditada(v.carteraId)}>
              Auditar la cartera
            </button>
          ) : null}
          <button className="btn btn-ghost" type="button" onClick={() => (ancha ? setSel({ ...sel, todas: !sel.todas }) : irA('pos', { todas: true }))}>
            {ancha && sel.todas ? 'Ver solo las 10 mayores' : `Ver todas las posiciones (${v.pos.total})`}
          </button>
        </div>
      </div>
      <div role="table" aria-label="Posiciones del alcance">
        <div className="ca-tr ca-th ca-hl">
          <span>Instrumento</span>
          <span className="n hv">{v.moneda === 'CLP' ? 'Valor, MM CLP' : `Valor, ${v.moneda}`}</span>
          <span className="n">Peso</span>
          <span className="n">Rent.</span>
          <span className="n">Contribución</span>
        </div>
        {v.pos.filas.map((h) => (
          <button
            key={h.instrumentoId}
            className="ca-tr ca-hl"
            type="button"
            title={`Ver en qué carteras está ${h.nombre}`}
            onClick={() => {
              setDetalle({ t: 'pos', id: h.instrumentoId })
              setDrFull(false)
            }}
          >
            <span className="ca-nm">
              <span className="ca-rk">{h.k}</span>
              <span>
                <b>{h.nombre}</b>
                <span className="sub">{h.sub}</span>
              </span>
            </span>
            <span className="n hv">{h.valor}</span>
            <span className="n">{h.peso}</span>
            <span className={`n ${h.negRent ? 'neg' : ''}`}>{h.rent}</span>
            <span className="ca-cb">
              <i>
                <b className={h.negContrib ? 'neg' : ''} style={{ width: `${((Math.abs(Number(h.contribX)) / maxC) * 100).toFixed(1)}%` }} />
              </i>
              <span className={`n ${h.negContrib ? 'neg' : ''}`}>{h.contrib}</span>
            </span>
          </button>
        ))}
        <div className="ca-tr ca-hl tot">
          <span>{v.pos.subtotal.etiqueta}</span>
          <span className="n hv">{v.pos.subtotal.valor}</span>
          <span className="n">{v.pos.subtotal.peso}</span>
          <span className={`n ${v.pos.subtotal.negRent ? 'neg' : ''}`}>{v.pos.subtotal.rent}</span>
          <span className={`n ${v.pos.subtotal.negContrib ? 'neg' : ''}`}>{v.pos.subtotal.contrib}</span>
        </div>
        {v.pos.otras ? (
          <div className="ca-tr ca-hl ca-oth">
            <span>Otras posiciones</span>
            <span className="n hv">{v.pos.otras.valor}</span>
            <span className="n">{v.pos.otras.peso}</span>
            <span className={`n ${v.pos.otras.negRent ? 'neg' : ''}`}>{v.pos.otras.rent}</span>
            <span className={`n ${v.pos.otras.negContrib ? 'neg' : ''}`}>{v.pos.otras.contrib}</span>
          </div>
        ) : null}
        <div className="ca-tr ca-hl tot last">
          <span>Total del alcance</span>
          <span className="n hv">{v.pos.totalFila.valor}</span>
          <span className="n">100,0 %</span>
          <span className={`n ${v.pos.totalFila.negRent ? 'neg' : ''}`}>{v.pos.totalFila.rent}</span>
          <span className={`n ${v.pos.totalFila.negContrib ? 'neg' : ''}`}>{v.pos.totalFila.contrib}</span>
        </div>
      </div>
      <span className="ca-nn">Contribución = peso promedio × rentabilidad del instrumento en el período; suma la rentabilidad total del alcance. Toca una fila para ver en qué carteras está.</span>
    </section>
  )

  const filaRetorno = (
    <div className="ca-g ca-ga">
      <div className="ca-col">
        <Tarjeta
          id="ca-t1"
          titulo="Rentabilidad acumulada frente al benchmark"
          sub={v.ret.subAcum}
          extra={
            <div className="ca-leg">
              <span>
                <i className="ca-sw" />
                Cartera
              </span>
              <span>
                <i className="ca-sw b" />
                Benchmark
              </span>
              <span>
                <i className="sq" style={{ background: 'rgba(47,90,232,.22)' }} />a favor
              </span>
              <span>
                <i className="sq" style={{ background: 'rgba(197,34,31,.22)' }} />
                en contra
              </span>
            </div>
          }
        >
          <LineaAcumulada puntos={v.ret.acum} finCartera={v.ret.finCartera} finBench={v.ret.finBench} />
        </Tarjeta>
        <Tarjeta
          id="ca-t2"
          titulo="Rentabilidad mensual"
          sub={v.ret.subBarras}
          extra={
            <div className="ca-leg">
              <span>
                <i className="sq" style={{ background: 'var(--p-d-4)' }} />
                Cartera en el año
              </span>
              <span>
                <i className="sq" style={{ background: 'var(--chart-gray-4)' }} />
                Antes del año
              </span>
              <span>
                <i className="sq" style={{ background: 'var(--err)' }} />
                Mes negativo
              </span>
              <span>
                <i className="ca-sw k" />
                Benchmark
              </span>
            </div>
          }
        >
          <BarrasBenchmark barras={v.ret.barras} />
        </Tarjeta>
      </div>
      <div className="ca-col">
        <Tarjeta id="ca-t3" titulo="Rentabilidad por período" sub={v.ret.subPeriodos}>
          <div role="table" aria-label="Rentabilidad por período">
            <div className="ca-tr ca-th ca-pt">
              <span>Período</span>
              <span className="n">Cartera</span>
              <span className="n">Benchmark</span>
              <span className="n">Diferencia</span>
            </div>
            {v.ret.periodos.map((p) => (
              <div className="ca-tr ca-pt" key={p.etiqueta}>
                <span>
                  <b>{p.etiqueta}</b>
                  <span className="sub">{p.sub}</span>
                </span>
                <span className={`n ${p.negPct ? 'neg' : ''}`}>{p.pct}</span>
                <span className="n">{p.ref}</span>
                <span className={`n ${p.negDif ? 'neg' : ''}`}>{p.dif}</span>
              </div>
            ))}
          </div>
          <span className="ca-nn">{v.ret.notaPeriodos}</span>
        </Tarjeta>
        <Tarjeta id="ca-t4" titulo="De dónde viene la diferencia" sub={v.ret.subAtribucion}>
          <div>
            {v.ret.atribucion.map((a) => {
              const h = (Math.abs(Number(a.x)) / aMax) * 50
              return (
                <div className={`ca-at ${a.total ? 't' : ''}`} key={a.n}>
                  <span>{a.n}</span>
                  <span className="tk">
                    <i className={a.neg ? 'neg' : ''} style={{ left: `${(a.neg ? 50 - h : 50).toFixed(1)}%`, width: `${Math.max(h, 0.8).toFixed(1)}%` }} />
                  </span>
                  <span className={`n ${a.neg ? 'neg' : ''}`}>{a.v}</span>
                </div>
              )
            })}
          </div>
          <span className="ca-nn">Asignación: efecto de pesar las clases distinto que la política de inversión. Selección: efecto de elegir otros instrumentos dentro de cada clase (incluye la interacción).</span>
        </Tarjeta>
      </div>
    </div>
  )

  return (
    <>
      <div className="pg ca-pg">
        <div className="ca-top">
          <div className="as-wrap">
            <button ref={pillRef} className="as-pill" type="button" aria-haspopup="dialog" aria-expanded={drawer} aria-label={`Alcance: ${v.pill.nombre}. Abre el panel para cambiarlo`} onClick={() => (drawer ? cerrarAlcance() : abrirAlcance())}>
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
          <h1>{v.titulo}</h1> <span className="pg-meta">{v.meta}</span>
          {v.nota ? <span className="ca-ex">{v.nota}</span> : null}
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
              <span className="v">
                {k.v}
                {k.u ? <small>{k.u}</small> : null}
              </span>
              <span className="s">{k.s}</span>
              {k.pill ? <span className={`ca-pill ${k.pill.neg ? 'neg' : ''}`}>{k.pill.t}</span> : <span className="s2">{k.s2}</span>}
            </div>
          ))}
        </div>{' '}
        <div className="tabs ca-tabs" role="tablist" aria-label="Vista de la cartola">
          {v.tabs.map((t) => (
            <button key={t.id} className="tab" role="tab" type="button" aria-selected={tab === t.id} onClick={() => irA(t.id)}>
              {t.nombre}
            </button>
          ))}
        </div>{' '}
        {tab === 'res' || tab === 'ren' ? filaRetorno : null}
        {tab === 'ren' ? (
          <>
            <section className="card" aria-labelledby="ca-t5">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t5">
                    Retornos por año y mes
                  </div>
                  <div className="card-s">TWR mensual del alcance, % · el año en curso va sombreado</div>
                </div>
              </div>
              <div className="pm-scroll">
                <div role="table" aria-label="Retornos por año y mes" style={{ minWidth: 760 }}>
                  <div className="ca-mx h">
                    <span>Año</span>
                    {['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'].map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                    <span>Año</span>
                    <span>Bench.</span>
                  </div>
                  {v.ren.matriz.map((f, i, arr) => (
                    <div className={`ca-mx ${i === arr.length - 1 ? 'last' : ''}`} key={f.anio}>
                      <span>{f.anio}</span>
                      {f.celdas.map((c, j) => (
                        <span key={j} className={`${c.enPeriodo ? 'in' : ''} ${c.neg ? 'neg' : ''}`}>
                          {c.v}
                        </span>
                      ))}
                      <span className={`t ${f.totalNeg ? 'neg' : ''}`}>{f.total}</span>
                      <span className="t">{f.bench}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {v.varias ? (
              <section className="card" aria-labelledby="ca-t6">
                <div className="card-h">
                  <div>
                    <div className="card-t" id="ca-t6">
                      Rentabilidad por cartera
                    </div>
                    <div className="card-s">{v.ren.subCarteras}</div>
                  </div>
                </div>
                <div className="pm-scroll">
                  <div role="table" aria-label="Rentabilidad por cartera" style={{ minWidth: 820 }}>
                    <div className="ca-tr ca-th ca-bc" style={{ gridTemplateColumns: 'minmax(0,1.8fr) 140px 70px 90px 96px 96px 140px' }}>
                      <span>Cartera</span>
                      <span className="n">Patrimonio</span>
                      <span className="n">Peso</span>
                      <span className="n">TWR</span>
                      <span className="n">Benchmark</span>
                      <span className="n">Diferencia</span>
                      <span className="n">Aporte neto</span>
                    </div>
                    {v.ren.filas.map((r) => (
                      <button key={r.id} className="ca-tr ca-bc" type="button" title={`Auditar ${r.nombre}`} onClick={() => setAuditada(r.id)} style={{ gridTemplateColumns: 'minmax(0,1.8fr) 140px 70px 90px 96px 96px 140px' }}>
                        <span>
                          <b>{r.nombre}</b>
                          <span className="sub">{r.sub}</span>
                        </span>
                        <span className="n">{r.aum}</span>
                        <span className="n">{r.peso}</span>
                        <span className={`n ${r.negTwr ? 'neg' : ''}`}>{r.twr}</span>
                        <span className="n">{r.bench}</span>
                        <span className={`n ${r.negDif ? 'neg' : ''}`}>{r.dif}</span>
                        <span className={`n ${r.negFlujo ? 'neg' : ''}`}>{r.flujo}</span>
                      </button>
                    ))}
                    {v.ren.totales.map((t, i, arr) => (
                      <div key={t.id} className={`ca-tr tot ca-bc ${i === arr.length - 1 ? 'last' : ''}`} style={{ gridTemplateColumns: 'minmax(0,1.8fr) 140px 70px 90px 96px 96px 140px' }}>
                        <span>{t.etiqueta}</span>
                        <span className="n">{t.aum}</span>
                        <span className="n">{t.peso}</span>
                        <span className={`n ${t.negTwr ? 'neg' : ''}`}>{t.twr}</span>
                        <span className="n">{t.bench}</span>
                        <span className={`n ${t.negDif ? 'neg' : ''}`}>{t.dif}</span>
                        <span className={`n ${t.negFlujo ? 'neg' : ''}`}>{t.flujo}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <span className="ca-nn">Toca una cartera para auditar sus posiciones y de dónde sale cada cifra.</span>
              </section>
            ) : null}
          </>
        ) : null}
        {tab === 'expo' && v.varias ? <MapaPolitica clave={v.clave} fav={fav} onAuditar={setAuditada} /> : null}
        {tab === 'res' ? (
          <div className="ca-g ca-g2">
            {tarjetaExposicion(false)}
            {tarjetaPosiciones(false)}
          </div>
        ) : null}
        {tab === 'expo' ? (
          <div className="ca-g ca-g21">
            {tarjetaExposicion(true)}
            <Tarjeta id="ca-t8" titulo="Al inicio y al cierre" sub="cómo se movió la asignación en lo que va del año">
              <Apilada etiqueta={v.expo.inicio.rotulo} tramos={v.expo.inicio.tramos} aria="Asignación al inicio del período" />
              <Apilada etiqueta={v.expo.cierre.rotulo} tramos={v.expo.cierre.tramos} aria="Asignación al cierre del período" />
              <div className="ca-leg">
                {v.expo.cierre.tramos.map((t) => (
                  <span key={t.etiqueta}>
                    <i className="sq" style={{ background: t.tono, boxShadow: 'inset 0 0 0 1px rgba(32,33,36,.2)' }} />
                    {t.etiqueta}
                  </span>
                ))}
              </div>
              <span className="ca-nn">Los pesos pueden cambiar por flujos y por el efecto de mercado; el rebalanceo lo decide el asesor.</span>
            </Tarjeta>
          </div>
        ) : null}
        {tab === 'pos' ? (
          <>
            <div className="ca-g ca-g1">{tarjetaPosiciones(true)}</div>
            <div className="ca-kpis">
              {v.pos.kpis.map((k) => (
                <div className="ca-kpi" key={k.k}>
                  <span className="k">{k.k}</span>
                  <span className="v">{k.v}</span>
                  <span className="s2">{k.s2}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
        {tab === 'res' ? (
          <div className="ca-g ca-ga">
            <Tarjeta
              id="ca-t11"
              titulo="Evolución del patrimonio y aportes"
              sub={v.aum.sub}
              extra={
                <div className="ca-leg">
                  <span>
                    <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                    Patrimonio (cierre de mes)
                  </span>
                  <span>
                    <i className="sq" style={{ background: 'var(--p-d-4)' }} />
                    Aporte neto
                  </span>
                  <span>
                    <i className="sq" style={{ background: 'var(--err)' }} />
                    Retiro neto
                  </span>
                </div>
              }
            >
              <PatrimonioAportes puntos={v.aum.puntos} aMillones={v.moneda === 'CLP'} />
              <span className="ca-nn">Arriba, patrimonio al cierre de cada mes{v.moneda === 'CLP' ? ' en MM CLP' : ` en ${v.moneda}`}. Abajo, aporte neto del mes (aportes menos retiros).</span>
            </Tarjeta>
            <Tarjeta id="ca-t12" titulo="Del valor inicial al valor final" sub={v.aum.subPuente}>
              <div>
                {v.aum.puente.map((r) => (
                  <div className={`ca-br ${r.total ? 't' : ''}`} key={r.n}>
                    <span>{r.n}</span>
                    <span className={`n ${r.neg ? 'neg' : ''}`}>{r.v}</span>
                    <span className="p">{r.p}</span>
                  </div>
                ))}
              </div>
              <span className="ca-nn">El resultado de inversiones incluye dividendos, intereses y variación de precios, neto de comisiones y gastos del custodio.</span>
            </Tarjeta>
          </div>
        ) : null}
        <section className="ca-notes" aria-label="Notas y metodología">
          <div className="eyebrow">Notas y metodología</div>{' '}
          <ol>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Rentabilidad.</b> TWR (rentabilidad ponderada por tiempo) de cada cartera en su moneda base, con valorización diaria y neta de comisiones y gastos del custodio. En alcances con varias carteras se encadena mes a mes, ponderando por el patrimonio al inicio de cada mes.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Benchmark.</b> Cada perfil tiene una referencia por moneda (Referencia Conservador, Moderado o Agresivo, en CLP y en USD) con los pesos objetivo de su política. Para varias carteras se combina la de cada una, ponderada por su patrimonio. Los rangos de política son los de la versión vigente de la política de inversión.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Precios y moneda.</b> Precios de proveedores de mercado; fondos mutuos al valor cuota del día; fondos privados al último valor informado. El peso chileno y el dólar nunca se suman: cada cartera va en su moneda base y las cifras en USD aparecen aparte.
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Cierre.</b> Solo entran carteras con la cartola completa del mes de cierre: {v.notas.cierre}
              </span>
            </li>
            <li>
              <span>
                <b style={{ fontWeight: 500 }}>Auditable.</b> Cada fila del mapa se abre hasta sus posiciones, y cada posición hasta el archivo del que sale y las personas y procesos que la tocaron. Datos al {v.notas.corte}.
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
      {det ? (
        <>
          <div
            className="dv"
            onClick={() => {
              setDetalle(null)
              setDrFull(false)
            }}
          />
          <aside className={`dr ${drFull ? 'full' : ''}`} role="dialog" aria-label={det.titulo}>
            <div className="dr-head">
              <div className="top">
                <span className="tag">{det.tag}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="icon-btn" type="button" aria-label="Ampliar o restaurar el panel" onClick={() => setDrFull(!drFull)}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                    </svg>
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Cerrar el panel"
                    onClick={() => {
                      setDetalle(null)
                      setDrFull(false)
                    }}
                  >
                    {X}
                  </button>
                </div>
              </div>
              <span className="pg-meta">Cartolas › Carteras › {det.miga}</span>
              <h3>{det.titulo}</h3>
              <span className="pg-meta">{det.meta}</span>
            </div>
            <div className="dr-body">
              <div role="table" aria-label="Detalle del alcance">
                <div className="ca-tr ca-th ca-dr">
                  <span>{det.cols[0]}</span>
                  <span className="n">{det.cols[1]}</span>
                  <span className="n">{det.cols[2]}</span>
                  <span className="n">{det.cols[3]}</span>
                </div>
                {det.filas.map((r) => (
                  <button key={r.id} className="ca-tr ca-dr" type="button" title={`Auditar ${r.n}`} onClick={() => setAuditada(r.carteraId)}>
                    <span>
                      <b>{r.n}</b>
                      <span className="sub">{r.sub}</span>
                    </span>
                    <span className="n">{r.c2}</span>
                    <span className="n">{r.c3}</span>
                    <span className={`n ${r.neg ? 'neg' : ''}`}>{r.c4}</span>
                  </button>
                ))}
              </div>
              <span className="ca-nn">{det.nota} Toca una fila para abrir su auditoría: posiciones, archivo de origen y quién la tocó.</span>
              {det.ficha ? (
                <div className="ca-act">
                  <a className="btn btn-secondary ca-b" href="/cliente/activos">
                    Ver la ficha en Datos › Activos
                  </a>
                </div>
              ) : null}
            </div>
          </aside>
        </>
      ) : null}
      {drawer ? (
        <>
          <div className="asd-v" onClick={cerrarAlcance} />{' '}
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
                {LUPA}{' '}
                <input ref={qRef} className="as-q" type="search" placeholder="Busca por familia, cartera, código o custodio" aria-label="Buscar en todo el alcance" spellCheck="false" autoComplete="off" value={q} onChange={(e) => cambiarQ(e.target.value)} />
                {q ? (
                  <button
                    className="asd-sx"
                    type="button"
                    aria-label="Borrar la búsqueda"
                    onClick={() => {
                      setQ('')
                      qRef.current?.focus()
                    }}
                  >
                    {X}
                  </button>
                ) : null}
              </div>{' '}
              <button className="asd-x" type="button" aria-label="Cerrar el panel de alcance" onClick={cerrarAlcance}>
                {X}
              </button>{' '}
              <div className="tabs asd-tabs" role="tablist" aria-label="Cómo elegir el alcance">
                {(['rapido', 'familia', 'cartera'] as const).map((g) => (
                  <button key={g} className="tab" role="tab" type="button" aria-selected={tabDrawer === g} onClick={() => setTabDrawer(g)}>
                    {NOMBRE_TAB[g]}
                    {g === 'rapido' ? null : <span className="n">{listas[g].length}</span>}
                  </button>
                ))}
              </div>
            </header>{' '}
            <div className="asd-bd">
              <div className="asd-main" role="tabpanel">
                <section className={`asd-pn ${tabDrawer === 'cartera' ? 'pn-c' : ''}`}>
                  <p className="asd-lead">{LEAD[tabDrawer]}</p>
                  {lista.length > 0 && tabDrawer !== 'cartera' ? (
                    <div className="asd-l1" role="radiogroup" aria-label={NOMBRE_TAB[tabDrawer]} onKeyDown={moverFoco}>
                      {lista.map((o) => (
                        <button key={o.valor} className="asd-r" type="button" role="radio" aria-checked={borrador === o.valor} onClick={() => (borrador === o.valor ? aplicar(o.valor) : setBorrador(o.valor))}>
                          <span className="asd-rt">
                            <b>{o.nombre}</b>
                            <small>{o.sub}</small>
                          </span>{' '}
                          <span className="asd-rr">
                            <b>{o.meta}</b>
                            <small>{o.carteras.length === 1 ? '1 cartera' : `${o.carteras.length} carteras`}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {lista.length > 0 && tabDrawer === 'cartera' ? (
                    <div className="asd-l2" role="radiogroup" aria-label="Carteras" onKeyDown={moverFoco}>
                      {lista.map((o) => {
                        const id = o.carteras[0] ?? ''
                        const esFav = fav.has(id)
                        return (
                          <div className="asd-rc" key={o.valor}>
                            <button className="asd-rb" type="button" role="radio" aria-checked={borrador === o.valor} onClick={() => (borrador === o.valor ? aplicar(o.valor) : setBorrador(o.valor))}>
                              <span className="asd-rt">
                                <b>{o.nombre}</b>
                                <small>{o.sub}</small>
                              </span>
                            </button>
                            <span className="asd-rm">{o.meta}</span>
                            <button className="asd-only" type="button" aria-label={`Ver solo ${o.nombre}`} onClick={() => aplicar(o.valor)}>
                              Solo esta
                            </button>
                            <button className="asd-star" type="button" aria-label={`Favorita: ${o.nombre}`} aria-pressed={esFav} onClick={() => marcarFav(id, o.nombre)}>
                              {ESTRELLA}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  ) : null}
                  {lista.length === 0 ? (
                    <div className="asd-none">
                      <p>
                        Nada coincide con «<b>{q}</b>» en {NOMBRE_TAB[tabDrawer]}.
                      </p>
                      {sugerencias.map((k) => (
                        <button key={k} className="asd-lk" type="button" onClick={() => setTabDrawer(k)}>
                          Ver {listas[k].length} en {NOMBRE_TAB[k]}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </section>
              </div>
              <aside className="asd-pv" aria-label="Resumen del alcance elegido">
                <div className="asd-pvb">
                  {previa ? (
                    <>
                      <div className="asd-ph">
                        <h4 className="asd-pt">{previa.nombre}</h4>
                        {borrador === sel.scope ? <span className="asd-cur">Es tu alcance actual</span> : null}
                      </div>
                      <dl className="asd-st">
                        <div>
                          <dt>Carteras</dt>
                          <dd>
                            {previa.carteras}
                            <small>{previa.carteras === 1 ? 'cartera' : 'carteras'}</small>
                          </dd>
                        </div>
                        <div>
                          <dt>Patrimonio al cierre</dt>
                          <dd style={{ fontSize: 15 }}>{previa.patrimonio}</dd>
                        </div>
                      </dl>
                      <div className="asd-sec">
                        <small>Cierre</small>
                        <p>{previa.cierre}</p>
                      </div>
                      <div className="asd-sec">
                        <small>Perfiles</small>
                        <p>{previa.mandatos}</p>
                      </div>
                      <div className="asd-sec">
                        <small>Custodios</small>
                        <ul className="asd-ul">
                          {previa.custodios.map((c) => (
                            <li key={c.nombre}>
                              <span>{c.nombre}</span>
                              <i>{c.n}</i>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="asd-sec">
                        <small>Incluye</small>
                        <ul className="asd-ul">
                          {previa.incluye.map((c) => (
                            <li key={c.nombre}>
                              <span>{c.nombre}</span>
                              <i>{c.valor}</i>
                            </li>
                          ))}
                        </ul>
                        {previa.mas ? <p className="asd-more">{previa.mas}</p> : null}
                      </div>
                    </>
                  ) : (
                    <div className="asd-pe">
                      <b>Aún no elegiste nada</b>
                      <p>Elige un alcance a la izquierda. Acá ves qué entra antes de aplicarlo.</p>
                    </div>
                  )}
                </div>
                <footer className="asd-pf">
                  <p className="asd-pl">
                    <b>{previa?.nombre ?? 'Sin selección'}</b>
                    {previa ? ` · ${previa.carteras === 1 ? '1 cartera' : `${previa.carteras} carteras`}` : null}
                  </p>
                  <p className="asd-hint">↑ ↓ recorren · Enter elige · ⌘ Enter aplica</p>
                  <div className="asd-pa">
                    <button className="btn btn-ghost" type="button" onClick={cerrarAlcance}>
                      Cancelar
                    </button>
                    <button className="btn btn-accent asd-ap" type="button" onClick={() => aplicar()}>
                      {borrador === sel.scope ? 'Aplicar' : `Aplicar · ${previa?.nombre ?? ''}`}
                    </button>
                  </div>
                </footer>
              </aside>
            </div>
          </aside>
        </>
      ) : null}
      {toast ? (
        <div className="toast">
          <div className="snackbar">
            {toast.t}
            {toast.deshacer ? (
              <button
                type="button"
                onClick={() => {
                  setFav(toast.deshacer ?? new Set())
                  setToast(null)
                }}
              >
                Deshacer
              </button>
            ) : (
              <button type="button" onClick={() => setToast(null)}>
                Cerrar
              </button>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}
