// Origen: Precios.dc.html (D1 · Datos · precios). Fase 2: motor reescrito sobre precios, seriesPrecio, tiposDeCambio e
// instrumentos de Quillay Patrimonial (src/datos/vistas-precios.ts). La pantalla no calcula; las acciones avisan.
import { Fragment, useEffect, useState } from 'react'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { avisarAccion } from '@/comp/Aviso'
import {
  COLUMNAS,
  FECHA_MAX,
  FECHA_MIN,
  FILAS,
  INSTRUMENTOS_HISTORICO,
  MONEDAS_HISTORICO,
  PARES,
  celdaHistorico,
  comparar,
  consultarHistorico,
  detalle,
  filtrar,
  meta,
  miniatura,
  miniaturaBaja,
  nota,
  notaInsights,
  pastillas,
  tiposClase,
  titular,
  type ClaveHistorico,
  type FiltroEstado,
  type FiltrosHistorico,
  type Serie,
  type VistaPrecios,
} from '@/datos/vistas-precios'
import { numero } from '@/varenne/formato'
import { MenuCuenta, MenuPendientes, ResultadosBusqueda } from './BarraCliente'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Precios.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]
const TAMANOS = [25, 50, 100, 250] as const
const TEXTO_LEYENDA = 'más viejo que la política de su clase'
const TEXTO_DESFASE =
  'El desfase es la edad del precio en días hábiles del calendario del mercado del instrumento; cada clase de activo tiene su política (máximo y arrastre).'
const PIE =
  'Cada instrumento muestra el precio vigente al corte, su fecha de origen y su edad en días hábiles. Todo tiene corte al 30-11-2026. En el detalle de cada instrumento se compara con la cartola del custodio y con una segunda fuente.'

const FILTROS_INICIALES: FiltrosHistorico = {
  serie: 'precios',
  desde: FECHA_MIN,
  hasta: FECHA_MAX,
  instrumento: 'all',
  moneda: 'all',
  par: 'all',
  q: '',
  orden: 'fecha',
  dir: 'desc',
}

