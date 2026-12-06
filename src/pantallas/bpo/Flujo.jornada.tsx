// Flujo de ingesta · la jornada de hoy en vivo. Bosque (titular, cuadritos por archivo, KPIs) → panel de avance por
// grupo (una fila por archivo con su barrita de controles) → detalle del archivo → detalle del control → registro crudo
// con su linaje. La secuencia sale de jornada-ingesta.json; el reloj solo elige el instante que se mira.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { fecha } from '@/varenne/formato'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { definirMapa, haceCuanto, useAhora, useMapa } from '@/comp/sesion'
import { exportarCSV, type Columna } from '@/comp/exportar'
import { ANALISTA_ID } from '@/datos/vistas-bpo'
import {
  AGRUPACIONES,
  AHORA,
  ENLACE,
  ESTADO,
  ESTADO_REGISTRO,
  ETAPA,
  FECHA_JORNADA,
  FILTROS,
  FIN,
  INICIO,
  MOTORES,
  RES_CONTROL,
  TIPO,
  agrupar,
  archivosDe,
  claveReintento,
  duracion,
  filtrar,
  historialTexto,
  hhmm,
  hhmmss,
  logJornada,
  nombreArchivo,
  nombreFirma,
  resumen,
  rotuloJornada,
  subArchivo,
  titular,
  valorFila,
  vistas as vistasEn,
  type Agrupacion,
  type Aprobacion,
  type ControlEnT,
  type EstadoArchivo,
  type EventoLog,
  type FilaFalla,
  type Filtro,
  type MarcaPersona,
  type Orden,
  type Reintento,
  type SesionFlujo,
  type VistaArchivo,
} from './Flujo.datos'

// Claves de sesión de esta pantalla (solo /bpo/flujo las lee).
export const FLUJO_APROBADOS = definirMapa<Aprobacion>('bpo.flujo.aprobados')
export const FLUJO_REENVIOS = definirMapa<MarcaPersona>('bpo.flujo.reenvios')
export const FLUJO_REVISADOS = definirMapa<MarcaPersona>('bpo.flujo.revisados')
export const FLUJO_REINTENTOS = definirMapa<Reintento>('bpo.flujo.reintentos')

const POR_GRUPO = 6
const VELOCIDADES = [1, 10, 60]
const HORAS = [6, 7, 8, 9, 10].map((h) => h * 3600)
const pct = (s: number) => `${(((s - INICIO) / (FIN - INICIO)) * 100).toFixed(3)}%`

/** Clase del cuadrito por estado del archivo. */
/** Texto de celda que parte por palabra: los encabezados «a;b;c» parten después de cada «;». */
function Partible({ texto }: { texto: string }) {
  const partes = texto.split(';')
  return (
    <span className="jr-cel" title={texto}>
      {partes.map((p, i) => (
        <span key={i}>
          {p}
          {i < partes.length - 1 ? (
            <>
              ;<wbr />
            </>
          ) : null}
        </span>
      ))}
    </span>
  )
}

const CUADRO: Record<EstadoArchivo, string> = {
  aprobado: 'q-ok',
  alerta: 'q-warn',
  bloqueado: 'q-err',
  control: 'q-run',
  fila: 'q-fila',
  esperado: 'q-cola',
  atrasado: 'q-late',
}
const LEYENDA: { e: EstadoArchivo[]; l: string; c: string }[] = [
  { e: ['aprobado'], l: 'Recibido y aprobado', c: 'q-ok' },
  { e: ['control', 'fila'], l: 'En control', c: 'q-run' },
  { e: ['alerta'], l: 'Con alerta', c: 'q-warn' },
  { e: ['bloqueado'], l: 'Bloqueado', c: 'q-err' },
  { e: ['esperado'], l: 'Esperado, en cola', c: 'q-cola' },
  { e: ['atrasado'], l: 'Atrasado', c: 'q-late' },
]
const CUADRO_CONTROL: Record<ControlEnT['estado'], string> = {
  pasa: 'q-ok',
  falla: 'q-err',
  no_aplica: 'q-na',
  corriendo: 'q-run',
  pendiente: 'q-cola',
  omitido: 'q-omit',
}

function useReloj() {
  const [t, setT] = useState(AHORA)
  const [vivo, setVivo] = useState(true)
  const [vel, setVel] = useState(1)
  const ultimo = useRef<number | null>(null)
  useEffect(() => {
    if (!vivo) {
      ultimo.current = null
      return
    }
    const id = window.setInterval(() => {
      const ahora = performance.now()
      const antes = ultimo.current ?? ahora
      ultimo.current = ahora
      setT((x) => {
        const sig = Math.min(FIN, x + ((ahora - antes) / 1000) * vel)
        if (sig >= FIN) setVivo(false)
        return sig
      })
    }, 250)
    return () => window.clearInterval(id)
  }, [vivo, vel])
  return { t, setT, vivo, setVivo, vel, setVel }
}

