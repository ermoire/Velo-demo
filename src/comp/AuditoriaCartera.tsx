// Auditoría de una cartera a pantalla completa (cliente y BPO): posiciones por clase de activo, plegables, y el linaje
// de la cifra elegida (del dato y del proceso). Toda la lógica está en src/datos/vistas-auditoria.ts; acá solo hay
// estado de la interfaz: posición elegida, grupos plegados, paneles, columnas, filtro y orden.
// Acciones (las mismas en /cliente/carteras y /bpo/carteras): justificar una señal de varenne o aceptarla como
// excepción (DECISIONES_SENAL en la sesión, con Deshacer; la fila, el grupo y el linaje del proceso cambian) y
// exportar la evidencia o la tabla a Excel (descarga real con lo que se ve).
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import EstadoAccion from '@/comp/EstadoAccion'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { exportarLibro, hojaContexto, type Tabla } from '@/comp/exportar'
import { DECISIONES_SENAL, deFirma, idEnFirma, useAhora, useMapa, type DecisionSenal } from '@/comp/sesion'
import { firmaActiva } from '@/datos/firma-seleccion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { HEAD_ID } from '@/datos/vistas-bpo'
import { compararDecimal, nombrePersona } from '@/varenne/lectura'
import { fechaHora } from '@/varenne/formato'
import cssAuditoria from './AuditoriaCartera.css?inline'
import {
  PRESETS,
  columnasDePreset,
  linajeCierre,
  linajePosicion,
  vistaAuditoria,
  type Celda,
  type ColId,
  type Columna,
  type FilaAuditoria,
} from '@/datos/vistas-auditoria'
import {
  ETIQUETA_DECISION,
  MIN_TEXTO_DECISION,
  celdaSenalGrupo,
  errorTextoDecision,
  eventosDecisiones,
  filaConDecision,
  resumenSenales,
  tablaEventos,
  tablaPosiciones,
  tablaSenales,
} from './AuditoriaCartera.logica'

const HOJAS: string[] = []

type Orden = 'valor' | 'peso' | 'rent' | 'contrib' | 'nombre'
const ORDENES: readonly { id: Orden; nombre: string }[] = [
  { id: 'valor', nombre: 'Valor' },
  { id: 'peso', nombre: 'Peso' },
  { id: 'rent', nombre: 'Rentabilidad' },
  { id: 'contrib', nombre: 'Contribución' },
  { id: 'nombre', nombre: 'Nombre' },
]
const ordenar =
  (o: Orden) =>
  (a: FilaAuditoria, b: FilaAuditoria): number => {
    if (o === 'nombre') return a.nombre.localeCompare(b.nombre, 'es')
    if (o === 'peso') return compararDecimal(b.dato.peso, a.dato.peso)
    if (o === 'rent') return compararDecimal(b.dato.rentabilidad, a.dato.rentabilidad)
    if (o === 'contrib') return compararDecimal(b.dato.contribucion, a.dato.contribucion)
    return compararDecimal(b.dato.valor, a.dato.valor)
  }

function CeldaVista({ c, col }: { c: Celda; col: Columna }) {
  if (col.tipo === 'sig')
    return (
      <span className={`c-sig ${c.cls === 'on' ? '' : 'mu'}`} data-col={col.id} title={c.t}>
        <i aria-hidden="true" />
        {c.t}
      </span>
    )
  if (col.tipo === 'dot')
    return (
      <span className={`c-dot ${c.cls}`} data-col={col.id}>
        <i aria-hidden="true" />
        {c.t}
      </span>
    )
  return (
    <span className={`${col.num ? 'n' : 'c-t'} ${c.cls === 'on' ? '' : c.cls}`} data-col={col.id}>
      {c.t}
    </span>
  )
}

const Icono = ({ d }: { d: string[] }) => (
  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
    {d.map((x) => (
      <path key={x} d={x} />
    ))}
  </svg>
)

