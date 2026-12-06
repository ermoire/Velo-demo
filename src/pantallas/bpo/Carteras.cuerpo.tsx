// Cuerpo de Carteras (BPO), fiel a Carteras.dc.html: alcance en hoja lateral, período y moneda; titular, franja de
// datos, KPI y cuatro pestañas (Resumen, Rentabilidad, Exposición, Posiciones), con el mapa de política, el cajón de
// detalle, la auditoría de cartera y la exportación. Las cifras salen de modeloCartola360() y de los selectores de
// src/datos (Quillay y extra) a través de ./Carteras.logica.
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import AuditoriaCartera from '@/comp/AuditoriaCartera'
import BosqueBpo from '@/comp/BosqueBpo'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { abrirEnFirma, useFirmaBpo } from '@/comp/firma-bpo'
import { definirMapa, useMapa } from '@/comp/sesion'
import { useClienteBpo } from '@/datos/cliente-bpo'
import { DATOS, rotuloCorte } from '@/datos/vistas'
import { opcionesVentana } from '@/datos/vistas-cartola360'
import { proporcion, sumar } from '@/datos/vistas-carteras-bpo'
import { rangoPolitica, refAlcance, twrAlcance } from '@/datos/referencias'
import { ETIQUETA_CLASE, cartera, instrumento, posicionesDe } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, mesCorto, millones, numero, porcentaje } from '@/varenne/formato'
import type { ClaseRaiz } from '@/varenne/tipos'
import { BarrasMensuales, LineaAcumulada, PatrimonioAportes } from './Carteras.graficos'
import MapaPolitica from './Carteras.mapa'
import { CajonDetalle, PanelAlcance, PanelExportar, type Detalle } from './Carteras.paneles'
import {
  TABS,
  TONO,
  TONO_MK,
  barrasMes,
  cabecera,
  carterasConInstrumento,
  clasesDe,
  curvaAcumulada,
  desviosDe,
  expoClases,
  expoOtras,
  filasPosiciones,
  matrizAnual,
  mesDentro,
  mm,
  mmS,
  neg,
  pesoClase,
  porCartera,
  pts,
  tablaPeriodos,
  tramosEvolucion,
  unidadMM,
  type Tab,
} from './Carteras.logica'

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const sel: CSSProperties = { height: 40, borderRadius: 12, border: '1px solid var(--line-2)', background: 'var(--bg)', padding: '0 12px', font: 'inherit', color: 'var(--fg)' }
const FAV0 = DATOS.carteras.slice(0, 3).map((c) => c.id)
/** Favoritas del equipo BPO, por claveGlobal(firma, cartera): true la marca, false la quita (las 3 primeras vienen marcadas). */
const FAVORITAS = definirMapa<boolean>('bpo.carteras.favoritas')

function Apilada({ tramos, aria }: { tramos: ReturnType<typeof tramosEvolucion>; aria: string }) {
  return (
    <div className="ca-stack" role="img" aria-label={aria}>
      {tramos.map((s) => (
        <span key={s.k} style={{ width: `${s.w}%`, background: s.tone, color: s.fg }} title={s.tip}>
          {s.lbl}
        </span>
      ))}
    </div>
  )
}

// Multi-cliente: con «Todos los clientes» se ve el bosque (las 4 firmas y sus 72 familias); al elegir un cliente o una
// familia se abre la vista de esa firma (alcance inicial en ?alcance=).
export default function CarterasCuerpo() {
  const f = useFirmaBpo()
  const [, setQs] = useSearchParams()
  const [, elegir] = useClienteBpo()
  if (f.cargando)
    return (
      <div className="pg ca-pg" role="status">
        Abriendo el cliente elegido…
      </div>
    )
  if (f.todas)
    return (
      <BosqueBpo
        modo="familias"
        pantalla="Carteras"
        onFirma={(id) => {
          if (id !== f.firmaId) return abrirEnFirma(id, '/bpo/carteras')
          setQs({})
          elegir(id)
        }}
        onFamilia={(x) => {
          const alc = `familia:${x.familiaId}`
          if (x.firmaId !== f.firmaId) return abrirEnFirma(x.firmaId, `/bpo/carteras?alcance=${alc}`)
          setQs({ alcance: alc })
          elegir(x.firmaId)
        }}
      />
    )
  return <Detalle firmaId={f.firmaId} firma={f.nombre} />
}

