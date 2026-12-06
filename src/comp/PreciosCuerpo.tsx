// Cuerpo de la pantalla de Precios, compartido por /cliente/precios y /bpo/precios. Cada ruta pone su propio «chrome»
// (barra superior, menú, migas) y monta este cuerpo. Motor sobre precios, seriesPrecio, tiposDeCambio e instrumentos de
// Quillay Patrimonial (src/datos/vistas-precios.ts). La pantalla no calcula.
// Acciones de sesión (src/comp/sesion.ts, ver docs/ACCIONES.md): aprobar o rechazar el ajuste propuesto (solo el
// BPO, cuatro ojos), pedir precio al proveedor y abrir ticket quedan en claves compartidas, así que el cliente ve lo
// que decidió el BPO y al revés. «Exportar» descarga un .xlsx con lo que se ve (src/comp/exportar.ts).
// En el BPO, el selector «Cliente» abre «Carteras» por firma (./PreciosCarteras): los precios son de mercado, iguales
// para todos; las carteras que tienen cada instrumento son de cada cliente.
// Estilos en ./PreciosCuerpo.css: cada pantalla los suma a su hoja (después de la suya) para que se vean igual en los dos lados.
import { Fragment, use, useEffect, useState } from 'react'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { SIN_CARTERAS, carterasPorInstrumento, prepararCarteras } from '@/comp/PreciosCarteras'
import { firmasVisibles as firmasDelSelector, useClienteBpo } from '@/datos/cliente-bpo'
import EstadoAccion from '@/comp/EstadoAccion'
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import {
  DECISIONES_AJUSTE,
  type DecisionAjuste,
  PEDIDOS_PRECIO,
  TICKETS,
  haceCuanto,
  siguienteTicket,
  useAhora,
  useMapa,
} from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { HEAD_ID } from '@/datos/vistas-bpo'
import { nombrePersona } from '@/varenne/lectura'
import {
  CLASES_HISTORICO,
  COLUMNAS,
  FECHA_MAX,
  FECHA_MIN,
  INSTRUMENTOS_HISTORICO,
  MONEDAS_HISTORICO,
  PARES,
  celdaHistorico,
  FILAS as FILAS_TODAS,
  INDICADORES,
  comparar,
  consultarHistorico,
  detalle,
  diarioDetalle,
  filtrar,
  filtrarInsights,
  meta,
  nota,
  notaInsights,
  pastillas,
  pastillasInsights,
  tiposClase,
  titular,
  titularInsights,
  type ClaveHistorico,
  type FiltroEstado,
  type FiltroInsights,
  type FilaPrecio,
  type FiltrosHistorico,
  type RegistroHistorico,
  type Serie,
  type VistaPrecios,
} from '@/datos/vistas-precios'
import { numero } from '@/varenne/formato'

const TAMANOS = [25, 50, 100, 250] as const
const TEXTO_LEYENDA = 'más viejo que la política de su clase'
const TEXTO_DESFASE =
  'El desfase es la edad del precio en días hábiles del calendario del mercado del instrumento; cada clase de activo tiene su política (máximo y arrastre).'
const PIE =
  'Cada instrumento muestra el precio vigente al corte, su fecha de origen, su edad en días hábiles y el precio que trae la cartola del custodio. Todo tiene corte al 30-11-2026. En el detalle de cada instrumento se compara también con una segunda fuente.'
const PIE_INSIGHTS =
  'Los indicadores miran los días hábiles del mes del corte: rezago medio y días con precio fuera de la política de su clase, discrepancia con la cartola del custodio y el mayor salto diario. La volatilidad es anualizada sobre 3 años.'

type Alcance = 'ids' | 'stale' | 'clase' | 'otro'
interface Ticket {
  ids: string[]
  titulo: string
  cuerpo: string
  alcance: Alcance
  urgente: boolean
  error: boolean
}
interface Toast {
  id: number
  texto: string
  deshacer: readonly string[] | null
}

const casilla = (
  <svg className="ck" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 6.5l2.5 2.5L10 3.5" />
  </svg>
)
const nemo = (f: FilaPrecio) => f.ids.split(' · ').pop() ?? f.id

const FILTROS_INICIALES: FiltrosHistorico = {
  serie: 'precios',
  desde: FECHA_MIN,
  hasta: FECHA_MAX,
  instrumento: 'all',
  moneda: 'all',
  par: 'all',
  clase: 'all',
  q: '',
  orden: 'fecha',
  dir: 'desc',
}

/** Lado de la app donde se monta: decide a qué ruta van los enlaces internos (p. ej. la ficha del activo). */
export type LadoPrecios = 'cliente' | 'bpo'

// Columnas del .xlsx de instrumentos: lo que muestran las tablas «Mis precios» e «Insights», como se ve.
const COLS_FILAS: readonly Columna<FilaPrecio>[] = [
  { titulo: 'Instrumento', valor: (f) => f.nombre },
  { titulo: 'Identificadores', valor: (f) => f.ids },
  { titulo: 'Clase', valor: (f) => f.claseRotulo },
  { titulo: 'Fuente', valor: (f) => f.fuente },
  { titulo: 'Precio', valor: (f) => f.precio },
  { titulo: 'Moneda', valor: (f) => f.moneda },
  { titulo: 'Precio al', valor: (f) => f.fechaPrecio },
  { titulo: 'Desfase', valor: (f) => f.edad },
  { titulo: 'Máx. / arrastre', valor: (f) => f.politica },
  { titulo: 'Tolerancia', valor: (f) => f.tolerancia },
  { titulo: 'Var. mes', valor: (f) => f.variacion },
  { titulo: 'Estado', valor: (f) => f.estado },
  { titulo: 'Ajuste propuesto', valor: (f) => f.ajusteTipo },
  { titulo: 'Carteras', valor: (f) => f.carteras },
]