export default function JornadaIngesta() {
  const [cliente] = useClienteBpo()
  const reloj = useReloj()
  const seg = Math.floor(reloj.t)
  const aprobados = useMapa(FLUJO_APROBADOS)
  const reenvios = useMapa(FLUJO_REENVIOS)
  const revisados = useMapa(FLUJO_REVISADOS)
  const reintentos = useMapa(FLUJO_REINTENTOS)
  const sesion: SesionFlujo = useMemo(
    () => ({ aprobados, reenvios, revisados, reintentos }),
    [aprobados, reenvios, revisados, reintentos],
  )
  const archivos = useMemo(() => archivosDe(firmasVisibles(cliente)), [cliente])
  const vs = useMemo(() => vistasEn(archivos, seg, sesion), [archivos, seg, sesion])
  const r = useMemo(() => resumen(vs), [vs])

  const [por, setPor] = useState<Agrupacion>('cliente')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [orden, setOrden] = useState<Orden>('prioridad')
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({})
  const [sel, setSel] = useState<{ id: string; control?: string; fila?: number } | null>(null)
  const origenFoco = useRef<HTMLElement | null>(null)

  const gruposBosque = useMemo(() => agrupar(vs, por, 'llegada'), [vs, por])
  const visibles = useMemo(() => filtrar(vs, filtro), [vs, filtro])
  const grupos = useMemo(() => agrupar(visibles, por, orden), [visibles, por, orden])
  const actual = sel ? vs.find((v) => v.a.id === sel.id) : undefined

  const abrir = (id: string, ev?: { currentTarget: HTMLElement }) => {
    origenFoco.current = ev?.currentTarget ?? (document.activeElement as HTMLElement | null)
    setSel({ id })
  }
  const cerrar = () => {
    setSel(null)
    origenFoco.current?.focus()
  }
  useEffect(() => {
    if (!sel) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSel(null)
        origenFoco.current?.focus()
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [sel])

  const exportarLog = () => {
    const log: EventoLog[] = logJornada(vs, seg)
    const nombre = (id: string) => {
      const v = vs.find((x) => x.a.id === id)
      return v
        ? {
            cliente: nombreFirma(v.a.firmaId),
            origen: v.a.origen,
            archivo: `${nombreArchivo(v.a)} · ${v.a.archivo}`,
          }
        : null
    }
    const hora = (en: number) =>
      new Date(en).toLocaleTimeString('es-CL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    const acciones: EventoLog[] = []
    const agregar = (
      mapa: Readonly<Record<string, MarcaPersona>>,
      evento: (id: string) => string,
      resultado: (m: MarcaPersona) => string,
    ) => {
      for (const [id, m] of Object.entries(mapa)) {
        const [archivoId, control] = id.split('|')
        const n = nombre(archivoId)
        if (n)
          acciones.push({
            t: seg,
            hora: hora(m.en),
            ...n,
            evento: evento(id),
            control: control ?? '',
            resultado: resultado(m),
            duracion: '',
          })
      }
    }
    agregar(
      aprobados,
      () => 'Aprobado con justificación · Josefa Muñoz',
      (m) => (m as Aprobacion).texto,
    )
    agregar(
      reenvios,
      () => 'Reenvío pedido al custodio · Josefa Muñoz',
      () => '',
    )
    agregar(
      revisados,
      () => 'Marcado como revisado · Josefa Muñoz',
      () => '',
    )
    agregar(
      reintentos,
      () => 'Control reintentado · Josefa Muñoz',
      (m) => `desde las ${hhmmss((m as Reintento).t)} de la jornada`,
    )
    const cols: Columna<EventoLog>[] = [
      { titulo: 'Hora', valor: (e) => e.hora },
      { titulo: 'Cliente', valor: (e) => e.cliente },
      { titulo: 'Custodio o fuente', valor: (e) => e.origen },
      { titulo: 'Archivo', valor: (e) => e.archivo },
      { titulo: 'Evento', valor: (e) => e.evento },
      { titulo: 'Control', valor: (e) => e.control },
      { titulo: 'Resultado', valor: (e) => e.resultado },
      { titulo: 'Duración', valor: (e) => e.duracion },
    ]
    exportarCSV(
      `Log de la jornada de ingesta ${fecha(FECHA_JORNADA)} hasta las ${hhmm(seg)}`,
      cols,
      [...log, ...acciones],
    )
  }

  return (
    <div className="pg jr">
      <div className="page-head jr-head">
        <div className="jr-head-t">
          <h1>Flujo de ingesta</h1>
          <div className="pg-meta">
            {rotuloJornada()} · llegan los archivos de los custodios y las fuentes de precio y pasan
            los controles de QA
          </div>
        </div>
        <SelectorClienteBpo className="jr-cli" />
      </div>

      <Reloj reloj={reloj} />

      <section className="jr-card jr-bosque" aria-label="La jornada de un vistazo">
        <div className="jr-tit">
          <p className="jr-h2" aria-live="polite">
            {titular(r)}
          </p>
          <p className="jr-sub">
            {cliente === 'todas' ? 'Los 4 clientes' : nombreFirma(cliente)} · {r.total} archivos
            esperados hoy · a las {hhmm(seg)}
          </p>
        </div>
        <div className="jr-kpis">
          <Kpi
            l="Recibidos"
            v={`${r.recibidos} de ${r.total}`}
            s={`${r.atrasados} ${r.atrasados === 1 ? 'atrasado' : 'atrasados'} · ${r.porEstado.esperado} por llegar`}
          />
          <Kpi
            l="Controles ejecutados"
            v={`${r.controlesHechos} de ${r.controlesTotal}`}
            s={`${r.controlesFallan} ${r.controlesFallan === 1 ? 'falla' : 'fallan'}`}
          />
          <Kpi
            l="Motores de control"
            v={`${r.enControl} de ${MOTORES} ocupados`}
            s={`${r.enFila} en fila de control`}
          />
          <Kpi
            l="Tiempo medio por archivo"
            v={r.medio === null ? '—' : duracion(r.medio)}
            s="De inicio a fin de los controles"
          />
        </div>
        <div className="jr-bar-h">
          <div className="seg jr-seg" role="group" aria-label="Agrupar por">
            {AGRUPACIONES.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={por === g.id}
                onClick={() => setPor(g.id)}
              >
                {g.l}
              </button>
            ))}
          </div>
          <ul className="jr-ley" aria-label="Leyenda">
            {LEYENDA.map((l) => (
              <li key={l.l}>
                <i className={`q ${l.c}`} aria-hidden="true" />
                {l.l} <b>{l.e.reduce((s, e) => s + r.porEstado[e], 0)}</b>
              </li>
            ))}
          </ul>
        </div>
        <div className="jr-bosque-g">
          {gruposBosque.map((g) => (
            <div key={g.id} className="jr-bg">
              <div className="jr-bg-l">
                <b>{g.nombre}</b>
                <span>
                  {g.resumen.procesados}/{g.resumen.total}
                </span>
              </div>
              <div className="jr-qs" role="group" aria-label={`${g.nombre}: ${titular(g.resumen)}`}>
                {g.vistas.map((v) => (
                  <button
                    key={v.a.id}
                    type="button"
                    tabIndex={-1}
                    className={`q ${CUADRO[v.estado]}${v.reciente ? ' nuevo' : ''}${sel?.id === v.a.id ? ' sel' : ''}`}
                    title={`${nombreArchivo(v.a)} · ${subArchivo(v.a)} · ${v.texto}`}
                    aria-label={`${nombreArchivo(v.a)}, ${v.texto}`}
                    onClick={(e) => abrir(v.a.id, e)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="jr-card jr-lista" aria-label="Avance por archivo">
        <div className="jr-lista-h">
          <div>
            <div className="card-t">Avance por archivo</div>
            <div className="card-s">
              Cada archivo con sus controles de QA, en orden de{' '}
              {orden === 'prioridad' ? 'prioridad: lo que pide acción arriba' : 'llegada'}.
            </div>
          </div>
          <div className="jr-lista-acc">
            <label className="jr-ord">
              <span>Orden</span>
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value as Orden)}
                aria-label="Orden"
              >
                <option value="prioridad">Prioridad</option>
                <option value="llegada">Llegada</option>
              </select>
            </label>
            <button className="btn btn-secondary jr-btn" type="button" onClick={exportarLog}>
              Exportar log de la jornada
            </button>
          </div>
        </div>
        <div className="jr-fil" role="group" aria-label="Filtrar por estado">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              className="jr-pill"
              type="button"
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.l} <b>{filtrar(vs, f.id).length}</b>
            </button>
          ))}
        </div>
        {grupos.length === 0 ? (
          <div className="jr-vacio">
            <span>Ningún archivo en este estado a las {hhmm(seg)}.</span>
            <button
              className="btn btn-secondary jr-btn"
              type="button"
              onClick={() => setFiltro('todos')}
            >
              Ver todos
            </button>
          </div>
        ) : null}
        {grupos.map((g) => {
          const abierto = abiertos[g.id] ?? false
          const filas = abierto ? g.vistas : g.vistas.slice(0, POR_GRUPO)
          const resto = g.vistas.length - POR_GRUPO
          return (
            <div key={g.id} className="jr-g">
              <div className="jr-g-h">
                <div className="jr-g-t">
                  <b>{g.nombre}</b>
                  <span className="jr-g-n">
                    {g.resumen.procesados}/{g.resumen.total}
                  </span>
                  <span className="jr-g-s">{g.sub}</span>
                </div>
                <div className="jr-g-bar" aria-hidden="true">
                  {(
                    [
                      'aprobado',
                      'alerta',
                      'bloqueado',
                      'control',
                      'fila',
                      'atrasado',
                      'esperado',
                    ] as EstadoArchivo[]
                  ).map((e) =>
                    g.resumen.porEstado[e] ? (
                      <i
                        key={e}
                        className={CUADRO[e]}
                        style={{ flexGrow: g.resumen.porEstado[e] }}
                      />
                    ) : null,
                  )}
                </div>
              </div>
              <ul className="jr-rows">
                {filas.map((v) => (
                  <li key={v.a.id}>
                    <FilaArchivo v={v} sel={sel?.id === v.a.id} onAbrir={(e) => abrir(v.a.id, e)} />
                  </li>
                ))}
              </ul>
              {resto > 0 ? (
                <button
                  className="jr-mas"
                  type="button"
                  aria-expanded={abierto}
                  onClick={() => setAbiertos((x) => ({ ...x, [g.id]: !abierto }))}
                >
                  {abierto ? 'Mostrar menos' : `Mostrar ${resto} más`}
                </button>
              ) : null}
            </div>
          )
        })}
      </section>

      {actual ? (
        <>
          <div className="dv" onClick={cerrar} />
          <aside
            className="dr jr-dr"
            aria-label="Detalle del archivo"
            role="dialog"
            aria-modal="true"
          >
            <Detalle v={actual} sel={sel!} setSel={setSel} cerrar={cerrar} t={seg} />
          </aside>
        </>
      ) : null}
    </div>
  )
}

function Kpi({ l, v, s }: { l: string; v: string; s: string }) {
  return (
    <div className="jr-kpi">
      <span className="jr-kpi-l">{l}</span>
      <b className="jr-kpi-v">{v}</b>
      <span className="jr-kpi-s">{s}</span>
    </div>
  )
}

function Reloj({ reloj }: { reloj: ReturnType<typeof useReloj> }) {
  const { t, setT, vivo, setVivo, vel, setVel } = reloj
  const alCierre = FIN
  return (
    <section className="jr-card jr-reloj" aria-label="Reloj de la jornada">
      <div className="jr-reloj-a">
        <span className={`jr-vivo${vivo ? ' on' : ''}`}>
          <i aria-hidden="true" />
          {vivo ? 'En vivo' : t >= FIN ? 'Jornada cerrada' : 'En pausa'}
        </span>
        <time className="jr-hora" aria-live="off">
          {hhmmss(Math.floor(t))}
        </time>
        <button
          className="icon-btn jr-play"
          type="button"
          aria-label={vivo ? 'Pausar la jornada' : 'Reanudar la jornada'}
          onClick={() => {
            if (!vivo && t >= FIN) setT(AHORA)
            setVivo(!vivo)
          }}
        >
          {vivo ? (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7 5v10M13 5v10" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7 5l8 5-8 5z" />
            </svg>
          )}
        </button>
        <div className="seg jr-seg jr-vel" role="group" aria-label="Velocidad">
          {VELOCIDADES.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={vel === x}
              onClick={() => setVel(x)}
              title={x === 1 ? 'Tiempo real' : `${x} segundos de jornada por segundo`}
            >
              {x}×
            </button>
          ))}
        </div>
        <div className="jr-saltos">
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            aria-pressed={Math.floor(t) === AHORA}
            onClick={() => setT(AHORA)}
          >
            Ahora · {hhmm(AHORA)}
          </button>
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            aria-pressed={Math.floor(t) === alCierre}
            onClick={() => {
              setVivo(false)
              setT(alCierre)
            }}
          >
            Al cierre de la ventana · {hhmm(alCierre)}
          </button>
        </div>
      </div>
      <div className="jr-eje">
        <input
          type="range"
          min={INICIO}
          max={FIN}
          step={15}
          value={Math.floor(t)}
          aria-label="Hora de la jornada"
          aria-valuetext={hhmmss(Math.floor(t))}
          onChange={(e) => setT(Number(e.target.value))}
          style={{ '--p': pct(t) } as CSSProperties}
        />
        <div className="jr-ticks" aria-hidden="true">
          {HORAS.map((h) => (
            <i key={h} style={{ left: pct(h) }}>
              {hhmm(h)}
            </i>
          ))}
          <b className="ahora" style={{ left: pct(AHORA) }} title={`Ahora · ${hhmm(AHORA)}`} />
        </div>
      </div>
    </section>
  )
}