function Detalle({ firmaId, firma }: { firmaId: string; firma: string }) {
  const [qs] = useSearchParams()
  const [clave, setClave] = useState(() => {
    const a = qs.get('alcance')
    return a && DATOS.alcances[a] ? a : 'organizacion'
  })
  const [ventana, setVentana] = useState('ytd')
  const [moneda, setMoneda] = useState('CLP')
  const [tab, setTab] = useState<Tab>('expo')
  const [vista, setVista] = useState<'cls' | 'ccy' | 'cus'>('cls')
  const [todasPos, setTodasPos] = useState(false)
  const [alcAbierto, setAlcAbierto] = useState(false)
  const [xp, setXp] = useState(false)
  const [det, setDet] = useState<{ t: 'cls'; k: ClaseRaiz } | { t: 'pos'; ins: string } | null>(null)
  const favSesion = useMapa(FAVORITAS)
  const fav = useMemo<ReadonlySet<string>>(
    () => new Set(DATOS.carteras.map((c) => c.id).filter((id) => favSesion[`${firmaId}/${id}`] ?? FAV0.includes(id))),
    [favSesion, firmaId],
  )
  // Cartera abierta en la auditoría (posiciones por clase y linaje), en el período elegido.
  const [auditada, setAuditada] = useState<string | null>(null)

  const h = useMemo(() => cabecera(clave, ventana, moneda), [clave, ventana, moneda])
  const monedas = h ? h.m.alcance.monedas.map((x) => x.moneda) : ['CLP']

  useEffect(() => {
    if (alcAbierto || xp || auditada || !det) return
    const t = (e: KeyboardEvent) => e.key === 'Escape' && setDet(null)
    document.addEventListener('keydown', t)
    return () => document.removeEventListener('keydown', t)
  }, [alcAbierto, xp, auditada, det])
  useEffect(() => {
    if (!alcAbierto && !xp) return
    const t = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setAlcAbierto(false)
      setXp(false)
    }
    document.addEventListener('keydown', t)
    return () => document.removeEventListener('keydown', t)
  }, [alcAbierto, xp])

  const marcarFav = (id: string) => {
    const era = fav.has(id)
    const nombre = cartera(id)?.nombre ?? id
    FAVORITAS.hacer(`${firmaId}/${id}`, !era, era ? `${nombre} salió de tus favoritas` : `${nombre} quedó en tus favoritas`, { detalle: firma })
  }
  const auditar = (id: string) => {
    setDet(null)
    setAuditada(id)
  }

  const pill = (
    <div className="as-wrap">
      <button className="as-pill" type="button" aria-haspopup="dialog" aria-expanded={alcAbierto} aria-label={`Alcance: ${h?.pill ?? ''}. Abre el panel para cambiarlo`} onClick={() => setAlcAbierto(!alcAbierto)}>
        <i className="as-ic">
          <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 15V9l3.5-2.5L11 9l5-3.5V15" />
            <path d="M4 15h12" />
          </svg>
        </i>
        <span className="as-tx">
          <small>Alcance</small>
          <b>
            {h?.pill ?? 'Toda la firma'}
            {h?.pillSub ? <span> · {h.pillSub}</span> : null}
          </b>
        </span>
        <svg className="pc-ic as-chev" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="3.5" y="4.5" width="13" height="11" rx="2.5" />
          <path d="M12 4.5v11" />
        </svg>
      </button>
    </div>
  )

  const top = (
    <div className="ca-top">
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <SelectorClienteBpo className="ca-cli" />
        {pill}
        <select aria-label="Período" style={sel} value={ventana} onChange={(e) => setVentana(e.target.value)}>
          {opcionesVentana().map((v) => (
            <option key={v.id} value={v.id}>
              {v.rotulo}
            </option>
          ))}
        </select>
        <select aria-label="Moneda" style={sel} value={h?.m.moneda ?? moneda} onChange={(e) => setMoneda(e.target.value)}>
          {monedas.map((x) => (
            <option key={x} value={x}>
              {etiquetaMoneda(x)}
            </option>
          ))}
        </select>
      </div>
      <div className="ca-topr">
        {h?.m.esCartera ? (
          <button className="btn btn-secondary ca-b" type="button" onClick={() => setAuditada(clave.slice('cartera:'.length))}>
            Auditar la cartera
          </button>
        ) : null}
        <button className="btn btn-secondary ca-b" type="button" onClick={() => setXp(true)}>
          Exportar cartolas
        </button>
      </div>
    </div>
  )

  if (!h) {
    return (
      <div className="pg ca-pg">
        {top}
        <div className="ca-emp">
          <h2>Este alcance aún no tiene cartolas cerradas</h2>
          <p>Las carteras que elegiste todavía no tienen un cierre en esta moneda. Elige otro alcance o vuelve a la firma completa.</p>
          <div className="ca-act">
            <button className="btn btn-accent ca-b" type="button" onClick={() => setClave('organizacion')}>
              Ver toda la firma
            </button>
          </div>
        </div>
        {alcAbierto ? <PanelAlcance actual={clave} fav={fav} onFav={marcarFav} onAplicar={(c) => (setClave(c), setAlcAbierto(false))} onCerrar={() => setAlcAbierto(false)} /> : null}
      </div>
    )
  }

  const { m } = h
  const r = m.r
  const mon = m.moneda
  const unico = m.esCartera
  const varias = !unico && r.carteras > 1
  const ks = clasesDe(r)
  const tRes = tab === 'res', tRent = tab === 'rent', tExpo = tab === 'expo', tPos = tab === 'pos'
  const corte = fecha(DATOS.firma.corte)

  // Rentabilidad
  const curva = curvaAcumulada(m.alcance.clave, mon)
  const barras = barrasMes(m.alcance.clave, mon, ventana)
  const per = tablaPeriodos(m.alcance, mon, ventana)
  const atr = m.atribucion.filas
  const twrRaw = twrAlcance(m.alcance.clave, mon, m.ventanaId)
  const atMax = Math.max(0.2, ...atr.map((f) => Math.abs(Number(f.puntos))), Math.abs(Number(twrRaw ?? '0')))
  const barraAt = (v: string) => {
    const x = Number(v), w = (Math.abs(x) / atMax) * 50
    return { left: `${(x >= 0 ? 50 : 50 - w).toFixed(1)}%`, width: `${Math.max(w, 0.8).toFixed(1)}%`, cls: x < 0 ? 'neg' : '' }
  }
  const twrSel = per.find((p) => p.on)
  const twrNum = twrSel && twrSel.a !== '—' ? twrSel.a : null

  // Exposición
  const expo = expoClases(m)
  const tramosCierre = tramosEvolucion(r.evolucion[r.evolucion.length - 1]?.pesos, ks)
  const tramosInicio = tramosEvolucion(r.evolucion[0]?.pesos, ks)
  const vistaEf = tExpo ? vista : 'cls'
  const nFuera = r.carterasIds.reduce((s, id) => s + Object.values(desviosDe(id) ?? {}).filter((d) => d.estado !== 'dentro').length, 0)
  const exTitulo = vistaEf === 'cls' ? 'Exposición por clase de activo' : vistaEf === 'ccy' ? 'Exposición por moneda' : 'Exposición por custodio'
  const exSub =
    vistaEf === 'cls'
      ? `al corte del ${corte} · ${unico ? `frente al rango de la política del perfil ${cartera(m.alcance.id ?? '')?.perfilId ? (m.composicion.perfil ?? '').toLowerCase() : ''}` : `el rango es el de la política de cada cartera${nFuera ? ` · ${nFuera} ${nFuera === 1 ? 'desvío' : 'desvíos'} entre carteras` : ''}`}`
      : `al corte del ${corte} · peso en el patrimonio del alcance`

  // Posiciones
  const P = filasPosiciones(m, tPos && todasPos)
  const ext = refAlcance(m.alcance.clave, mon)
  const mayor = r.concentracion.mayorInstrumento

  // Resumen: patrimonio y aportes
  const mensual = new Map((ext?.mensual ?? []).map((x) => [x.mes, x.flujosNetos]))
  const serieAum = r.serie.map((p) => {
    const mes = p.fecha.slice(0, 7)
    const fl = mensual.get(mes) ?? null
    return {
      etiqueta: mesCorto(p.fecha),
      tip: `${mesCorto(p.fecha)} · patrimonio ${millones(p.valor, mon)}${fl !== null ? ` · aporte neto ${mmS(fl, mon)} ${unidadMM(mon)}` : ''}`,
      patrimonio: Number(p.valor) / 1e6,
      flujo: fl === null ? null : Number(fl) / 1e6,
      dentro: mesDentro(mes, ventana),
    }
  })
  const inicial = m.puente.lineas.find((l) => l.etiqueta && l.total)?.monto ?? null

  // Cajón de detalle
  let detalle: Detalle | null = null
  if (det?.t === 'cls') {
    const k = det.k
    if (unico) {
      const ps = posicionesDe(r).filter((p) => p.clase === k)
      detalle = {
        tag: ETIQUETA_CLASE[k],
        crumb: ETIQUETA_CLASE[k],
        titulo: `${ETIQUETA_CLASE[k]} · ${h.nombre}`,
        meta: `Instrumentos de la clase al corte del ${corte} · ${m.ventanaRotulo.toLowerCase()}`,
        cols: ['Instrumento', `Valor, ${unidadMM(mon)}`, 'Peso', 'Var. precio'],
        filas: ps.map((p) => ({ id: p.carteraId, n: instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId, sub: `${instrumento(p.instrumentoId)?.nemotecnico ?? instrumento(p.instrumentoId)?.isin ?? ''} · ${etiquetaMoneda(p.monedaInstrumento)}`, c2: mm(p.valor, mon), c3: porcentaje(p.peso, 1), c4: p.variacionPrecioPct === null ? '—' : porcentaje(p.variacionPrecioPct, 2, true), c4Cls: neg(p.variacionPrecioPct) })),
        nota: 'Variación de precio del mes de cada instrumento.',
        enlace: false,
      }
    } else {
      const filas = r.carterasIds
        .map((id) => {
          const c = cartera(id)
          const res = DATOS.alcances[`cartera:${id}`]?.monedas[0]
          const dv = desviosDe(id)?.[k]
          const rg = c ? rangoPolitica(c.perfilId, k) : undefined
          const fuera = dv !== undefined && dv.estado !== 'dentro'
          return { id, n: c?.nombre ?? id, sub: `${c?.codigo ?? ''} · perfil ${(m.alcance && c ? (DATOS.perfiles.find((p) => p.id === c.perfilId)?.nombre ?? '') : '').toLowerCase()}`, c2: res ? porcentaje(pesoClase(res, k), 1) : '—', c3: rg ? `${rg.min}–${rg.max} %` : '—', c4: fuera && dv ? pts(dv.desvio, 1) : 'dentro de rango', c4Cls: fuera ? 'neg' : '', ord: fuera && dv ? Math.abs(Number(dv.desvio)) : 0 }
        })
        .sort((a, b) => b.ord - a.ord)
      detalle = {
        tag: ETIQUETA_CLASE[k],
        crumb: ETIQUETA_CLASE[k],
        titulo: `${ETIQUETA_CLASE[k]} · por cartera`,
        meta: `Peso de la clase en cada cartera frente a su política · al corte del ${corte}`,
        cols: ['Cartera', 'Peso', 'Política', 'Desvío'],
        filas,
        nota: 'Ordenadas por desvío. El rango sale de la política del perfil de cada cartera.',
        enlace: false,
      }
    }
  } else if (det?.t === 'pos') {
    const ins = instrumento(det.ins)
    const ps = posicionesDe(r).filter((p) => p.instrumentoId === det.ins)
    const peso = sumar(ps.map((p) => r.pesoPosicion[p.id] ?? '0'))
    detalle = {
      tag: ins ? ETIQUETA_CLASE[ins.clase] : 'Posición',
      crumb: 'Posición',
      titulo: ins?.nombre ?? det.ins,
      meta: `${ins?.nemotecnico ?? ins?.isin ?? ''} · ${etiquetaMoneda(ins?.moneda ?? mon)} · ${porcentaje(peso, 1)} del alcance · en ${ps.length === 1 ? '1 cartera' : `${ps.length} carteras`}`,
      cols: ['Cartera', `Valor, ${unidadMM(mon)}`, 'Peso en la cartera', 'Rentabilidad'],
      filas: carterasConInstrumento(m, det.ins),
      nota: `Rentabilidad de la posición en cada cartera, ${m.ventanaRotulo.toLowerCase()}; la diferencia entre carteras viene de las fechas de compra y de los flujos.`,
      enlace: true,
    }
  }

  const expoCard = (
    <section className="card" aria-labelledby="ca-t7">
      <div className="card-h">
        <div className="ca-hx">
          <div className="card-t" id="ca-t7">
            {exTitulo}
          </div>
          <div className="card-s">{exSub}</div>
        </div>
        {tExpo ? (
          <div className="seg" role="group" aria-label="Ver la exposición por">
            {(
              [
                ['cls', 'Clase de activo'],
                ['ccy', 'Moneda'],
                ['cus', 'Custodio'],
              ] as const
            ).map(([k, t]) => (
              <button key={k} type="button" aria-pressed={vista === k} onClick={() => setVista(k)}>
                {t}
              </button>
            ))}
          </div>
        ) : (
          <button className="btn btn-ghost" type="button" onClick={() => setTab('expo')}>
            Ver el detalle
          </button>
        )}
      </div>
      <div className="ca-stk">
        {vistaEf === 'cls' ? (
          <Apilada tramos={tramosCierre} aria="Asignación por clase de activo" />
        ) : (
          <div className="ca-stack" role="img" aria-label={exTitulo}>
            {expoOtras(m, vistaEf).map((x, i) => (
              <span key={x.name} style={{ width: `${x.fw}%`, background: x.tone, color: `var(--cl${i}-fg)` }} title={`${x.name} ${x.v}`}>
                {Number(x.fw) >= 6 ? x.v.replace(',0 %', ' %') : ''}
              </span>
            ))}
          </div>
        )}
      </div>
      {vistaEf === 'cls' ? (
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
            {unico ? (
              <span>
                <i className="sq" style={{ boxShadow: 'inset 0 0 0 1.5px var(--chart-gray-2)', background: 'transparent' }} />
                rango de la política
              </span>
            ) : null}
          </div>
          <div>
            {expo.map((e, i) => (
              <button key={e.k} className={`ca-er ${i === expo.length - 1 ? 'last' : ''}`} style={{ '--cm': TONO_MK(e.i) } as CSSProperties} type="button" title={`Ver ${unico ? 'los instrumentos de' : 'cómo está cada cartera en'} ${e.name.toLowerCase()}`} onClick={() => setDet({ t: 'cls', k: e.k })}>
                <span className="ca-en">
                  <i style={{ background: TONO(e.i) }} />
                  <span>
                    <b>{e.name}</b>
                    <small className={e.out ? 'o' : ''}>{e.sub}</small>
                  </span>
                </span>
                <span className="ca-eb">
                  <i className="tr" />
                  <i className={`fl ${e.vCls ? 'o' : ''}`} style={{ width: `${e.fw}%` }} />
                  {e.bl !== null ? <i className="bd" style={{ left: `${e.bl}%`, width: `${e.bw}%` }} /> : null}
                </span>
                <span className="ca-ev">
                  <b className={e.vCls}>{e.v}</b>
                  <small>{e.d}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div>
          {expoOtras(m, vistaEf).map((e, i, arr) => (
            <div className={`ca-er ${i === arr.length - 1 ? 'last' : ''}`} key={e.name}>
              <span className="ca-en">
                <i style={{ background: e.tone }} />
                <span>
                  <b>{e.name}</b>
                  <small>{e.sub}</small>
                </span>
              </span>
              <span className="ca-eb">
                <i className="tr" />
                <i className="fl" style={{ width: `${e.fw}%` }} />
              </span>
              <span className="ca-ev">
                <b>{e.v}</b>
              </span>
            </div>
          ))}
        </div>
      )}
      <span className="ca-nn">
        {vistaEf === 'cls'
          ? `Toca una clase para ver ${unico ? 'los instrumentos que la componen.' : 'cómo está cada cartera frente a su rango.'} El cambio en puntos es frente al cierre del ${fecha(r.evolucion[0]?.fecha ?? null)}.`
          : vistaEf === 'ccy'
            ? `Moneda de cada instrumento, valorizado en ${etiquetaMoneda(mon)} al tipo de cambio del corte.`
            : 'Peso de cada custodio en el patrimonio del alcance, según sus cartolas del cierre.'}
      </span>
    </section>
  )

  const holdCard = (
    <section className={`card ${tPos ? 'ca-hw' : 'ca-hn'}`} aria-labelledby="ca-t9">
      <div className="card-h">
        <div>
          <div className="card-t" id="ca-t9">
            {tPos && todasPos ? 'Todas las posiciones' : 'Principales posiciones'}
          </div>
          <div className="card-s">
            al corte del {corte} · ordenadas por valor · rentabilidad {m.ventanaRotulo.toLowerCase()}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {unico ? (
            <button className="btn btn-ghost" type="button" onClick={() => setAuditada(m.alcance.id ?? '')}>
              Auditar la cartera
            </button>
          ) : null}
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              if (tPos) setTodasPos(!todasPos)
              else {
                setTab('pos')
                setTodasPos(true)
              }
            }}
          >
            {tPos && todasPos ? 'Ver solo las 10 mayores' : `Ver todas las posiciones (${P.total})`}
          </button>
        </div>
      </div>
      <div role="table" aria-label="Posiciones del alcance">
        <div className="ca-tr ca-th ca-hl">
          <span>Instrumento</span>
          <span className="n hv">Valor, {unidadMM(mon)}</span>
          <span className="n">Peso</span>
          <span className="n">Rent.</span>
          <span className="n" title={unico ? undefined : 'Contribución de la posición a la rentabilidad de su cartera'}>
            {unico ? 'Contribución' : 'Contrib. en su cartera'}
          </span>
        </div>
        {P.filas.map((x) => (
          <button key={x.p.id} className="ca-tr ca-hl" type="button" title={`Ver en qué carteras está ${x.name}`} onClick={() => setDet({ t: 'pos', ins: x.p.instrumentoId })}>
            <span className="ca-nm">
              <span className="ca-rk">{x.k}</span>
              <span>
                <b>{x.name}</b>
                <span className="sub">{x.sub}</span>
              </span>
            </span>
            <span className="n hv">{x.val}</span>
            <span className="n">{x.w}</span>
            <span className={`n ${x.rCls}`}>{x.ret}</span>
            <span className="ca-cb">
              <i>
                <b className={x.cBar} style={{ width: `${x.cw}%` }} />
              </i>
              <span className={`n ${x.cCls}`}>{x.c}</span>
            </span>
          </button>
        ))}
        <div className="ca-tr ca-hl tot">
          <span>{tPos && todasPos ? `Subtotal de las ${P.filas.length} posiciones` : `Subtotal de las ${P.filas.length} mayores`}</span>
          <span className="n hv">{P.sub.val}</span>
          <span className="n">{P.sub.w}</span>
          <span className="n" />
          <span className="n" />
        </div>
        {P.otras && P.otras.n > 0 ? (
          <div className="ca-tr ca-hl ca-oth">
            <span>Otras posiciones · {P.otras.n}</span>
            <span className="n hv">{P.otras.val}</span>
            <span className="n">{P.otras.w}</span>
            <span className="n" />
            <span className="n" />
          </div>
        ) : null}
        <div className="ca-tr ca-hl tot last">
          <span>Total del alcance</span>
          <span className="n hv">{P.tot.val}</span>
          <span className="n">100,0 %</span>
          <span className={`n ${P.tot.rCls}`}>{P.tot.ret}</span>
          <span className="n" />
        </div>
      </div>
      <span className="ca-nn">
        {unico
          ? 'Contribución = peso promedio × rentabilidad de la posición en el período; suman la rentabilidad de la cartera. Toca una fila para ver en qué carteras está.'
          : 'La rentabilidad y la contribución de cada posición son las de su cartera, en su moneda base. Toca una fila para ver en qué carteras está.'}
      </span>
    </section>
  )

  return (
    <div className="pg ca-pg">
      {top}
      <div className="ca-head">
        <h1>{h.titulo}</h1>
        <span className="pg-meta">{h.meta}</span>
        {h.aparte ? <span className="ca-ex">{h.aparte}</span> : null}
      </div>
      <div className="ca-strip" role="list" aria-label="Datos de la cartola">
        {h.strip.map((s) => (
          <div className="ca-sc" role="listitem" key={s.l}>
            <span className="eyebrow">{s.l}</span>
            <b>{s.v}</b>
            <small>{s.s}</small>
          </div>
        ))}
      </div>
      <div className="ca-kpis">
        {h.kpis.map((k) => (
          <div className={`ca-kpi ${k.cls}`} key={k.k}>
            <span className="k">
              {k.k}
              <small>{k.kSub}</small>
            </span>
            <span className="v">
              {k.v}
              {k.u ? <small>{k.u}</small> : null}
            </span>
            <span className="s">{k.s}</span>
            {k.pill ? <span className={`ca-pill ${k.pillCls ?? ''}`}>{k.pill}</span> : <span className="s2">{k.s2}</span>}
          </div>
        ))}
      </div>
      <div className="tabs ca-tabs" role="tablist" aria-label="Vista de la cartola">
        {TABS.map((t) => (
          <button
            key={t.id}
            className="tab"
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id)
              setDet(null)
            }}
          >
            {t.nombre}
          </button>
        ))}
      </div>

      {tRes || tRent ? (
        <div className="ca-g ca-ga">
          <div className="ca-col">
            <section className="card" aria-labelledby="ca-t1">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t1">
                    Rentabilidad acumulada frente al benchmark
                  </div>
                  <div className="card-s">
                    base 100 al cierre de {curva.base} · últimos {curva.n} cierres mensuales · {m.benchmark.nombre}
                  </div>
                </div>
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
              </div>
              {curva.n ? <LineaAcumulada acA={curva.acA} acB={curva.acB} xl={curva.xl} aria={`Rentabilidad acumulada de los últimos ${curva.n} cierres frente al benchmark`} /> : <span className="ca-nn">Este alcance aún no tiene cierres mensuales.</span>}
            </section>
            <section className="card" aria-labelledby="ca-t2">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t2">
                    Rentabilidad mensual
                  </div>
                  <div className="card-s">TWR de cada mes, % · el período elegido va más oscuro · la marca negra es el benchmark del mes</div>
                </div>
                <div className="ca-leg">
                  <span>
                    <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                    Cartera en el período
                  </span>
                  <span>
                    <i className="sq" style={{ background: 'var(--chart-gray-4)' }} />
                    Fuera del período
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
              </div>
              {barras.length ? <BarrasMensuales barras={barras} /> : <span className="ca-nn">Este alcance aún no tiene cierres mensuales.</span>}
            </section>
          </div>
          <div className="ca-col">
            <section className="card" aria-labelledby="ca-t3">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t3">
                    Rentabilidad por período
                  </div>
                  <div className="card-s">
                    al corte del {corte} · TWR en {etiquetaMoneda(mon)}
                  </div>
                </div>
              </div>
              <div role="table" aria-label="Rentabilidad por período">
                <div className="ca-tr ca-th ca-pt">
                  <span>Período</span>
                  <span className="n">Cartera</span>
                  <span className="n">Benchmark</span>
                  <span className="n">Diferencia</span>
                </div>
                {per.map((p) => (
                  <div className="ca-tr ca-pt" key={p.id} style={p.on ? { background: 'var(--surface-1)' } : undefined}>
                    <span>
                      <b>{p.n}</b>
                      {p.sub ? <span className="sub">{p.sub}</span> : null}
                    </span>
                    <span className={`n ${p.aCls}`}>{p.a}</span>
                    <span className="n">{p.b}</span>
                    <span className={`n ${p.dCls}`}>{p.d}</span>
                  </div>
                ))}
              </div>
              <span className="ca-nn">
                La diferencia es cartera menos benchmark, en puntos porcentuales. {twrNum ? `El período elegido (${m.ventanaRotulo.toLowerCase()}) da ${twrNum} frente a ${twrSel?.b ?? '—'}.` : ''}
              </span>
            </section>
            <section className="card" aria-labelledby="ca-t4">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t4">
                    De dónde viene la rentabilidad
                  </div>
                  <div className="card-s">
                    contribución por clase de activo, {m.ventanaRotulo.toLowerCase()} · suma {twrNum ?? '—'}
                  </div>
                </div>
              </div>
              <div>
                {atr.map((f) => {
                  const b = barraAt(f.puntos)
                  return (
                    <div className="ca-at" key={f.clase}>
                      <span>{ETIQUETA_CLASE[f.clase]}</span>
                      <span className="tk">
                        <i className={b.cls} style={{ left: b.left, width: b.width }} />
                      </span>
                      <span className={`n ${neg(f.puntos)}`}>{pts(f.puntos)}</span>
                    </div>
                  )
                })}
                {twrNum ? (
                  <div className="ca-at t">
                    <span>Total</span>
                    <span className="tk" />
                    <span className={`n ${neg(twrRaw)}`}>{pts(twrRaw)}</span>
                  </div>
                ) : null}
              </div>
              <span className="ca-nn">Contribución de cada clase: su peso promedio por su rentabilidad en el período. Sumadas dan la rentabilidad del alcance.</span>
            </section>
          </div>
        </div>
      ) : null}

      {tRent ? (
        <>
          <section className="card" aria-labelledby="ca-t5">
            <div className="card-h">
              <div>
                <div className="card-t" id="ca-t5">
                  Retornos por año y mes
                </div>
                <div className="card-s">TWR mensual del alcance, % · el período elegido va sombreado</div>
              </div>
            </div>
            <div role="table" aria-label="Retornos por año y mes" style={{ overflowX: 'auto' }}>
              <div className="ca-mx h">
                <span>Año</span>
                {MESES.map((x) => (
                  <span key={x}>{x}</span>
                ))}
                <span>Año</span>
                <span>Bench.</span>
              </div>
              {matrizAnual(m, ventana).map((y) => (
                <div className={`ca-mx ${y.last ? 'last' : ''}`} key={y.anio}>
                  <span>{y.anio}</span>
                  {y.celdas.map((c, i) => (
                    <span className={c.cls} key={i}>
                      {c.v}
                    </span>
                  ))}
                  <span className={`t ${y.tCls}`}>{y.tot}</span>
                  <span className="t">{y.bench}</span>
                </div>
              ))}
            </div>
          </section>
          {varias ? (
            <section className="card" aria-labelledby="ca-t6">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t6">
                    Rentabilidad por cartera
                  </div>
                  <div className="card-s">{m.ventanaRotulo.toLowerCase()} · de mayor a menor patrimonio · cada una frente a la referencia de su perfil</div>
                </div>
              </div>
              <div role="table" aria-label="Rentabilidad por cartera" style={{ overflowX: 'auto' }}>
                {(() => {
                  const pc = porCartera(m)
                  return (
                    <>
                      <div className="ca-tr ca-th ca-bc">
                        <span>Cartera</span>
                        <span className="n">Patrimonio, {unidadMM(mon)}</span>
                        <span className="n">Peso</span>
                        <span className="n">TWR</span>
                        <span className="n">Benchmark</span>
                        <span className="n">Diferencia</span>
                        <span className="n">Aporte neto, MM</span>
                      </div>
                      {pc.filas.map((f) => (
                        <button className="ca-tr ca-bc" type="button" key={f.id} title={`Auditar ${f.n}`} onClick={() => setAuditada(f.id)}>
                          <span>
                            <b>{f.n}</b>
                            <span className="sub">{f.sub}</span>
                          </span>
                          <span className="n">{f.aum}</span>
                          <span className="n">{f.w}</span>
                          <span className={`n ${f.tCls}`}>{f.t}</span>
                          <span className="n">{f.b}</span>
                          <span className={`n ${f.dCls}`}>{f.d}</span>
                          <span className={`n ${f.fCls}`}>{f.f}</span>
                        </button>
                      ))}
                      <div className="ca-tr tot ca-bc last">
                        <span>Total del alcance</span>
                        <span className="n">{pc.total.aum}</span>
                        <span className="n">100,0 %</span>
                        <span className={`n ${pc.total.tCls}`}>{pc.total.t}</span>
                        <span className="n">{pc.total.b}</span>
                        <span className={`n ${pc.total.dCls}`}>{pc.total.d}</span>
                        <span className={`n ${pc.total.fCls}`}>{pc.total.f}</span>
                      </div>
                    </>
                  )
                })()}
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      {tExpo && varias ? <MapaPolitica r={r} ks={ks} moneda={etiquetaMoneda(mon)} corte={corte} fav={fav} onAuditar={setAuditada} /> : null}

      {tRes || tExpo || tPos ? (
        <div className={`ca-g ${tRes ? 'ca-g2' : tExpo ? 'ca-g21' : 'ca-g1'}`}>
          {tRes || tExpo ? expoCard : null}
          {tExpo ? (
            <section className="card" aria-labelledby="ca-t8">
              <div className="card-h">
                <div>
                  <div className="card-t" id="ca-t8">
                    Al inicio y al cierre
                  </div>
                  <div className="card-s">cómo se movió la asignación en los últimos cierres</div>
                </div>
              </div>
              <div className="ca-stk">
                <small>Al inicio · cierre del {fecha(r.evolucion[0]?.fecha ?? null)}</small>
                <Apilada tramos={tramosInicio} aria="Asignación al inicio" />
              </div>
              <div className="ca-stk">
                <small>Al cierre del {fecha(r.evolucion[r.evolucion.length - 1]?.fecha ?? null)}</small>
                <Apilada tramos={tramosCierre} aria="Asignación al cierre" />
              </div>
              <div className="ca-leg">
                {tramosCierre.map((l) => (
                  <span key={l.k}>
                    <i className="sq" style={{ background: l.tone, boxShadow: 'inset 0 0 0 1px rgba(32,33,36,.2)' }} />
                    {ETIQUETA_CLASE[l.k]}
                  </span>
                ))}
              </div>
              <span className="ca-nn">Los pesos pueden cambiar por flujos y por el efecto de mercado; el rebalanceo lo decide el asesor.</span>
            </section>
          ) : null}
          {tRes || tPos ? holdCard : null}
        </div>
      ) : null}

      {tPos ? (
        <div className="ca-kpis">
          <div className="ca-kpi">
            <span className="k">Cinco mayores</span>
            <span className="v">{ext ? porcentaje(ext.concentracion.cinco, 1) : '—'}</span>
            <span className="s2">del patrimonio del alcance</span>
          </div>
          <div className="ca-kpi">
            <span className="k">Diez mayores</span>
            <span className="v">{ext ? porcentaje(ext.concentracion.diez, 1) : '—'}</span>
            <span className="s2">del patrimonio del alcance</span>
          </div>
          <div className="ca-kpi">
            <span className="k">Mayor instrumento</span>
            <span className="v">{mayor ? porcentaje(mayor.peso, 1) : '—'}</span>
            <span className="s2">{mayor ? (instrumento(mayor.id)?.nombre ?? '') : ''}</span>
          </div>
          <div className="ca-kpi">
            <span className="k">Posiciones listadas</span>
            <span className="v">{numero(String(r.posiciones))}</span>
            <span className="s2">{P.otras ? 'las menores, agrupadas en «Otras»' : 'todas a la vista'}</span>
          </div>
        </div>
      ) : null}

      {tRes ? (
        <div className="ca-g ca-ga">
          <section className="card" aria-labelledby="ca-t11">
            <div className="card-h">
              <div>
                <div className="card-t" id="ca-t11">
                  Evolución del patrimonio y aportes
                </div>
                <div className="card-s">cierre de cada mes, {unidadMM(mon)} · últimos {serieAum.length} cierres · el período elegido va más oscuro</div>
              </div>
              <div className="ca-leg">
                <span>
                  <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                  Patrimonio (cierre de mes)
                </span>
                <span>
                  <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                  Aporte neto
                </span>
                <span>
                  <i className="sq" style={{ background: 'var(--err)' }} />
                  Retiro neto
                </span>
              </div>
            </div>
            <PatrimonioAportes meses={serieAum} />
            <span className="ca-nn">Arriba, patrimonio al cierre de cada mes en {unidadMM(mon)}. Abajo, aporte neto del mes (aportes menos retiros).</span>
          </section>
          <section className="card" aria-labelledby="ca-t12">
            <div className="card-h">
              <div>
                <div className="card-t" id="ca-t12">
                  Del valor inicial al valor final
                </div>
                <div className="card-s">
                  {m.ventanaRotulo.toLowerCase()} · {unidadMM(mon)}
                </div>
              </div>
            </div>
            <div>
              {m.puente.lineas.map((l, i) => (
                <div className={`ca-br ${l.total && i > 0 ? 't' : ''}`} key={l.etiqueta}>
                  <span>
                    {l.etiqueta}
                    {l.monto === null && l.motivo ? <small style={{ display: 'block', color: 'var(--fg-muted)' }}>{l.motivo}</small> : null}
                  </span>
                  <span className={`n ${l.total ? '' : neg(l.monto)}`}>{l.monto === null ? '—' : l.total ? mm(l.monto, mon) : mmS(l.monto, mon)}</span>
                  <span className="p">{l.monto !== null && !l.total && inicial ? porcentaje(proporcion(l.monto, inicial), 1, true) : ''}</span>
                </div>
              ))}
            </div>
            <span className="ca-nn">El porcentaje de cada línea es sobre el patrimonio inicial. Dividendos e intereses, gastos y valorización vienen de la cartola de cada custodio.</span>
          </section>
        </div>
      ) : null}

      <section className="ca-notes" aria-label="Notas y metodología">
        <div className="eyebrow">Notas y metodología</div>
        <ol>
          <li>
            <span>
              <b style={{ fontWeight: 500 }}>Rentabilidad.</b> TWR (rentabilidad ponderada por tiempo) de cada cartera en su moneda base, neta de gastos. Para una familia o la firma se encadena la de sus carteras, ponderada por su patrimonio al inicio de cada mes.
            </span>
          </li>
          <li>
            <span>
              <b style={{ fontWeight: 500 }}>Benchmark.</b> Cada perfil tiene una referencia por moneda ({DATOS.perfiles.map((p) => p.nombre).join(', ')}), con serie mensual. Para varias carteras se combina la de cada una, ponderada por su patrimonio. Los rangos de política son los de la versión vigente.
            </span>
          </li>
          <li>
            <span>
              <b style={{ fontWeight: 500 }}>Monedas.</b> El peso chileno y el dólar nunca se suman: cada cartera va en su moneda base y las de otra moneda se ven aparte.
            </span>
          </li>
          <li>
            <span>
              <b style={{ fontWeight: 500 }}>Cierre.</b> Cifras del cierre de {mesCorto(DATOS.firma.corte)}, con la corrida {DATOS.snapshot.runId}. {rotuloCorte()}.
            </span>
          </li>
          <li>
            <span>
              <b style={{ fontWeight: 500 }}>Auditable.</b> Cada fila del mapa se abre hasta sus posiciones, y cada posición hasta el archivo del que sale y las personas y procesos que la tocaron.
            </span>
          </li>
        </ol>
        <div className="ca-foot">
          <button className="btn btn-secondary ca-b" type="button" onClick={() => setXp(true)}>
            Exportar cartolas
          </button>
          <span className="mini">varenne prepara; la decisión es tuya.</span>
        </div>
      </section>

      {detalle ? <CajonDetalle d={detalle} onAuditar={auditar} onCerrar={() => setDet(null)} /> : null}
      {alcAbierto ? (
        <PanelAlcance
          actual={clave}
          fav={fav}
          onFav={marcarFav}
          onAplicar={(c) => {
            setClave(c)
            setAlcAbierto(false)
            setDet(null)
          }}
          onCerrar={() => setAlcAbierto(false)}
        />
      ) : null}
      {xp ? <PanelExportar ids={r.carterasIds} fav={fav} periodo={m.ventanaRotulo} ventana={ventana} firma={firma} onCerrar={() => setXp(false)} /> : null}
      {auditada ? <AuditoriaCartera carteraId={auditada} ventana={ventana} lado="bpo" firma={firmaId} onCerrar={() => setAuditada(null)} /> : null}
    </div>
  )
}