export default function PreciosCuerpo({ lado }: { lado: LadoPrecios }) {
  const rutaActivos = `${import.meta.env.BASE_URL}${lado}/activos`
  const textoTicket = lado === 'bpo' ? 'Abrir ticket' : 'Pedir ticket a varenne'
  const [vista, setVista] = useState<VistaPrecios>('mine')
  const [filtro, setFiltro] = useState<FiltroEstado>('all')
  const [filtroIns, setFiltroIns] = useState<FiltroInsights>('all')
  const [serieCajon, setSerieCajon] = useState<'dia' | 'mes'>('dia')
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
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

  const yo = lado === 'bpo' ? HEAD_ID : USUARIO_ID
  // «Carteras» por cliente (solo BPO): carga las firmas del selector la primera vez (la ruta muestra su Suspense).
  const [clienteBpo] = useClienteBpo()
  const firmasCart = lado === 'bpo' ? firmasDelSelector(clienteBpo) : []
  use(prepararCarteras(firmasCart))
  const cartBpo = firmasCart.length ? carterasPorInstrumento(firmasCart) : null
  const carterasDe = (id: string) => (cartBpo ? (cartBpo.get(id) ?? SIN_CARTERAS) : null)
  const ahora = useAhora()
  const decisiones = useMapa(DECISIONES_AJUSTE)
  const pedidos = useMapa(PEDIDOS_PRECIO)
  const tickets = useMapa(TICKETS)
  const [rechazando, setRechazando] = useState(false)
  const [motivo, setMotivo] = useState('')
  // Estado del ajuste propuesto con la decisión de la sesión encima («aprobado · hace 2 min»).
  const estadoAjuste = (f: FilaPrecio) => {
    const d = decisiones[f.id]
    return d && f.ajusteEstado
      ? `${d.estado.toLowerCase()} · ${haceCuanto(d.en, ahora)}`
      : f.ajusteEstado
  }
  const contexto = (alcance: string) =>
    hojaContexto([
      ['Pantalla', 'Precios'],
      ['Alcance', alcance],
      ['Datos', meta()],
    ])
  const exportaFilas = (nombre: string, xs: readonly FilaPrecio[], alcance: string) =>
    exportarXLSX(
      nombre,
      COLS_FILAS,
      xs.map((f) => ({
        ...f,
        carteras: carterasDe(f.id)?.total ?? f.carteras,
        ajusteTipo: f.ajusteEstado ? `${f.ajusteTipo} · ${estadoAjuste(f)}` : f.ajusteTipo,
      })),
      [contexto(alcance)],
    )
  // El formulario de ticket queda en la sesión (clave compartida «tickets»): lo ven Tickets/CliSolic y el panel.
  const registraTicket = (t: Ticket) => {
    const numero = siguienteTicket()
    const referencias =
      t.alcance === 'ids'
        ? t.ids
        : t.alcance === 'stale'
          ? FILAS_TODAS.filter((f) => f.grupo === 'stale').map((f) => f.id)
          : t.alcance === 'clase'
            ? FILAS_TODAS.filter(
                (f) =>
                  f.clase ===
                  (FILAS_TODAS.find((x) => t.ids.includes(x.id))?.clase ?? 'alternativos'),
              ).map((f) => f.id)
            : []
    const titulo = t.titulo.trim() || 'Pedido sobre precios'
    TICKETS.hacer(
      numero,
      {
        numero,
        titulo,
        detalle: t.cuerpo.trim(),
        urgente: t.urgente,
        origen: `/${lado}/precios`,
        referencias,
        lado,
        en: Date.now(),
      },
      lado === 'bpo' ? `Ticket ${numero} abierto` : `Ticket ${numero} enviado a varenne`,
      { detalle: titulo },
    )
  }
  const ticketDe = (id: string) =>
    Object.values(tickets)
      .filter((t) => t.referencias.includes(id))
      .sort((a, b) => b.en - a.en)[0]

  const cierraTodo = () => {
    setRechazando(false)
    setMotivo('')
    setAbierto(null)
    setComparando(false)
    setAmpliado(false)
    setResaltada(null)
    setTicket(null)
  }
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast((x) => (x?.id === toast.id ? null : x)), 8000)
    return () => window.clearTimeout(t)
  }, [toast])
  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cierraTodo()
    }
    window.addEventListener('keydown', alTecla)
    return () => window.removeEventListener('keydown', alTecla)
  }, [])

  const esHist = vista === 'hist'
  const filas = vista === 'ins' ? filtrarInsights(filtroIns, clase) : filtrar(filtro, clase)
  const nMarcadas = marcadas.length
  const marcadasVisibles = filas.filter((f) => marcadas.includes(f.id)).length
  const todasMarcadas = filas.length > 0 && marcadasVisibles === filas.length
  const estadoTodas = todasMarcadas ? 'true' : marcadasVisibles > 0 ? 'mixed' : 'false'
  const alternar = (id: string) =>
    setMarcadas((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  const alternarTodas = () =>
    setMarcadas((xs) =>
      todasMarcadas
        ? xs.filter((x) => !filas.some((f) => f.id === x))
        : [...new Set([...xs, ...filas.map((f) => f.id)])],
    )
  const cambiaVista = (v: VistaPrecios) => {
    setVista(v)
    setFiltro('all')
    setFiltroIns('all')
    cierraTodo()
  }
  const quitaSeleccion = () => {
    setToast({ id: Date.now(), texto: 'Selección quitada', deshacer: marcadas })
    setMarcadas([])
  }
  const abreTicket = (ids: readonly string[]) => {
    const fs = FILAS_TODAS.filter((f) => ids.includes(f.id))
    const titulo =
      fs.length === 1 && fs[0]
        ? `Revisar el precio de ${nemo(fs[0])}`
        : fs.length
          ? `Revisar los precios de ${fs.length} instrumentos`
          : ''
    setAbierto(null)
    setComparando(false)
    setAmpliado(false)
    setTicket({ ids: [...ids], titulo, cuerpo: '', alcance: 'ids', urgente: false, error: false })
  }
  const enviaTicket = () => {
    if (!ticket) return
    if (!ticket.cuerpo.trim()) {
      setTicket({ ...ticket, error: true })
      return
    }
    registraTicket(ticket)
    cierraTodo()
  }
  const det = abierto ? detalle(abierto) : null
  const pedido = det ? pedidos[det.fila.id] : undefined
  const ticketDet = det ? ticketDe(det.fila.id) : undefined
  const dia = abierto ? diarioDetalle(abierto) : null
  const cmp = comparando ? comparar(marcadas) : null
  const hayBarra = nMarcadas > 0 && !esHist && !det && !cmp && !ticket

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
    hist.desde !== FECHA_MIN ||
    hist.hasta !== FECHA_MAX ||
    hist.instrumento !== 'all' ||
    hist.moneda !== 'all' ||
    hist.par !== 'all' ||
    (hist.clase ?? 'all') !== 'all' ||
    hist.q !== ''
  const limpiaHist = () => {
    setHist((h) => ({ ...FILTROS_INICIALES, serie: h.serie, orden: h.orden, dir: h.dir }))
    setPagina(1)
  }
  const unidad =
    hist.serie === 'precios' ? ['precio', 'precios'] : ['tipo de cambio', 'tipos de cambio']
  const rotuloOrden = (() => {
    const c = cols.find((x) => x.k === hist.orden)
    if (hist.orden === 'fecha')
      return hist.dir === 'desc' ? 'del más nuevo al más antiguo' : 'del más antiguo al más nuevo'
    return `ordenado por ${(c?.label ?? '').toLowerCase()}${c?.num ? (hist.dir === 'desc' ? ', de mayor a menor' : ', de menor a mayor') : hist.dir === 'desc' ? ', de la Z a la A' : ', de la A a la Z'}`
  })()
  const tituloHist =
    hist.serie === 'precios' ? 'Histórico de precios' : 'Histórico de tipos de cambio'

  const mensajeVacio = (
    <div className="pr-empty">
      Ningún instrumento coincide con estos filtros.
      <br />
      <button
        className="btn btn-secondary"
        type="button"
        onClick={() => {
          setFiltro('all')
          setFiltroIns('all')
          setClase('all')
        }}
      >
        Quitar filtros
      </button>
    </div>
  )
  const cabeceraCasilla = (
    <button
      className="pr-cb"
      type="button"
      role="checkbox"
      aria-checked={estadoTodas}
      aria-label="Seleccionar todo lo visible"
      onClick={alternarTodas}
    >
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
      <div className={`pg ${hayBarra ? 'pr-bar-pad' : ''}`}>
        <div className="page-head" style={{ alignItems: 'center' }}>
          <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
            <h1>{vista === 'ins' ? titularInsights() : titular(vista)}</h1>{' '}
            <div className="pg-meta">{meta()}</div>
          </div>{' '}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {lado === 'bpo' ? <SelectorClienteBpo /> : null}{' '}
            <div className="seg" role="group" aria-label="Vista">
              <button
                type="button"
                aria-pressed={vista === 'mine'}
                onClick={() => cambiaVista('mine')}
              >
                Mis precios
              </button>
              <button
                type="button"
                aria-pressed={vista === 'ins'}
                onClick={() => cambiaVista('ins')}
              >
                Insights
              </button>
              <button type="button" aria-pressed={esHist} onClick={() => cambiaVista('hist')}>
                Histórico
              </button>
            </div>{' '}
            {!esHist ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setVerPastillas((v) => !v)}
              >
                {verPastillas ? 'Ocultar indicadores' : 'Mostrar indicadores'}
              </button>
            ) : null}
          </div>
        </div>{' '}
        <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
        {!esHist ? <div className="pr-note">{nota()}</div> : null}{' '}
        {vista === 'ins' && verPastillas ? (
          <div className="pr-pills">
            {pastillasInsights().map((p) => (
              <button
                key={p.clave}
                className="pr-pill"
                type="button"
                aria-pressed={filtroIns === p.clave}
                onClick={() =>
                  setFiltroIns((f) => (p.clave === 'all' || f === p.clave ? 'all' : p.clave))
                }
              >
                <b>
                  <i className={`sq ${p.sq}`} />
                  {p.titulo}
                </b>
                <span className="s">{p.detalle}</span>
              </button>
            ))}
          </div>
        ) : null}{' '}
        {vista === 'mine' && verPastillas ? (
          <div className="pr-pills">
            {pastillas().map((p) => (
              <button
                key={p.clave}
                className="pr-pill"
                type="button"
                aria-pressed={filtro === p.clave}
                onClick={() => setFiltro((f) => (f === p.clave ? 'all' : p.clave))}
              >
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
                <button
                  key={t.clave}
                  className="pr-ty"
                  type="button"
                  aria-pressed={clase === t.clave}
                  onClick={() => setClase(t.clave)}
                >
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
                <span className="n">Según cartola</span>
                <span className="n">Dif.</span>
                <span className="n">Var. día</span>
                <span>Estado</span>
                <span className="n">Carteras</span>
              </div>{' '}
              {filas.map((r) => {
                const marcada = marcadas.includes(r.id)
                return (
                  <div
                    key={r.id}
                    className={`pr-r ${r.grupo === 'stale' ? 'stale' : ''}`}
                    aria-selected={marcada}
                  >
                    <button
                      className="pr-cb"
                      type="button"
                      role="checkbox"
                      aria-checked={marcada}
                      aria-label={`Seleccionar ${r.nombre}`}
                      onClick={() => alternar(r.id)}
                    >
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
                    <span className="n">{r.cartola}</span>
                    <span className="n">{r.cartolaDif}</span>
                    <span className={`n ${r.variacionDiaClase}`}>{r.variacionDia}</span>{' '}
                    <span>
                      <span className={`chip ${r.chip}`} title={r.estadoTitulo}>
                        {r.estado}
                      </span>
                    </span>
                    <span className="n" title={carterasDe(r.id)?.porCliente || undefined}>
                      {carterasDe(r.id)?.total ?? r.carteras}
                      {carterasDe(r.id)?.enClientes ? (
                        <span className="sub pr-cli">{carterasDe(r.id)!.enClientes}</span>
                      ) : null}
                    </span>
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
                  <span>Tendencia del mes</span>
                  <span className="n">Var. mes</span>
                  <span className="n">Vol. 3 años</span>
                  <span className="n">Rezago medio</span>
                  <span className="n">Días con desfase</span>
                  <span>Discrepancia</span>
                  <span className="n">Mayor salto</span>
                  <span>Días hábiles del mes</span>
                </div>{' '}
                {filas.map((r) => {
                  const marcada = marcadas.includes(r.id)
                  const x = INDICADORES.get(r.id)
                  return (
                    <div
                      key={r.id}
                      className={`pr-r ${r.grupo === 'stale' ? 'stale' : ''}`}
                      aria-selected={marcada}
                    >
                      <button
                        className="pr-cb"
                        type="button"
                        role="checkbox"
                        aria-checked={marcada}
                        aria-label={`Seleccionar ${r.nombre}`}
                        onClick={() => alternar(r.id)}
                      >
                        {casilla}
                      </button>{' '}
                      <button className="pr-nm" type="button" onClick={() => setAbierto(r.id)}>
                        {r.nombre}
                        <span className="sub">
                          {r.ids}
                          {' · '}
                          {r.fuente}
                        </span>
                      </button>{' '}
                      <svg
                        className={`pr-spk ${x?.sparkBaja ? 'neg' : ''}`}
                        viewBox="0 0 90 24"
                        aria-hidden="true"
                      >
                        <path d={x?.spark ?? ''} />
                      </svg>{' '}
                      <span className={`n ${r.variacionClase}`}>{r.variacion}</span>
                      <span className="n">{x?.vol ?? '—'}</span>
                      <span className="n">{x?.rezago ?? '—'}</span>
                      <span className={`n ${x?.diasClase ?? ''}`}>{x?.dias ?? '—'}</span>
                      <span>
                        <i className={`sq ${x?.discSq ?? 'ok'}`} /> {x?.discrepancia ?? '—'}
                      </span>
                      <span className={`n ${x?.saltoClase ?? ''}`}>{x?.salto ?? '—'}</span>
                      <span className="pr-hm" aria-label="Estado de cada día hábil del mes">
                        {(x?.celdas ?? []).map((w, k) => (
                          <i key={k} className={w.c} title={w.t} />
                        ))}
                      </span>
                    </div>
                  )
                })}{' '}
                {filas.length === 0 ? mensajeVacio : null}
              </div>
            </div>{' '}
            <div className="lg" aria-label="Leyenda del mapa de calor">
              <span>Cada celda es un día hábil del mes del corte.</span>
              <span>
                <i className="sq ok" />
                al día
              </span>
              <span>
                <i className="sq stale" />
                precio desfasado
              </span>
              <span>
                <i className="sq pend" />
                sin precio
              </span>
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
                <button
                  className="btn btn-secondary"
                  type="button"
                  disabled={total === 0}
                  onClick={() =>
                    exportarXLSX(
                      tituloHist,
                      cols.map((c): Columna<RegistroHistorico> => ({
                        titulo: c.label,
                        valor: (r) => {
                          const x = celdaHistorico(r, c.k)
                          return x.s ? `${x.t} · ${x.s}` : x.t
                        },
                      })),
                      registros,
                      [
                        contexto(
                          `${numero(String(total))} ${total === 1 ? unidad[0] : unidad[1]}, ${rotuloOrden}, con los filtros aplicados (todas las páginas)`,
                        ),
                      ],
                    )
                  }
                >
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
                <input
                  className="input"
                  type="date"
                  value={hist.desde}
                  min={FECHA_MIN}
                  max={FECHA_MAX}
                  onChange={(e) => ajustaHist({ desde: e.target.value || FECHA_MIN })}
                />
              </label>
              <label className="hx-f">
                <span>Hasta</span>
                <input
                  className="input"
                  type="date"
                  value={hist.hasta}
                  min={FECHA_MIN}
                  max={FECHA_MAX}
                  onChange={(e) => ajustaHist({ hasta: e.target.value || FECHA_MAX })}
                />
              </label>
              {hist.serie === 'precios' ? (
                <>
                  <label className="hx-f">
                    <span>Instrumento</span>
                    <select
                      className="input"
                      value={hist.instrumento}
                      onChange={(e) => ajustaHist({ instrumento: e.target.value })}
                    >
                      <option value="all">Todos</option>
                      {INSTRUMENTOS_HISTORICO.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="hx-f">
                    <span>Tipo</span>
                    <select
                      className="input"
                      value={hist.clase ?? 'all'}
                      onChange={(e) => ajustaHist({ clase: e.target.value })}
                    >
                      <option value="all">Todos</option>
                      {CLASES_HISTORICO.map((c) => (
                        <option key={c.clave} value={c.clave}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="hx-f">
                    <span>Moneda</span>
                    <select
                      className="input"
                      value={hist.moneda}
                      onChange={(e) => ajustaHist({ moneda: e.target.value })}
                    >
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
                  <select
                    className="input"
                    value={hist.par}
                    onChange={(e) => ajustaHist({ par: e.target.value })}
                  >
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
                  placeholder={
                    hist.serie === 'precios' ? 'Instrumento, ISIN o nemotécnico' : 'Par o fuente'
                  }
                  onChange={(e) => ajustaHist({ q: e.target.value })}
                />
              </label>
            </div>{' '}
            <div className="hx-sum" role="status">
              <b>
                {numero(String(total))} {total === 1 ? unidad[0] : unidad[1]}
              </b>
              <span>{rotuloOrden}</span>
              <span className="hx-tip">
                Clic en el título de una columna para ordenar; otro clic invierte el orden.
              </span>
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
                        <div
                          key={c.k}
                          className={`hx-c ${c.w}${c.num ? ' n' : ''}`}
                          role="columnheader"
                          aria-sort={
                            activa ? (hist.dir === 'desc' ? 'descending' : 'ascending') : 'none'
                          }
                        >
                          <button
                            className="hx-sb"
                            type="button"
                            title={
                              activa ? 'Invertir el orden' : `Ordenar por ${c.label.toLowerCase()}`
                            }
                            onClick={() => ordenaPor(c.k, !!c.num)}
                          >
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
                          <div
                            key={c.k}
                            className={`hx-c ${c.w}${c.num ? ' n' : ''}${x.cls ? ` ${x.cls}` : ''}`}
                            role="cell"
                          >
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
                {total
                  ? `${numero(String(i0 + 1))}–${numero(String(Math.min(total, i0 + tam)))} de ${numero(String(total))}`
                  : '0 de 0'}
                {' · '}
                {`página ${pag} de ${numero(String(paginas))}`}
              </span>{' '}
              <div className="hx-nav">
                <button
                  className="btn btn-secondary"
                  type="button"
                  disabled={pag <= 1}
                  onClick={() => setPagina(1)}
                >
                  Primera
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  disabled={pag <= 1}
                  onClick={() => setPagina(pag - 1)}
                >
                  Anterior
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  disabled={pag >= paginas}
                  onClick={() => setPagina(pag + 1)}
                >
                  Siguiente
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  disabled={pag >= paginas}
                  onClick={() => setPagina(paginas)}
                >
                  Última
                </button>
              </div>
            </div>
          </section>
        ) : null}{' '}
        {!esHist ? (
          <p className="mini" style={{ margin: '0', maxWidth: '980px' }}>
            {vista === 'ins' ? PIE_INSIGHTS : PIE}
          </p>
        ) : null}
      </div>{' '}
      {hayBarra ? (
        <div className="pr-selbar" role="region" aria-label="Acciones sobre la selección">
          <span className="t">
            <b>{nMarcadas}</b>{' '}
            {nMarcadas === 1 ? 'instrumento seleccionado' : 'instrumentos seleccionados'}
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
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() =>
              exportaFilas(
                'Precios seleccionados',
                FILAS_TODAS.filter((f) => marcadas.includes(f.id)),
                `${nMarcadas} ${nMarcadas === 1 ? 'instrumento seleccionado' : 'instrumentos seleccionados'}`,
              )
            }
          >
            Exportar
          </button>{' '}
          <button className="btn btn-secondary" type="button" onClick={() => abreTicket(marcadas)}>
            {textoTicket}
          </button>{' '}
          <button className="btn btn-ghost" type="button" onClick={quitaSeleccion}>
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
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
                >
                  <span className="tag">{det.fila.ids}</span>
                  <span className={`chip ${det.fila.chip}`}>{det.fila.estado}</span>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Ampliar o restaurar"
                    onClick={() => setAmpliado((v) => !v)}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                    </svg>
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Cerrar"
                    onClick={cierraTodo}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>
              </div>{' '}
              <h3>{det.fila.nombre}</h3> <span className="pg-meta">{det.linea}</span>{' '}
              <div className="dr-acts">
                <a className="btn btn-secondary" href={rutaActivos}>
                  Abrir la ficha del activo
                </a>
                {pedido ? null : (
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() =>
                      PEDIDOS_PRECIO.hacer(
                        det.fila.id,
                        { proveedor: det.fila.fuente, personaId: yo, en: Date.now() },
                        `Precio pedido al proveedor · ${det.fila.nombre}`,
                        { detalle: `Fuente: ${det.fila.fuente}` },
                      )
                    }
                  >
                    Pedir precio al proveedor
                  </button>
                )}
                {ticketDet ? null : (
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => abreTicket([det.fila.id])}
                  >
                    {textoTicket}
                  </button>
                )}
              </div>
              {pedido || ticketDet ? (
                <div className="pr-hechos">
                  {pedido ? (
                    <EstadoAccion texto="Precio pedido al proveedor" en={pedido.en} tono="c-wait" />
                  ) : null}
                  {ticketDet ? (
                    <EstadoAccion
                      texto={`Ticket ${ticketDet.numero} ${lado === 'bpo' ? 'abierto' : 'enviado a varenne'}`}
                      en={ticketDet.en}
                      tono="c-wait"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>{' '}
            <div className="dr-body">
              <div style={{ display: 'grid', gap: '8px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                    {serieCajon === 'dia' && dia
                      ? dia.titulo
                      : `${det.fila.precio} ${det.fila.moneda} al ${det.fila.fechaPrecio}`}
                  </b>
                  <div className="seg" role="group" aria-label="Serie del gráfico">
                    <button
                      type="button"
                      aria-pressed={serieCajon === 'dia'}
                      onClick={() => setSerieCajon('dia')}
                    >
                      Día a día
                    </button>
                    <button
                      type="button"
                      aria-pressed={serieCajon === 'mes'}
                      onClick={() => setSerieCajon('mes')}
                    >
                      Cierres mensuales
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">
                  {serieCajon === 'dia' && dia ? dia.sub : det.graficoSub}
                </span>
                {(() => {
                  const g = serieCajon === 'dia' && dia ? dia.grafico : det.grafico
                  return g ? (
                    <svg
                      className="pr-ch"
                      viewBox="0 0 760 210"
                      role="img"
                      aria-label={
                        serieCajon === 'dia'
                          ? 'Precio de cada día hábil del mes'
                          : 'Precio al cierre de cada mes'
                      }
                      style={{ width: '100%', height: 'auto' }}
                    >
                      {g.grid.map((l) => (
                        <Fragment key={l.y}>
                          <line className="grid" x1="56" y1={l.y} x2="750" y2={l.y} />
                          <text className="yv" x="50" y={l.ty}>
                            {l.l}
                          </text>
                        </Fragment>
                      ))}
                      <path className="area" d={g.area} />
                      <path className="focus" d={g.trazo} />
                      {g.puntos.map((d, k) => (
                        <circle key={k} className="dot" cx={d.x} cy={d.y} r="2.4" />
                      ))}
                      <text x="58" y="201">
                        {g.x0}
                      </text>
                      <text x="750" y="201" textAnchor="end">
                        {g.x1}
                      </text>
                    </svg>
                  ) : (
                    <span className="pg-meta">
                      Aún no hay serie de precios de este instrumento.
                    </span>
                  )
                })()}
                {dia ? (
                  <div style={{ display: 'grid', gap: '6px' }}>
                    <span
                      className="pr-hm"
                      aria-label="Estado de cada día hábil del mes"
                      style={{ height: '18px' }}
                    >
                      {dia.celdas.map((w, k) => (
                        <i key={k} className={w.c} title={w.t} />
                      ))}
                    </span>
                    <div className="lg">
                      <span>Cada celda es un día hábil del mes del corte.</span>
                      <span>
                        <i className="sq ok" />
                        al día
                      </span>
                      <span>
                        <i className="sq stale" />
                        precio desfasado
                      </span>
                      <span>
                        <i className="sq pend" />
                        sin precio
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>{' '}
              <div className="pr-dcols">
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
                  <p
                    style={{
                      margin: '0',
                      font: '400 13px/1.5 var(--font-sans)',
                      color: 'var(--fg-body)',
                    }}
                  >
                    {det.nota}
                  </p>{' '}
                  {det.fila.ajusteEstado ? (
                    <BloqueAjuste
                      fila={det.fila}
                      decision={decisiones[det.fila.id]}
                      puedeDecidir={lado === 'bpo'}
                      rechazando={rechazando}
                      motivo={motivo}
                      ahora={ahora}
                      alRechazar={() => setRechazando(true)}
                      alMotivo={setMotivo}
                      alDecidir={(estado) => {
                        DECISIONES_AJUSTE.hacer(
                          det.fila.id,
                          {
                            estado,
                            personaId: HEAD_ID,
                            en: Date.now(),
                            ...(estado === 'Rechazado' ? { motivo: motivo.trim() } : {}),
                          },
                          estado === 'Aprobado'
                            ? `Ajuste aprobado · ${det.fila.nombre}`
                            : `Ajuste rechazado · ${det.fila.nombre}`,
                          {
                            detalle:
                              estado === 'Aprobado'
                                ? 'Queda en el linaje del precio, con quién lo propuso y quién lo aprobó.'
                                : 'El precio vigente no cambió.',
                          },
                        )
                        setRechazando(false)
                        setMotivo('')
                      }}
                    />
                  ) : null}
                </div>{' '}
                <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
                  {dia ? (
                    <>
                      <span className="eyebrow" style={{ fontSize: '12px' }}>
                        Del mes del corte
                      </span>{' '}
                      <div className="pr-kv">
                        {dia.kv.map((h) => (
                          <Fragment key={h.k}>
                            <span>{h.k}</span>
                            <span className="v">{h.v}</span>
                          </Fragment>
                        ))}
                      </div>
                    </>
                  ) : null}{' '}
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
                    Carteras que lo tienen (
                    {(carterasDe(det.fila.id)?.nombres ?? det.carteras).length}
                    {carterasDe(det.fila.id)?.porCliente
                      ? ` · ${carterasDe(det.fila.id)!.porCliente}`
                      : ''}
                    )
                  </span>
                  <div className="pr-chips">
                    {(carterasDe(det.fila.id)?.nombres ?? det.carteras).map((c) => (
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
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
                >
                  <span className="tag">{cmp.lineas.length} instrumentos</span>
                  <span className="tag">
                    {cmp.x0} a {cmp.x1}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Ampliar o restaurar"
                    onClick={() => setAmpliado((v) => !v)}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                    </svg>
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Cerrar"
                    onClick={cierraTodo}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>
              </div>{' '}
              <h3>Comparar precios</h3>{' '}
              <span className="pg-meta">
                Cierres mensuales hasta el corte · cada línea va a su propia escala
              </span>
            </div>{' '}
            <div className="dr-body">
              <div>
                <svg
                  className="pr-ch"
                  viewBox="0 0 760 310"
                  role="img"
                  aria-label="Cierres mensuales de los instrumentos elegidos"
                  style={{ width: '100%', height: 'auto' }}
                >
                  <line className="grid" x1="48" y1="30" x2="640" y2="30" />
                  <line className="grid" x1="48" y1="280" x2="640" y2="280" />
                  {cmp.lineas.map((l) => (
                    <path
                      key={l.id}
                      className={`ln ${l.clase}${resaltada ? (resaltada === l.id ? ' foc' : ' dim') : ''}`}
                      d={l.trazo}
                    />
                  ))}
                  {cmp.lineas.map((l) => (
                    <text
                      key={l.id}
                      className={`lt ${l.clase}${resaltada ? (resaltada === l.id ? ' foc' : ' dim') : ''}`}
                      x="648"
                      y={l.y}
                    >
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
                  <button
                    key={r.id}
                    className="row"
                    type="button"
                    aria-pressed={resaltada === r.id}
                    onClick={() => setResaltada((x) => (x === r.id ? null : r.id))}
                    title="Clic para resaltar esta línea"
                  >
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
                Cada línea se dibuja entre su mínimo y su máximo del período: se compara la forma,
                no el nivel. Los importes de la tabla son los del cierre, cada uno en su moneda. Un
                clic en una fila resalta su línea.
              </p>{' '}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() =>
                    exportarXLSX(
                      'Comparar precios',
                      [
                        { titulo: 'Instrumento', valor: (l) => l.nombre },
                        { titulo: 'Identificadores', valor: (l) => l.ids },
                        { titulo: 'Primer cierre', valor: (l) => l.primero },
                        { titulo: 'Último cierre', valor: (l) => l.ultimo },
                        { titulo: 'Var. mes', valor: (l) => l.variacion },
                        { titulo: 'Desfase', valor: (l) => l.edad },
                      ],
                      cmp.lineas,
                      [
                        contexto(
                          `Comparación de ${cmp.lineas.length} instrumentos, ${cmp.x0} a ${cmp.x1}`,
                        ),
                      ],
                    )
                  }
                >
                  Exportar estos {cmp.lineas.length}
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => abreTicket(marcadas)}
                >
                  {textoTicket}
                </button>
              </div>
            </div>
          </aside>
        </>
      ) : null}{' '}
      {ticket
        ? (() => {
            const elegidos = FILAS_TODAS.filter((f) => ticket.ids.includes(f.id))
            const fueraPolitica = FILAS_TODAS.filter((f) => f.grupo === 'stale')
            const claseRef = elegidos[0]?.clase ?? 'alternativos'
            const deClase = FILAS_TODAS.filter((f) => f.clase === claseRef)
            const rotuloClase = (
              elegidos[0]?.claseRotulo ??
              deClase[0]?.claseRotulo ??
              ''
            ).toLowerCase()
            const lista = (fs: readonly FilaPrecio[]) =>
              fs.slice(0, 4).map(nemo).join(', ') + (fs.length > 4 ? ` y ${fs.length - 4} más` : '')
            const alcances: {
              id: Alcance
              label: string
              count: string
              set: readonly FilaPrecio[]
            }[] = [
              {
                id: 'ids',
                label:
                  elegidos.length === 1
                    ? 'El instrumento elegido'
                    : `Los ${elegidos.length} instrumentos elegidos`,
                count: lista(elegidos),
                set: elegidos,
              },
              {
                id: 'stale',
                label: 'Todos los precios fuera de política al corte',
                count: `${fueraPolitica.length} ${fueraPolitica.length === 1 ? 'instrumento' : 'instrumentos'}`,
                set: fueraPolitica,
              },
              {
                id: 'clase',
                label: `Todos los de ${rotuloClase}`,
                count: `${deClase.length} ${deClase.length === 1 ? 'instrumento' : 'instrumentos'}`,
                set: deClase,
              },
              {
                id: 'otro',
                label: 'Otro alcance',
                count: 'lo describes abajo; varenne lo cuenta y te confirma',
                set: [],
              },
            ]
            const actual = alcances.find((a) => a.id === ticket.alcance) ?? alcances[0]
            const conjunto = actual?.set ?? []
            return (
              <>
                <div className="dv" onClick={cierraTodo} />{' '}
                <aside className="dr pr-tk" aria-label={textoTicket}>
                  <div className="dr-head">
                    <div className="top">
                      <span className="tag">Nuevo ticket</span>
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label="Cerrar"
                        onClick={cierraTodo}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                        </svg>
                      </button>
                    </div>
                    <h3>{textoTicket}</h3>
                    <span className="pg-meta">
                      {lado === 'bpo'
                        ? 'Queda en la cola de Tickets del equipo, con su estado y su respuesta.'
                        : 'varenne lo lee, te avisa en Tickets y te responde ahí.'}
                    </span>
                  </div>
                  <div className="dr-body">
                    <div className="pr-fld">
                      <label htmlFor="prTkT">Título</label>
                      <input
                        id="prTkT"
                        className="input"
                        value={ticket.titulo}
                        placeholder="Qué quieres pedir, en una línea"
                        onChange={(e) =>
                          setTicket({ ...ticket, titulo: e.target.value, error: false })
                        }
                      />
                    </div>
                    <div className="pr-fld">
                      <label htmlFor="prTkB">Qué necesitas</label>
                      <textarea
                        id="prTkB"
                        className="input pr-ta"
                        value={ticket.cuerpo}
                        placeholder="Por ejemplo: el precio llega con 3 días de atraso; pide al proveedor el valor del corte y avísame cuando llegue."
                        onChange={(e) =>
                          setTicket({ ...ticket, cuerpo: e.target.value, error: false })
                        }
                      />
                    </div>
                    <div className="pr-fld">
                      <span className="lb">Alcance</span>
                      <div className="pr-rads" role="radiogroup" aria-label="Alcance del pedido">
                        {alcances.map((o) => (
                          <button
                            key={o.id}
                            className="pr-rad"
                            type="button"
                            role="radio"
                            aria-checked={ticket.alcance === o.id}
                            onClick={() => setTicket({ ...ticket, alcance: o.id, error: false })}
                          >
                            <i />
                            <span>
                              <b>{o.label}</b>
                              <small>{o.count}</small>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      className="panel-tonal"
                      style={{ borderRadius: '14px', display: 'grid', gap: '8px' }}
                    >
                      <span style={{ font: '400 14px/1.4 var(--font-sans)' }}>
                        {ticket.alcance === 'otro' ? (
                          'Afecta a los instrumentos que describas'
                        ) : (
                          <>
                            Afecta a <b style={{ fontWeight: '500' }}>{conjunto.length}</b>{' '}
                            {conjunto.length === 1 ? 'instrumento' : 'instrumentos'}
                          </>
                        )}
                      </span>
                      <div className="pr-chips">
                        {conjunto.slice(0, 6).map((f) => (
                          <span key={f.id} className="tag">
                            {nemo(f)}
                          </span>
                        ))}
                        {conjunto.length > 6 ? (
                          <span className="tag">y {conjunto.length - 6} más</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="pr-fld">
                      <span className="lb">Prioridad</span>
                      <div
                        className="seg"
                        role="group"
                        aria-label="Prioridad"
                        style={{ justifySelf: 'start' }}
                      >
                        <button
                          type="button"
                          aria-pressed={!ticket.urgente}
                          onClick={() => setTicket({ ...ticket, urgente: false })}
                        >
                          Normal
                        </button>
                        <button
                          type="button"
                          aria-pressed={ticket.urgente}
                          onClick={() => setTicket({ ...ticket, urgente: true })}
                        >
                          Urgente
                        </button>
                      </div>
                    </div>
                    {ticket.error ? (
                      <div className="pr-err" role="alert">
                        Cuenta qué necesitas antes de enviar.
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button className="btn btn-primary" type="button" onClick={enviaTicket}>
                        {lado === 'bpo' ? 'Abrir el ticket' : 'Enviar a varenne'}
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={cierraTodo}>
                        Cancelar
                      </button>
                    </div>
                    <span className="mini">
                      El pedido se sigue en Tickets, con su estado y la respuesta. varenne prepara;
                      la decisión es tuya.
                    </span>
                  </div>
                </aside>
              </>
            )
          })()
        : null}{' '}
      {toast ? (
        <div className={`toast ${hayBarra ? 'up' : ''}`} role="status">
          <div className="snackbar">
            {toast.texto}
            {toast.deshacer ? (
              <button
                type="button"
                onClick={() => {
                  setMarcadas(toast.deshacer ?? [])
                  setToast(null)
                }}
              >
                Deshacer
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  )
}

/** Ajuste propuesto en el panel: la decisión de la sesión o, en el BPO, los botones de cuatro ojos. */
function BloqueAjuste({
  fila,
  decision,
  puedeDecidir,
  rechazando,
  motivo,
  ahora,
  alRechazar,
  alMotivo,
  alDecidir,
}: {
  fila: FilaPrecio
  decision: DecisionAjuste | undefined
  puedeDecidir: boolean
  rechazando: boolean
  motivo: string
  ahora: number
  alRechazar: () => void
  alMotivo: (m: string) => void
  alDecidir: (estado: DecisionAjuste['estado']) => void
}) {
  if (decision) {
    return (
      <div className="pr-ajuste">
        <EstadoAccion
          texto={decision.estado === 'Aprobado' ? 'Ajuste aprobado' : 'Ajuste rechazado'}
          en={decision.en}
          tono={decision.estado === 'Aprobado' ? 'c-ok' : 'c-err'}
        />
        <span className="mini">
          {decision.estado === 'Aprobado'
            ? `${fila.ajusteTipo} aprobada por ${nombrePersona(decision.personaId)}, Head del BPO, ${haceCuanto(decision.en, ahora)}. Queda en el linaje del precio.`
            : `Rechazado por ${nombrePersona(decision.personaId)}, Head del BPO, ${haceCuanto(decision.en, ahora)}. Motivo: ${decision.motivo ?? ''}. El precio vigente no cambió.`}
        </span>
      </div>
    )
  }
  if (!puedeDecidir) {
    return (
      <div className="pr-ajuste">
        <span className="mini">
          El ajuste espera la aprobación del Head del BPO: quien propone no aprueba.
        </span>
      </div>
    )
  }
  const motivoOk = motivo.trim().length >= 10
  return (
    <div className="pr-ajuste">
      <span className="mini">Quien propone no aprueba: lo decide el Head del BPO.</span>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button className="btn btn-accent" type="button" onClick={() => alDecidir('Aprobado')}>
          Aprobar como Head del BPO
        </button>
        {rechazando ? null : (
          <button className="btn btn-secondary" type="button" onClick={alRechazar}>
            Rechazar con motivo
          </button>
        )}
      </div>
      {rechazando ? (
        <div style={{ display: 'grid', gap: '8px' }}>
          <label className="mini" htmlFor="pr-motivo">
            Motivo del rechazo (mínimo 10 caracteres)
          </label>
          <textarea
            id="pr-motivo"
            className="input"
            rows={2}
            value={motivo}
            onChange={(e) => alMotivo(e.target.value)}
          />
          <div>
            <button
              className="btn btn-secondary"
              type="button"
              disabled={!motivoOk}
              onClick={() => alDecidir('Rechazado')}
            >
              Rechazar el ajuste
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
