// Paneles de «Carteras» (BPO), fieles a Carteras.dc.html: selector de alcance (hoja lateral con borrador y resumen),
// filtros del mapa de política, exportar cartolas (Excel) y el cajón de detalle (clase o posición).
import { useMemo, useState } from 'react'
import { accionHecha } from '@/comp/sesion'
import { descargarCartolas } from './Carteras.datos'
import { DATOS } from '@/datos/vistas'
import { alcancePorClave, cartera, compararDecimal, nombreCustodio, perfilDe } from '@/varenne/lectura'
import { millones, plural } from '@/varenne/formato'
import type { ClaseRaiz } from '@/varenne/tipos'
import { nombreAlcance } from './Carteras.logica'

const X = () => (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
  </svg>
)
const Lupa = () => (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="9" cy="9" r="5" />
    <path d="M13 13l4 4" />
  </svg>
)
const Estrella = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.8l-4.1 2.3.9-4.6L3.4 8.3 8 7.7z" />
  </svg>
)
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// ───────────────── alcance ─────────────────

type TabAlc = 'q' | 'f' | 'c'
const TAB_NOMBRE: Record<TabAlc, string> = { q: 'Alcance rápido', f: 'Familias', c: 'Carteras' }
const LEAD: Record<TabAlc, string> = {
  q: 'El alcance de siempre: toda la firma, con las carteras de cada moneda por separado.',
  f: 'Familias con varias carteras. Se miran juntas, como un solo patrimonio.',
  c: 'Una cartera sola. Las favoritas van arriba; márcalas con la estrella.',
}

interface OpcionAlc {
  clave: string
  name: string
  sub: string
  ids: string[]
  hay: string
}

function opciones(): Record<TabAlc, OpcionAlc[]> {
  const pat = (clave: string) => alcancePorClave(clave)?.monedas.map((m) => millones(m.patrimonio, m.moneda)).join(' · ') ?? ''
  const ids = (clave: string) => alcancePorClave(clave)?.monedas.flatMap((m) => [...m.carterasIds]) ?? []
  const q = [{ clave: 'organizacion', name: 'Toda la firma', sub: `Las ${DATOS.carteras.length} carteras · ${pat('organizacion')}`, ids: ids('organizacion'), hay: 'toda la firma todas' }]
  const f = DATOS.familias.map((x) => ({
    clave: `familia:${x.id}`,
    name: x.nombre,
    sub: ids(`familia:${x.id}`)
      .map((id) => cartera(id)?.nombre.replace(`${x.nombre.replace('Familia ', '')} · `, '') ?? id)
      .join(' · '),
    ids: ids(`familia:${x.id}`),
    hay: norm(`${x.nombre} ${ids(`familia:${x.id}`).map((id) => cartera(id)?.nombre ?? '').join(' ')}`),
  }))
  const c = DATOS.carteras.map((x) => {
    const r = alcancePorClave(`cartera:${x.id}`)?.monedas[0]
    const cus = r?.porCustodio.map((p) => nombreCustodio(p.custodioId)).join(', ') ?? ''
    return {
      clave: `cartera:${x.id}`,
      name: x.nombre,
      sub: `${x.codigo} · perfil ${perfilDe(x.perfilId)?.nombre.toLowerCase() ?? ''} · ${cus}`,
      ids: [x.id],
      hay: norm(`${x.nombre} ${x.codigo} ${perfilDe(x.perfilId)?.nombre ?? ''} ${cus} ${x.monedaBase}`),
    }
  })
  return { q, f, c }
}

const tabDeClave = (clave: string): TabAlc => (clave.startsWith('familia:') ? 'f' : clave.startsWith('cartera:') ? 'c' : 'q')