function MiniControles({ v }: { v: VistaArchivo }) {
  return (
    <span className="jr-mini" aria-hidden="true">
      {v.controles.map((c) => (
        <i key={c.codigo} className={`q ${CUADRO_CONTROL[c.estado]}`} />
      ))}
    </span>
  )
}

function IconoEstado({ e }: { e: EstadoArchivo }) {
  if (e === 'aprobado') return null
  if (e === 'control') return <span className="jr-ic run" aria-hidden="true" />
  return <span className={`jr-ic ${CUADRO[e]}`} aria-hidden="true" />
}

function FilaArchivo({
  v,
  sel,
  onAbrir,
}: {
  v: VistaArchivo
  sel: boolean
  onAbrir: (e: { currentTarget: HTMLElement }) => void
}) {
  const ahora = useAhora()
  return (
    <button
      className={`jr-row e-${v.estado}${sel ? ' sel' : ''}${v.reciente ? ' nuevo' : ''}`}
      type="button"
      onClick={onAbrir}
    >
      <span className="jr-row-n">
        <b>{nombreArchivo(v.a)}</b>
        <span>{subArchivo(v.a)}</span>
      </span>
      <MiniControles v={v} />
      <span className="jr-row-e">
        <IconoEstado e={v.estado} />
        <span>{v.texto}</span>
      </span>
      <span className="jr-row-m">
        {v.excepcion ? (
          <span className="chip c-ok">Aprobado por ti · {haceCuanto(v.excepcion.en, ahora)}</span>
        ) : null}
        {v.reenvio ? (
          <span className="chip c-wait">Reenvío pedido · {haceCuanto(v.reenvio.en, ahora)}</span>
        ) : null}
        {v.revisado ? (
          <span className="chip c-pend">Revisado · {haceCuanto(v.revisado.en, ahora)}</span>
        ) : null}
      </span>
    </button>
  )
}

