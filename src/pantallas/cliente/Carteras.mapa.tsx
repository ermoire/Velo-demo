// «Mapa de política por cartera» de Carteras.dc.html: tablero por cartera o por familia, favoritas, filtros (panel con
// borrador), orden por columna, pantalla completa y auditoría al tocar una fila. Las cifras salen de mapaPolitica().
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  FILTROS_VACIOS,
  TOPE_MAPA,
  mapaPolitica,
  nombreFiltro,
  opcionesFiltro,
  type DimFiltro,
  type FiltrosMapa,
  type FilaMapa,
  type OrdenMapa,
} from '@/datos/vistas-carteras-cliente'
import { ETIQUETA_CLASE } from '@/varenne/lectura'
import { CLASES_RAIZ } from '@/varenne/tipos'

const X = (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
  </svg>
)
const CHECK = (cls: string) => (
  <svg className={`pm-ck ${cls}`} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const CORTO: Record<string, string> = { renta_fija: 'Renta fija', renta_variable: 'Renta variable', alternativos: 'Alternativos', caja: 'Caja', multiactivo: 'Multiactivo', derivados: 'Derivados', otros: 'Otros' }
const DIMS: { d: DimFiltro; n: string }[] = [
  { d: 'perfil', n: 'Perfil' },
  { d: 'custodio', n: 'Custodio' },
  { d: 'moneda', n: 'Moneda' },
  { d: 'politica', n: 'Política' },
]
const nActivos = (f: FiltrosMapa): number => f.perfil.length + f.custodio.length + f.moneda.length + (f.politica !== 'todas' ? 1 : 0) + (f.q.trim() ? 1 : 0)

export default function MapaPolitica({ clave, fav, onAuditar }: { clave: string; fav: ReadonlySet<string>; onAuditar: (id: string) => void }) {
  const [por, setPor] = useState<'cartera' | 'familia'>('cartera')
  const [soloFav, setSoloFav] = useState(false)
  const [filtros, setFiltros] = useState<FiltrosMapa>(FILTROS_VACIOS)
  const [orden, setOrden] = useState<OrdenMapa>('aum')
  const [todas, setTodas] = useState(false)
  const [abiertas, setAbiertas] = useState<ReadonlySet<string>>(new Set())
  const [full, setFull] = useState(false)
  // panel de filtros
  const [panel, setPanel] = useState(false)
  const [borr, setBorr] = useState<FiltrosMapa>(FILTROS_VACIOS)
  const [dim, setDim] = useState<DimFiltro>('perfil')

  const favSet = soloFav ? fav : null
  const m = useMemo(() => mapaPolitica(clave, { por, filtros, favoritas: favSet, orden, todas: todas || full, abiertas }), [clave, por, filtros, favSet, orden, todas, full, abiertas])
  const previa = useMemo(() => (panel ? mapaPolitica(clave, { por: 'cartera', filtros: borr, favoritas: favSet, orden: 'aum', todas: true, abiertas: new Set() }) : null), [panel, clave, borr, favSet])
  const opts = useMemo(() => (panel ? opcionesFiltro(clave, dim, borr, favSet) : []), [panel, clave, dim, borr, favSet])
  const nF = nActivos(filtros)
  const favN = useMemo(() => mapaPolitica(clave, { por: 'cartera', filtros: FILTROS_VACIOS, favoritas: fav, orden: 'aum', todas: true, abiertas: new Set() }).entran, [clave, fav])

  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (panel) setPanel(false)
      else if (full) setFull(false)
    }
    document.addEventListener('keydown', alTecla)
    return () => document.removeEventListener('keydown', alTecla)
  }, [panel, full])

  const abrirPanel = () => {
    setBorr(filtros)
    setPanel(true)
  }
  const limpiar = () => {
    setFiltros(FILTROS_VACIOS)
    setSoloFav(false)
    setTodas(false)
  }
  const restablecer = () => {
    limpiar()
    setPor('cartera')
    setOrden('aum')
    setAbiertas(new Set())
  }
  const porDefecto = por === 'cartera' && !todas && !soloFav && nF === 0 && orden === 'aum' && abiertas.size === 0
  const ordenar = (o: OrdenMapa) => setOrden(orden === o ? 'aum' : o)
  const pmc = full ? 'minmax(220px, 2.4fr) 112px 150px 112px repeat(7, minmax(60px, 1fr)) 76px 66px' : 'minmax(0, 2.1fr) 112px repeat(7, minmax(58px, 1fr)) 68px 62px'

  const activos: { label: string; quitar: () => void }[] = [
    ...filtros.perfil.map((k) => ({ label: nombreFiltro('perfil', k), quitar: () => setFiltros({ ...filtros, perfil: filtros.perfil.filter((x) => x !== k) }) })),
    ...filtros.custodio.map((k) => ({ label: nombreFiltro('custodio', k), quitar: () => setFiltros({ ...filtros, custodio: filtros.custodio.filter((x) => x !== k) }) })),
    ...filtros.moneda.map((k) => ({ label: nombreFiltro('moneda', k), quitar: () => setFiltros({ ...filtros, moneda: filtros.moneda.filter((x) => x !== k) }) })),
    ...(filtros.politica !== 'todas' ? [{ label: nombreFiltro('politica', filtros.politica), quitar: () => setFiltros({ ...filtros, politica: 'todas' as const }) }] : []),
    ...(filtros.q.trim() ? [{ label: `Búsqueda «${filtros.q.trim()}»`, quitar: () => setFiltros({ ...filtros, q: '' }) }] : []),
    ...(soloFav ? [{ label: 'Solo favoritas', quitar: () => setSoloFav(false) }] : []),
  ]

  const fila = (f: FilaMapa, tot = false) => {
    const nombre = (
      <span className="pm-nm">
        {f.familia ? (
          <svg className={`pm-ch ${f.abierta ? 'on' : ''}`} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
        <b>{f.nombre}</b>
        <small>
          {f.sub}
          {f.mandato && !tot ? <span className="pm-nx"> · {f.mandato.toLowerCase()}</span> : null}
        </small>
      </span>
    )
    return (
      <div className={`pm-r ${f.hija ? 'pm-kid' : ''} ${tot ? 'tot' : ''}`} role="row" key={f.clave}>
        {tot ? (
          nombre
        ) : (
          <button
            className="pm-lk"
            type="button"
            aria-expanded={f.familia ? f.abierta : undefined}
            aria-label={f.familia ? `${f.abierta ? 'Ocultar' : 'Mostrar'} las carteras de ${f.nombre}` : `Abrir la auditoría de ${f.nombre}`}
            onClick={() => {
              if (f.familia) {
                const n = new Set(abiertas)
                if (n.has(f.clave)) n.delete(f.clave)
                else n.add(f.clave)
                setAbiertas(n)
              } else if (f.carteraId) onAuditar(f.carteraId)
            }}
          >
            {nombre}
          </button>
        )}
        <span className="pm-x">{f.mandato}</span>
        <span className="pm-x">{f.custodios}</span>
        <span className="pm-c" style={{ whiteSpace: 'nowrap' }}>
          {f.aum}
        </span>
        {f.celdas.map((c, i) => (
          <span className={`pm-c ${c.fuera ? 'o' : ''}`} key={i} title={c.tip}>
            {c.d ? <i>{c.d}</i> : null}
            {c.v}
          </span>
        ))}
        <span className={`pm-c pm-t ${f.totalOk ? '' : 'o'}`}>
          {CHECK(f.totalOk ? '' : 'no')}
          {f.total}
        </span>
        <span className={`pm-c pm-d ${f.fuera ? 'o' : 'z'}`}>{f.desvios}</span>
      </div>
    )
  }

  const unidad = por === 'familia' ? ['familia', 'familias'] : ['cartera', 'carteras']
  return (
    <>
      <section className={`card pm ${full ? 'is-full' : ''}`} aria-labelledby="ca-t10">
        <div className="pm-top">
          <div className="pm-ti">
            <div className="card-t" id="ca-t10">
              Mapa de política por cartera
            </div>
            <div className="card-s">peso de cada clase al cierre · patrimonio en MM CLP (las carteras en USD, en dólares) · resaltado, lo que está fuera del rango de su política, con la desviación en puntos</div>
          </div>
          <div className="pm-tb">
            <span className="pm-esc">Esc para salir</span>
            <div className="seg" role="group" aria-label="Agrupar el mapa por">
              {(
                [
                  ['cartera', 'Por cartera'],
                  ['familia', 'Por familia'],
                ] as const
              ).map(([k, n]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={por === k}
                  onClick={() => {
                    setPor(k)
                    setTodas(false)
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              className="vk-chip"
              type="button"
              aria-selected={soloFav}
              onClick={() => {
                setSoloFav(!soloFav)
                setTodas(false)
              }}
            >
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.8l-4.1 2.3.9-4.6L3.4 8.3 8 7.7z" />
              </svg>
              Favoritas<span className="n">{favN}</span>
            </button>
            <div className="pm-fw">
              <button className="vk-chip" type="button" aria-haspopup="dialog" aria-expanded={panel} aria-selected={nF > 0} onClick={() => (panel ? setPanel(false) : abrirPanel())}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3.5 6h13M6 10h8M8.5 14h3" />
                </svg>
                Filtros{nF > 0 ? <span className="n">{nF}</span> : null}
              </button>
            </div>
            <button className="icon-btn pm-xb" type="button" aria-label={full ? 'Salir de pantalla completa' : 'Ver el tablero en pantalla completa'} title={full ? 'Salir de pantalla completa' : 'Ver el tablero en pantalla completa'} onClick={() => setFull(!full)}>
              {full ? (
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M16 9h-5V4M4 11h5v5M11 9l5-5M9 11l-5 5" />
                </svg>
              ) : (
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M12 4h4v4M8 16H4v-4M16 4l-5 5M4 16l5-5" />
                </svg>
              )}
            </button>
          </div>
        </div>
        {activos.length ? (
          <div className="pm-acts" aria-label="Filtros activos">
            {activos.map((a) => (
              <span className="pm-ac" key={a.label}>
                {a.label}
                <button type="button" aria-label={`Quitar el filtro ${a.label}`} onClick={a.quitar}>
                  {X}
                </button>
              </span>
            ))}
            <button className="asd-lk" type="button" onClick={limpiar}>
              Quitar todos
            </button>
          </div>
        ) : null}
        <div className="pm-scroll">
          <div className="pm-tbl" role="table" aria-label="Mapa de política por cartera" style={{ '--pmc': pmc, minWidth: full ? 1240 : 980 } as CSSProperties}>
            <div className="pm-r pm-hd" role="row">
              <span role="columnheader">{por === 'familia' ? 'Familia' : 'Cartera'}</span>
              <span className="pm-x" role="columnheader">
                Perfil
              </span>
              <span className="pm-x" role="columnheader">
                Custodios
              </span>
              <span className="pm-c" role="columnheader">
                <button className="pm-sh" type="button" aria-pressed={orden === 'aum'} aria-label="Ordenar por patrimonio" onClick={() => setOrden('aum')}>
                  Patrimonio
                </button>
              </span>
              {CLASES_RAIZ.map((k) => (
                <span className="pm-c" role="columnheader" key={k}>
                  <button className="pm-sh" type="button" aria-pressed={orden === k} aria-label={`Ordenar por ${ETIQUETA_CLASE[k].toLowerCase()}`} onClick={() => ordenar(k)}>
                    {CORTO[k]}
                  </button>
                </span>
              ))}
              <span className="pm-c" role="columnheader">
                Total
              </span>
              <span className="pm-c" role="columnheader">
                <button className="pm-sh" type="button" aria-pressed={orden === 'out'} aria-label="Ordenar por carteras fuera de rango" onClick={() => ordenar('out')}>
                  Desvíos
                </button>
              </span>
            </div>
            {m.filas.map((f) => fila(f))}
            {m.filas.length ? m.totales.map((t) => fila(t, true)) : null}
          </div>
          {m.filas.length === 0 ? (
            <div className="pm-em">
              <span>{soloFav && favN === 0 ? 'No tienes carteras favoritas en este alcance. Márcalas con la estrella al elegir el alcance.' : 'Ninguna cartera cumple estos filtros.'}</span>
              <button className="btn btn-secondary" type="button" onClick={soloFav && favN === 0 ? () => setSoloFav(false) : limpiar}>
                {soloFav && favN === 0 ? 'Ver todas' : 'Limpiar filtros'}
              </button>
            </div>
          ) : null}
        </div>
        <div className="pm-ft">
          <div className="l">
            {m.filas.length ? (
              <span>
                Mostrando {m.mostradas} de {m.unidades} {m.unidades === 1 ? unidad[0] : unidad[1]}
                {orden === 'aum' ? ' · de mayor a menor patrimonio, por moneda' : ''}
              </span>
            ) : null}
            {!full && m.unidades > TOPE_MAPA ? (
              <button className="asd-lk" type="button" onClick={() => setTodas(!todas)}>
                {todas ? `Ver solo las ${TOPE_MAPA} mayores` : `Ver las ${m.unidades}`}
              </button>
            ) : null}
          </div>
          <span className={`pm-ok ${m.todasOk ? '' : 'o'}`}>
            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {m.todasOk ? 'Cada fila suma 100,0 %' : 'Hay filas que no suman 100,0 %'}
          </span>
        </div>
        <div className="pm-cf">
          Toca una fila para auditar sus posiciones y de dónde sale cada cifra. Vista inicial de tu firma: por cartera, las {TOPE_MAPA} mayores por patrimonio.
          {porDefecto ? null : (
            <>
              {' '}
              <button className="asd-lk" type="button" onClick={restablecer}>
                Volver a la vista de tu firma
              </button>
            </>
          )}
        </div>
      </section>
      {panel && previa ? (
        <>
          <div className="asd-v" onClick={() => setPanel(false)} />
          <aside className="asd pfd" role="dialog" aria-modal="true" aria-label="Filtros del mapa de política">
            <header className="asd-h">
              <div className="asd-t">
                <h3>Filtros</h3>
                <p>
                  Mapa de política ·{' '}
                  <b>
                    {previa.entran} de {previa.base} carteras
                  </b>
                </p>
              </div>
              <div className="asd-s">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" />
                  <path d="M13 13l4 4" />
                </svg>
                <input className="as-q" type="search" placeholder="Busca por familia, cartera, código o custodio" aria-label="Buscar en el mapa de política" spellCheck="false" autoComplete="off" value={borr.q} onChange={(e) => setBorr({ ...borr, q: e.target.value })} />
                {borr.q ? (
                  <button className="asd-sx" type="button" aria-label="Borrar la búsqueda" onClick={() => setBorr({ ...borr, q: '' })}>
                    {X}
                  </button>
                ) : null}
              </div>
              <button className="asd-x" type="button" aria-label="Cerrar los filtros" onClick={() => setPanel(false)}>
                {X}
              </button>
              <div className="tabs asd-tabs" role="tablist" aria-label="Qué filtrar">
                {DIMS.map((t) => {
                  const n = t.d === 'politica' ? (borr.politica !== 'todas' ? 1 : 0) : borr[t.d].length
                  return (
                    <button key={t.d} className="tab" role="tab" type="button" aria-selected={dim === t.d} onClick={() => setDim(t.d)}>
                      {t.n}
                      <span className={n ? 'n on' : 'n'}>{n || opcionesFiltro(clave, t.d, borr, favSet).length}</span>
                    </button>
                  )
                })}
              </div>
            </header>
            <div className="asd-bd">
              <div className="asd-main" role="tabpanel">
                <section className="asd-pn">
                  <p className="asd-lead">{dim === 'politica' ? 'Elige una: todas las carteras, solo las que tienen desvíos o solo las que están dentro de su rango.' : 'Marca los que quieras ver. Sin marcar, entran todos.'}</p>
                  {dim !== 'politica' ? (
                    <div className="asd-bar">
                      <p>
                        <b>{borr[dim].length}</b> {borr[dim].length === 1 ? 'valor marcado' : 'valores marcados'}
                      </p>
                      <div className="asd-ba">
                        {borr[dim].length < opts.length ? (
                          <button className="asd-lk" type="button" onClick={() => setBorr({ ...borr, [dim]: opts.map((o) => o.k) })}>
                            Marcar todos
                          </button>
                        ) : null}
                        {borr[dim].length ? (
                          <button className="asd-lk" type="button" onClick={() => setBorr({ ...borr, [dim]: [] })}>
                            Limpiar
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                  <div className="asd-l2" role="group" aria-label="Opciones del filtro">
                    {opts.map((o) => {
                      const on = dim === 'politica' ? borr.politica === o.k : borr[dim].includes(o.k)
                      return (
                        <div className="asd-rc" data-z={o.n ? '' : 'z'} key={o.k}>
                          <button
                            className="asd-rb"
                            type="button"
                            role={dim === 'politica' ? 'radio' : 'checkbox'}
                            aria-checked={on}
                            onClick={() => {
                              if (dim === 'politica') setBorr({ ...borr, politica: o.k as FiltrosMapa['politica'] })
                              else setBorr({ ...borr, [dim]: on ? borr[dim].filter((x) => x !== o.k) : [...borr[dim], o.k] })
                            }}
                          >
                            <span className="asd-rt">
                              <b>{o.nombre}</b>
                            </span>
                          </button>
                          <span className="asd-rm">
                            {o.n}
                            <small>{o.n === 1 ? ' cartera' : ' carteras'}</small>
                          </span>
                          {dim !== 'politica' ? (
                            <button className="asd-only" type="button" aria-label={`Ver solo ${o.nombre}`} onClick={() => setBorr({ ...borr, [dim]: [o.k] })}>
                              Solo este
                            </button>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                </section>
              </div>
              <aside className="asd-pv">
                <div className="asd-pvb">
                  <dl className="asd-st">
                    <div>
                      <dt>Carteras que entran</dt>
                      <dd>
                        {previa.entran}
                        <small>de {previa.base}</small>
                      </dd>
                    </div>
                  </dl>
                  <div className="asd-sec">
                    <small>Filtros elegidos</small>
                    {nActivos(borr) === 0 ? (
                      <p>Sin filtros: ves las {previa.base} carteras.</p>
                    ) : (
                      <>
                        <ul className="asd-ul">
                          {borr.q.trim() ? (
                            <li>
                              <span>
                                <b style={{ fontWeight: 500, color: 'var(--fg)' }}>Búsqueda</b> · «{borr.q.trim()}»
                              </span>
                              <button className="asd-rmx" type="button" aria-label="Quitar el filtro Búsqueda" onClick={() => setBorr({ ...borr, q: '' })}>
                                {X}
                              </button>
                            </li>
                          ) : null}
                          {DIMS.map((t) => {
                            const vals = t.d === 'politica' ? (borr.politica !== 'todas' ? [borr.politica] : []) : borr[t.d]
                            if (!vals.length) return null
                            const nombres = vals.map((k) => nombreFiltro(t.d, k))
                            return (
                              <li key={t.d}>
                                <span>
                                  <b style={{ fontWeight: 500, color: 'var(--fg)' }}>{t.n}</b> · {nombres.length <= 2 ? nombres.join(', ') : `${nombres.length} valores`}
                                </span>
                                <button className="asd-rmx" type="button" aria-label={`Quitar el filtro ${t.n}`} onClick={() => setBorr({ ...borr, ...(t.d === 'politica' ? { politica: 'todas' as const } : { [t.d]: [] }) })}>
                                  {X}
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                        <button className="asd-lk" type="button" style={{ justifySelf: 'start', paddingLeft: 0 }} onClick={() => setBorr(FILTROS_VACIOS)}>
                          Quitar todos
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="asd-pf">
                  <p className="asd-pl">
                    {previa.entran} de {previa.base} carteras{nActivos(borr) ? ` · ${nActivos(borr)} ${nActivos(borr) === 1 ? 'filtro' : 'filtros'}` : ''}
                  </p>
                  <div className="asd-pa">
                    <button className="btn btn-ghost" type="button" onClick={() => setPanel(false)}>
                      Cancelar
                    </button>
                    <button
                      className="btn btn-accent asd-ap"
                      type="button"
                      onClick={() => {
                        setFiltros(borr)
                        setTodas(false)
                        setPanel(false)
                      }}
                    >
                      {previa.entran ? `Aplicar · ${previa.entran} ${previa.entran === 1 ? 'cartera' : 'carteras'}` : 'Aplicar · ninguna cartera'}
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </aside>
        </>
      ) : null}
    </>
  )
}
