// Origen: Movimientos.dc.html (D3 · Datos · movimientos). Fase 2: la pantalla lee Quillay Patrimonial por
// src/datos/vistas-movimientos.ts y Movimientos.datos.ts (netos por día y flujo en cascada, con Decimal). Registrar,
// preguntar, marcar por liquidar, justificar, marcar revisado, recordar y avisar se guardan en la sesión
// (Movimientos.sesion.ts, GESTION_MOVIMIENTOS) con «Deshacer», y las fichas, la lista y el histórico se pintan con el
// estado nuevo. «Exportar» descarga un CSV con lo filtrado (lista y histórico, todas las páginas; src/comp/exportar.ts).
import { useState } from 'react'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { exportarCSV, type Columna } from '@/comp/exportar'
import { GESTION_MOVIMIENTOS, haceCuanto, useAhora, useHistorial, useMapa } from '@/comp/sesion'
import {
  ajustarCon,
  avisarSiNoLlega,
  conteosSesion,
  errorTexto,
  justificar,
  marcarPorLiquidar,
  marcarRevisado,
  preguntar,
  quitarJustificacion,
  recordar,
  registrar,
} from './Movimientos.sesion'
import { Fragment } from 'react'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import { fecha } from '@/varenne/formato'
import { CORTE } from '@/datos/vistas'
import { hashCorto, proximos30, textoUmbrales } from '@/datos/operacion'
import { montoAbsoluto, netoDeFilas, resumenTipos, vistaCascada } from './Movimientos.datos'
import {
  MESES,
  MES_INICIAL,
  PARAMS_HIST,
  TIPOS,
  TODAS,
  TODOS,
  agruparPorDia,
  clientes,
  cuentasDe,
  detalleMov,
  filtrarLista,
  vistaHistorico,
  vistaLista,
  type CeldaHist,
  type ClaveEstado,
  type ColumnaHist,
  type FilaMov,
  type ParamsHist,
} from '@/datos/vistas-movimientos'
import type { TipoMovimiento } from '@/varenne/tipos'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Movimientos.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]
type Vista = 'lista' | 'flujo' | 'hist'
type FiltroFicha = ClaveEstado | 'all' | 'big'
type Formulario = { modo: 'cliente' | 'custodio' | 'justificar'; texto: string; error: string | null }
const TODOS_LOS_TIPOS: readonly TipoMovimiento[] = TIPOS.map((t) => t.clave)