// ───────── detalle: archivo → control → registro ─────────
type Sel = { id: string; control?: string; fila?: number }

function Detalle({
  v,
  sel,
  setSel,
  cerrar,
  t,
}: {
  v: VistaArchivo
  sel: Sel
  setSel: (s: Sel) => void
  cerrar: () => void
  t: number
}) {
  const c = sel.control ? v.controles.find((x) => x.codigo === sel.control) : undefined
  const f = c && sel.fila !== undefined ? c.filas[sel.fila] : undefined
  const cerrarRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    cerrarRef.current?.focus()
  }, [])
  const migas: { l: string; ir?: () => void }[] = [
    { l: nombreArchivo(v.a), ir: c ? () => setSel({ id: v.a.id }) : undefined },
  ]
  if (c)
    migas.push({
      l: `${c.codigo} · ${c.cat.nombre}`,
      ir: f ? () => setSel({ id: v.a.id, control: c.codigo }) : undefined,
    })
  if (f) migas.push({ l: `Línea ${f.linea}` })
  return (
    <>
      <div className="dr-head">
        <div className="top">
          <nav className="jr-migas" aria-label="Ruta del detalle">
            {migas.map((m, i) => (
              <span key={i}>
                {i ? <span aria-hidden="true"> › </span> : null}
                {m.ir ? (
                  <button type="button" onClick={m.ir}>
                    {m.l}
                  </button>
                ) : (
                  <b>{m.l}</b>
                )}
              </span>
            ))}
          </nav>
          <button
            className="icon-btn"
            type="button"
            aria-label="Cerrar"
            onClick={cerrar}
            ref={cerrarRef}
          >
            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
            </svg>
          </button>
        </div>
        {f && c ? (
          <h3>Registro crudo · línea {f.linea}</h3>
        ) : c ? (
          <h3>{c.cat.nombre}</h3>
        ) : (
          <h3>{nombreArchivo(v.a)}</h3>
        )}
        <div className="jr-dr-chips">
          <span className="tag">{nombreFirma(v.a.firmaId)}</span>
          {c ? (
            <span className={`chip ${RES_CONTROL[c.estado].chip}`}>{RES_CONTROL[c.estado].l}</span>
          ) : (
            <span className={`chip ${ESTADO[v.estado].chip}`}>{v.texto}</span>
          )}
        </div>
        {!c ? <AccionesArchivo v={v} /> : !f ? <AccionesControl v={v} c={c} t={t} /> : null}
      </div>
      <div className="dr-body">
        {f && c ? (
          <Registro f={f} c={c} v={v} />
        ) : c ? (
          <DetalleControl
            v={v}
            c={c}
            abrirFila={(i) => setSel({ id: v.a.id, control: c.codigo, fila: i })}
          />
        ) : (
          <DetalleArchivo v={v} abrirControl={(cod) => setSel({ id: v.a.id, control: cod })} />
        )}
      </div>
    </>
  )
}

