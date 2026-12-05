// «Mapa de política por cartera» (pestaña Exposición, alcances con varias carteras), fiel a Carteras.dc.html:
// por cartera o por familia, favoritas, filtros en hoja lateral, orden por columna, pantalla completa y pie con la
// vista inicial de la firma. Cada fila abre la auditoría de la cartera.
import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { ETIQUETA_CLASE, compararDecimal, nombreCustodio } from '@/varenne/lectura'
import { numero, plural } from '@/varenne/formato'
import type { ClaseRaiz, ResumenMoneda } from '@/varenne/tipos'
import { agregado, baseMapa, celdasCartera, mm, totalPesos, type FilaMapaBase } from './Carteras.logica'
import { PanelFiltros, SIN_FILTROS, opcionesFiltro, pasa, resumenFiltros, type FiltrosMapa } from './Carteras.paneles'

const TOP = 8
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
type Orden = 'aum' | 'out' | ClaseRaiz
type Celda = { v: string; cls: string; d: string; tip: string }

interface Unidad {
  key: string
  n: string
  sub: string
  fam: boolean
  kids: FilaMapaBase[]
  aum: string
  pesos: Record<string, string>
  celdas: Celda[]
  nOut: number
  tot: string
}

const Check = ({ no }: { no?: boolean }) => (
  <svg className={`pm-ck ${no ? 'no' : ''}`} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function MapaPolitica({
  r,
  ks,
  moneda,
  corte,
  fav,
  onAuditar,
}: {
  r: ResumenMoneda
  ks: readonly ClaseRaiz[]
  moneda: string
  corte: string
  fav: ReadonlySet<string>
  onAuditar: (id: string) => void
}) {
  const [by, setBy] = useState<'cartera' | 'familia'>('cartera')
  const [todas, setTodas] = useState(false)
  const [soloFav, setSoloFav] = useState(false)
  const [orden, setOrden] = useState<Orden>('aum')
  const [F, setF] = useState<FiltrosMapa>(SIN_FILTROS)
  const [panel, setPanel] = useState(false)
  const [full, setFull] = useState(false)
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!full || panel) return
    const t = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false)
    document.addEventListener('keydown', t)
    return () => document.removeEventListener('keydown', t)
  }, [full, panel])

  const base = baseMapa(r, ks)
  const filtrables = base.map((b) => ({
    ...b,
    fav: fav.has(b.id),
    hay: norm(`${b.n} ${b.codigo} ${b.familia} ${b.perfil} ${b.custodios.map(nombreCustodio).join(' ')}`),
  }))
  const filas = filtrables.filter((x) => pasa(x, F, soloFav))
  const cel = (pesos: Record<string, string>): Celda[] => ks.map((k) => ({ v: numero(pesos[k] ?? '0', 1), cls: '', d: '', tip: '' }))
  const unoDe = (f: FilaMapaBase): Unidad => ({
    key: f.id,
    n: f.n,
    sub: f.codigo,
    fam: false,
    kids: [f],
    aum: f.patrimonio,
    pesos: f.pesos,
    celdas: celdasCartera(f, ks),
    nOut: f.nOut,
    tot: totalPesos(f.pesos),
  })
  let unidades: Unidad[]
  if (by === 'familia') {
    const grupos = new Map<string, FilaMapaBase[]>()
    for (const f of filas) grupos.set(f.familiaId, [...(grupos.get(f.familiaId) ?? []), f])
    unidades = [...grupos.values()].map((kids) => {
      if (kids.length === 1) return unoDe(kids[0]!)
      const ag = agregado(kids, ks)
      return {
        key: kids[0]!.familiaId,
        n: kids[0]!.familia,
        sub: plural(kids.length, 'cartera', 'carteras'),
        fam: true,
        kids,
        aum: ag.patrimonio,
        pesos: ag.pesos,
        celdas: cel(ag.pesos),
        nOut: kids.reduce((s, k) => s + k.nOut, 0),
        tot: totalPesos(ag.pesos),
      }
    })
  } else unidades = filas.map(unoDe)
  unidades.sort((a, b) => {
    if (orden === 'out') return b.nOut - a.nOut || compararDecimal(b.aum, a.aum)
    if (orden !== 'aum') return compararDecimal(b.pesos[orden] ?? '0', a.pesos[orden] ?? '0') || compararDecimal(b.aum, a.aum)
    return compararDecimal(b.aum, a.aum)
  })
  const cap = full || todas ? unidades.length : TOP
  const vistas = unidades.slice(0, cap)
  const ag = filas.length ? agregado(filas, ks) : null
  const totOk = (t: string) => Math.abs(Number(t) - 100) < 0.05
  const nF = resumenFiltros(F).length
  const favN = base.filter((b) => fav.has(b.id)).length
  const word = by === 'familia' ? ['unidad', 'unidades'] : ['cartera', 'carteras']
  const dflt = by === 'cartera' && !todas && !soloFav && nF === 0 && orden === 'aum' && !Object.values(abiertas).some(Boolean)
  const pmc = full
    ? `minmax(220px, 2.4fr) 112px 132px 92px repeat(${ks.length}, minmax(66px, 1fr)) 76px 66px`
    : `minmax(0, 2.1fr) 92px repeat(${ks.length}, minmax(70px, 1fr)) 68px 62px`
  const O = opcionesFiltro()
  const activos: { label: string; rm: () => void }[] = []
  for (const d of ['p', 'c', 'f'] as const)
    for (const o of O[d])
      if (F[d][o.k])
        activos.push({
          label: o.name,
          rm: () => {
            const x = { ...F[d] }
            delete x[o.k]
            setF({ ...F, [d]: x })
          },
        })
  if (F.s !== 'all') activos.push({ label: F.s === 'out' ? 'Con desvíos' : 'Dentro de rango', rm: () => setF({ ...F, s: 'all' }) })
  if (F.q.trim()) activos.push({ label: `Búsqueda «${F.q.trim()}»`, rm: () => setF({ ...F, q: '' }) })
  if (soloFav) activos.push({ label: 'Solo favoritas', rm: () => setSoloFav(false) })
  const allOk = vistas.every((u) => totOk(u.tot))

  const fila = (u: Unidad, kid: boolean) => {
    const mand = u.fam ? [...new Set(u.kids.map((k) => k.perfil))].join(' + ') : u.kids[0]!.perfil
    const cus = [...new Set(u.kids.flatMap((k) => k.custodios))].map((c) => nombreCustodio(c).split(' ')[0]).join(' · ')
    const ok = totOk(u.tot)
    return (
      <div className={`pm-r ${kid ? 'pm-kid kid' : ''}`} role="row" key={`${kid ? 'k' : 'u'}${u.key}`}>
        <button
          className="pm-lk"
          type="button"
          aria-expanded={u.fam ? !!abiertas[u.key] : undefined}
          aria-label={u.fam ? `${abiertas[u.key] ? 'Ocultar' : 'Mostrar'} las carteras de ${u.n}` : `Abrir la auditoría de ${u.n}`}
          onClick={() => (u.fam ? setAbiertas({ ...abiertas, [u.key]: !abiertas[u.key] }) : onAuditar(u.key))}
        >
          <span className="pm-nm">
            {u.fam ? (
              <svg className={`pm-ch ${abiertas[u.key] ? 'on' : ''}`} viewBox="0 0 20 20" aria-hidden="true">
                <path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
            <b>{u.n}</b>
            <small>
              {u.sub}
              <span className="pm-nx"> · {u.fam ? mand.toLowerCase() : mand}</span>
            </small>
          </span>
        </button>
        <span className="pm-x">{mand}</span>
        <span className="pm-x">{cus}</span>
        <span className="pm-c">{mm(u.aum, moneda)}</span>
        {u.celdas.map((c, i) => (
          <span className={`pm-c ${c.cls}`} key={ks[i]} title={c.tip || undefined}>
            <i>{c.d}</i>
            {c.v}
          </span>
        ))}
        <span className={`pm-c pm-t ${ok ? '' : 'o'}`}>
          <Check no={!ok} />
          {numero(u.tot, 1)}
        </span>
        <span className={`pm-c pm-d ${u.nOut ? 'o' : 'z'}`}>{u.nOut ? String(u.nOut) : '·'}</span>
      </div>
    )
  }

  return (
    <section className={`card pm ${full ? 'is-full' : ''}`} aria-labelledby="ca-t10">
      <div className="pm-top">
        <div className="pm-ti">
          <div className="card-t" id="ca-t10">
            Mapa de política por cartera
          </div>
          <div className="card-s">peso de cada clase al cierre del {corte} · patrimonio en MM {moneda} · resaltado, lo que está fuera del rango de su política, con la desviación en puntos</div>
        </div>
        <div className="pm-tb">
          <span className="pm-esc">Esc para salir</span>
          <div className="seg" role="group" aria-label="Agrupar el mapa por">
            {(
              [
                ['cartera', 'Por cartera'],
                ['familia', 'Por familia'],
              ] as const
            ).map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={by === k}
                onClick={() => {
                  setBy(k)
                  setTodas(false)
                }}
              >
                {t}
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
            <button className="vk-chip" type="button" aria-haspopup="dialog" aria-expanded={panel} aria-selected={nF > 0} onClick={() => setPanel(true)}>
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3.5 6h13M6 10h8M8.5 14h3" />
              </svg>
              Filtros{nF ? <span className="n">{nF}</span> : null}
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
              <button type="button" aria-label={`Quitar el filtro ${a.label}`} onClick={a.rm}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                </svg>
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <div className="pm-scroll">
        <div className="pm-tbl" role="table" aria-label="Mapa de política por cartera" style={{ '--pmc': pmc } as CSSProperties}>
          <div className="pm-r pm-hd" role="row">
            <span role="columnheader">{by === 'familia' ? 'Familia' : 'Cartera'}</span>
            <span className="pm-x" role="columnheader">
              Perfil
            </span>
            <span className="pm-x" role="columnheader">
              Custodios
            </span>
            {([['aum', 'Patrimonio'], ...ks.map((k) => [k, ETIQUETA_CLASE[k]])] as [Orden, string][]).map(([k, t]) => (
              <span className="pm-c" role="columnheader" key={k}>
                <button className="pm-sh" type="button" aria-pressed={orden === k} aria-label={`Ordenar por ${t.toLowerCase()}`} onClick={() => setOrden(orden === k ? 'aum' : k)}>
                  {t}
                </button>
              </span>
            ))}
            <span className="pm-c" role="columnheader">
              Total
            </span>
            <span className="pm-c" role="columnheader">
              <button className="pm-sh" type="button" aria-pressed={orden === 'out'} aria-label="Ordenar por carteras fuera de rango" onClick={() => setOrden(orden === 'out' ? 'aum' : 'out')}>
                Desvíos
              </button>
            </span>
          </div>
          {vistas.map((u) => (
            <Fragment key={u.key}>
              {fila(u, false)}
              {u.fam && abiertas[u.key] ? [...u.kids].sort((a, b) => compararDecimal(b.patrimonio, a.patrimonio)).map((k) => fila(unoDe(k), true)) : null}
            </Fragment>
          ))}
          {ag ? (
            <div className="pm-r tot" role="row">
              <span className="pm-nm">
                <b>Total de {plural(filas.length, 'cartera', 'carteras')}</b>
                <small>ponderado</small>
              </span>
              <span className="pm-x" />
              <span className="pm-x" />
              <span className="pm-c">{mm(ag.patrimonio, moneda)}</span>
              {ks.map((k) => (
                <span className="pm-c" key={k}>
                  <i />
                  {numero(ag.pesos[k] ?? '0', 1)}
                </span>
              ))}
              <span className={`pm-c pm-t ${totOk(totalPesos(ag.pesos)) ? '' : 'o'}`}>
                <Check no={!totOk(totalPesos(ag.pesos))} />
                {numero(totalPesos(ag.pesos), 1)}
              </span>
              <span className={`pm-c pm-d ${filas.some((f) => f.nOut) ? 'o' : 'z'}`}>{filas.reduce((s, f) => s + f.nOut, 0) || '·'}</span>
            </div>
          ) : null}
        </div>
        {filas.length === 0 ? (
          <div className="pm-em">
            <span>{soloFav && favN === 0 ? 'No tienes carteras favoritas en este alcance. Márcalas con la estrella al elegir el alcance.' : 'Ninguna cartera cumple estos filtros.'}</span>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                if (soloFav && favN === 0) setSoloFav(false)
                else {
                  setF(SIN_FILTROS)
                  setSoloFav(false)
                }
              }}
            >
              {soloFav && favN === 0 ? 'Ver todas' : 'Limpiar filtros'}
            </button>
          </div>
        ) : null}
      </div>
      <div className="pm-ft">
        <div className="l">
          <span>{filas.length ? `Mostrando ${vistas.length} de ${plural(unidades.length, word[0]!, word[1]!)}${orden === 'aum' ? ' · de mayor a menor patrimonio' : ''}` : ''}</span>
          {!full && unidades.length > TOP ? (
            <button className="asd-lk" type="button" onClick={() => setTodas(!todas)}>
              {todas ? `Ver solo las ${TOP} mayores` : `Ver las ${unidades.length}`}
            </button>
          ) : null}
        </div>
        <span className={`pm-ok ${allOk ? '' : 'o'}`}>
          <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {allOk ? 'Cada fila suma 100,0 %' : 'Hay filas que no suman 100,0 %'}
        </span>
      </div>
      <div className="pm-cf">
        Toca una fila para auditar sus posiciones y de dónde sale cada cifra. Vista inicial de tu firma: por cartera, las {TOP} mayores por patrimonio. La fija el administrador en Configuración.
        {!dflt ? (
          <>
            {' '}
            <button
              className="asd-lk"
              type="button"
              onClick={() => {
                setBy('cartera')
                setTodas(false)
                setSoloFav(false)
                setF(SIN_FILTROS)
                setOrden('aum')
                setAbiertas({})
              }}
            >
              Volver a la vista de tu firma
            </button>
          </>
        ) : null}
      </div>
      {panel ? (
        <PanelFiltros
          base={filtrables}
          inicial={F}
          soloFav={soloFav}
          onAplicar={(x) => {
            setF(x)
            setTodas(false)
            setPanel(false)
          }}
          onCerrar={() => setPanel(false)}
        />
      ) : null}
    </section>
  )
}

