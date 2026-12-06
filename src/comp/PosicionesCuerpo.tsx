// Cuerpo de Posiciones, el mismo en /cliente/posiciones y /bpo/posiciones: filtros (alcance, período, moneda, clase,
// custodio), migas por alcance, cifras de cabecera, vistas Al corte y Por mes, agrupación, juegos de columnas, buscador y
// filas (instrumento en un custodio) que se abren por familia, cartera o lote de compra según el alcance. Las cifras salen de src/datos/vistas-posiciones.ts; cada pantalla pone su propio «chrome» y
// monta ./PosicionesCuerpo.css después de sus hojas.
import { Fragment, type ReactNode } from 'react'
import { DCLogic, useDC } from '@/comp/dc'
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import { ESTADO_INICIAL, construirPosiciones, type EstadoPosiciones } from '@/datos/vistas-posiciones'

export type Lado = 'cliente' | 'bpo'

// Enlaces del cuerpo: cada lado va a su propia pantalla equivalente.
const RUTAS: Record<Lado, { cartola: string; movimientos: string; precios: string; activos: string }> = {
  cliente: { cartola: '/cliente/cartola', movimientos: '/cliente/movimientos', precios: '/cliente/precios', activos: '/cliente/activos' },
  bpo: { cartola: '/bpo/cartola360', movimientos: '/bpo/movimientos', precios: '/bpo/precios', activos: '/bpo/activos' },
}

class Logica extends DCLogic {
  state: EstadoPosiciones = { ...ESTADO_INICIAL }
  renderVals() {
    const v = construirPosiciones(this.state, (p) => this.setState(p))
    return { ...v, exportXls: () => exportarPosiciones(v) }
  }
}

/** «Exportar a Excel»: las filas visibles (filtros, agrupación y columnas elegidas), con el total y el contexto. */
function exportarPosiciones(v: ReturnType<typeof construirPosiciones>) {
  type Fila = { grupo: string; nombre: string; sub: string; c: { v: string }[] }
  const filas: Fila[] = (v.groups ?? []).flatMap((g) => (g.rows ?? []).map((r) => ({ grupo: g.show ? String(g.name ?? '') : '', nombre: String(r.name ?? ''), sub: String(r.sub ?? ''), c: (r.c ?? []).map((x) => ({ v: String(x?.v ?? '') })) })))
  const cols: Columna<Fila>[] = [
    { titulo: 'Grupo', valor: (f) => f.grupo },
    { titulo: 'Instrumento', valor: (f) => f.nombre },
    { titulo: 'Detalle', valor: (f) => f.sub },
    ...(v.head ?? []).map((h, i): Columna<Fila> => ({ titulo: [h?.l, h?.s].filter(Boolean).join(' · '), valor: (f) => f.c[i]?.v ?? '' })),
  ]
  const total: Fila = { grupo: 'Total de la selección', nombre: String(v.totSub ?? ''), sub: '', c: (v.tot ?? []).map((x) => ({ v: String(x?.v ?? '') })) }
  exportarXLSX(`Posiciones ${v.here ?? ''}`.trim(), cols, [...filas, total], [hojaContexto([['Alcance', String(v.here ?? '')], ['Corte', String(v.corte ?? '')], ['Vista', String(v.tblTitle ?? '')]])])
}

export interface PropsPosicionesCuerpo {
  lado: Lado
  /** Bloque «Estructura» (EstructuraPosiciones) que va antes de la tabla por instrumento: primero el bosque. */
  estructura?: ReactNode
  /** Si se da, reemplaza los filtros y la tabla por instrumento (BPO con otra firma elegida que la activa). */
  instrumentos?: ReactNode
  /** Título y subtítulo de la página si no son los de la firma activa (BPO con otra firma elegida). */
  titulo?: { h1: string; meta: string }
}