export default function Precios() {
  const [vista, setVista] = useState<VistaPrecios>('mine')
  const [filtro, setFiltro] = useState<FiltroEstado>('all')
  const [clase, setClase] = useState('all')
  const [verPastillas, setVerPastillas] = useState(true)
  const [marcadas, setMarcadas] = useState<readonly string[]>([])
  const [abierto, setAbierto] = useState<string | null>(null)
  const [ampliado, setAmpliado] = useState(false)
  const [comparando, setComparando] = useState(false)
  const [resaltada, setResaltada] = useState<string | null>(null)
  const [hist, setHist] = useState<FiltrosHistorico>(FILTROS_INICIALES)
  const [tam, setTam] = useState<number>(50)
  const [pagina, setPagina] = useState(1)

  const cierraTodo = () => {
    setAbierto(null)
    setComparando(false)
    setAmpliado(false)
    setResaltada(null)
  }
  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cierraTodo()
    }
    window.addEventListener('keydown', alTecla)
    return () => window.removeEventListener('keydown', alTecla)
  }, [])

  const esHist = vista === 'hist'
  const filas = filtrar(filtro, clase)
  const nMarcadas = marcadas.length
  const marcadasVisibles = filas.filter((f) => marcadas.includes(f.id)).length
  const todasMarcadas = filas.length > 0 && marcadasVisibles === filas.length
  const estadoTodas = todasMarcadas ? 'true' : marcadasVisibles > 0 ? 'mixed' : 'false'
  const alternar = (id: string) => setMarcadas((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  const alternarTodas = () =>
    setMarcadas((xs) => (todasMarcadas ? xs.filter((x) => !filas.some((f) => f.id === x)) : [...new Set([...xs, ...filas.map((f) => f.id)])]))
  const cambiaVista = (v: VistaPrecios) => {
    setVista(v)
    setFiltro('all')
    cierraTodo()
  }
  const det = abierto ? detalle(abierto) : null
  const cmp = comparando ? comparar(marcadas) : null

  // histórico
  const registros = esHist ? consultarHistorico(hist) : []
  const total = registros.length
  const paginas = Math.max(1, Math.ceil(total / tam))
  const pag = Math.min(pagina, paginas)
  const i0 = (pag - 1) * tam
  const visibles = registros.slice(i0, i0 + tam)
  const cols = COLUMNAS[hist.serie]
  const ajustaHist = (cambio: Partial<FiltrosHistorico>) => {
    setHist((h) => ({ ...h, ...cambio }))
    setPagina(1)
  }
  const ordenaPor = (k: ClaveHistorico, num: boolean) =>
    hist.orden === k
      ? ajustaHist({ dir: hist.dir === 'desc' ? 'asc' : 'desc' })
      : ajustaHist({ orden: k, dir: num || k === 'fecha' ? 'desc' : 'asc' })
  const hayFiltros =
    hist.desde !== FECHA_MIN || hist.hasta !== FECHA_MAX || hist.instrumento !== 'all' || hist.moneda !== 'all' || hist.par !== 'all' || hist.q !== ''
  const limpiaHist = () => {
    setHist((h) => ({ ...FILTROS_INICIALES, serie: h.serie, orden: h.orden, dir: h.dir }))
    setPagina(1)
  }
  const unidad = hist.serie === 'precios' ? ['precio', 'precios'] : ['tipo de cambio', 'tipos de cambio']
  const rotuloOrden = (() => {
    const c = cols.find((x) => x.k === hist.orden)
    if (hist.orden === 'fecha') return hist.dir === 'desc' ? 'del más nuevo al más antiguo' : 'del más antiguo al más nuevo'
    return `ordenado por ${(c?.label ?? '').toLowerCase()}${c?.num ? (hist.dir === 'desc' ? ', de mayor a menor' : ', de menor a mayor') : hist.dir === 'desc' ? ', de la Z a la A' : ', de la A a la Z'}`
  })()
  const tituloHist = hist.serie === 'precios' ? 'Histórico de precios' : 'Histórico de tipos de cambio'

  const mensajeVacio = (
    <div className="pr-empty">
      Ningún instrumento coincide con estos filtros.
      <br />
      <button
        className="btn btn-secondary"
        type="button"
        onClick={() => {
          setFiltro('all')
          setClase('all')
        }}
      >
        Quitar filtros
      </button>
    </div>
  )
  const cabeceraCasilla = (
    <button className="pr-cb" type="button" role="checkbox" aria-checked={estadoTodas} aria-label="Seleccionar todo lo visible" onClick={alternarTodas}>
      <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 6.5l2.5 2.5L10 3.5" />
      </svg>
      <svg className="mx" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M3 6h6" />
      </svg>
    </button>
  )

  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
        <div className="gbar">
          <div className="gb-l">
            <MenuCliente />
          </div>
          <MigasCliente />
          <i className="gsp" />
          <div className="gb-r gx-keep">
            <div className="gi gask">
              <a
                className="gdp gask-b"
                href="/cliente/home"
                aria-label="Ask varenne: pregúntale a varenne"
              >
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
                  <circle className="d" cx="10" cy="8.5" r="1.1" />
                </svg>
                <span>Ask varenne</span>
              </a>
            </div>
            <div className="gi gs">
              <label className="gl" htmlFor="gq" aria-label="Buscar">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" />
                  <path d="M13 13l4 4" />
                </svg>
              </label>
              <input
                id="gq"
                className="gq"
                type="search"
                placeholder="Buscar cliente, cuenta, activo o movimiento"
                autoComplete="off"
                aria-label="Buscar cliente, cuenta, activo o movimiento"
              />
              <kbd className="gk">esc</kbd>
              <div className="gp gp-R">
                <span className="gp-h">
                  <i className="gp-p" style={{ '--tn': 'var(--p-d-4)' }}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="9" cy="9" r="5" />
                      <path d="M13 13l4 4" />
                    </svg>
                  </i>
                  <b>Buscar</b>
                  <em>⌘ K</em>
                </span>
                <span className="gp-d">
                  Escribe un cliente, una cuenta, un activo o un movimiento. Toca el ícono y empieza
                  a teclear.
                </span>
              </div>
              <div className="gres" role="listbox" aria-label="Resultados">
                <PaletaPantallas />
                <ResultadosBusqueda />
              </div>
            </div>
            <div className="gi gmore">
              <button
                className="gl"
                type="button"
                data-vk-more="1"
                aria-haspopup="true"
                aria-expanded="false"
                aria-controls="gmo"
                aria-label="Más controles"
                title="Más"
              >
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="5" cy="10" r="1.2" />
                  <circle cx="10" cy="10" r="1.2" />
                  <circle cx="15" cy="10" r="1.2" />
                </svg>
              </button>
            </div>
            <div className="gmo" id="gmo" role="group" aria-label="Más controles">
              <div className="gun" data-vk-un-host="1" />
              <div className="gi gdt" data-vk-fb-host="1" data-vk-fb-skip="cli por cus ccy" />
              <div className="gi gnt" data-vk-notes-host="1" />
              <div className="gi gxp">
                <button
                  className="gl"
                  type="button"
                  data-vk-pgx="1"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Exportar esta pantalla"
                  title="Exportar"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 3.5v9M6.5 9l3.5 3.5L13.5 9M4 15.5h12" />
                  </svg>
                </button>
              </div>
              <div className="gi gwd">
                <button
                  className="gl"
                  type="button"
                  data-vk-wide-t="1"
                  aria-pressed="false"
                  aria-label="Pantalla completa (E)"
                  title="Pantalla completa"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                  </svg>
                </button>
              </div>
              <MenuPendientes />
            </div>
            <MenuCuenta />
          </div>
        </div>{' '}        <div className={`pg ${nMarcadas > 0 && !esHist ? 'pr-bar-pad' : ''}`}>
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>{titular(vista)}</h1> <div className="pg-meta">{meta()}</div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="seg" role="group" aria-label="Vista">
                <button type="button" aria-pressed={vista === 'mine'} onClick={() => cambiaVista('mine')}>
                  Mis precios
                </button>
                <button type="button" aria-pressed={vista === 'ins'} onClick={() => cambiaVista('ins')}>
                  Insights
                </button>
                <button type="button" aria-pressed={esHist} onClick={() => cambiaVista('hist')}>
                  Histórico
                </button>
              </div>{' '}
              {!esHist ? (
                <button className="btn btn-ghost" type="button" onClick={() => setVerPastillas((v) => !v)}>
                  {verPastillas ? 'Ocultar indicadores' : 'Mostrar indicadores'}
                </button>
              ) : null}
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
          {!esHist ? <div className="pr-note">{nota()}</div> : null}{' '}
          {!esHist && verPastillas ? (
            <div className="pr-pills">
              {pastillas().map((p) => (
                <button key={p.clave} className="pr-pill" type="button" aria-pressed={filtro === p.clave} onClick={() => setFiltro((f) => (f === p.clave ? 'all' : p.clave))}>
                  <b>
                    <i className={`sq ${p.sq}`} />
                    {p.titulo}
                  </b>
                  <span className="s">{p.detalle}</span>
                </button>
              ))}
            </div>
          ) : null}{' '}
          {!esHist ? (
            <>
              <div className="pr-types" role="group" aria-label="Clase de activo">
                {tiposClase().map((t) => (
                  <button key={t.clave} className="pr-ty" type="button" aria-pressed={clase === t.clave} onClick={() => setClase(t.clave)}>
                    {t.nombre}
                    <i>{t.n}</i>
                  </button>
                ))}
              </div>{' '}
              <div className="pr-lgbar">
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div className="lg" aria-label="Leyenda de colores">
                    <span>
                      <i className="sq stale" />
                      <b style={{ fontWeight: '500', color: 'var(--fg)' }}>Amarillo</b>
                      {' = precio fuera de política ('}
                      {TEXTO_LEYENDA})
                    </span>{' '}
                    <span>
                      <i className="sq ok" />
                      Al día
                    </span>{' '}
                    <span>
                      <i className="sq pend" />
                      Sin testigo o sin precio
                    </span>{' '}
                    <span>
                      <i className="sq dif" />
                      Incoherente (supera la tolerancia)
                    </span>
                  </div>{' '}
                  <span className="mini">{TEXTO_DESFASE}</span>
                </div>
              </div>
            </>
          ) : null}{' '}
          {vista === 'mine' ? (
            <div className="vk-w" data-vk-w="pr-d">
              <div className="vk-tt" data-vk-for="pr-d" />
              <div
                className="pr-tb pr-d"
                role="table"
                aria-label="Precios por instrumento al corte"
                data-vk="pr-d"
                data-vk-name="Precios por instrumento"
                data-vk-h=".pr-h"
                data-vk-r=".pr-r"
                data-vk-sel="1"
              >
                <div className="pr-h">
                  {cabeceraCasilla}
                  <span>Instrumento</span>
                  <span>Fuente</span>
                  <span className="n">Precio</span>
                  <span>Precio al</span>
                  <span className="n">Desfase</span>
                  <span className="n">Máx. / arrastre</span>
                  <span className="n">Tolerancia</span>
                  <span className="n">Var. mes</span>
                  <span>Estado</span>
                  <span className="n">Carteras</span>
                </div>{' '}
                {filas.map((r) => {
                  const marcada = marcadas.includes(r.id)
                  return (
                    <div key={r.id} className={`pr-r ${r.grupo === 'stale' ? 'stale' : ''}`} aria-selected={marcada}>
                      <button className="pr-cb" type="button" role="checkbox" aria-checked={marcada} aria-label={`Seleccionar ${r.nombre}`} onClick={() => alternar(r.id)}>
                        <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M2 6.5l2.5 2.5L10 3.5" />
                        </svg>
                      </button>{' '}
                      <button className="pr-nm" type="button" onClick={() => setAbierto(r.id)}>
                        {r.nombre}
                        <span className="sub">{r.ids}</span>
                      </button>{' '}
                      <span>{r.fuente}</span>
                      <span className="n">
                        {r.precio}
                        <span className="sub">{r.moneda}</span>
                      </span>
                      <span>
                        {r.fechaPrecio}
                        <span className="sub">{r.nota}</span>
                      </span>
                      <span className={`n ${r.edadClase}`}>{r.edad}</span>
                      <span className="n">{r.politica}</span>
                      <span className="n">{r.tolerancia}</span>
                      <span className={`n ${r.variacionClase}`}>{r.variacion}</span>{' '}
                      <span>
                        <span className={`chip ${r.chip}`} title={r.estadoTitulo}>
                          {r.estado}
                        </span>
                      </span>
                      <span className="n">{r.carteras}</span>
                    </div>
                  )
                })}{' '}
                {filas.length === 0 ? mensajeVacio : null}
              </div>
            </div>
          ) : null}{' '}
          {vista === 'ins' ? (
            <>
              <div className="vk-w" data-vk-w="pr-i">
                <div className="vk-tt" data-vk-for="pr-i" />
                <div
                  className="pr-tb pr-i"
                  role="table"
                  aria-label="Insights de precios, cierres mensuales"
                  data-vk="pr-i"
                  data-vk-name="Insights de precios"
                  data-vk-h=".pr-h"
                  data-vk-r=".pr-r"
                  data-vk-sel="1"
                >
                  <div className="pr-h">
                    {cabeceraCasilla}
                    <span>Instrumento</span>
                    <span>Últimos 12 cierres</span>
                    <span className="n">Var. mes</span>
                    <span className="n">Desfase</span>
                    <span className="n">Máx. / arrastre</span>
                    <span className="n">Tolerancia</span>
                    <span>Ajuste propuesto</span>
                    <span className="n">Fuentes</span>
                    <span>Estado</span>
                  </div>{' '}
                  {filas.map((r) => {
                    const marcada = marcadas.includes(r.id)
                    return (
                      <div key={r.id} className={`pr-r ${r.grupo === 'stale' ? 'stale' : ''}`} aria-selected={marcada}>
                        <button className="pr-cb" type="button" role="checkbox" aria-checked={marcada} aria-label={`Seleccionar ${r.nombre}`} onClick={() => alternar(r.id)}>
                          <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M2 6.5l2.5 2.5L10 3.5" />
                          </svg>
                        </button>{' '}
                        <button className="pr-nm" type="button" onClick={() => setAbierto(r.id)}>
                          {r.nombre}
                          <span className="sub">
                            {r.ids}
                            {' · '}
                            {r.fuente}
                          </span>
                        </button>{' '}
                        <svg className={`pr-spk ${miniaturaBaja(r.id) ? 'neg' : ''}`} viewBox="0 0 90 24" aria-hidden="true">
                          <path d={miniatura(r.id)} />
                        </svg>{' '}
                        <span className={`n ${r.variacionClase}`}>{r.variacion}</span>
                        <span className={`n ${r.edadClase}`}>{r.edad}</span>
                        <span className="n">{r.politica}</span>
                        <span className="n">{r.tolerancia}</span>
                        <span>
                          {r.ajusteTipo}
                          <span className="sub">{r.ajusteEstado}</span>
                        </span>
                        <span className="n">{r.fuentes}</span>{' '}
                        <span>
                          <span className={`chip ${r.chip}`} title={r.estadoTitulo}>
                            {r.estado}
                          </span>
                        </span>
                      </div>
                    )
                  })}{' '}
                  {filas.length === 0 ? mensajeVacio : null}
                </div>
              </div>{' '}
              <div className="lg" aria-label="Notas de los insights">
                <span>{notaInsights()}</span>
              </div>
            </>
          ) : null}{' '}
          {esHist ? (
            <section className="hx" aria-label={tituloHist}>
              <div className="hx-top">
                <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                  <h2>{tituloHist}</h2>
                  <p>
                    {hist.serie === 'precios'
                      ? 'Precio al cierre de cada mes, en la moneda del instrumento.'
                      : 'Dólar observado y UF al cierre de cada mes.'}
                  </p>
                </div>{' '}
                <div className="hx-acts">
                  {hayFiltros ? (
                    <button className="btn btn-ghost" type="button" onClick={limpiaHist}>
                      Quitar filtros
                    </button>
                  ) : null}
                  <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                    Exportar
                  </button>
                </div>
              </div>{' '}
              <div className="hx-fb" role="group" aria-label="Filtros del histórico">
                <label className="hx-f">
                  <span>Datos</span>
                  <select
                    className="input"
                    value={hist.serie}
                    onChange={(e) => {
                      setHist({ ...FILTROS_INICIALES, serie: e.target.value as Serie })
                      setPagina(1)
                    }}
                  >
                    <option value="precios">Precios de instrumentos</option>
                    <option value="cambio">Tipos de cambio</option>
                  </select>
                </label>
                <label className="hx-f">
                  <span>Desde</span>
                  <input className="input" type="date" value={hist.desde} min={FECHA_MIN} max={FECHA_MAX} onChange={(e) => ajustaHist({ desde: e.target.value || FECHA_MIN })} />
                </label>
                <label className="hx-f">
                  <span>Hasta</span>
                  <input className="input" type="date" value={hist.hasta} min={FECHA_MIN} max={FECHA_MAX} onChange={(e) => ajustaHist({ hasta: e.target.value || FECHA_MAX })} />
                </label>
                {hist.serie === 'precios' ? (
                  <>
                    <label className="hx-f">
                      <span>Instrumento</span>
                      <select className="input" value={hist.instrumento} onChange={(e) => ajustaHist({ instrumento: e.target.value })}>
                        <option value="all">Todos</option>
                        {INSTRUMENTOS_HISTORICO.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="hx-f">
                      <span>Moneda</span>
                      <select className="input" value={hist.moneda} onChange={(e) => ajustaHist({ moneda: e.target.value })}>
                        <option value="all">Todas</option>
                        {MONEDAS_HISTORICO.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : (
                  <label className="hx-f">
                    <span>Par</span>
                    <select className="input" value={hist.par} onChange={(e) => ajustaHist({ par: e.target.value })}>
                      <option value="all">Todos</option>
                      {PARES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="hx-f hx-q">
                  <span>Buscar</span>
                  <input
                    className="input"
                    type="search"
                    value={hist.q}
                    placeholder={hist.serie === 'precios' ? 'Instrumento, ISIN o nemotécnico' : 'Par o fuente'}
                    onChange={(e) => ajustaHist({ q: e.target.value })}
                  />
                </label>
              </div>{' '}
              <div className="hx-sum" role="status">
                <b>
                  {numero(String(total))} {total === 1 ? unidad[0] : unidad[1]}
                </b>
                <span>{rotuloOrden}</span>
                <span className="hx-tip">Clic en el título de una columna para ordenar; otro clic invierte el orden.</span>
              </div>{' '}
              <div className="hx-box">
                <div className="vk-w" data-vk-w="ux-precios-1">
                  <div className="vk-tt" data-vk-for="ux-precios-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label={tituloHist}
                    data-vk="ux-precios-1"
                    data-vk-name={tituloHist}
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {cols.map((c) => {
                        const activa = hist.orden === c.k
                        return (
                          <div key={c.k} className={`hx-c ${c.w}${c.num ? ' n' : ''}`} role="columnheader" aria-sort={activa ? (hist.dir === 'desc' ? 'descending' : 'ascending') : 'none'}>
                            <button className="hx-sb" type="button" title={activa ? 'Invertir el orden' : `Ordenar por ${c.label.toLowerCase()}`} onClick={() => ordenaPor(c.k, !!c.num)}>
                              {c.label}
                              <i className="hx-ar" aria-hidden="true">
                                {activa ? (hist.dir === 'desc' ? '↓' : '↑') : ''}
                              </i>
                            </button>
                          </div>
                        )
                      })}
                    </div>{' '}
                    {visibles.map((r, i) => (
                      <div key={`${r.refId}-${r.fecha}-${i}`} className="hx-r" role="row">
                        {cols.map((c) => {
                          const x = celdaHistorico(r, c.k)
                          return (
                            <div key={c.k} className={`hx-c ${c.w}${c.num ? ' n' : ''}`} role="cell">
                              <span className="hx-v">{x.t === '' ? '—' : x.t}</span>
                              {x.s ? <span className="hx-sub">{x.s}</span> : null}
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>{' '}
                {total === 0 ? (
                  <div className="hx-empty">
                    <span>Ningún registro coincide con estos filtros.</span>
                    <button className="btn btn-secondary" type="button" onClick={limpiaHist}>
                      Quitar filtros
                    </button>
                  </div>
                ) : null}
              </div>{' '}
              <div className="hx-pg">
                <label>
                  Filas
                  <select
                    className="input"
                    aria-label="Filas por página"
                    value={tam}
                    onChange={(e) => {
                      setTam(Number(e.target.value))
                      setPagina(1)
                    }}
                  >
                    {TAMANOS.map((z) => (
                      <option key={z} value={z}>
                        {z} por página
                      </option>
                    ))}
                  </select>
                </label>{' '}
                <span>
                  {total ? `${numero(String(i0 + 1))}–${numero(String(Math.min(total, i0 + tam)))} de ${numero(String(total))}` : '0 de 0'}
                  {' · '}
                  {`página ${pag} de ${numero(String(paginas))}`}
                </span>{' '}
                <div className="hx-nav">
                  <button className="btn btn-secondary" type="button" disabled={pag <= 1} onClick={() => setPagina(1)}>
                    Primera
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={pag <= 1} onClick={() => setPagina(pag - 1)}>
                    Anterior
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={pag >= paginas} onClick={() => setPagina(pag + 1)}>
                    Siguiente
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={pag >= paginas} onClick={() => setPagina(paginas)}>
                    Última
                  </button>
                </div>
              </div>
            </section>
          ) : null}{' '}
          {!esHist ? (
            <p className="mini" style={{ margin: '0', maxWidth: '980px' }}>
              {PIE}
            </p>
          ) : null}
        </div>{' '}
        {nMarcadas > 0 && !esHist ? (
          <div className="pr-selbar" role="region" aria-label="Acciones sobre la selección">
            <span className="t">
              <b>{nMarcadas}</b> {nMarcadas === 1 ? 'instrumento seleccionado' : 'instrumentos seleccionados'}
            </span>{' '}
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setAbierto(null)
                setComparando(true)
              }}
            >
              Comparar
            </button>{' '}
            <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
              Exportar
            </button>{' '}
            <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
              Pedir ticket a varenne
            </button>{' '}
            <button className="btn btn-ghost" type="button" onClick={() => setMarcadas([])}>
              Quitar selección
            </button>
          </div>
        ) : null}{' '}
        {det ? (
          <>
            <div className="dv" onClick={cierraTodo} />{' '}
            <aside className={`dr ${ampliado ? 'full' : ''}`} aria-label="Historial de precio">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className="tag">{det.fila.ids}</span>
                    <span className={`chip ${det.fila.chip}`}>{det.fila.estado}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="icon-btn" type="button" aria-label="Ampliar o restaurar" onClick={() => setAmpliado((v) => !v)}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                      </svg>
                    </button>
                    <button className="icon-btn" type="button" aria-label="Cerrar" onClick={cierraTodo}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{det.fila.nombre}</h3> <span className="pg-meta">{det.linea}</span>{' '}
                <div className="dr-acts">
                  <a className="btn btn-secondary" href="/cliente/activos">
                    Abrir la ficha del activo
                  </a>
                  <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                    Pedir precio al proveedor
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={avisarAccion}>
                    Pedir ticket a varenne
                  </button>
                </div>
              </div>{' '}
              <div className="dr-body">
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                    <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                      {det.fila.precio} {det.fila.moneda} al {det.fila.fechaPrecio}
                    </b>
                    <span className="pg-meta">{det.graficoSub}</span>
                  </div>{' '}
                  {det.grafico ? (
                    <svg className="pr-ch" viewBox="0 0 760 210" role="img" aria-label="Precio al cierre de cada mes" style={{ width: '100%', height: 'auto' }}>
                      {det.grafico.grid.map((g) => (
                        <Fragment key={g.y}>
                          <line className="grid" x1="56" y1={g.y} x2="750" y2={g.y} />
                          <text className="yv" x="50" y={g.ty}>
                            {g.l}
                          </text>
                        </Fragment>
                      ))}
                      <path className="area" d={det.grafico.area} />
                      <path className="focus" d={det.grafico.trazo} />
                      {det.grafico.puntos.map((d, k) => (
                        <circle key={k} className="dot" cx={d.x} cy={d.y} r="2.4" />
                      ))}
                      <text x="58" y="201">
                        {det.grafico.x0}
                      </text>
                      <text x="750" y="201" textAnchor="end">
                        {det.grafico.x1}
                      </text>
                    </svg>
                  ) : (
                    <span className="pg-meta">Aún no hay cierres mensuales de este instrumento.</span>
                  )}
                </div>{' '}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      Lo que se observó al corte
                    </span>{' '}
                    <div className="pr-kv">
                      <span>Regla de la firma · {det.fila.fuente}</span>
                      <span className="v">
                        {det.fila.precio} {det.fila.moneda}
                      </span>
                      {det.observacion.map((o) => (
                        <Fragment key={o.k}>
                          <span>{o.k}</span>
                          <span className="v">{o.v}</span>
                        </Fragment>
                      ))}
                    </div>{' '}
                    <p style={{ margin: '0', font: '400 13px/1.5 var(--font-sans)', color: 'var(--fg-body)' }}>{det.nota}</p>
                  </div>{' '}
                  <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      Últimos cierres mensuales
                    </span>{' '}
                    <div className="pr-kv">
                      {det.recientes.map((h) => (
                        <Fragment key={h.k}>
                          <span>{h.k}</span>
                          <span className="v">{h.v}</span>
                        </Fragment>
                      ))}
                    </div>{' '}
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      Carteras que lo tienen ({det.carteras.length})
                    </span>
                    <div className="pr-chips">
                      {det.carteras.map((c) => (
                        <span key={c} className="tag">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {cmp ? (
          <>
            <div className="dv" onClick={cierraTodo} />{' '}
            <aside className={`dr ${ampliado ? 'full' : ''}`} aria-label="Comparar precios">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className="tag">{cmp.lineas.length} instrumentos</span>
                    <span className="tag">
                      {cmp.x0} a {cmp.x1}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="icon-btn" type="button" aria-label="Ampliar o restaurar" onClick={() => setAmpliado((v) => !v)}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                      </svg>
                    </button>
                    <button className="icon-btn" type="button" aria-label="Cerrar" onClick={cierraTodo}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>Comparar precios</h3>{' '}
                <span className="pg-meta">Cierres mensuales hasta el corte · cada línea va a su propia escala</span>
              </div>{' '}
              <div className="dr-body">
                <div>
                  <svg className="pr-ch" viewBox="0 0 760 310" role="img" aria-label="Cierres mensuales de los instrumentos elegidos" style={{ width: '100%', height: 'auto' }}>
                    <line className="grid" x1="48" y1="30" x2="640" y2="30" />
                    <line className="grid" x1="48" y1="280" x2="640" y2="280" />
                    {cmp.lineas.map((l) => (
                      <path key={l.id} className={`ln ${l.clase}${resaltada ? (resaltada === l.id ? ' foc' : ' dim') : ''}`} d={l.trazo} />
                    ))}
                    {cmp.lineas.map((l) => (
                      <text key={l.id} className={`lt ${l.clase}${resaltada ? (resaltada === l.id ? ' foc' : ' dim') : ''}`} x="648" y={l.y}>
                        {l.nemo}
                      </text>
                    ))}
                    <text x="50" y="302">
                      {cmp.x0}
                    </text>
                    <text x="640" y="302" textAnchor="end">
                      {cmp.x1}
                    </text>
                  </svg>
                </div>{' '}
                <div className="pr-cmp" role="table" aria-label="Resumen de la comparación">
                  <div className="row hd">
                    <span>Instrumento</span>
                    <span className="n">Primer cierre</span>
                    <span className="n">Último cierre</span>
                    <span className="n">Var. mes</span>
                    <span className="n">Desfase</span>
                  </div>{' '}
                  {cmp.lineas.map((r) => (
                    <button key={r.id} className="row" type="button" aria-pressed={resaltada === r.id} onClick={() => setResaltada((x) => (x === r.id ? null : r.id))} title="Clic para resaltar esta línea">
                      <span className="who">
                        <svg className="pr-sw" viewBox="0 0 34 10" aria-hidden="true">
                          <path className={`ln ${r.clase}`} d="M0 5H34" />
                        </svg>
                        <span style={{ minWidth: '0' }}>
                          {r.nombre}
                          <span className="sub">{r.ids}</span>
                        </span>
                      </span>
                      <span className="n">{r.primero}</span>
                      <span className="n">{r.ultimo}</span>
                      <span className={`n ${r.variacionClase}`}>{r.variacion}</span>
                      <span className={`n ${r.edadClase}`}>{r.edad}</span>
                    </button>
                  ))}
                </div>{' '}
                <p className="mini" style={{ margin: '0' }}>
                  Cada línea se dibuja entre su mínimo y su máximo del período: se compara la forma, no el nivel. Los importes de la tabla son los del cierre, cada uno en su moneda. Un clic en una fila resalta su línea.
                </p>{' '}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                    Exportar estos {cmp.lineas.length}
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={avisarAccion}>
                    Pedir ticket a varenne
                  </button>
                </div>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