export function PanelAlcance({
  actual,
  fav,
  onFav,
  onAplicar,
  onCerrar,
}: {
  actual: string
  fav: ReadonlySet<string>
  onFav: (id: string) => void
  onAplicar: (clave: string) => void
  onCerrar: () => void
}) {
  const L = useMemo(opciones, [])
  const [tab, setTab] = useState<TabAlc>(tabDeClave(actual))
  const [q, setQ] = useState('')
  const [draft, setDraft] = useState<string | null>(actual)
  const nq = norm(q.trim())
  const filtrar = (t: TabAlc) => L[t].filter((o) => !nq || o.hay.includes(nq) || norm(o.name).includes(nq))
  const cnt = { q: filtrar('q').length, f: filtrar('f').length, c: filtrar('c').length }
  const lista = tab === 'c' ? [...filtrar('c')].sort((a, b) => Number(fav.has(b.ids[0]!)) - Number(fav.has(a.ids[0]!)) || a.name.localeCompare(b.name, 'es')) : filtrar(tab)
  const sug = (['q', 'f', 'c'] as const).filter((k) => k !== tab && cnt[k] > 0)
  const alc = draft ? alcancePorClave(draft) : undefined
  const aplicar = () => {
    if (draft) onAplicar(draft)
  }
  const ids = alc?.monedas.flatMap((m) => [...m.carterasIds]) ?? []
  const perf = new Map<string, number>()
  const cus = new Map<string, number>()
  for (const id of ids) {
    const c = cartera(id)
    if (c) perf.set(perfilDe(c.perfilId)?.nombre ?? '', (perf.get(perfilDe(c.perfilId)?.nombre ?? '') ?? 0) + 1)
    for (const p of alcancePorClave(`cartera:${id}`)?.monedas[0]?.porCustodio ?? []) cus.set(p.custodioId, (cus.get(p.custodioId) ?? 0) + 1)
  }
  const items = ids
    .map((id) => ({ id, c: cartera(id), r: alcancePorClave(`cartera:${id}`)?.monedas[0] }))
    .sort((a, b) => compararDecimal(b.r?.patrimonio ?? '0', a.r?.patrimonio ?? '0'))
  const onTecla = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') aplicar()
  }
  return (
    <>
      <div className="asd-v" onClick={onCerrar} />
      <aside className="asd" role="dialog" aria-modal="true" aria-label="Elegir alcance: firma, familia o cartera" onKeyDown={onTecla}>
        <header className="asd-h">
          <div className="asd-t">
            <h3>Alcance</h3>
            <p>
              Ahora ves <b>{nombreAlcance(alcancePorClave(actual)!)}</b>
            </p>
          </div>
          <div className="asd-s">
            <Lupa />
            <input
              className="as-q"
              type="search"
              placeholder="Busca por familia, cartera, código o custodio"
              aria-label="Buscar en todo el alcance"
              spellCheck={false}
              autoComplete="off"
              autoFocus
              value={q}
              onChange={(e) => {
                const v = e.target.value
                setQ(v)
                const n2 = norm(v.trim())
                if (n2 && L[tab].every((o) => !o.hay.includes(n2) && !norm(o.name).includes(n2))) {
                  const primero = (['q', 'f', 'c'] as const).find((k) => L[k].some((o) => o.hay.includes(n2) || norm(o.name).includes(n2)))
                  if (primero) setTab(primero)
                }
              }}
            />
            {q ? (
              <button className="asd-sx" type="button" aria-label="Borrar la búsqueda" onClick={() => setQ('')}>
                <X />
              </button>
            ) : null}
          </div>
          <button className="asd-x" type="button" aria-label="Cerrar el panel de alcance" onClick={onCerrar}>
            <X />
          </button>
          <div className="tabs asd-tabs" role="tablist" aria-label="Cómo elegir el alcance">
            {(['q', 'f', 'c'] as const).map((k) => (
              <button key={k} className="tab" role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>
                {TAB_NOMBRE[k]}
                {k === 'q' ? null : <span className="n">{cnt[k]}</span>}
              </button>
            ))}
          </div>
        </header>
        <div className="asd-bd">
          <div className="asd-main" role="tabpanel">
            <section className={`asd-pn pn-${tab}`}>
              <p className="asd-lead">{LEAD[tab]}</p>
              {lista.length ? (
                <div className={tab === 'c' ? 'asd-l2' : 'asd-l1'} role="radiogroup" aria-label={TAB_NOMBRE[tab]}>
                  {lista.map((o) => {
                    const on = draft === o.clave
                    const a = alcancePorClave(o.clave)
                    const aum = a?.monedas.map((m) => millones(m.patrimonio, m.moneda)).join(' · ') ?? ''
                    if (tab === 'c') {
                      const id = o.ids[0]!
                      return (
                        <div className="asd-rc" key={o.clave}>
                          <button className="asd-rb" type="button" role="radio" aria-checked={on} onClick={() => (on ? onAplicar(o.clave) : setDraft(o.clave))}>
                            <span className="asd-rt">
                              <b>{o.name}</b>
                              <small>{o.sub}</small>
                            </span>
                          </button>
                          <span className="asd-rm">{aum}</span>
                          <button className="asd-only" type="button" aria-label={`Ver solo ${o.name}`} onClick={() => onAplicar(o.clave)}>
                            Solo esta
                          </button>
                          <button className="asd-star" type="button" aria-label={`Favorita: ${o.name}`} aria-pressed={fav.has(id)} onClick={() => onFav(id)}>
                            <Estrella />
                          </button>
                        </div>
                      )
                    }
                    return (
                      <button key={o.clave} className="asd-r" type="button" role="radio" aria-checked={on} onClick={() => (on ? onAplicar(o.clave) : setDraft(o.clave))}>
                        <span className="asd-rt">
                          <b>{o.name}</b>
                          <small>{o.sub}</small>
                        </span>
                        <span className="asd-rr">
                          <b>{aum}</b>
                          <small>{plural(o.ids.length, 'cartera', 'carteras')}</small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="asd-none">
                  <p>
                    Nada coincide con «<b>{q}</b>» en {TAB_NOMBRE[tab]}.
                  </p>
                  {sug.map((k) => (
                    <button key={k} className="asd-lk" type="button" onClick={() => setTab(k)}>
                      Ver {cnt[k]} en {TAB_NOMBRE[k]}
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
          <aside className="asd-pv" aria-label="Resumen del alcance elegido">
            <div className="asd-pvb">
              {!alc ? (
                <div className="asd-pe">
                  <b>Aún no elegiste nada</b>
                  <p>Elige un alcance a la izquierda. Acá ves qué entra antes de aplicarlo.</p>
                </div>
              ) : (
                <>
                  <div className="asd-ph">
                    <h4 className="asd-pt">{nombreAlcance(alc)}</h4>
                    {draft === actual ? <span className="asd-cur">Es tu alcance actual</span> : null}
                  </div>
                  <dl className="asd-st">
                    <div>
                      <dt>Carteras</dt>
                      <dd>
                        {ids.length}
                        <small>{ids.length === 1 ? 'cartera' : 'carteras'}</small>
                      </dd>
                    </div>
                    <div>
                      <dt>Patrimonio al corte</dt>
                      <dd style={{ fontSize: 18 }}>{alc.monedas.map((m) => millones(m.patrimonio, m.moneda)).join(' · ')}</dd>
                    </div>
                  </dl>
                  <div className="asd-sec">
                    <small>Perfiles</small>
                    <p>{[...perf].map(([k, n]) => `${n} ${k.toLowerCase()}`).join(' · ')}</p>
                  </div>
                  <div className="asd-sec">
                    <small>Custodios</small>
                    <ul className="asd-ul">
                      {[...cus]
                        .sort((a, b) => b[1] - a[1])
                        .map(([k, n]) => (
                          <li key={k}>
                            <span>{nombreCustodio(k)}</span>
                            <i>{plural(n, 'cartera', 'carteras')}</i>
                          </li>
                        ))}
                    </ul>
                  </div>
                  <div className="asd-sec">
                    <small>Incluye</small>
                    <ul className="asd-ul">
                      {items.slice(0, 8).map((x) => (
                        <li key={x.id}>
                          <span>{x.c?.nombre ?? x.id}</span>
                          <i>{x.r ? millones(x.r.patrimonio, x.r.moneda) : ''}</i>
                        </li>
                      ))}
                    </ul>
                    {items.length > 8 ? <p className="asd-more">y {items.length - 8} más</p> : null}
                  </div>
                </>
              )}
            </div>
            <footer className="asd-pf">
              <p className="asd-pl">
                <b>{alc ? nombreAlcance(alc) : 'Sin selección'}</b>
                {alc ? ` · ${plural(ids.length, 'cartera', 'carteras')}` : ''}
              </p>
              <p className="asd-hint">Toca una opción para elegirla · ⌘ Enter aplica</p>
              <div className="asd-pa">
                <button className="btn btn-ghost" type="button" onClick={onCerrar}>
                  Cancelar
                </button>
                <button className="btn btn-accent asd-ap" type="button" aria-disabled={!alc} onClick={aplicar}>
                  {alc ? `Aplicar · ${plural(ids.length, 'cartera', 'carteras')}` : 'Elige un alcance'}
                </button>
              </div>
            </footer>
          </aside>
        </div>
      </aside>
    </>
  )
}

// ───────────────── filtros del mapa ─────────────────

export interface FiltrosMapa {
  p: Record<string, boolean>
  c: Record<string, boolean>
  f: Record<string, boolean>
  s: 'all' | 'out' | 'in'
  q: string
}
export const SIN_FILTROS: FiltrosMapa = { p: {}, c: {}, f: {}, s: 'all', q: '' }

export interface FilaFiltrable {
  id: string
  perfilId: string
  custodios: string[]
  familiaId: string
  nOut: number
  hay: string
  fav: boolean
}
type Dim = 'p' | 'c' | 'f' | 's'
const algo = (o: Record<string, boolean>) => Object.values(o).some(Boolean)

export function pasa(r: FilaFiltrable, F: FiltrosMapa, soloFav: boolean, salta?: Dim): boolean {
  if (salta !== 'p' && algo(F.p) && !F.p[r.perfilId]) return false
  if (salta !== 'c' && algo(F.c) && !r.custodios.some((k) => F.c[k])) return false
  if (salta !== 'f' && algo(F.f) && !F.f[r.familiaId]) return false
  if (salta !== 's') {
    if (F.s === 'out' && !r.nOut) return false
    if (F.s === 'in' && r.nOut) return false
  }
  if (F.q.trim() && !r.hay.includes(norm(F.q.trim()))) return false
  if (soloFav && !r.fav) return false
  return true
}

export function opcionesFiltro(): Record<Dim, { k: string; name: string }[]> {
  return {
    p: DATOS.perfiles.map((x) => ({ k: x.id, name: x.nombre })),
    c: DATOS.custodios.map((x) => ({ k: x.id, name: x.nombre })),
    f: DATOS.familias.map((x) => ({ k: x.id, name: x.nombre })),
    s: [
      { k: 'all', name: 'Todas' },
      { k: 'out', name: 'Con desvíos' },
      { k: 'in', name: 'Dentro de rango' },
    ],
  }
}
const DIMS: readonly [Dim, string][] = [
  ['p', 'Perfil'],
  ['c', 'Custodio'],
  ['f', 'Familia'],
  ['s', 'Política'],
]

export function resumenFiltros(F: FiltrosMapa) {
  const O = opcionesFiltro()
  const out: { d: Dim | 'q'; l: string; v: string }[] = []
  if (F.q.trim()) out.push({ d: 'q', l: 'Búsqueda', v: `«${F.q.trim()}»` })
  for (const [d, l] of DIMS) {
    if (d === 's') {
      if (F.s !== 'all') out.push({ d, l, v: O.s.find((o) => o.k === F.s)!.name })
      continue
    }
    const names = O[d].filter((o) => F[d][o.k]).map((o) => o.name)
    if (names.length) out.push({ d, l, v: names.length <= 2 ? names.join(', ') : `${names.length} valores` })
  }
  return out
}

export function PanelFiltros({
  base,
  inicial,
  soloFav,
  onAplicar,
  onCerrar,
}: {
  base: readonly FilaFiltrable[]
  inicial: FiltrosMapa
  soloFav: boolean
  onAplicar: (f: FiltrosMapa) => void
  onCerrar: () => void
}) {
  const [d, setD] = useState<FiltrosMapa>(inicial)
  const [tab, setTab] = useState<Dim>('p')
  const O = opcionesFiltro()
  const filas = base.filter((r) => pasa(r, d, soloFav))
  const nDim = (k: Dim) => (k === 's' ? (d.s !== 'all' ? 1 : 0) : Object.values(d[k]).filter(Boolean).length)
  const sel = (k: Dim, v: string) => (k === 's' ? d.s === v : !!d[k][v])
  const pick = (k: Dim, v: string) => {
    if (k === 's') return setD({ ...d, s: v as FiltrosMapa['s'] })
    const o = { ...d[k] }
    if (o[v]) delete o[v]
    else o[v] = true
    setD({ ...d, [k]: o })
  }
  const solo = (k: Exclude<Dim, 's'>, v: string) => setD({ ...d, [k]: { [v]: true } })
  const limpiar = (k: Dim | 'q') => setD(k === 'q' ? { ...d, q: '' } : k === 's' ? { ...d, s: 'all' } : { ...d, [k]: {} })
  const sum = resumenFiltros(d)
  const sN = nDim(tab)
  return (
    <>
      <div className="asd-v" onClick={onCerrar} />
      <aside className="asd pfd" role="dialog" aria-modal="true" aria-label="Filtros del mapa de política">
        <header className="asd-h">
          <div className="asd-t">
            <h3>Filtros</h3>
            <p>
              Mapa de política ·{' '}
              <b>
                {filas.length} de {base.length} carteras
              </b>
            </p>
          </div>
          <div className="asd-s">
            <Lupa />
            <input className="as-q" type="search" placeholder="Busca por familia, cartera, código o custodio" aria-label="Buscar en el mapa de política" spellCheck={false} autoComplete="off" value={d.q} onChange={(e) => setD({ ...d, q: e.target.value })} />
            {d.q ? (
              <button className="asd-sx" type="button" aria-label="Borrar la búsqueda" onClick={() => limpiar('q')}>
                <X />
              </button>
            ) : null}
          </div>
          <button className="asd-x" type="button" aria-label="Cerrar los filtros" onClick={onCerrar}>
            <X />
          </button>
          <div className="tabs asd-tabs" role="tablist" aria-label="Qué filtrar">
            {DIMS.map(([k, l]) => (
              <button key={k} className="tab" role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>
                {l}
                <span className={nDim(k) ? 'n on' : 'n'}>{nDim(k) || O[k].length}</span>
              </button>
            ))}
          </div>
        </header>
        <div className="asd-bd">
          <div className="asd-main" role="tabpanel">
            <section className="asd-pn">
              <p className="asd-lead">{tab === 's' ? 'Elige una: todas las carteras, solo las que tienen desvíos o solo las que están dentro de su rango.' : 'Marca los que quieras ver. Sin marcar, entran todos.'}</p>
              {tab !== 's' ? (
                <div className="asd-bar">
                  <p>
                    <b>{sN}</b> {sN === 1 ? 'valor marcado' : 'valores marcados'}
                  </p>
                  <div className="asd-ba">
                    {sN < O[tab].length ? (
                      <button className="asd-lk" type="button" onClick={() => setD({ ...d, [tab]: Object.fromEntries(O[tab].map((o) => [o.k, true])) })}>
                        Marcar todos
                      </button>
                    ) : null}
                    {sN > 0 ? (
                      <button className="asd-lk" type="button" onClick={() => limpiar(tab)}>
                        Limpiar
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <div className="asd-l2" role="group" aria-label="Opciones del filtro">
                {O[tab].map((o) => {
                  const n = base.filter((r) => pasa(r, d, soloFav, tab) && (tab === 'p' ? r.perfilId === o.k : tab === 'c' ? r.custodios.includes(o.k) : tab === 'f' ? r.familiaId === o.k : o.k === 'all' ? true : o.k === 'out' ? r.nOut > 0 : r.nOut === 0)).length
                  return (
                    <div className="asd-rc" data-z={n ? '' : 'z'} key={o.k}>
                      <button className="asd-rb" type="button" role={tab === 's' ? 'radio' : 'checkbox'} aria-checked={sel(tab, o.k)} onClick={() => pick(tab, o.k)}>
                        <span className="asd-rt">
                          <b>{o.name}</b>
                        </span>
                      </button>
                      <span className="asd-rm">
                        {n}
                        <small>{n === 1 ? ' cartera' : ' carteras'}</small>
                      </span>
                      {tab !== 's' ? (
                        <button className="asd-only" type="button" aria-label={`Ver solo ${o.name}`} onClick={() => solo(tab, o.k)}>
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
                    {filas.length}
                    <small>de {base.length}</small>
                  </dd>
                </div>
              </dl>
              <div className="asd-sec">
                <small>Filtros elegidos</small>
                {sum.length === 0 ? (
                  <p>Sin filtros: ves las {base.length} carteras.</p>
                ) : (
                  <>
                    <ul className="asd-ul">
                      {sum.map((x) => (
                        <li key={x.l}>
                          <span>
                            <b style={{ fontWeight: 500, color: 'var(--fg)' }}>{x.l}</b> · {x.v}
                          </span>
                          <button className="asd-rmx" type="button" aria-label={`Quitar el filtro ${x.l}`} onClick={() => limpiar(x.d)}>
                            <X />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button className="asd-lk" type="button" style={{ justifySelf: 'start', paddingLeft: 0 }} onClick={() => setD(SIN_FILTROS)}>
                      Quitar todos
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="asd-pf">
              <p className="asd-pl">
                {filas.length} de {base.length} carteras{sum.length ? ` · ${plural(sum.length, 'filtro', 'filtros')}` : ''}
              </p>
              <div className="asd-pa">
                <button className="btn btn-ghost" type="button" onClick={onCerrar}>
                  Cancelar
                </button>
                <button className="btn btn-accent asd-ap" type="button" onClick={() => onAplicar(d)}>
                  {filas.length ? `Aplicar · ${plural(filas.length, 'cartera', 'carteras')}` : 'Aplicar · ninguna cartera'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </aside>
    </>
  )
}

// ───────────────── exportar ─────────────────

type ModoXp = 'uno' | 'lote' | 'all'

export function PanelExportar({
  ids,
  fav,
  periodo,
  ventana,
  firma,
  onCerrar,
}: {
  ids: readonly string[]
  fav: ReadonlySet<string>
  periodo: string
  ventana: string
  firma: string
  onCerrar: () => void
}) {
  const todas = DATOS.carteras.map((c) => c.id)
  const [modo, setModo] = useState<ModoXp>(ids.length === 1 ? 'uno' : 'lote')
  const [uno, setUno] = useState(ids[0] ?? todas[0]!)
  const [selIds, setSelIds] = useState<string[]>([...ids])
  const [q, setQ] = useState('')
  const [hojas, setHojas] = useState(true)
  const elegidas = modo === 'uno' ? [uno] : modo === 'all' ? todas : todas.filter((x) => selIds.includes(x))
  const lbl = (id: string) => `${cartera(id)?.nombre ?? id} · ${cartera(id)?.codigo ?? ''}`
  const rapidas: [string, string[]][] = [
    ['Alcance actual', [...ids]],
    ['Favoritas', todas.filter((x) => fav.has(x))],
    ...DATOS.perfiles.map((p): [string, string[]] => [`Perfil ${p.nombre.toLowerCase()}`, todas.filter((x) => cartera(x)?.perfilId === p.id)]),
  ]
  const nq = norm(q)
  const lista = todas.filter((id) => {
    const c = cartera(id)
    return !nq || norm(`${c?.nombre} ${c?.codigo} ${perfilDe(c?.perfilId ?? '')?.nombre} ${c?.monedaBase}`).includes(nq)
  })
  const multi = modo !== 'uno' && elegidas.length > 1
  const resumen = elegidas.length
    ? elegidas.length === 1
      ? `Se exporta 1 cartola: ${lbl(elegidas[0]!)}, con su resumen y sus posiciones.`
      : `Se exportan ${elegidas.length} cartolas en un libro Excel${hojas ? ': un resumen y una hoja con las posiciones de cada cartera' : ', una fila por cartera'}.`
    : 'Elige al menos una cartera.'
  const exportar = () => {
    const { archivo, n } = descargarCartolas(elegidas, ventana, periodo, firma, !multi || hojas)
    accionHecha(n === 1 ? 'Cartola descargada' : `${n} cartolas descargadas`, { detalle: `${archivo} · ${periodo}` })
    onCerrar()
  }
  return (
    <>
      <div className="xp-v" onClick={onCerrar} />
      <div className="xp" role="dialog" aria-modal="true" aria-label="Exportar cartolas">
        <div className="xp-h">
          <h3>Exportar cartolas</h3>
          <span>{periodo} · cada cartera en su moneda base</span>
          <button className="icon-btn xp-x" type="button" aria-label="Cerrar" onClick={onCerrar}>
            <X />
          </button>
        </div>
        <div className="xp-b">
          <div className="xp-sec">
            <span className="xp-lb">Qué exportar</span>
            <div className="xp-seg" role="group" aria-label="Modo de exportación">
              {(
                [
                  ['uno', 'Una cartera', 'uno a uno'],
                  ['lote', 'Selección', 'lote personalizado'],
                  ['all', 'Todas', `masivo · ${todas.length} carteras`],
                ] as const
              ).map(([k, t, s]) => (
                <button key={k} className="xp-m" type="button" aria-pressed={modo === k} onClick={() => setModo(k)}>
                  <b>{t}</b>
                  <small>{s}</small>
                </button>
              ))}
            </div>
          </div>
          {modo === 'uno' ? (
            <div className="xp-sec">
              <span className="xp-lb">Cartera</span>
              <select className="xp-sel" aria-label="Cartera" value={uno} onChange={(e) => setUno(e.target.value)}>
                {todas.map((id) => (
                  <option key={id} value={id}>
                    {lbl(id)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {modo === 'lote' ? (
            <div className="xp-sec">
              <span className="xp-lb">
                Arma el lote · {selIds.length} de {todas.length} elegidas
              </span>
              <div className="xp-qk" role="group" aria-label="Selección rápida">
                {rapidas.map(([t, l]) => (
                  <button key={t} type="button" onClick={() => setSelIds(l)}>
                    {t}
                  </button>
                ))}
              </div>
              <input className="xp-q" type="search" placeholder="Buscar cartera, código o perfil" aria-label="Buscar cartera" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="xp-l">
                {lista.map((id) => {
                  const c = cartera(id)
                  const on = selIds.includes(id)
                  return (
                    <label className="xp-o" key={id}>
                      <input type="checkbox" checked={on} onChange={() => setSelIds(on ? selIds.filter((x) => x !== id) : [...selIds, id])} />
                      <span>
                        {c?.nombre}
                        <small>
                          {c?.codigo} · perfil {perfilDe(c?.perfilId ?? '')?.nombre.toLowerCase()} · {c?.monedaBase}
                        </small>
                      </span>
                      <i />
                    </label>
                  )
                })}
              </div>
            </div>
          ) : null}
          {modo === 'all' ? <div className="xp-sum">Se exportan las {todas.length} carteras de la firma, una cartola por cartera, cada una en su moneda base.</div> : null}
          {multi ? (
            <div className="xp-sec">
              <span className="xp-lb">Entrega</span>
              <div className="xp-r" role="radiogroup" aria-label="Entrega">
                <label>
                  <input type="radio" name="xp-out" checked={hojas} onChange={() => setHojas(true)} />
                  Una hoja por cartera, con sus posiciones
                </label>
                <label>
                  <input type="radio" name="xp-out" checked={!hojas} onChange={() => setHojas(false)} />
                  Solo el resumen, una fila por cartera
                </label>
              </div>
            </div>
          ) : null}
          <div className="xp-sum">{resumen}</div>
        </div>
        <div className="xp-f">
          <span className="mini">El libro lleva el corte y la corrida de origen en la hoja «Contexto».</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" type="button" onClick={onCerrar}>
              Cancelar
            </button>
            <button className="btn btn-accent" type="button" disabled={elegidas.length === 0} onClick={exportar}>
              {elegidas.length > 1 ? `Exportar ${elegidas.length} cartolas` : 'Exportar cartola'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ───────────────── cajón de detalle ─────────────────

export interface Detalle {
  tag: string
  crumb: string
  titulo: string
  meta: string
  cols: [string, string, string, string]
  filas: { id: string; n: string; sub: string; c2: string; c3: string; c4: string; c4Cls: string }[]
  nota: string
  enlace: boolean
  clase?: ClaseRaiz
}

export function CajonDetalle({ d, onAuditar, onCerrar }: { d: Detalle; onAuditar: (id: string) => void; onCerrar: () => void }) {
  const [full, setFull] = useState(false)
  return (
    <>
      <div className="dv" onClick={onCerrar} />
      <aside className={`dr ${full ? 'full' : ''}`} role="dialog" aria-label={d.titulo}>
        <div className="dr-head">
          <div className="top">
            <span className="tag">{d.tag}</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="icon-btn" type="button" aria-label="Ampliar o restaurar el panel" onClick={() => setFull(!full)}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                </svg>
              </button>
              <button className="icon-btn" type="button" aria-label="Cerrar el panel" onClick={onCerrar}>
                <X />
              </button>
            </div>
          </div>
          <span className="pg-meta">Ops › Carteras › {d.crumb}</span>
          <h3>{d.titulo}</h3>
          <span className="pg-meta">{d.meta}</span>
        </div>
        <div className="dr-body">
          <div role="table" aria-label="Detalle del alcance">
            <div className="ca-tr ca-th ca-dr">
              <span>{d.cols[0]}</span>
              <span className="n">{d.cols[1]}</span>
              <span className="n">{d.cols[2]}</span>
              <span className="n">{d.cols[3]}</span>
            </div>
            {d.filas.map((r) => (
              <button key={`${r.id}${r.n}`} className="ca-tr ca-dr" type="button" title={`Auditar ${r.n}`} onClick={() => onAuditar(r.id)}>
                <span>
                  <b>{r.n}</b>
                  <span className="sub">{r.sub}</span>
                </span>
                <span className="n">{r.c2}</span>
                <span className="n">{r.c3}</span>
                <span className={`n ${r.c4Cls}`}>{r.c4}</span>
              </button>
            ))}
          </div>
          <span className="ca-nn">{d.nota} Toca una fila para abrir su auditoría: posiciones, archivo de origen y quién la tocó.</span>
          {d.enlace ? (
            <div className="ca-act">
              <a className="btn btn-secondary ca-b" href="/bpo/activos">
                Ver la ficha en Datos › Activos
              </a>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  )
}