export default function Movimientos() {
  const [vista, setVista] = useState<Vista>('lista')
  const [pills, setPills] = useState(true)
  const [mes, setMes] = useState(MES_INICIAL)
  const [familia, setFamilia] = useState(TODOS)
  const [cuenta, setCuenta] = useState(TODAS)
  const [estado, setEstado] = useState<FiltroFicha>('all')
  const [tipos, setTipos] = useState<ReadonlySet<TipoMovimiento>>(new Set(TODOS_LOS_TIPOS))
  const [sel, setSel] = useState<string | null>(null)
  const [registrarComo, setRegistrarComo] = useState('')
  const [hist, setHist] = useState<ParamsHist>(PARAMS_HIST)
  const [form, setForm] = useState<Formulario | null>(null)
  // Lo hecho en la sesión (clave compartida) va encima de los datos: fichas, lista, detalle e histórico lo ven.
  const gestiones = useMapa(GESTION_MOVIMIENTOS)
  const ajuste = ajustarCon(gestiones)
  const ahora = useAhora()
  const actividad = useHistorial(GESTION_MOVIMIENTOS.clave, sel ?? '')
  const filtro = { mes, familiaId: familia, cuentaId: cuenta }
  const lista = vistaLista(filtro, ajuste)
  const porPeriodo = lista.filas
  const grandes = porPeriodo.filter((r) => r.grande)
  const sinClasificar = porPeriodo.filter((r) => r.clave === 'uncl')
  const filas = estado === 'big' ? filtrarLista(grandes, 'all', tipos) : filtrarLista(porPeriodo, estado, tipos)
  const grupos = agruparPorDia(filas)
  const flujo = vistaCascada(filtro)
  const h = vistaHistorico(hist, ajuste)
  const det = sel === null || vista !== 'lista' ? null : detalleMov(sel, ajuste)
  const g = sel === null ? undefined : gestiones[sel]
  const marcas = conteosSesion(gestiones, porPeriodo.map((r) => r.id))
  const justificadosAbiertos = conteosSesion(gestiones, porPeriodo.filter((r) => r.clave === 'open').map((r) => r.id)).justificados
  const filaSel = sel === null ? undefined : porPeriodo.find((r) => r.id === sel)
  const esHist = vista === 'hist'
  const f = lista.fichas
  const setH = (p: Partial<ParamsHist>) => setHist((x) => ({ ...x, ...p }))
  // Exporta el histórico con sus filtros y su orden, todas las páginas, con las celdas tal como se ven.
  const exportarHistorico = () => {
    const todo = vistaHistorico({ ...hist, pagina: 1, tamano: Number.MAX_SAFE_INTEGER }, ajuste)
    const columnas = todo.columnas.map(
      (c, i): Columna<readonly CeldaHist[]> => ({
        titulo: c.label,
        valor: (fila) => {
          const x = fila[i]
          if (!x) return ''
          const t = x.t === '—' ? '' : x.t
          return x.s ? `${t} · ${x.s}` : t
        },
      }),
    )
    exportarCSV('Histórico de movimientos', columnas, todo.filas)
  }
  // Exporta la lista tal como se ve: período, cliente, cuenta, ficha y tipos elegidos, con el estado de la sesión.
  const exportarLista = () => {
    const columnas: Columna<FilaMov>[] = [
      { titulo: 'Fecha', valor: (r) => r.fecha },
      { titulo: 'Custodio', valor: (r) => r.custodio },
      { titulo: 'Cuenta', valor: (r) => r.cuenta },
      { titulo: 'Cartera · cliente', valor: (r) => r.cliente },
      { titulo: 'Tipo', valor: (r) => r.tipoRotulo },
      { titulo: 'Instrumento', valor: (r) => r.instrumento },
      { titulo: 'Identificador', valor: (r) => r.instSub },
      { titulo: 'Cantidad', valor: (r) => (r.cantidad === '—' ? '' : r.cantidad) },
      { titulo: 'Monto', valor: (r) => r.monto },
      { titulo: 'Moneda', valor: (r) => r.moneda },
      { titulo: 'Estado', valor: (r) => r.rotuloEstado },
      { titulo: 'Grande', valor: (r) => (r.grande ? 'Sí' : '') },
      { titulo: 'Revisado', valor: (r) => (gestiones[r.id]?.revisado ? 'Sí' : '') },
      { titulo: 'Justificación', valor: (r) => gestiones[r.id]?.justificacion?.texto ?? '' },
    ]
    exportarCSV(`Movimientos de ${MESES.find((m) => m.id === mes)?.nombre ?? mes}`, columnas, filas)
  }
  const todosLosTiposOn = tipos.size === TODOS_LOS_TIPOS.length
  const hayFiltrosLista = estado !== 'all' || !todosLosTiposOn
  const quitarFiltros = () => {
    setEstado('all')
    setTipos(new Set(TODOS_LOS_TIPOS))
  }
  const alternarTipo = (t: TipoMovimiento) => {
    if (todosLosTiposOn) return setTipos(new Set([t]))
    const sig = new Set(tipos)
    if (sig.has(t)) sig.delete(t)
    else sig.add(t)
    setTipos(sig.size === 0 ? new Set(TODOS_LOS_TIPOS) : sig)
  }
  const elegirFicha = (e: FiltroFicha) => {
    setEstado(estado === e && vista === 'lista' ? 'all' : e)
    setVista('lista')
    setSel(null)
  }
  const elegirFila = (id: string) => {
    const r = porPeriodo.find((x) => x.id === id)
    // «Registrar como» parte de lo que propone varenne (HTML: cls = m.proposal).
    const prop = r?.tipoSub.replace('varenne propone: ', '').toLowerCase() ?? ''
    setRegistrarComo(TIPOS.find((t) => t.clave !== 'sin_clasificar' && prop.startsWith(t.nombre.toLowerCase()))?.nombre ?? '')
    setSel(sel === id ? null : id)
    setForm(null)
  }
  const cerrar = () => {
    setSel(null)
    setForm(null)
  }
  const nombreMov = filaSel?.instrumento ?? sel ?? ''
  const enviarForm = () => {
    if (!form || sel === null) return
    const error = errorTexto(form.texto, form.modo === 'justificar' ? 'justificación' : 'pregunta')
    if (error) return setForm({ ...form, error })
    if (form.modo === 'justificar') {
      justificar(sel, nombreMov, form.texto)
      setForm(null)
    } else {
      preguntar(sel, nombreMov, form.modo, form.texto)
      cerrar()
    }
  }
  const cambiarFamilia = (v: string) => {
    setFamilia(v)
    if (!cuentasDe(v).some((c) => c.v === cuenta)) setCuenta(TODAS)
    setSel(null)
  }
  const ordenar = (k: ColumnaHist) =>
    setHist((x) => (x.orden === k ? { ...x, dir: x.dir === 'desc' ? 'asc' : 'desc', pagina: 1 } : { ...x, orden: k, dir: k === 'cuenta' || k === 'tipo' || k === 'instrumento' || k === 'moneda' || k === 'custodio' || k === 'estado' ? 'asc' : 'desc', pagina: 1 }))
  const titular = esHist ? h.titular : lista.titular
  const meta = esHist ? h.meta : lista.meta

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
        </div>{' '}

        <div className="pg">
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>{titular}</h1> <div className="pg-meta">{meta}</div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="seg" role="group" aria-label="Vista">
                <button type="button" aria-pressed={vista === 'lista'} onClick={() => setVista('lista')}>
                  Lista
                </button>
                <button
                  type="button"
                  aria-pressed={vista === 'flujo'}
                  onClick={() => {
                    setVista('flujo')
                    setSel(null)
                  }}
                >
                  Flujo de caja
                </button>
                <button
                  type="button"
                  aria-pressed={esHist}
                  onClick={() => {
                    setVista('hist')
                    setSel(null)
                  }}
                >
                  Histórico
                </button>
              </div>{' '}
              {!esHist ? (
                <>
                  <select className="mv-sel" aria-label="Período" value={mes} onChange={(e) => setMes(e.target.value)}>
                    {MESES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>
                  <select className="mv-sel" aria-label="Cliente" value={familia} onChange={(e) => cambiarFamilia(e.target.value)}>
                    {clientes().map((c) => (
                      <option key={c.v} value={c.v}>
                        {c.n}
                      </option>
                    ))}
                  </select>
                  <select
                    className="mv-sel"
                    aria-label="Cuenta"
                    value={cuenta}
                    onChange={(e) => {
                      setCuenta(e.target.value)
                      setSel(null)
                    }}
                  >
                    {cuentasDe(familia).map((c) => (
                      <option key={c.v} value={c.v}>
                        {c.n}
                      </option>
                    ))}
                  </select>
                  <button className="btn btn-ghost" type="button" onClick={() => setPills(!pills)}>
                    {pills ? 'Ocultar indicadores' : 'Mostrar indicadores'}
                  </button>
                  {vista === 'lista' ? (
                    <button className="btn btn-secondary" type="button" disabled={filas.length === 0} onClick={exportarLista}>
                      Exportar
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt cli por dt" />{' '}
          {pills && !esHist ? (
            <div className="mv-tiles">
              <button
                className="mv-tile"
                type="button"
                aria-pressed={estado === 'all'}
                onClick={() => {
                  setEstado('all')
                  setVista('lista')
                  setSel(null)
                }}
              >
                <b>
                  <i className="sq ok" />
                  {f.todos.t}
                </b>
                <span className="s">
                  {resumenTipos(porPeriodo)}
                  {marcas.revisados ? ` · ${marcas.revisados} ${marcas.revisados === 1 ? 'revisado' : 'revisados'} por ti` : ''}
                </span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={estado === 'uncl'} onClick={() => elegirFicha('uncl')}>
                <b>
                  <i className="sq resp" />
                  {f.sinClasificar.t}
                  {sinClasificar.length ? ` · ${montoAbsoluto(sinClasificar)}` : ''}
                </b>
                <span className="s">
                  {marcas.registrados
                    ? `${marcas.registrados} ${marcas.registrados === 1 ? 'registrado' : 'registrados'} por ti en la sesión. `
                    : ''}
                  Se muestran aparte del flujo y de la rentabilidad del período
                </span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={estado === 'q'} onClick={() => elegirFicha('q')}>
                <b>
                  <i className="sq wait" />
                  {f.enPregunta.t}
                </b>
                <span className="s">{f.enPregunta.s}</span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={estado === 'open'} onClick={() => elegirFicha('open')}>
                <b>
                  <i className="sq err" />
                  {f.noCuadra.t}
                </b>
                <span className="s">
                  {f.noCuadra.s}
                  {justificadosAbiertos ? ` ${justificadosAbiertos} con tu justificación.` : ''}
                </span>
              </button>{' '}
              <button className="mv-tile" type="button" aria-pressed={estado === 'big'} onClick={() => elegirFicha('big')}>
                <b>
                  <i className="sq dif" />
                  {grandes.length} sobre el umbral de la firma
                </b>
                <span className="s">Sobre {textoUmbrales()}: firma otra persona. Es informativo.</span>
              </button>
            </div>
          ) : null}{' '}
          {esHist ? (
            <section className="hx" aria-label={h.titulo}>
              <div className="hx-top">
                <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                  <h2>{h.titulo}</h2>
                  <p>{h.sub}</p>
                </div>{' '}
                <div className="hx-acts">
                  {h.hayFiltros ? (
                    <button className="btn btn-ghost" type="button" onClick={() => setHist({ ...PARAMS_HIST, orden: hist.orden, dir: hist.dir, tamano: hist.tamano })}>
                      Quitar filtros
                    </button>
                  ) : null}
                  <button className="btn btn-secondary" type="button" disabled={h.vacio} onClick={exportarHistorico}>
                    Exportar
                  </button>
                </div>
              </div>{' '}
              <div className="hx-fb" role="group" aria-label="Filtros del histórico">
                <label className="hx-f">
                  <span>Desde</span>
                  <input className="input" type="date" value={hist.desde || h.min} min={h.min} max={h.max} onChange={(e) => setH({ desde: e.target.value, pagina: 1 })} />
                </label>
                <label className="hx-f">
                  <span>Hasta</span>
                  <input className="input" type="date" value={hist.hasta || h.max} min={h.min} max={h.max} onChange={(e) => setH({ hasta: e.target.value, pagina: 1 })} />
                </label>{' '}
                {h.selectores.map((s) => (
                  <label key={s.clave} className="hx-f">
                    <span>{s.label}</span>
                    <select
                      className="input"
                      value={s.valor}
                      onChange={(e) => setH(s.clave === 'familia' ? { familia: e.target.value, cuenta: TODAS, pagina: 1 } : { [s.clave]: e.target.value, pagina: 1 })}
                    >
                      {s.opciones.map((o) => (
                        <option key={o.v} value={o.v}>
                          {o.n}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}{' '}
                <label className="hx-f hx-q">
                  <span>Buscar</span>
                  <input className="input" type="search" value={hist.q} placeholder="Instrumento, ISIN, cuenta o cliente" onChange={(e) => setH({ q: e.target.value, pagina: 1 })} />
                </label>
              </div>{' '}
              <div className="hx-sum" role="status">
                <b>{h.conteo}</b>
                <span>{h.orden}</span>
                <span className="hx-tip">Clic en el título de una columna para ordenar; otro clic invierte el orden.</span>
              </div>{' '}
              <div className="hx-box">
                <div className="vk-w" data-vk-w="ux-movimientos-1">
                  <div className="vk-tt" data-vk-for="ux-movimientos-1" />
                  <div
                    className="hx-t"
                    role="table"
                    aria-label={h.titulo}
                    data-vk="ux-movimientos-1"
                    data-vk-name={h.titulo}
                    data-vk-h=".hx-hd"
                    data-vk-r=".hx-r:not(.hx-hd)"
                    data-vk-off="sort"
                  >
                    <div className="hx-r hx-hd" role="row">
                      {h.columnas.map((c) => (
                        <div key={c.k} className={c.cls} role="columnheader" aria-sort={c.aria}>
                          <button className="hx-sb" type="button" title={c.title} onClick={() => ordenar(c.k)}>
                            {c.label}
                            <i className="hx-ar" aria-hidden="true">
                              {c.flecha}
                            </i>
                          </button>
                        </div>
                      ))}
                    </div>{' '}
                    {h.filas.map((r, i) => (
                      <div key={i} className="hx-r" role="row">
                        {r.map((c, j) => (
                          <div key={j} className={c.cls} role="cell">
                            {c.chip ? <span className={`hx-chip ${c.chip}`}>{c.t}</span> : <span className="hx-v">{c.t}</span>}
                            {c.s ? <span className="hx-sub">{c.s}</span> : null}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>{' '}
                {h.vacio ? (
                  <div className="hx-empty">
                    <span>Ningún registro coincide con estos filtros.</span>
                    <button className="btn btn-secondary" type="button" onClick={() => setHist({ ...PARAMS_HIST, orden: hist.orden, dir: hist.dir, tamano: hist.tamano })}>
                      Quitar filtros
                    </button>
                  </div>
                ) : null}
              </div>{' '}
              <div className="hx-pg">
                <label>
                  Filas
                  <select className="input" aria-label="Filas por página" value={String(hist.tamano)} onChange={(e) => setH({ tamano: Number(e.target.value), pagina: 1 })}>
                    {[25, 50, 100, 250].map((z) => (
                      <option key={z} value={String(z)}>
                        {z} por página
                      </option>
                    ))}
                  </select>
                </label>{' '}
                <span>
                  {h.paginaTxt}
                  {' · '}
                  {h.paginaDe}
                </span>{' '}
                <div className="hx-nav">
                  <button className="btn btn-secondary" type="button" disabled={h.sinAnterior} onClick={() => setH({ pagina: 1 })}>
                    Primera
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={h.sinAnterior} onClick={() => setH({ pagina: hist.pagina - 1 })}>
                    Anterior
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={h.sinSiguiente} onClick={() => setH({ pagina: hist.pagina + 1 })}>
                    Siguiente
                  </button>
                  <button className="btn btn-secondary" type="button" disabled={h.sinSiguiente} onClick={() => setH({ pagina: h.paginas })}>
                    Última
                  </button>
                </div>
              </div>
            </section>
          ) : null}{' '}
          {vista === 'lista' ? (
            <>
              <div className="mv-lg" aria-label="Leyenda de estados">
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  Estados de un movimiento
                </span>{' '}
                <ul>
                  <li>
                    <i className="sq ok" />
                    <span>
                      <b>Cuadrado</b>: registrado y cuadra con la cartola.
                    </span>
                  </li>
                  <li>
                    <i className="sq resp" />
                    <span>
                      <b>Por clasificar</b>: entró de la cartola y falta definir qué es; varenne propone, tú registras.
                    </span>
                  </li>
                  <li>
                    <i className="sq wait" />
                    <span>
                      <b>En pregunta</b>: varenne preguntó y espera la respuesta.
                    </span>
                  </li>
                  <li>
                    <i className="sq err" />
                    <span>
                      <b>No cuadra con la cartola</b>: falta el movimiento de caja equivalente.
                    </span>
                  </li>
                  <li>
                    <i className="sq pend" />
                    <span>
                      <b>Por liquidar</b>: operado; liquida después del corte del {fecha(CORTE)}.
                    </span>
                  </li>
                  <li>
                    <i className="sq dif" />
                    <span>
                      <b>Grande</b>: sobre el umbral de la firma ({textoUmbrales()}), firma otra persona. Es solo informativo.
                    </span>
                  </li>
                </ul>
              </div>{' '}
              <div className="mv-ty" role="group" aria-label="Filtrar por tipo de movimiento">
                <button
                  className="mv-pill ghost"
                  type="button"
                  aria-pressed={todosLosTiposOn}
                  onClick={() => setTipos(new Set(TODOS_LOS_TIPOS))}
                >
                  Todos los tipos
                </button>{' '}
                {TIPOS.map((t) => (
                  <button key={t.clave} className="mv-pill" type="button" aria-pressed={tipos.has(t.clave) && !todosLosTiposOn} onClick={() => alternarTipo(t.clave)}>
                    {t.nombre}
                  </button>
                ))}
              </div>{' '}
              <div className="vk-w" data-vk-w="mv-t">
                <div className="vk-tt" data-vk-for="mv-t" />
                <div
                  className="mv-t"
                  role="table"
                  aria-label="Movimientos del período"
                  data-vk="mv-t"
                  data-vk-name="Movimientos del período"
                  data-vk-h=".mv-h"
                  data-vk-r=".mv-r"
                  data-vk-skip=".mv-dh"
                >
                  <div className="mv-h">
                    <span>Fecha</span>
                    <span>Cuenta · cartera · cliente</span>
                    <span>Tipo</span>
                    <span>Instrumento</span>
                    <span className="n">Cantidad</span>
                    <span className="n">Monto</span>
                    <span>Mon.</span>
                    <span>Estado</span>
                  </div>{' '}
                  {grupos.map((g) => (
                    <Fragment key={g.dia}>
                      <div className="mv-dh">
                        {g.dia}
                        {' · '}
                        {g.n}
                        {' · '}
                        {netoDeFilas(g.filas)}
                      </div>{' '}
                      {g.filas.map((r) => (
                        <button key={r.id} className="mv-r" type="button" aria-selected={sel === r.id} onClick={() => elegirFila(r.id)}>
                          <span>
                            {r.fecha}
                            <span className="sub">{r.custodio}</span>
                          </span>
                          <span>
                            {r.cuenta}
                            <span className="sub">{r.cliente}</span>
                          </span>
                          <span>
                            {r.tipoRotulo}
                            <span className="sub">
                              {gestiones[r.id]?.tipo ? `Registrado por ti · ${haceCuanto(gestiones[r.id]?.en ?? 0, ahora)}` : r.tipoSub}
                            </span>
                          </span>
                          <span>
                            {r.instrumento}
                            <span className="sub">{r.instSub}</span>
                          </span>
                          <span className="n">{r.cantidad}</span>
                          <span className={`n ${r.negativo ? 'neg' : ''}`}>{r.monto}</span>
                          <span>{r.moneda}</span>
                          <span>
                            <span className="mv-st">
                              <i className={`sq ${r.sq}`} />
                              {r.rotuloEstado}
                            </span>
                            {r.grande ? (
                              <span className="mv-big" data-vk-sub="">
                                <i className="sq dif" />
                                Grande · sobre el umbral
                              </span>
                            ) : null}
                            {gestiones[r.id]?.revisado || gestiones[r.id]?.justificacion ? (
                              <span className="mv-big mv-tu" data-vk-sub="">
                                {[gestiones[r.id]?.revisado ? 'Revisado' : '', gestiones[r.id]?.justificacion ? 'Justificado' : '']
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            ) : null}
                          </span>
                        </button>
                      ))}
                    </Fragment>
                  ))}{' '}
                  {filas.length === 0 ? (
                    <div className="mv-empty">
                      <span>{lista.totalPeriodo === 0 ? 'No hay movimientos en este período.' : 'Ningún movimiento coincide con estos filtros.'}</span>
                      {hayFiltrosLista ? (
                        <button className="btn btn-secondary" type="button" onClick={quitarFiltros}>
                          Quitar filtros
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}{' '}
          {vista === 'flujo' ? (
            <div className="mv-fl">
              <section className="panel" style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: '0', font: '500 16px/1.5 var(--font-sans)' }}>{flujo.titulo}</h2>
                  <span className="pg-meta">{flujo.rango}</span>
                </div>{' '}
                <div className="lg" aria-label="Leyenda del flujo">
                  <span>
                    <i className="sq mv-sqb" />
                    Gris = entra caja
                  </span>
                  <span>
                    <i className="sq err" />
                    Rojo = sale caja
                  </span>
                  <span>
                    <i className="sq resp" />
                    Ciruela = por clasificar (aparte)
                  </span>
                  <span>
                    <i className="sq mv-sqn" />
                    Negro = saldo de caja
                  </span>
                </div>{' '}
                {flujo.vacio ? <span className="mini">{flujo.vacio}</span> : null}
                {flujo.bloques.map((b) => (
                  <Fragment key={b.moneda}>
                    <span className="pg-meta">{b.titulo}</span>
                    <div className="wf mv-wf">
                      {b.filas.map((w) => (
                        <div key={w.label} className={`wf-row ${w.cls}`}>
                          <span>{w.label}</span>
                          <span className="track">
                            <span className="wf-bar" style={{ left: `${w.left}%`, width: `${w.width}%` }} />
                          </span>
                          <span className="v">{w.v}</span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="mini">{b.nota}</span>
                  </Fragment>
                ))}
                {marcas.registrados ? (
                  <span className="mini">
                    {marcas.registrados === 1
                      ? 'Un movimiento que registraste en la sesión sigue aquí como por clasificar: entra al flujo con la corrida siguiente.'
                      : `${marcas.registrados} movimientos que registraste en la sesión siguen aquí como por clasificar: entran al flujo con la corrida siguiente.`}
                  </span>
                ) : null}
              </section>{' '}
              <section className="panel" style={{ padding: '20px', display: 'grid', gap: '10px' }}>
                <h2 style={{ margin: '0', font: '500 16px/1.5 var(--font-sans)' }}>{proximos30().titulo}</h2>{' '}
                <div className="mv-ev">
                  {proximos30().filas.map((e, i) => (
                    <Fragment key={i}>
                      <span className="d">{e.d}</span>
                      <span>{e.t}</span>
                      <span className={`v ${e.neg ? 'neg' : ''}`}>{e.v}</span>
                    </Fragment>
                  ))}
                </div>{' '}
                <span className="mini">{proximos30().nota}</span>
              </section>
            </div>
          ) : null}
        </div>{' '}
        {det ? (
          <>
            <div className="dv" onClick={cerrar} />{' '}
            <aside className="dr mv-dr" aria-label="Detalle del movimiento">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="tag">{det.cuenta}</span>
                    <span className={`chip ${det.chip}`}>{det.rotuloEstado}</span>
                    {filaSel?.grande ? <span className="chip c-dif">Grande</span> : null}
                    {g?.revisado ? <span className="chip c-ok">Revisado · {haceCuanto(g.revisado, ahora)}</span> : null}
                  </div>
                  <button className="icon-btn" type="button" aria-label="Cerrar" onClick={cerrar}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>
                  {filaSel ? `${filaSel.tipoRotulo === 'Sin tipo' ? 'Movimiento por clasificar' : filaSel.tipoRotulo} · ${det.monto} ${det.moneda}` : det.titulo}
                </h3>{' '}
                <span className="pg-meta">
                  {det.cliente}
                  {' · operado el '}
                  {det.fechaCompleta}
                </span>{' '}
                {det.clave === 'uncl' ? (
                  <div className="dr-acts">
                    <button
                      className="btn btn-accent"
                      type="button"
                      onClick={() => {
                        const nombre = registrarComo || det.opciones[0] || ''
                        const tipo = TIPOS.find((t) => t.nombre === nombre)?.clave
                        if (!tipo || sel === null) return
                        registrar(sel, nombreMov, tipo)
                        cerrar()
                      }}
                    >
                      Registrar
                    </button>
                    <button
                      className="btn btn-secondary"
                      type="button"
                      aria-pressed={form?.modo === 'cliente'}
                      onClick={() => setForm(form?.modo === 'cliente' ? null : { modo: 'cliente', texto: '', error: null })}
                    >
                      Preguntar al cliente
                    </button>
                  </div>
                ) : null}{' '}
                {det.clave === 'open' ? (
                  <div className="dr-acts">
                    <button
                      className="btn btn-accent"
                      type="button"
                      aria-pressed={form?.modo === 'custodio'}
                      onClick={() => setForm(form?.modo === 'custodio' ? null : { modo: 'custodio', texto: '', error: null })}
                    >
                      Preguntar al custodio
                    </button>
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => {
                        if (sel === null) return
                        marcarPorLiquidar(sel, nombreMov)
                        cerrar()
                      }}
                    >
                      Marcar por liquidar
                    </button>
                  </div>
                ) : null}{' '}
                {det.clave === 'q' ? (
                  <div className="dr-acts">
                    {g?.pregunta ? null : (
                      <a className="btn btn-accent" href="/cliente/clivalidar">
                        Ver la pregunta
                      </a>
                    )}
                    <button
                      className="btn btn-secondary"
                      type="button"
                      disabled={!!g?.recordado}
                      onClick={() => {
                        if (sel === null) return
                        const a = g?.pregunta ? (g.pregunta.a === 'cliente' ? 'al cliente' : 'al custodio') : 'a la firma'
                        recordar(sel, nombreMov, a)
                      }}
                    >
                      {g?.recordado
                        ? `Recordado · ${haceCuanto(g.recordado, ahora)}`
                        : g?.pregunta
                          ? g.pregunta.a === 'cliente'
                            ? 'Recordar al cliente'
                            : 'Recordar al custodio'
                          : 'Recordar a la firma'}
                    </button>
                  </div>
                ) : null}{' '}
                {det.clave === 'pend' ? (
                  <div className="dr-acts">
                    <button
                      className={`btn ${g?.aviso ? 'btn-secondary' : 'btn-accent'}`}
                      type="button"
                      onClick={() => sel !== null && avisarSiNoLlega(sel, det.liquidacion, !g?.aviso)}
                    >
                      {g?.aviso ? 'Quitar aviso' : 'Avisarme si no llega'}
                    </button>
                    <a className="btn btn-secondary" href="/cliente/cartola">
                      Ver en la cartola
                    </a>
                  </div>
                ) : null}{' '}
                {det.clave === 'done' ? (
                  <div className="dr-acts">
                    <a className="btn btn-secondary" href="/cliente/activos">
                      Abrir el activo
                    </a>
                    <a className="btn btn-ghost" href="/cliente/cartola">
                      Ver en la cartola
                    </a>
                  </div>
                ) : null}{' '}
                <div className="dr-acts mv-acts2">
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => sel !== null && marcarRevisado(sel, nombreMov, !g?.revisado)}
                  >
                    {g?.revisado ? 'Quitar revisado' : 'Marcar revisado'}
                  </button>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    aria-pressed={form?.modo === 'justificar'}
                    onClick={() =>
                      setForm(
                        form?.modo === 'justificar'
                          ? null
                          : { modo: 'justificar', texto: g?.justificacion?.texto ?? '', error: null },
                      )
                    }
                  >
                    {g?.justificacion ? 'Editar justificación' : 'Justificar'}
                  </button>
                </div>
              </div>{' '}
              <div className="dr-body">
                {form ? (
                  <form
                    className="mv-form"
                    onSubmit={(e) => {
                      e.preventDefault()
                      enviarForm()
                    }}
                  >
                    <div className="field">
                      <label htmlFor="mvTx">
                        {form.modo === 'cliente'
                          ? `Pregunta al cliente · ${det.cliente}`
                          : form.modo === 'custodio'
                            ? `Pregunta al custodio · ${det.custodio}`
                            : 'Justificación'}
                      </label>
                      <textarea
                        id="mvTx"
                        className="input mv-ta"
                        rows={3}
                        autoFocus
                        value={form.texto}
                        aria-invalid={form.error ? 'true' : 'false'}
                        placeholder={
                          form.modo === 'justificar'
                            ? 'Por qué este movimiento está bien así (queda en la bitácora con tu nombre)'
                            : form.modo === 'cliente'
                              ? '¿Qué es este movimiento? Por ejemplo: ¿es un aporte desde su cuenta personal?'
                              : '¿Cuándo sale la caja de esta compra en la cartola?'
                        }
                        onChange={(e) => setForm({ ...form, texto: e.target.value, error: null })}
                      />
                      {form.error ? (
                        <span className="err" role="alert">
                          {form.error}
                        </span>
                      ) : (
                        <span className="hint">
                          {form.modo === 'justificar'
                            ? 'La ve varenne al revisar el cierre.'
                            : 'El movimiento pasa a «En pregunta» hasta que respondan.'}
                        </span>
                      )}
                    </div>
                    <div className="dr-acts">
                      <button className="btn btn-accent" type="submit">
                        {form.modo === 'justificar' ? 'Guardar justificación' : 'Enviar pregunta'}
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => setForm(null)}>
                        Cancelar
                      </button>
                      {form.modo === 'justificar' && g?.justificacion ? (
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => {
                            if (sel === null) return
                            quitarJustificacion(sel, nombreMov)
                            setForm(null)
                          }}
                        >
                          Retirar justificación
                        </button>
                      ) : null}
                    </div>
                  </form>
                ) : null}{' '}
                <div className="mv-kv">
                  <span>Fecha operación · fecha valor</span>
                  <span className="v">
                    {det.fecha}
                    {' · '}
                    {det.liquidacion}
                  </span>
                  <span>Instrumento</span>
                  <span className="v">{det.instrumento}</span>
                  {det.titulo !== det.instrumento ? (
                    <>
                      <span>Glosa de la cartola</span>
                      <span className="v">{det.titulo}</span>
                    </>
                  ) : null}
                  <span>Cantidad × precio</span>
                  <span className="v">
                    {det.cantidad}
                    {' × '}
                    {det.precio}
                  </span>
                  <span>Monto</span>
                  <span className="v">
                    {det.monto}
                    {' '}
                    {det.moneda}
                  </span>
                  <span>Custodio · cuenta</span>
                  <span className="v">
                    {det.custodio}
                    {' · '}
                    {det.referencia}
                  </span>
                  <span>Identificador · huella</span>
                  <span className="v tag-code" style={{ fontSize: '12px' }}>
                    {det.id}
                    {' · '}
                    {hashCorto(det.id)}
                  </span>
                </div>{' '}
                {det.clave === 'uncl' ? (
                  <>
                    <div className="mv-note resp">
                      <span className="chip c-resp" style={{ justifySelf: 'start' }}>
                        Falta definir qué es
                      </span>
                      <span>
                        {'varenne propone: '}
                        <b style={{ fontWeight: '500' }}>{det.propuesta}</b>
                        {'. '}
                        {det.porque}
                      </span>
                    </div>{' '}
                    <div className="mv-fld">
                      <label htmlFor="mvCls">Registrar como</label>
                      <select id="mvCls" className="mv-sl" value={registrarComo || det.opciones[0]} onChange={(e) => setRegistrarComo(e.target.value)}>
                        {det.opciones.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : null}{' '}
                {det.clave === 'open' ? (
                  <div className="mv-note err">
                    <span className="chip c-err" style={{ justifySelf: 'start' }}>
                      No cuadra con la cartola
                    </span>
                    <span>{det.porque}</span>
                  </div>
                ) : null}{' '}
                {det.clave === 'q' ? (
                  <div className="mv-note wait">
                    <span className="chip c-wait" style={{ justifySelf: 'start' }}>
                      {g?.pregunta ? `Preguntaste ${g.pregunta.a === 'cliente' ? 'al cliente' : 'al custodio'}` : 'varenne espera respuesta'}
                    </span>
                    <span>
                      {g?.pregunta
                        ? `«${g.pregunta.texto}» · enviada ${haceCuanto(g.pregunta.en, ahora)}. Queda en pregunta hasta que respondan.`
                        : det.porque}
                    </span>
                  </div>
                ) : null}{' '}
                {det.clave === 'pend' ? (
                  <div className="mv-note pend">
                    <span className="chip c-pend" style={{ justifySelf: 'start' }}>
                      Por liquidar
                    </span>
                    <span>
                      {g?.estado === 'pend'
                        ? `Marcada por ti como por liquidar ${haceCuanto(g.en, ahora)}. varenne la vuelve a revisar con la próxima cartola; si sigue sin salida de caja, pregunta al custodio.`
                        : det.porque}
                      {g?.aviso ? ` Te avisamos si la salida de caja no aparece en la cartola del ${det.liquidacion}.` : ''}
                    </span>
                  </div>
                ) : null}{' '}
                {det.clave === 'done' ? (
                  <div className="mv-note" style={{ background: 'var(--ok-bg)' }}>
                    <span className="chip c-ok" style={{ justifySelf: 'start' }}>
                      Cuadrado
                    </span>
                    <span>
                      {g?.tipo
                        ? `Registrado por ti como ${(TIPOS.find((t) => t.clave === g.tipo)?.nombre ?? g.tipo).toLowerCase()} ${haceCuanto(g.en, ahora)}. Queda en la bitácora y entra a la corrida siguiente.`
                        : det.porque}
                    </span>
                  </div>
                ) : null}{' '}
                {g?.justificacion ? (
                  <div className="mv-note">
                    <span className="chip c-none" style={{ justifySelf: 'start' }}>
                      Tu justificación · {haceCuanto(g.justificacion.en, ahora)}
                    </span>
                    <span>{g.justificacion.texto}</span>
                  </div>
                ) : null}{' '}
                {filaSel?.grande ? (
                  <div className="mv-note dif">
                    <span className="chip c-dif" style={{ justifySelf: 'start' }}>
                      Grande · informativo
                    </span>
                    <span>Supera el umbral de la firma ({textoUmbrales()}): la registra una persona y la firma otra. No es un error.</span>
                  </div>
                ) : null}{' '}
                {actividad.length ? (
                  <div className="mv-act">
                    <span className="eyebrow" style={{ fontSize: '12px' }}>
                      Lo que hiciste en la sesión
                    </span>
                    <ul>
                      {actividad.map((a) => (
                        <li key={a.id}>
                          <b>Tú</b> · {a.texto} · {haceCuanto(a.en, ahora)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}{' '}
                <span className="mini">Corte {fecha(CORTE)}. Todo registro queda en la bitácora con autor y fecha.</span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