export default function AuditoriaCartera({
  carteraId,
  ventana = 'ytd',
  lado = 'cliente',
  firma = firmaActiva(),
  onCerrar,
}: {
  carteraId: string
  ventana?: string
  /** Quién audita: la firma (cliente) o el BPO. Define quién queda como autor de las decisiones («Tú»). */
  lado?: 'cliente' | 'bpo'
  /** Firma de la cartera (ORG-EJ-0X). Por omisión, la activa. Las decisiones se guardan con el id global «firma/posición». */
  firma?: string
  onCerrar: () => void
  /** Firma de la cartera (los ids se repiten entre firmas): úsala con claveGlobal para claves de sesión. La pasa /bpo/carteras. */
  firmaId?: string
}) {
  const v = useMemo(() => vistaAuditoria(carteraId, ventana), [carteraId, ventana])
  const yo = lado === 'bpo' ? HEAD_ID : USUARIO_ID
  const todasDecisiones = useMapa(DECISIONES_SENAL)
  const decisiones = useMemo(() => deFirma(todasDecisiones, firma), [todasDecisiones, firma])
  const ahora = useAhora()
  const [form, setForm] = useState<null | { tipo: DecisionSenal['tipo']; texto: string; intentado: boolean }>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [tab, setTab] = useState<'d' | 'p'>('d')
  const [plegados, setPlegados] = useState<ReadonlySet<string>>(new Set())
  const [ocultoL, setOcultoL] = useState(false)
  const [ocultoR, setOcultoR] = useState(false)
  const [preset, setPreset] = useState<string | null>('ese')
  const [cols, setCols] = useState<ReadonlySet<ColId>>(() => new Set(columnasDePreset('ese')))
  const [pop, setPop] = useState<null | { cual: 'cols' | 'filtro'; estilo: CSSProperties }>(null)
  const [soloSenal, setSoloSenal] = useState(false)
  const [orden, setOrden] = useState<Orden>('valor')
  const [saliendo, setSaliendo] = useState(false)
  const raiz = useRef<HTMLElement>(null)
  const origen = useRef<Element | null>(null)
  const lin = useMemo(
    () => (sel ? linajePosicion(sel, ventana) : linajeCierre(carteraId)),
    [sel, ventana, carteraId],
  )

  const cerrar = () => {
    if (saliendo) return
    setSaliendo(true)
    window.setTimeout(() => {
      onCerrar()
      const o = origen.current
      if (o instanceof HTMLElement && document.contains(o)) o.focus()
    }, 170)
  }
  const cerrarRef = useRef(cerrar)
  cerrarRef.current = cerrar

  useEffect(() => {
    origen.current = document.activeElement
    const t = window.setTimeout(
      () => raiz.current?.querySelector<HTMLElement>('.au-gh')?.focus(),
      80,
    )
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (pop) setPop(null)
        else cerrarRef.current()
        return
      }
      const t = e.target as HTMLElement | null
      if (
        t &&
        (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA') &&
        (t as HTMLInputElement).type !== 'checkbox'
      )
        return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '[') setOcultoL((x) => !x)
      else if (e.key === ']') setOcultoR((x) => !x)
      else if (e.key === 'd' || e.key === 'D') setTab('d')
      else if (e.key === 'p' || e.key === 'P') setTab('p')
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const xs = Array.from(
          raiz.current?.querySelectorAll<HTMLElement>('.au-gh, .au-r:not(.is-c)') ?? [],
        )
        if (xs.length === 0) return
        e.preventDefault()
        const i = xs.indexOf(document.activeElement as HTMLElement)
        const j =
          i < 0 ? 0 : Math.min(xs.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))
        xs[j]!.focus()
        xs[j]!.scrollIntoView({ block: 'nearest' })
      }
    }
    document.addEventListener('keydown', alTecla)
    return () => document.removeEventListener('keydown', alTecla)
  }, [pop])

  useEffect(() => {
    if (!pop) return
    const fuera = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!t.closest('.vk-cp') && !t.closest('[data-au-pop]')) setPop(null)
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [pop])

  if (!v || !lin) return null

  // Origen + decisiones de la sesión: la fila, el grupo, el resumen y el linaje del proceso.
  const filaSel = sel ? v.grupos.flatMap((g) => g.filas).find((f) => f.id === sel) : undefined
  const decision = filaSel?.senal ? decisiones[filaSel.id] : undefined
  const senales = resumenSenales(v.grupos, decisiones)
  const eventos = [...lin.eventos, ...eventosDecisiones(carteraId, v.grupos, decisiones, yo, ahora, sel)].sort((a, b) => a.en.localeCompare(b.en))
  const filasVisibles = (g: (typeof v.grupos)[number]) => g.filas.filter((f) => !soloSenal || f.senal).sort(ordenar(orden))
  const autor = (d: DecisionSenal) => (d.personaId === yo ? 'Tú' : nombrePersona(d.personaId))
  const errForm = form ? errorTextoDecision(form.tipo, form.texto) : null
  const guardarDecision = () => {
    if (!form || !filaSel) return
    if (errForm) return setForm({ ...form, intentado: true })
    const texto = form.texto.trim()
    DECISIONES_SENAL.hacer(
      idEnFirma(firma, filaSel.id),
      { tipo: form.tipo, texto, senal: filaSel.celdas.sig.t, carteraId, personaId: yo, lado, en: Date.now() },
      form.tipo === 'justificada' ? `Señal justificada · ${filaSel.nombre}` : `Excepción aceptada · ${filaSel.nombre}`,
      { detalle: 'Queda en el linaje del proceso y en la evidencia exportada.', textoDeshecho: `Señal de ${filaSel.nombre} reabierta` },
    )
    setForm(null)
  }
  const reabrir = () => {
    if (filaSel) DECISIONES_SENAL.hacer(idEnFirma(firma, filaSel.id), undefined, `Señal reabierta · ${filaSel.nombre}`, { textoDeshecho: `Decisión sobre ${filaSel.nombre} repuesta` })
  }
  const contexto = (): [string, string][] => [
    ['Cartera', v.titulo],
    ['Período', v.periodo],
    ['Moneda', v.moneda],
    ['Posiciones', soloSenal ? 'Solo con señal de varenne' : 'Todas'],
    ['Orden', ORDENES.find((o) => o.id === orden)?.nombre ?? ''],
    ['Señales', `${senales.abiertas} abiertas · ${senales.justificadas} justificadas · ${senales.excepciones} excepciones`],
    ['Auditó', `${nombrePersona(yo)} (${lado === 'bpo' ? 'equipo BPO' : 'la firma'})`],
    ['Generado', fechaHora(new Date().toISOString())],
  ]
  const exportarEvidencia = () => {
    const cierre = linajeCierre(carteraId)
    const todos = [...(cierre?.eventos ?? []), ...eventosDecisiones(carteraId, v.grupos, decisiones, yo, ahora)].sort((a, b) => a.en.localeCompare(b.en))
    const archivos: Tabla = {
      encabezados: ['Custodio', 'Archivo', 'Id', 'Recibido', 'Leído', 'Huella SHA-256', 'Conciliación'],
      filas: (cierre?.archivos ?? []).map((f) => [f.custodio, f.nombre, f.id, f.recibido, f.filas, f.hashCompleto, f.conciliacion]),
    }
    exportarLibro(`Evidencia ${v.titulo}`, [
      { nombre: 'Posiciones', tabla: tablaPosiciones(v.grupos.map((g) => ({ nombre: g.nombre, filas: filasVisibles(g) })), v.columnas, decisiones) },
      { nombre: 'Señales', tabla: tablaSenales(v.grupos, decisiones, yo) },
      { nombre: 'Linaje del proceso', tabla: tablaEventos(todos) },
      { nombre: 'Archivos', tabla: archivos },
      hojaContexto(contexto()),
    ])
  }
  const descargarTabla = () => {
    exportarLibro(`Posiciones ${v.titulo}`, [
      { nombre: 'Posiciones', tabla: tablaPosiciones(v.grupos.map((g) => ({ nombre: g.nombre, filas: filasVisibles(g) })), v.columnas.filter((c) => cols.has(c.id)), decisiones) },
      hojaContexto(contexto()),
    ])
  }

  const visibles = v.columnas.filter((c) => cols.has(c.id))
  const grid = visibles.map((c) => c.ancho).join(' ')
  const minimo = visibles.reduce((a, c) => a + c.min, 0) + 14 * (visibles.length - 1) + 48
  const grupos = v.columnas.reduce<string[]>(
    (a, c) => (c.fija || a.includes(c.grupo) ? a : [...a, c.grupo]),
    [],
  )
  const abrirPop = (cual: 'cols' | 'filtro', b: HTMLElement) => {
    if (pop?.cual === cual) return setPop(null)
    // Debajo del botón si cabe; si no, encima. En pantallas angostas ocupa el ancho disponible.
    const r = b.getBoundingClientRect()
    const alto = window.innerHeight
    const abajo = alto - r.bottom - 20 >= Math.min(420, alto * 0.5)
    const vertical: CSSProperties = abajo
      ? { top: r.bottom + 8, maxHeight: alto - r.bottom - 20 }
      : { bottom: alto - r.top + 8, maxHeight: r.top - 64 }
    const horizontal: CSSProperties =
      window.innerWidth < 640
        ? { left: 12, right: 12, width: 'auto' }
        : { right: Math.max(12, window.innerWidth - r.right) }
    setPop({ cual, estilo: { ...vertical, ...horizontal } })
  }
  const elegir = (id: string) => {
    setSel(sel === id ? null : id)
    setForm(null)
    if (window.innerWidth < 1200)
      window.setTimeout(
        () =>
          raiz.current
            ?.querySelector('.au-rt')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        60,
      )
  }
  const alternarCol = (id: ColId) => {
    const s = new Set(cols)
    if (s.has(id)) s.delete(id)
    else s.add(id)
    setCols(s)
    setPreset(null)
  }
  const usarPreset = (p: string) => {
    setPreset(p)
    setCols(new Set(columnasDePreset(p)))
  }
  const out = saliendo ? 'is-out' : ''

  return (
    <>
      <EstilosPantalla hojas={HOJAS} css={cssAuditoria} />
      <div className={`asd-v ${out}`} onClick={cerrar} />
      <aside
        ref={raiz}
        className={`asd au ${out}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Auditoría de ${v.titulo}`}
        data-hide-l={ocultoL ? '' : undefined}
        data-hide-r={ocultoR ? '' : undefined}
      >
        <header className="au-h">
          <div className="au-t">
            <h3>{v.titulo}</h3>
            <p>{v.sub}</p>
          </div>
          <div className="au-acts">
            <button className="btn btn-secondary" type="button" onClick={exportarEvidencia}>
              Exportar evidencia
            </button>
          </div>
          <div className="au-pt" role="group" aria-label="Paneles">
            <button
              className="au-pb"
              type="button"
              aria-pressed={!ocultoL}
              title="Posiciones · ["
              aria-label="Mostrar u ocultar las posiciones ([)"
              onClick={() => setOcultoL(!ocultoL)}
            >
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <rect x="3" y="4" width="14" height="12" rx="2" />
                <path d="M8.5 4v12" />
                <path className="f" d="M3.8 4.8h4v10.4h-4z" />
              </svg>
            </button>
            <button
              className="au-pb"
              type="button"
              aria-pressed={!ocultoR}
              title="Linaje · ]"
              aria-label="Mostrar u ocultar el linaje (])"
              onClick={() => setOcultoR(!ocultoR)}
            >
              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                <rect x="3" y="4" width="14" height="12" rx="2" />
                <path d="M11.5 4v12" />
                <path className="f" d="M12.2 4.8h4v10.4h-4z" />
              </svg>
            </button>
          </div>
          <button className="au-xb" type="button" aria-label="Cerrar la auditoría" onClick={cerrar}>
            <Icono d={['M5.5 5.5l9 9M14.5 5.5l-9 9']} />
          </button>
          <div className="au-kp">
            {v.kpis.map((k) => (
              <div key={k.l}>
                <small>{k.l}</small>
                <b>{k.v}</b>
              </div>
            ))}
          </div>
        </header>
        <div className="au-bd">
          <div
            className="au-l"
            role="region"
            aria-label="Posiciones de la cartera, por clase de activo"
          >
            <div className="au-bar">
              <p>Posiciones por clase de activo · {v.periodo}</p>
              <div className="au-tools">
                <button
                  className="vk-colbtn"
                  type="button"
                  data-au-pop=""
                  aria-haspopup="dialog"
                  aria-expanded={pop?.cual === 'cols'}
                  onClick={(e) => abrirPop('cols', e.currentTarget)}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 5h12M4 10h12M4 15h12" />
                    <circle cx="7" cy="5" r="1.6" />
                    <circle cx="13" cy="10" r="1.6" />
                    <circle cx="9" cy="15" r="1.6" />
                  </svg>
                  <span>Columnas</span>
                  <b>{visibles.length - 1}</b>
                </button>
                <button
                  className="icon-btn au-ib"
                  type="button"
                  data-au-pop=""
                  aria-haspopup="dialog"
                  aria-expanded={pop?.cual === 'filtro'}
                  aria-pressed={soloSenal || orden !== 'valor'}
                  title="Filtrar y ordenar"
                  aria-label="Filtrar y ordenar las posiciones"
                  onClick={(e) => abrirPop('filtro', e.currentTarget)}
                >
                  <Icono d={['M4 6h12', 'M6.5 10h7', 'M9 14h2']} />
                </button>
                <button
                  className="icon-btn au-ib"
                  type="button"
                  title="Descargar la tabla"
                  aria-label="Descargar la tabla de posiciones"
                  onClick={descargarTabla}
                >
                  <Icono d={['M10 4v8', 'M6.5 8.5L10 12l3.5-3.5', 'M4.5 15.5h11']} />
                </button>
                <button
                  className="icon-btn au-ib"
                  type="button"
                  aria-pressed={ocultoR}
                  title="Tabla a lo ancho"
                  aria-label="Ver la tabla a lo ancho"
                  onClick={() => setOcultoR(!ocultoR)}
                >
                  <Icono d={['M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5']} />
                </button>
              </div>
            </div>
            <div
              className="au-tbl"
              role="table"
              aria-label="Posiciones de la cartera"
              style={{ '--vkc': grid, '--vkc-min': `${minimo}px` } as CSSProperties}
            >
              <div className="au-th" role="row">
                {visibles.map((c) => (
                  <span
                    key={c.id}
                    role="columnheader"
                    className={c.num ? 'n' : ''}
                    data-col={c.id}
                    title={c.titulo}
                  >
                    {c.titulo}
                  </span>
                ))}
              </div>
              {v.grupos.map((g) => {
                const abierto = !plegados.has(g.clase)
                const filas = filasVisibles(g).map((f) => filaConDecision(f, decisiones))
                const sigGrupo = celdaSenalGrupo(g, decisiones)
                return (
                  <Fragment key={g.clase}>
                    <button
                      className="au-gh"
                      type="button"
                      aria-expanded={abierto}
                      onClick={() => {
                        const s = new Set(plegados)
                        if (abierto) s.add(g.clase)
                        else s.delete(g.clase)
                        setPlegados(s)
                      }}
                    >
                      <span className="au-g0" data-col="name">
                        <svg className="ch" viewBox="0 0 20 20" aria-hidden="true">
                          <path
                            d="M8 5l5 5-5 5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="au-gn">
                          <b>{g.nombre}</b>
                          <small>
                            <span className={`au-st ${g.chipCls}`}>
                              <i />
                              {g.chip}
                            </span>{' '}
                            · {g.detalle}
                          </small>
                        </span>
                      </span>
                      {visibles.slice(1).map((c) => {
                        const celda = c.id === 'sig' ? sigGrupo : g.celdas[c.id as Exclude<ColId, 'name'>]
                        return (
                          <span key={c.id} className={`${c.num ? 'n' : 'c-t'} ${celda.cls}`} data-col={c.id}>
                            {celda.t}
                          </span>
                        )
                      })}
                    </button>
                    {filas.map((f) => (
                      <button
                        key={f.id}
                        className={`au-r ${abierto ? '' : 'is-c'}`}
                        type="button"
                        title={f.tip}
                        aria-pressed={sel === f.id}
                        onClick={() => elegir(f.id)}
                      >
                        <span className="nm" data-col="name">
                          <b>{f.nombre}</b>
                          <small>
                            {f.sub1}
                            <span>{f.sub2}</span>
                          </small>
                        </span>
                        {visibles.slice(1).map((c) => (
                          <CeldaVista
                            key={c.id}
                            c={f.celdas[c.id as Exclude<ColId, 'name'>]}
                            col={c}
                          />
                        ))}
                      </button>
                    ))}
                  </Fragment>
                )
              })}
            </div>
            <div className="au-sum">
              <span>{v.resumen.texto}</span>
              {senales.justificadas + senales.excepciones > 0 ? (
                <span className="au-sres" role="status">
                  Señales: {senales.abiertas} {senales.abiertas === 1 ? 'abierta' : 'abiertas'} · {senales.justificadas}{' '}
                  {senales.justificadas === 1 ? 'justificada' : 'justificadas'} · {senales.excepciones}{' '}
                  {senales.excepciones === 1 ? 'excepción aceptada' : 'excepciones aceptadas'}
                </span>
              ) : null}
              <span className={`ok ${v.resumen.ok ? '' : 'o'}`}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    d="M5 10.5l3.2 3.2L15 6.8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {v.resumen.okTexto}
              </span>
              <small>{v.resumen.nota}</small>
            </div>
          </div>
          <aside className="au-rt" aria-label="Linaje del dato y del proceso">
            <div className="au-rh">
              <h4>{lin.titulo}</h4>
              <p>{lin.sub}</p>
              {sel ? (
                <button
                  className="asd-lk"
                  type="button"
                  onClick={() => {
                    setSel(null)
                    setForm(null)
                  }}
                >
                  Ver el cierre completo
                </button>
              ) : null}
            </div>
            {filaSel?.senal ? (
              <section className="au-sg" aria-label="Señal de varenne">
                <small>Señal de varenne</small>
                <p className="au-sg-t">{decision?.senal ?? filaSel.celdas.sig.t}</p>
                {decision ? (
                  <>
                    <div className="au-sg-st">
                      <EstadoAccion texto={ETIQUETA_DECISION[decision.tipo]} en={decision.en} tono={decision.tipo === 'justificada' ? 'chip-ok' : 'chip-warn'} />
                      <span>
                        {autor(decision)} · {decision.lado === 'bpo' ? 'equipo BPO' : 'la firma'}
                      </span>
                    </div>
                    <blockquote className="au-sg-q">{decision.texto}</blockquote>
                    <button className="asd-lk au-sg-lk" type="button" onClick={reabrir}>
                      Reabrir la señal
                    </button>
                  </>
                ) : form ? (
                  <form
                    className="au-sg-f"
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault()
                      guardarDecision()
                    }}
                  >
                    <label htmlFor="au-sg-tx">{form.tipo === 'justificada' ? 'Por qué la posición está bien así' : 'Motivo de la excepción'}</label>
                    <textarea
                      id="au-sg-tx"
                      autoFocus
                      value={form.texto}
                      maxLength={520}
                      aria-invalid={form.intentado && errForm !== null}
                      aria-describedby="au-sg-ay"
                      placeholder={form.tipo === 'justificada' ? 'Por ejemplo: la administradora informa el valor con un mes de desfase.' : 'Por ejemplo: el comité aprobó mantenerla hasta el vencimiento.'}
                      onChange={(e) => setForm({ ...form, texto: e.target.value })}
                    />
                    <span id="au-sg-ay" className={form.intentado && errForm ? 'au-sg-err' : 'au-sg-ay'} role={form.intentado && errForm ? 'alert' : undefined}>
                      {form.intentado && errForm ? errForm : `Mínimo ${MIN_TEXTO_DECISION} caracteres · queda en la evidencia · ${form.texto.trim().length}`}
                    </span>
                    <div className="au-sg-b">
                      <button className="btn btn-secondary" type="button" onClick={() => setForm(null)}>
                        Cancelar
                      </button>
                      <button className="btn btn-primary" type="submit">
                        {form.tipo === 'justificada' ? 'Guardar justificación' : 'Aceptar excepción'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="au-sg-b">
                    <button className="btn btn-secondary" type="button" onClick={() => setForm({ tipo: 'justificada', texto: '', intentado: false })}>
                      Justificar
                    </button>
                    <button className="btn btn-secondary" type="button" onClick={() => setForm({ tipo: 'excepcion', texto: '', intentado: false })}>
                      Aceptar excepción
                    </button>
                  </div>
                )}
              </section>
            ) : null}
            <div className="seg" role="group" aria-label="Qué linaje ver">
              <button type="button" aria-pressed={tab === 'd'} onClick={() => setTab('d')}>
                Del dato
              </button>
              <button type="button" aria-pressed={tab === 'p'} onClick={() => setTab('p')}>
                Del proceso
              </button>
            </div>
            {tab === 'd' && lin.calc ? (
              <div className="au-calc">
                <small>Cómo se llegó al valor</small>
                <div className="au-eq">
                  <span>
                    <small>{lin.calc.unidad}</small>
                    {lin.calc.cantidad}
                  </span>
                  <span className="op">×</span>
                  <span>
                    <small>precio</small>
                    {lin.calc.precio}
                  </span>
                  {lin.calc.fx ? (
                    <>
                      <span className="op">×</span>
                      <span>
                        <small>{lin.calc.fx.etiqueta}</small>
                        {lin.calc.fx.valor}
                      </span>
                    </>
                  ) : null}
                  <span className="op">=</span>
                  <span>
                    <small>valor</small>
                    {lin.calc.valor}
                  </span>
                </div>
                {lin.calc.nota ? <p className="au-note">{lin.calc.nota}</p> : null}
              </div>
            ) : null}
            {tab === 'd' && lin.rent ? (
              <div className="au-calc">
                <small>Cómo se calculó la rentabilidad · {lin.rent.periodo}</small>
                <dl className="au-dl">
                  {lin.rent.lineas.map((l) => (
                    <div key={l.l}>
                      <dt>{l.l}</dt>
                      <dd>{l.v}</dd>
                      <b className={l.neg ? 'neg' : ''}>{l.d}</b>
                    </div>
                  ))}
                  <div className="res">
                    <dt>{lin.rent.res}</dt>
                    <dd>{lin.rent.formula}</dd>
                    <b className={lin.rent.resNeg ? 'neg' : ''}>{lin.rent.resV}</b>
                  </div>
                </dl>
                <div className="au-eq">
                  <span>
                    <small>peso promedio</small>
                    {lin.rent.wp}
                  </span>
                  <span className="op">×</span>
                  <span>
                    <small>rentabilidad</small>
                    {lin.rent.ret}
                  </span>
                  <span className="op">=</span>
                  <span>
                    <small>contribución</small>
                    {lin.rent.c}
                  </span>
                </div>
                <p className="au-note">{lin.rent.suma}</p>
                <p className="au-note">
                  Es el retorno ponderado en el tiempo: si la posición tuvo compras o ventas, se
                  calcula por tramos y se encadena. Precios y tipos de cambio son los del cierre de
                  cada mes.
                </p>
              </div>
            ) : null}
            {tab === 'd' && lin.nodos.length ? (
              <ol className="au-nodes">
                {lin.nodos.map((n) => (
                  <li className={`au-n ${n.cur ? 'cur' : ''}`} key={n.k}>
                    <i />
                    <span className="k">{n.k}</span>
                    <span className="t">{n.t}</span>
                    <span className="id">{n.id}</span>
                    <dl>
                      {n.lineas.map((l) => (
                        <div key={l.l}>
                          <dt>{l.l}</dt>
                          <dd title={l.title ?? l.v}>{l.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
              </ol>
            ) : null}
            {tab === 'd' && !sel ? (
              <ol className="au-nodes">
                {lin.archivos.map((f) => (
                  <li className="au-n" key={f.id}>
                    <i />
                    <span className="k">Archivo de {f.custodio}</span>
                    <span className="t">{f.nombre}</span>
                    <span className="id">{f.id}</span>
                    <dl>
                      <div>
                        <dt>Recibido</dt>
                        <dd>{f.recibido}</dd>
                      </div>
                      <div>
                        <dt>Leído</dt>
                        <dd>{f.filas}</dd>
                      </div>
                      <div>
                        <dt>Huella SHA-256</dt>
                        <dd title={f.hashCompleto}>{f.hash}</dd>
                      </div>
                      <div>
                        <dt>Conciliación</dt>
                        <dd>{f.conciliacion}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ol>
            ) : null}
            {tab === 'p' ? (
              <ol className="au-nodes">
                {eventos.map((e) => (
                  <li
                    className={`au-n ${e.cur ? 'cur' : e.humano ? 'h' : ''}`}
                    key={`${e.en}|${e.que}|${e.id}`}
                  >
                    <i />
                    <span className="k">{e.cuando}</span>
                    <span className="t">{e.que}</span>
                    <span className="by">
                      <b className={e.humano ? 'h' : 'p'}>{e.quien}</b> ·{' '}
                      {e.humano ? e.rol : 'proceso automático'}
                    </span>
                    <p className="why">{e.por}</p>
                    <span className="tg">
                      <span>{e.id}</span>
                      {e.ev && e.ev !== e.id ? <span>{e.ev}</span> : null}
                    </span>
                    {e.ck ? <span className="ck">{e.ck}</span> : null}
                  </li>
                ))}
              </ol>
            ) : null}
          </aside>
        </div>
      </aside>
      {pop?.cual === 'cols' ? (
        <div className="vk-cp" role="dialog" aria-label="Columnas de la tabla" style={pop.estilo}>
          <div className="vk-cp-h">
            <b>Columnas</b>
            <span>
              Posiciones de la cartera · {visibles.length - 1} visibles además de la posición
            </span>
          </div>
          <div className="vk-cp-pr" role="group" aria-label="Conjuntos de columnas">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={preset === p.id}
                onClick={() => usarPreset(p.id)}
              >
                {p.nombre}
              </button>
            ))}
          </div>
          <div className="vk-cp-b">
            {grupos.map((gr) => (
              <fieldset key={gr}>
                <legend>
                  <i className="vk-cp-dot" />
                  {gr}
                </legend>
                {v.columnas
                  .filter((c) => !c.fija && c.grupo === gr)
                  .map((c) => (
                    <label key={c.id}>
                      <input
                        type="checkbox"
                        checked={cols.has(c.id)}
                        onChange={() => alternarCol(c.id)}
                      />
                      {c.titulo}
                    </label>
                  ))}
              </fieldset>
            ))}
          </div>
          <div className="vk-cp-f">
            <button className="btn btn-ghost" type="button" onClick={() => usarPreset('ese')}>
              Restablecer
            </button>
            <button className="btn btn-primary" type="button" onClick={() => setPop(null)}>
              Listo
            </button>
          </div>
        </div>
      ) : null}
      {pop?.cual === 'filtro' ? (
        <div
          className="vk-cp au-fp"
          role="dialog"
          aria-label="Filtrar y ordenar"
          style={pop.estilo}
        >
          <div className="vk-cp-h">
            <b>Filtrar y ordenar</b>
            <span>Dentro de cada clase de activo</span>
          </div>
          <div className="vk-cp-pr" role="group" aria-label="Qué posiciones mostrar">
            <button type="button" aria-pressed={!soloSenal} onClick={() => setSoloSenal(false)}>
              Todas las posiciones
            </button>
            <button type="button" aria-pressed={soloSenal} onClick={() => setSoloSenal(true)}>
              Solo con señal de varenne
            </button>
          </div>
          <div className="vk-cp-pr" role="group" aria-label="Ordenar por">
            {ORDENES.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={orden === o.id}
                onClick={() => setOrden(o.id)}
              >
                {o.nombre}
              </button>
            ))}
          </div>
          <div className="vk-cp-f">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setSoloSenal(false)
                setOrden('valor')
              }}
            >
              Restablecer
            </button>
            <button className="btn btn-primary" type="button" onClick={() => setPop(null)}>
              Listo
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