function AccionesArchivo({ v }: { v: VistaArchivo }) {
  const [justif, setJustif] = useState<string | null>(null)
  const [error, setError] = useState('')
  const id = v.a.id
  const quien = () => ({ personaId: ANALISTA_ID, en: Date.now() })
  const detalle = `${nombreArchivo(v.a)} · ${nombreFirma(v.a.firmaId)}`
  const puedeAprobar = (v.estado === 'alerta' || v.estado === 'bloqueado') && !v.excepcion
  const puedeReenvio = (v.estado === 'atrasado' || v.falla !== null) && !v.reenvio
  const confirmar = () => {
    const txt = (justif ?? '').trim()
    if (txt.length < 15) {
      setError('Escribe al menos 15 caracteres: qué revisaste y por qué se puede aprobar.')
      return
    }
    FLUJO_APROBADOS.hacer(id, { texto: txt, ...quien() }, 'Aprobado con justificación', { detalle })
    setJustif(null)
    setError('')
  }
  return (
    <div className="jr-acc">
      <div className="jr-acc-b">
        {puedeAprobar && justif === null ? (
          <button className="btn btn-primary jr-btn" type="button" onClick={() => setJustif('')}>
            Aprobar con justificación
          </button>
        ) : null}
        {v.excepcion ? (
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            onClick={() => FLUJO_APROBADOS.hacer(id, undefined, 'Aprobación retirada', { detalle })}
          >
            Retirar aprobación
          </button>
        ) : null}
        {puedeReenvio ? (
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            onClick={() =>
              FLUJO_REENVIOS.hacer(id, quien(), `Reenvío pedido a ${v.a.origen}`, {
                detalle: `${v.a.archivo} · ${nombreFirma(v.a.firmaId)}`,
              })
            }
          >
            Pedir reenvío {v.a.firmaId === null ? 'a la fuente' : 'al custodio'}
          </button>
        ) : null}
        {v.revisado ? (
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            onClick={() =>
              FLUJO_REVISADOS.hacer(id, undefined, 'Marca de revisado quitada', { detalle })
            }
          >
            Quitar marca de revisado
          </button>
        ) : (
          <button
            className="btn btn-secondary jr-btn"
            type="button"
            onClick={() =>
              FLUJO_REVISADOS.hacer(id, quien(), 'Archivo marcado como revisado', { detalle })
            }
          >
            Marcar como revisado
          </button>
        )}
      </div>
      {justif !== null ? (
        <div className="jr-just">
          <label htmlFor="jr-just-t">Justificación</label>
          <textarea
            id="jr-just-t"
            rows={3}
            value={justif}
            onChange={(e) => {
              setJustif(e.target.value)
              if (error) setError('')
            }}
            placeholder="Qué revisaste y por qué se puede aprobar. Queda en el log de la jornada."
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'jr-just-e' : undefined}
          />
          {error ? (
            <span className="jr-err" id="jr-just-e">
              {error}
            </span>
          ) : null}
          <div className="jr-acc-b">
            <button className="btn btn-primary jr-btn" type="button" onClick={confirmar}>
              Aprobar
            </button>
            <button
              className="btn btn-secondary jr-btn"
              type="button"
              onClick={() => {
                setJustif(null)
                setError('')
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function AccionesControl({ v, c, t }: { v: VistaArchivo; c: ControlEnT; t: number }) {
  if (c.resultado !== 'falla' || c.estado === 'corriendo' || c.estado === 'pendiente') return null
  const k = claveReintento(v.a.id, c.codigo)
  return (
    <div className="jr-acc">
      <div className="jr-acc-b">
        <button
          className="btn btn-primary jr-btn"
          type="button"
          onClick={() =>
            FLUJO_REINTENTOS.hacer(
              k,
              { t, personaId: ANALISTA_ID, en: Date.now() },
              `Control ${c.codigo} reintentado`,
              {
                detalle: 'Mismo archivo y mismas reglas: parte de la etapa que falló',
                textoDeshecho: 'Reintento retirado',
              },
            )
          }
        >
          Reintentar control
        </button>
        {c.cat.enlace ? (
          <a className="btn btn-secondary jr-btn" href={ENLACE[c.cat.enlace].href}>
            {ENLACE[c.cat.enlace].l}
          </a>
        ) : null}
      </div>
    </div>
  )
}

function Hechos({ filas }: { filas: [string, ReactNode][] }) {
  return (
    <dl className="jr-dl">
      {filas.map(([k, val]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{val}</dd>
        </div>
      ))}
    </dl>
  )
}

function DetalleArchivo({
  v,
  abrirControl,
}: {
  v: VistaArchivo
  abrirControl: (cod: string) => void
}) {
  const a = v.a
  const ahora = useAhora()
  const h = historialTexto(a.historial)
  const afectados = v.controles.flatMap((c) => c.filas.map((f, i) => ({ c, f, i })))
  const estadoLlegada =
    a.llega === null || v.estado === 'esperado' || v.estado === 'atrasado' ? '—' : hhmmss(a.llega)
  return (
    <>
      {v.excepcion || v.reenvio || v.revisado ? (
        <ul className="jr-ses">
          {v.excepcion ? (
            <li>
              <b>Aprobado con justificación por ti · {haceCuanto(v.excepcion.en, ahora)}</b>
              <span>«{v.excepcion.texto}»</span>
            </li>
          ) : null}
          {v.reenvio ? (
            <li>
              <b>
                Reenvío pedido a {a.origen} por ti · {haceCuanto(v.reenvio.en, ahora)}
              </b>
              <span>
                Se pidió el archivo {a.archivo} de nuevo por{' '}
                {v.ventana?.canal ?? 'el canal pactado'}.
              </span>
            </li>
          ) : null}
          {v.revisado ? (
            <li>
              <b>Revisado por ti · {haceCuanto(v.revisado.en, ahora)}</b>
            </li>
          ) : null}
        </ul>
      ) : null}
      <Hechos
        filas={[
          ['Cliente', nombreFirma(a.firmaId)],
          [a.firmaId === null ? 'Contenido' : 'Familia o cliente', a.familia],
          ...(a.cuentaRef
            ? ([['Cuenta', `${a.cuentaRef} · ${TIPO[a.tipo].l.toLowerCase()}`]] as [
                string,
                ReactNode,
              ][])
            : []),
          [a.firmaId === null ? 'Fuente de precio' : 'Custodio', a.origen],
          [
            'Canal y ventana',
            v.ventana
              ? `${v.ventana.canal} · ${v.ventana.desde} a ${v.ventana.hasta} · corte ${v.ventana.corte}`
              : '—',
          ],
          ['Llegó', estadoLlegada],
          ['Archivo', <code key="f">{a.archivo}</code>],
          [
            'sha256',
            a.sha && estadoLlegada !== '—' ? <code key="s">{a.sha.slice(0, 16)}…</code> : '—',
          ],
          ['Filas', String(a.filas)],
          ['Corrida', a.corrida && estadoLlegada !== '—' ? <code key="c">{a.corrida}</code> : '—'],
          [
            'Duración del control',
            v.dur === null
              ? '—'
              : `${duracion(v.dur)}${v.estado === 'control' ? ' hasta ahora' : ''}`,
          ],
          [
            'Cierres anteriores',
            a.historial
              ? `${h.aTiempo} a tiempo · ${h.tarde} tarde · ${h.falto} sin archivo (últimos ${a.historial.length})`
              : '—',
          ],
        ]}
      />
      <div>
        <div className="jr-sec-t">Controles de QA</div>
        <p className="jr-sec-s">
          {v.hechos} de {v.total} ejecutados. Cada control con su resultado, su duración y la regla
          del SDD que aplica.
        </p>
        <ol className="jr-tl">
          {v.controles.map((c) => (
            <li key={c.codigo}>
              <button
                className={`jr-tl-b s-${c.estado}`}
                type="button"
                onClick={() => abrirControl(c.codigo)}
              >
                <i className={`q ${CUADRO_CONTROL[c.estado]}`} aria-hidden="true" />
                <span className="jr-tl-n">
                  <b>
                    <code>{c.codigo}</code> {c.cat.nombre}
                  </b>
                  <span>
                    {ETAPA[c.cat.etapa]} ·{' '}
                    {c.estado === 'pendiente' || c.estado === 'omitido' ? c.cat.regla : c.detalle}
                  </span>
                  {c.reintento ? (
                    <span className="jr-tl-r">
                      Reintentado por ti · {haceCuanto(c.reintento.en, ahora)} · mismo archivo y
                      mismas reglas
                    </span>
                  ) : null}
                </span>
                <span className="jr-tl-m">
                  <span className={`chip ${RES_CONTROL[c.estado].chip}`}>
                    {RES_CONTROL[c.estado].l}
                  </span>
                  <span className="jr-tl-d">
                    {c.inicio !== null && c.estado !== 'pendiente' ? `${hhmmss(c.inicio)} · ` : ''}
                    {c.dur !== null && c.estado !== 'pendiente' && c.estado !== 'corriendo'
                      ? duracion(c.dur)
                      : c.estado === 'corriendo'
                        ? 'en ejecución'
                        : ''}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <div className="jr-sec-t">Registros afectados</div>
        {afectados.length === 0 ? (
          <p className="jr-sec-s">
            Ningún registro con falla {v.hechos < v.total ? 'hasta ahora' : 'en este archivo'}.
          </p>
        ) : (
          <ul className="jr-afe">
            {afectados.map(({ c, f, i }) => (
              <li key={`${c.codigo}-${i}`}>
                <span>
                  <b>
                    Línea {f.linea} · {f.clave}
                  </b>
                  <span>
                    {c.codigo} · {ESTADO_REGISTRO[f.estado]}
                  </span>
                </span>
                <button className="jr-link" type="button" onClick={() => abrirControl(c.codigo)}>
                  Ver en el control
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function DetalleControl({
  v,
  c,
  abrirFila,
}: {
  v: VistaArchivo
  c: ControlEnT
  abrirFila: (i: number) => void
}) {
  const terminado = c.estado === 'pasa' || c.estado === 'falla' || c.estado === 'no_aplica'
  return (
    <>
      <p className="jr-evid">
        {terminado
          ? c.detalle
          : c.estado === 'omitido'
            ? 'El archivo quedó retenido por un control anterior: este control no se ejecuta hasta que llegue un archivo corregido.'
            : c.estado === 'corriendo'
              ? 'En ejecución.'
              : 'Espera su turno en la cola de control.'}
      </p>
      <Hechos
        filas={[
          ['Código', <code key="c">{c.codigo}</code>],
          ['Etapa', ETAPA[c.cat.etapa]],
          ['Regla', c.cat.regla],
          ['Fuente', c.cat.fuente],
          ['Tolerancia', c.cat.tolerancia],
          [
            'Bloquea',
            c.cat.bloquea ? 'Todo el archivo, si falla' : 'Solo la cartera afectada, si falla',
          ],
          [
            'Inició',
            c.inicio !== null && c.estado !== 'pendiente' && c.estado !== 'omitido'
              ? hhmmss(c.inicio)
              : '—',
          ],
          ['Duración', terminado && c.dur !== null ? duracion(c.dur) : '—'],
          ['Registros evaluados', terminado ? String(v.a.filas) : '—'],
          [
            'Evidencia',
            v.a.corrida && terminado ? (
              <code key="e">{`${v.a.corrida} · ${v.a.archivo}`}</code>
            ) : (
              '—'
            ),
          ],
        ]}
      />
      {c.reintento ? (
        <p className="jr-tl-r">
          Reintentado por ti a las {hhmmss(c.reintento.t)} de la jornada: mismo archivo y mismas
          reglas, mismo resultado.
        </p>
      ) : null}
      {c.estado === 'falla' ? (
        <div>
          <div className="jr-sec-t">Filas que fallan</div>
          <p className="jr-sec-s">
            Valor esperado contra el recibido. Toca una fila para ver el registro crudo y su linaje.
          </p>
          <div className="jr-tw">
            <table className="jr-t">
              <thead>
                <tr>
                  <th>Línea</th>
                  <th>Clave</th>
                  <th>Esperado</th>
                  <th>Recibido</th>
                  <th>Diferencia</th>
                </tr>
              </thead>
              <tbody>
                {c.filas.map((f, i) => (
                  <tr
                    key={i}
                    tabIndex={0}
                    onClick={() => abrirFila(i)}
                    onKeyDown={(e) =>
                      (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), abrirFila(i))
                    }
                  >
                    <td className="n">{f.linea}</td>
                    <td>
                      <Partible texto={f.clave} />
                    </td>
                    <td>
                      <Partible texto={valorFila(f.esperado, f.moneda)} />
                    </td>
                    <td>
                      <Partible texto={valorFila(f.recibido, f.moneda)} />
                    </td>
                    <td>
                      <Partible texto={valorFila(f.diferencia, f.moneda)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {c.filas.length === 0 ? (
            <p className="jr-sec-s">El control evalúa el archivo completo: no hay filas sueltas.</p>
          ) : null}
        </div>
      ) : null}
    </>
  )
}

function Registro({ f, c, v }: { f: FilaFalla; c: ControlEnT; v: VistaArchivo }) {
  const enc = f.encabezado.split(';')
  const val = f.crudo.split(';')
  const pasos: [string, ReactNode][] = [
    ['Archivo', <code key="a">{`${f.artefacto} · sha256 ${f.sha?.slice(0, 12) ?? '—'}…`}</code>],
    ['Línea', String(f.linea)],
    ['Corrida', <code key="r">{f.corrida}</code>],
    ['Etapa', `${ETAPA[f.etapa]} · se detuvo aquí`],
    ['Control', `${c.codigo} · ${c.cat.nombre}`],
    ['Regla aplicada', f.regla],
    ['Estado del registro', ESTADO_REGISTRO[f.estado]],
    [
      'Registro de destino',
      f.destino ? <code key="d">{f.destino}</code> : 'Ninguno: no se promueve',
    ],
    ['Caso', f.caso ? <code key="k">{f.caso}</code> : 'Sin caso abierto'],
  ]
  return (
    <>
      <div>
        <div className="jr-sec-t">staged_record</div>
        <pre className="jr-pre">
          {f.encabezado}
          {'\n'}
          {f.crudo}
        </pre>
      </div>
      {f.etapa === 'lectura' ? null : (
        <Hechos
          filas={enc.map(
            (k, i) =>
              [k, val[i] === undefined ? <em key={k}>falta</em> : val[i] || '·'] as [
                string,
                ReactNode,
              ],
          )}
        />
      )}
      <div>
        <div className="jr-sec-t">Esperado contra recibido</div>
        <Hechos
          filas={[
            ['Esperado', valorFila(f.esperado, f.moneda)],
            ['Recibido', valorFila(f.recibido, f.moneda)],
            ['Diferencia', valorFila(f.diferencia, f.moneda)],
          ]}
        />
      </div>
      <div>
        <div className="jr-sec-t">Linaje</div>
        <ol className="jr-lin">
          {pasos.map(([k, val]) => (
            <li key={k}>
              <span>{k}</span>
              <b>{val}</b>
            </li>
          ))}
        </ol>
        {c.cat.enlace ? (
          <a className="jr-link" href={ENLACE[c.cat.enlace].href}>
            {ENLACE[c.cat.enlace].l} ›
          </a>
        ) : null}
        <p className="jr-sec-s">
          {nombreFirma(v.a.firmaId)} · {v.a.origen}. Un registro con falla nunca se edita: se
          resuelve con un archivo corregido, un movimiento creado desde evidencia o una excepción
          aprobada.
        </p>
      </div>
    </>
  )
}