export default function PosicionesCuerpo({ lado, estructura, instrumentos, titulo }: PropsPosicionesCuerpo) {
  const ir = RUTAS[lado]
  const {
    corte,
    exportXls,
    fb,
    fbClose,
    fbOnQ,
    fbQ,
    gc,
    groups,
    grpTabs,
    head,
    headline,
    here,
    kidWord,
    kpis,
    meta,
    minW,
    none,
    onQ,
    path,
    q,
    setLbl,
    setTabs,
    tblSub,
    tblTitle,
    tot,
    totSub,
    viewTabs,
  }: ReturnType<typeof construirPosiciones> & { exportXls: () => void } = useDC(Logica)
  return (
    <>
      <div className="page-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>{titulo?.h1 ?? headline}</h1> <div className="pg-meta">{titulo?.meta ?? meta}</div>
        </div>
      </div>{' '}
      {estructura}
      {instrumentos ?? (
      <>
      <div className="vx-fb" role="toolbar" aria-label="Filtros">
        {(fb ?? []).map((f, i146) => (
          <div key={i146} className="vx-f">
            <button
              className="vx-fbtn"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={f.open}
              onClick={f?.toggle}
            >
              <span>{f?.label}</span>
              <b>{f?.value}</b>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </button>{' '}
            {f?.open ? (
              <>
                <div className="vx-veil" onClick={fbClose} />{' '}
                <div className="vx-pop" role="listbox" aria-label={f?.label}>
                  {f?.search ? (
                    <input
                      className="vx-q"
                      type="search"
                      placeholder="Buscar grupo, familia o cartera"
                      aria-label="Buscar en el alcance"
                      value={fbQ}
                      onChange={fbOnQ}
                    />
                  ) : null}{' '}
                  {(f?.groups ?? []).map((g, i147) => (
                    <Fragment key={i147}>
                      <div className="vx-ph">{g?.label}</div>
                      {(g?.items ?? []).map((o, i148) => (
                        <button
                          key={i148}
                          className={`vx-opt ${o?.lvl ?? ''}`}
                          type="button"
                          role="option"
                          aria-pressed={o.on}
                          onClick={o?.pick}
                        >
                          <span>
                            {o?.name}
                            <small>{o?.sub}</small>
                          </span>
                          <span className="m">{o?.meta}</span>
                        </button>
                      ))}
                    </Fragment>
                  ))}{' '}
                  {f?.empty ? (
                    <div className="vx-none">Nada coincide con esa búsqueda.</div>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
        ))}{' '}
        <span className="vx-fsp" />{' '}
        <div className="vx-act">
          <a className="vx-ib" href={ir.cartola}>
            Ver la cartola 360
          </a>
          <button className="btn btn-secondary" type="button" onClick={exportXls}>
            Exportar a Excel
          </button>
        </div>
      </div>{' '}
      <div className="vx-path" aria-label="Dónde estás">
        {(path ?? []).map((p, i149) => (
          <Fragment key={i149}>
            <button type="button" onClick={p?.go}>
              {p?.name}
            </button>
            <span aria-hidden="true">›</span>
          </Fragment>
        ))}
        <b>{here}</b>{' '}
        <span className="hint">
          {'Clic en una posición la abre por '}
          {kidWord}.
        </span>
      </div>{' '}
      <div className="vx-k" style={{ borderTop: '0' }}>
        {(kpis ?? []).map((k, i150) => (
          <div key={i150}>
            <span className="l">{k?.l}</span>
            <span className={`v ${k?.cls ?? ''}`}>
              {k?.v}
              <small>{k?.u}</small>
            </span>
            <span className="s">{k?.s}</span>
          </div>
        ))}
      </div>{' '}
      <section className="vx-s" aria-labelledby="p-t">
        <div className="vx-sh">
          <div>
            <h2 id="p-t">{tblTitle}</h2>
            <p>{tblSub}</p>
          </div>{' '}
          <div>
            <label
              className="vx-lbl"
              htmlFor="p-q"
              style={{ position: 'absolute', left: '-9999px' }}
            >
              Buscar instrumento
            </label>
            <input
              id="p-q"
              className="vx-inp"
              type="search"
              placeholder="Buscar instrumento o identificador"
              value={q}
              onChange={onQ}
            />
          </div>
        </div>{' '}
        <div className="vx-tools" style={{ gap: '14px 32px' }}>
          <span className="vx-tools">
            <span className="vx-lbl">Vista</span>
            <span className="seg" role="group" aria-label="Vista">
              {(viewTabs ?? []).map((t, i151) => (
                <button key={i151} type="button" aria-pressed={t.on} onClick={t?.pick}>
                  {t?.name}
                </button>
              ))}
            </span>
          </span>{' '}
          <span className="vx-tools">
            <span className="vx-lbl">Agrupar por</span>
            <span className="seg" role="group" aria-label="Agrupar por">
              {(grpTabs ?? []).map((t, i152) => (
                <button key={i152} type="button" aria-pressed={t.on} onClick={t?.pick}>
                  {t?.name}
                </button>
              ))}
            </span>
          </span>{' '}
          <span className="vx-tools">
            <span className="vx-lbl">{setLbl}</span>
            <span className="seg" role="group" aria-label={setLbl}>
              {(setTabs ?? []).map((t, i153) => (
                <button key={i153} type="button" aria-pressed={t.on} onClick={t?.pick}>
                  {t?.name}
                </button>
              ))}
            </span>
          </span>
        </div>{' '}
        {/* gn.js fija el encabezado y quita el desplazamiento si la tabla cabe; al cambiar el número de columnas el
            bloque se monta de nuevo para que lo vuelva a evaluar (si no, las columnas que no caben quedan cortadas). */}
        <div className="vk-w" data-vk-w="ux-posiciones-1" key={gc}>
          <div className="vk-tt" data-vk-for="ux-posiciones-1" />
          <div className="vx-ox">
            <div
              className="vx-g"
              style={{ minWidth: minW }}
              data-vk="ux-posiciones-1"
              data-vk-name={tblTitle}
              data-vk-h=".vx-r.h"
              data-vk-r=".vx-r:not(.h):not(.t)"
              data-vk-off="sort"
              role="table"
              aria-label={tblTitle}
            >
              <div className="vx-r h" style={{ gridTemplateColumns: gc }}>
                <span>Instrumento</span>
                {(head ?? []).map((h, i154) => (
                  <span key={i154} className="n">
                    {h?.l}
                    <small>{h?.s}</small>
                  </span>
                ))}
              </div>{' '}
              {(groups ?? []).map((g, i155) => (
                <Fragment key={i155}>
                  {g?.show ? (
                    <div className="vx-r g" style={{ gridTemplateColumns: gc }}>
                      <span>
                        {g?.name}
                        <small>{g?.sub}</small>
                      </span>
                      {(g?.c ?? []).map((c, i156) => (
                        <span key={i156} className={`n ${c?.cls ?? ''}`}>
                          {c?.v}
                        </span>
                      ))}
                    </div>
                  ) : null}{' '}
                  {(g?.rows ?? []).map((r, i157) => (
                    <Fragment key={i157}>
                      <button
                        className={`vx-r ${r?.cls ?? ''}`}
                        type="button"
                        aria-expanded={r.open}
                        onClick={r?.toggle}
                        style={{ gridTemplateColumns: gc }}
                      >
                        <span className="vx-nm">
                          <svg className="vx-cv" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M8 5l5 5-5 5" />
                          </svg>
                          <span>
                            {r?.name}
                            <small>{r?.sub}</small>
                          </span>
                        </span>
                        {(r?.c ?? []).map((c, i158) => (
                          <span key={i158} className={`n ${c?.cls ?? ''}`}>
                            {c?.v}
                          </span>
                        ))}
                      </button>{' '}
                      {r?.open ? (
                        <div className="vx-det">
                          <div className="vx-lbl">{r?.detLbl}</div>{' '}
                          <div className="vx-g" style={{ maxWidth: '900px' }}>
                            <div
                              className="vx-r h"
                              style={{
                                gridTemplateColumns:
                                  'minmax(200px,2fr) repeat(5,minmax(0,1fr))',
                              }}
                            >
                              <span>{r?.detFirst}</span>
                              <span className="n">Valor</span>
                              <span className="n">Parte de la posición</span>
                              <span className="n">Costo</span>
                              <span className="n">No realizado</span>
                              <span className="n">{r?.detR}</span>
                            </div>{' '}
                            {(r?.det ?? []).map((d, i159) => (
                              <div
                                key={i159}
                                className="vx-r"
                                style={{
                                  gridTemplateColumns:
                                    'minmax(200px,2fr) repeat(5,minmax(0,1fr))',
                                }}
                              >
                                <span>
                                  {d?.name}
                                  <small>{d?.sub}</small>
                                </span>
                                <span className="n">{d?.v}</span>
                                <span className="n">{d?.p}</span>
                                <span className="n">{d?.cost}</span>
                                <span className={`n ${d?.uCls ?? ''}`}>{d?.un}</span>
                                <span className={`n ${d?.rCls ?? ''}`}>{d?.r}</span>
                              </div>
                            ))}
                          </div>{' '}
                          <div className="vx-tools">
                            <a className="vx-ib" href={ir.movimientos}>
                              Ver sus movimientos
                            </a>
                            <a className="vx-ib" href={ir.precios}>
                              Ver su precio
                            </a>
                            <a className="vx-ib" href={ir.activos}>
                              Ficha del activo
                            </a>
                          </div>
                        </div>
                      ) : null}
                    </Fragment>
                  ))}
                </Fragment>
              ))}{' '}
              {none ? (
                <div className="vx-none">Ninguna posición coincide con estos filtros.</div>
              ) : null}{' '}
              <div className="vx-r t" style={{ gridTemplateColumns: gc }}>
                <span>
                  Total de la selección<small>{totSub}</small>
                </span>
                {(tot ?? []).map((c, i160) => (
                  <span key={i160} className={`n ${c?.cls ?? ''}`}>
                    {c?.v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>{' '}
      <p className="vx-note">
        Valor de mercado al cierre del {corte}, en la moneda base elegida; el peso chileno y el dólar no se suman. Costo:
        precio medio ponderado de compra. No realizado: valor menos costo. Realizado: resultado de las ventas del período.
        Resultado total: variación de precio más dividendos e intereses del período. Rentabilidad: TWR de la posición en el
        período; la contribución es su aporte en puntos a la rentabilidad del alcance.
      </p>
      </>
      )}
    </>
  )
}
