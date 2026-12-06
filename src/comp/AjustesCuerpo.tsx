// Cuerpo de Ajustes, compartido por /cliente/ajustes y /bpo/ajustes (cada pantalla pone su barra y su menú).
// Origen: Ajustes.dc.html de cada lado (las secciones son las mismas; lo que cambia va por props).
// Todo lo que se cambia queda en la sesión con «Deshacer» (src/comp/sesion.ts): lo personal se guarda al cambiar;
// en las políticas con vigencia queda como borrador hasta «Proponer nueva versión». Ver docs/ACCIONES.md, «Ajustes».
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react'
import EstadoAccion from './EstadoAccion'
import EstilosPantalla from './EstilosPantalla'
import { descargarBlob, exportarCSV, nombreArchivo, type Columna } from './exportar'
import {
  accionHecha,
  haceCuanto,
  hacer,
  TICKETS,
  useAhora,
  useHistorial,
  useMapa,
  useSesion,
  type Hecho,
} from './sesion'
import {
  cambiosDe,
  claveAjuste,
  EQUIVALENCIAS_RATING,
  errorCambioRol,
  errorInvitacion,
  errorLogo,
  errorPropuesta,
  iniciales,
  POLITICAS,
  ROLES,
  seccionDe,
  tamano,
  TEMAS,
  TEMA_INICIAL,
  textoValor,
  pdfSimple,
  type Lado,
  type PersonaAjustes,
  type Rol,
  type SeccionAjustes,
  type ValorAjuste,
  type ValorCampo,
} from './ajustes.logica'
import {
  cambiarTema,
  guardarAjuste,
  mapasAjustes,
  solicitar,
  useTema,
  type MapasAjustes,
  type PropuestaAjustes,
  type Solicitud,
} from './ajustes.estado'
import { DIA_VENTANA, ROTULO_VENTANAS } from '@/datos/ventanas'
import { resumenPorMoneda } from '@/datos/vistas'
import { millones } from '@/varenne/formato'
import cssCuerpo from './AjustesCuerpo.css?inline'

const HOJAS_CUERPO = [cssCuerpo]

// Vista previa: el patrimonio en pesos de toda la firma al corte (de los datos, no se inventa).
const resumenCLP = resumenPorMoneda().find((m) => m.moneda === 'CLP')
const PATRIMONIO_PREVIA = resumenCLP ? millones(resumenCLP.patrimonio, 'CLP') : ''

export interface CustodioAjustes {
  id: string
  nombre: string
  /** «SFTP · 06:00 a 09:00 · corte 10:00 · requerido» (de @/datos/ventanas de la firma). */
  texto: string
}

export interface ClienteBpo {
  id: string
  nombre: string
  /** «family_office · 12 familias · 30 carteras · AND, PUE, ATL». */
  detalle: string
}

export interface PropsAjustesCuerpo {
  lado: Lado
  /** Firma de la sesión (cliente: la firma activa; sus ajustes no se mezclan con los de otra firma). */
  firmaId: string
  /** Custodios cuyas entregas se configuran (cliente: los de su firma; BPO: los de las firmas que atiende). */
  custodios: readonly CustodioAjustes[]
  /** Solo BPO: las firmas que atiende. */
  clientes?: readonly ClienteBpo[]
  /** Ventana del proveedor de precios (solo cliente) o null. */
  proveedorPrecios: string | null
  /** «Quillay», «varenne Ops»: en «Quién eres en … y qué puedes ver». */
  organizacion: string
  yo: { id: string; nombre: string; correo: string; rolTexto: string; firma: string }
  /** Opciones de «Pantalla de inicio» (la primera es la de origen). */
  inicios: readonly string[]
  personas: readonly PersonaAjustes[]
  /** Dominio de los correos de la organización (para el ejemplo del formulario de invitación). */
  dominio: string
  /** Quién firmó la versión vigente del acuerdo de operación. */
  firmaAcuerdo: string
  /** Nombres de las familias (excepciones por familia). */
  familias: readonly string[]
  nombreLegal: string
  dominioPortal: string
  remitente: string
}

interface Ctx {
  p: PropsAjustesCuerpo
  m: MapasAjustes
  valores: Readonly<Record<string, ValorAjuste>>
  propuestas: Readonly<Record<string, PropuestaAjustes>>
  abierta: string | null
  setAbierta: (s: string | null) => void
}
const CtxAjustes = createContext<Ctx | null>(null)
function useCtx(): Ctx {
  const c = useContext(CtxAjustes)
  if (!c) throw new Error('Fuera de AjustesCuerpo')
  return c
}

const leer = (
  valores: Ctx['valores'],
  sec: string,
  rotulo: string,
  inicial: ValorCampo,
): ValorCampo => valores[claveAjuste(sec, rotulo)]?.valor ?? inicial

/** «Tú» si la persona es quien usa la sesión. */
const quien = (p: PropsAjustesCuerpo, personaId: string): string =>
  personaId === p.yo.id
    ? 'Tú'
    : (p.personas.find((x) => x.id === personaId)?.nombre ?? 'Otra persona')

/** «ti» si es quien usa la sesión (para «propuesta por ti»). */
const porQuien = (p: PropsAjustesCuerpo, personaId: string): string =>
  personaId === p.yo.id ? 'ti' : quien(p, personaId)

// ───────────────────────── piezas de formulario ─────────────────────────

function Botones({ children }: { children: ReactNode }) {
  return <div className="aj-bt">{children}</div>
}

function MsgError({ texto }: { texto: string | null }) {
  return texto ? (
    <span className="aj-err" role="alert">
      {texto}
    </span>
  ) : null
}

/** Campo de texto que se guarda al salir (o con Enter). Vacío no se guarda. */
function CampoTexto({ sec, rotulo, inicial }: { sec: string; rotulo: string; inicial: string }) {
  const { m, valores, propuestas } = useCtx()
  const guardado = String(leer(valores, sec, rotulo, inicial))
  const [borrador, setBorrador] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const v = borrador ?? guardado
  const confirmar = () => {
    if (borrador === null) return
    const t = borrador.trim()
    if (!t) {
      setError(`${rotulo}: no puede quedar vacío.`)
      return
    }
    setError(null)
    setBorrador(null)
    guardarAjuste(m, sec, rotulo, inicial, t)
  }
  return (
    <span className="aj-tx">
      <input
        className="aj-in"
        type="text"
        aria-label={rotulo}
        value={v}
        disabled={!!propuestas[sec]}
        aria-invalid={error ? true : undefined}
        onChange={(e) => setBorrador(e.target.value)}
        onBlur={confirmar}
        onKeyDown={(e) => {
          if (e.key === 'Enter') confirmar()
          if (e.key === 'Escape') {
            setBorrador(null)
            setError(null)
          }
        }}
      />
      <MsgError texto={error} />
    </span>
  )
}

// ───────────────────────── políticas: borrador → propuesta ─────────────────────────

function AccionesPolitica({ sec, vigente }: { sec: string; vigente: string }) {
  const { m, valores, propuestas, abierta, setAbierta } = useCtx()
  const prop = propuestas[sec]
  const n = cambiosDe(valores, sec).length
  const pol = POLITICAS[sec]!
  return (
    <div className="ph-acts">
      <span className="x-pill aj-gv">{vigente}</span>
      {prop ? (
        <EstadoAccion
          texto={`${pol.siguiente} propuesta · espera aprobación`}
          en={prop.en}
          tono="chip-warn"
        />
      ) : n ? (
        <span className="chip chip-warn">
          {n === 1 ? '1 cambio sin proponer' : `${n} cambios sin proponer`}
        </span>
      ) : null}
      {prop ? (
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() =>
            m.propuestas.hacer(sec, undefined, `Propuesta retirada · ${pol.nombre}`, {
              detalle: 'Los cambios siguen como borrador.',
            })
          }
        >
          Retirar propuesta
        </button>
      ) : (
        <button
          className="btn btn-primary"
          type="button"
          aria-expanded={abierta === sec}
          onClick={() => setAbierta(abierta === sec ? null : sec)}
        >
          Proponer nueva versión
        </button>
      )}
    </div>
  )
}

function ListaCambios({ cambios }: { cambios: PropuestaAjustes['cambios'] }) {
  return (
    <ul className="aj-cb">
      {cambios.map((c) => (
        <li key={c.clave}>
          <span>{c.rotulo}</span>
          <s>{c.de}</s>
          <span aria-hidden="true">→</span>
          <b>{c.a}</b>
        </li>
      ))}
    </ul>
  )
}

function PanelPropuesta({ sec }: { sec: string }) {
  const { p, m, valores, propuestas, abierta, setAbierta } = useCtx()
  const ahora = useAhora()
  const [motivo, setMotivo] = useState('')
  const [intento, setIntento] = useState(false)
  const pol = POLITICAS[sec]!
  const prop = propuestas[sec]
  if (prop)
    return (
      <div className="aj-pp" role="status">
        <b>
          {pol.siguiente} propuesta por {porQuien(p, prop.personaId)} · {haceCuanto(prop.en, ahora)}
        </b>
        <span>
          Espera la aprobación de una persona distinta; mientras tanto rige la versión vigente y
          esta sección queda bloqueada. Motivo: {prop.motivo}
        </span>
        <ListaCambios cambios={prop.cambios} />
      </div>
    )
  if (abierta !== sec) return null
  const cambios = cambiosDe(valores, sec)
  const error = errorPropuesta(cambios, motivo)
  const id = `aj-mot-${sec}`
  const enviar = () => {
    setIntento(true)
    if (error) return
    m.propuestas.hacer(
      sec,
      { cambios, motivo: motivo.trim(), personaId: p.yo.id, en: Date.now() },
      `${pol.siguiente} propuesta · ${pol.nombre}`,
      { detalle: 'La aprueba una persona distinta; hasta entonces rige la versión vigente.' },
    )
    setMotivo('')
    setIntento(false)
    setAbierta(null)
  }
  return (
    <div className="aj-pp" role="region" aria-label={`Proponer ${pol.siguiente.toLowerCase()}`}>
      <b>
        {pol.siguiente} · {pol.nombre}
      </b>
      {cambios.length ? (
        <ListaCambios cambios={cambios} />
      ) : (
        <span>
          Aún no cambias nada aquí. Cambia los valores de abajo: quedan como borrador hasta que los
          propongas.
        </span>
      )}
      <label className="mini" htmlFor={id}>
        Motivo · lo lee quien aprueba
      </label>
      <textarea
        id={id}
        className="aj-ta"
        rows={3}
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
        placeholder="Por qué cambia y desde cuándo debería regir."
      />
      <MsgError texto={intento ? error : null} />
      <Botones>
        <button className="btn btn-primary" type="button" onClick={enviar}>
          Enviar a aprobación
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setAbierta(null)}>
          Cancelar
        </button>
      </Botones>
    </div>
  )
}

/** Fila de una lista (`.aj-li > div`) con «Editar» en línea. En una política, el cambio va al borrador. */
function ItemEditable({ sec, nombre, texto }: { sec: string; nombre: string; texto: string }) {
  const { m, valores, propuestas } = useCtx()
  const actual = String(leer(valores, sec, nombre, texto))
  const [borrador, setBorrador] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const guardar = () => {
    const t = (borrador ?? '').trim()
    if (!t) return setError('No puede quedar vacío.')
    setBorrador(null)
    setError(null)
    guardarAjuste(m, sec, nombre, texto, t)
  }
  if (borrador !== null)
    return (
      <div className="aj-ed">
        <b>{nombre}</b>
        <span className="aj-tx">
          <input
            className="aj-in"
            type="text"
            aria-label={`${nombre} · nuevo valor`}
            value={borrador}
            autoFocus
            onChange={(e) => setBorrador(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') guardar()
              if (e.key === 'Escape') setBorrador(null)
            }}
          />
          <MsgError texto={error} />
        </span>
        <span className="aj-bt">
          <button className="btn btn-primary" type="button" onClick={guardar}>
            Guardar
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setBorrador(null)}>
            Cancelar
          </button>
        </span>
      </div>
    )
  return (
    <div>
      <b>{nombre}</b>
      <span>
        {actual}
        {actual !== texto ? <em className="aj-mod"> · editado</em> : null}
      </span>
      <button
        className="btn btn-ghost"
        type="button"
        disabled={!!propuestas[sec]}
        aria-label={`Editar ${nombre}`}
        onClick={() => setBorrador(actual)}
      >
        Editar
      </button>
    </div>
  )
}

/** Fila `.aj-r` cuyo valor es un texto que se edita en línea («Editar umbrales»). */
function FilaEditable({
  sec,
  rotulo,
  inicial,
  boton,
}: {
  sec: string
  rotulo: string
  inicial: string
  boton: string
}) {
  const { m, valores, propuestas } = useCtx()
  const actual = String(leer(valores, sec, rotulo, inicial))
  const [borrador, setBorrador] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const guardar = () => {
    const t = (borrador ?? '').trim()
    if (t.length < 5)
      return setError('Describe los umbrales (por ejemplo «acción ±5 %, renta fija ±1 %»).')
    setBorrador(null)
    setError(null)
    guardarAjuste(m, sec, rotulo, inicial, t)
  }
  return (
    <div className={`aj-r${borrador !== null ? ' wide' : ''}`}>
      <div className="aj-l">
        <b>{rotulo}</b>
        {borrador === null ? (
          <span>
            {actual}
            {actual !== inicial ? <em className="aj-mod"> · editado</em> : null}
          </span>
        ) : null}
      </div>
      <div className="aj-c">
        {borrador === null ? (
          <button
            className="btn btn-secondary"
            type="button"
            disabled={!!propuestas[sec]}
            onClick={() => setBorrador(actual)}
          >
            {boton}
          </button>
        ) : (
          <div className="aj-fm">
            <input
              className="aj-in"
              type="text"
              aria-label={rotulo}
              value={borrador}
              autoFocus
              onChange={(e) => setBorrador(e.target.value)}
            />
            <MsgError texto={error} />
            <Botones>
              <button className="btn btn-primary" type="button" onClick={guardar}>
                Guardar
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setBorrador(null)}>
                Cancelar
              </button>
            </Botones>
          </div>
        )}
      </div>
    </div>
  )
}

// ───────────────────────── excepciones por familia / audiencia ─────────────────────────

interface Campo {
  id: string
  rotulo: string
  tipo: 'select' | 'texto' | 'area'
  opciones?: readonly string[]
  ayuda?: string
}
interface DefExcepcion {
  sec: SeccionAjustes
  titulo: string
  descripcion: string
  boton: string
  /** Prefijo del rótulo guardado: «Proveedor propio · Familia Altamira». */
  prefijo: string
  campos: (p: PropsAjustesCuerpo) => Campo[]
  /** De los campos al sufijo del rótulo y al valor. Devuelve un error si falta algo. */
  componer: (v: Record<string, string>) => { sufijo: string; valor: string } | string
  textoGuardado: (sufijo: string) => string
}

const EXCEPCIONES: Record<'proveedor' | 'idioma' | 'pie', DefExcepcion> = {
  proveedor: {
    sec: 'prc',
    titulo: 'Proveedor propio de una familia',
    descripcion: 'Una familia puede declarar su propia lista de fuentes.',
    boton: 'Agregar excepción',
    prefijo: 'Proveedor propio',
    campos: (p) => [
      { id: 'familia', rotulo: 'Familia', tipo: 'select', opciones: p.familias },
      {
        id: 'fuentes',
        rotulo: 'Fuentes, en orden',
        tipo: 'texto',
        ayuda: 'Por ejemplo «1 · Bloomberg, 2 · Custodio»',
      },
    ],
    componer: (v) =>
      (v.fuentes ?? '').trim().length < 3
        ? 'Escribe al menos una fuente.'
        : { sufijo: v.familia ?? '', valor: (v.fuentes ?? '').trim() },
    textoGuardado: (f) => `Excepción de fuentes para ${f} · queda en la propuesta`,
  },
  idioma: {
    sec: 'rpt',
    titulo: 'Idioma y moneda por familia',
    descripcion: 'Por omisión, el idioma y la moneda de presentación de la organización.',
    boton: 'Configurar',
    prefijo: 'Idioma y moneda',
    campos: (p) => [
      { id: 'familia', rotulo: 'Familia', tipo: 'select', opciones: p.familias },
      {
        id: 'idioma',
        rotulo: 'Idioma',
        tipo: 'select',
        opciones: ['Español (Chile)', 'English (US)', 'Português (Brasil)'],
      },
      { id: 'moneda', rotulo: 'Moneda', tipo: 'select', opciones: ['CLP', 'USD', 'UF', 'EUR'] },
    ],
    componer: (v) => ({ sufijo: v.familia ?? '', valor: `${v.idioma} · ${v.moneda}` }),
    textoGuardado: (f) => `Idioma y moneda de ${f} guardados`,
  },
  pie: {
    sec: 'brd',
    titulo: 'Pie legal y advertencias',
    descripcion: 'Por audiencia: cliente, regulador, interno.',
    boton: 'Editar textos',
    prefijo: 'Pie legal',
    campos: () => [
      {
        id: 'audiencia',
        rotulo: 'Audiencia',
        tipo: 'select',
        opciones: ['Cliente', 'Regulador', 'Interno'],
      },
      { id: 'texto', rotulo: 'Texto', tipo: 'area' },
    ],
    componer: (v) =>
      (v.texto ?? '').trim().length < 10
        ? 'Escribe el texto del pie (al menos 10 caracteres).'
        : { sufijo: v.audiencia ?? '', valor: (v.texto ?? '').trim() },
    textoGuardado: (a) => `Pie legal para ${a.toLowerCase()} guardado`,
  },
}

function FilaExcepciones({ tipo }: { tipo: keyof typeof EXCEPCIONES }) {
  const { p, m, valores, propuestas } = useCtx()
  const d = EXCEPCIONES[tipo]
  const campos = d.campos(p)
  const inicialForm = () => Object.fromEntries(campos.map((c) => [c.id, c.opciones?.[0] ?? '']))
  const [form, setForm] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const bloqueada = !!propuestas[d.sec]
  const pref = `${d.prefijo} · `
  const filas = Object.entries(valores).filter(
    ([k, v]) => seccionDe(k) === d.sec && v.rotulo.startsWith(pref),
  )
  const guardar = () => {
    if (!form) return
    const r = d.componer(form)
    if (typeof r === 'string') return setError(r)
    const rotulo = `${pref}${r.sufijo}`
    guardarAjuste(m, d.sec, rotulo, '', r.valor, d.textoGuardado(r.sufijo))
    setForm(null)
    setError(null)
  }
  return (
    <div className={`aj-r${form || filas.length ? ' wide' : ''}`}>
      <div className="aj-l">
        <b>{d.titulo}</b>
        <span>{d.descripcion}</span>
      </div>
      <div className="aj-c aj-col">
        {filas.length ? (
          <div className="aj-li">
            {filas.map(([k, v]) => (
              <div key={k}>
                <b>{v.rotulo.slice(pref.length)}</b>
                <span>{String(v.valor)}</span>
                <button
                  className="btn btn-ghost"
                  type="button"
                  disabled={bloqueada}
                  onClick={() =>
                    m.valores.hacer(k, undefined, `${v.rotulo} quitado`, {
                      textoDeshecho: `${v.rotulo} repuesto`,
                    })
                  }
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        ) : null}
        {form ? (
          <div className="aj-fm">
            {campos.map((c) => {
              const id = `aj-${tipo}-${c.id}`
              return (
                <label key={c.id} className="aj-fl" htmlFor={id}>
                  <span>{c.rotulo}</span>
                  {c.tipo === 'select' ? (
                    <select
                      id={id}
                      aria-label={c.rotulo}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    >
                      {(c.opciones ?? []).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : c.tipo === 'area' ? (
                    <textarea
                      id={id}
                      aria-label={c.rotulo}
                      className="aj-ta"
                      rows={3}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    />
                  ) : (
                    <input
                      id={id}
                      aria-label={c.rotulo}
                      className="aj-in"
                      type="text"
                      placeholder={c.ayuda}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    />
                  )}
                </label>
              )
            })}
            <MsgError texto={error} />
            <Botones>
              <button className="btn btn-primary" type="button" onClick={guardar}>
                Guardar
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setForm(null)
                  setError(null)
                }}
              >
                Cancelar
              </button>
            </Botones>
          </div>
        ) : (
          <button
            className="btn btn-secondary"
            type="button"
            disabled={bloqueada}
            onClick={() => setForm(inicialForm())}
          >
            {d.boton}
          </button>
        )}
      </div>
    </div>
  )
}

// ───────────────────────── logo ─────────────────────────

function FilaLogo() {
  const { m, valores } = useCtx()
  const ref = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const actual = valores[claveAjuste('brd', 'Logo')]
  const elegir = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const err = errorLogo(f.name, f.type, f.size)
    setError(err)
    if (err) return
    guardarAjuste(
      m,
      'brd',
      'Logo',
      '',
      `${f.name} · ${tamano(f.size)} · en revisión`,
      `Logo subido · ${f.name}`,
    )
  }
  return (
    <div className="aj-r">
      <div className="aj-l">
        <b>Logo</b>
        <span>
          {actual ? (
            <>
              {String(actual.valor)}{' '}
              <EstadoAccion
                texto="Subido"
                clave={m.valores.clave}
                entidad={claveAjuste('brd', 'Logo')}
              />
            </>
          ) : (
            'SVG o PNG. Se revisa antes de publicarse.'
          )}
        </span>
        <MsgError texto={error} />
      </div>
      <div className="aj-c">
        <input
          ref={ref}
          type="file"
          accept=".svg,.png,image/svg+xml,image/png"
          hidden
          aria-label="Archivo del logo"
          onChange={elegir}
        />
        <span className="aj-bt">
          {actual ? (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => m.valores.hacer(claveAjuste('brd', 'Logo'), undefined, 'Logo quitado')}
            >
              Quitar
            </button>
          ) : null}
          <button className="btn btn-secondary" type="button" onClick={() => ref.current?.click()}>
            {actual ? 'Cambiar logo' : 'Subir logo'}
          </button>
        </span>
      </div>
    </div>
  )
}

// ───────────────────────── personas ─────────────────────────

function personasVigentes(
  p: PropsAjustesCuerpo,
  roles: Ctx['m']['roles']['todos'] extends () => infer R ? R : never,
) {
  return p.personas.map((x) => {
    const c = roles[x.id]
    return c ? { ...x, rol: c.rol } : x
  })
}

function ListaPersonas() {
  const { p, m } = useCtx()
  const roles = useMapa(m.roles)
  const invitados = useMapa(m.invitados)
  const ahora = useAhora()
  const [editando, setEditando] = useState<string | null>(null)
  const [nuevo, setNuevo] = useState<Rol>('Operaciones')
  const [error, setError] = useState<string | null>(null)
  const vigentes = personasVigentes(p, roles)
  const guardar = (id: string) => {
    const err = errorCambioRol(vigentes, id, nuevo)
    if (err) return setError(err)
    const persona = vigentes.find((x) => x.id === id)!
    m.roles.hacer(
      id,
      { rol: nuevo, antes: persona.rol, personaId: p.yo.id, en: Date.now() },
      `${persona.nombre}: ${nuevo}`,
      {
        detalle: `El acceso de ${persona.rol.toLowerCase()} quedó revocado; la historia no se borra.`,
      },
    )
    setEditando(null)
    setError(null)
  }
  return (
    <div className="aj-li">
      {vigentes.map((x) => {
        const c = roles[x.id]
        if (editando === x.id)
          return (
            <div key={x.id} className="aj-ed">
              <b>{x.nombre}</b>
              <span className="aj-tx">
                <select
                  aria-label={`Rol de ${x.nombre}`}
                  value={nuevo}
                  onChange={(e) => setNuevo(e.target.value as Rol)}
                >
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
                <MsgError texto={error} />
              </span>
              <span className="aj-bt">
                <button className="btn btn-primary" type="button" onClick={() => guardar(x.id)}>
                  Guardar
                </button>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    setEditando(null)
                    setError(null)
                  }}
                >
                  Cancelar
                </button>
              </span>
            </div>
          )
        return (
          <div key={x.id}>
            <b>
              {x.nombre}
              {x.id === p.yo.id ? <span className="aj-yo"> · tú</span> : null}
            </b>
            <span>
              {c
                ? `${c.rol} · antes ${c.antes.toLowerCase()} · ${c.personaId === p.yo.id ? 'lo cambiaste tú' : `lo cambió ${quien(p, c.personaId)}`} ${haceCuanto(c.en, ahora)}`
                : x.alcance}
            </span>
            <button
              className="btn btn-ghost"
              type="button"
              aria-label={`Cambiar el rol de ${x.nombre}`}
              disabled={x.id === p.yo.id}
              title={x.id === p.yo.id ? 'Tu propio rol lo cambia otro administrador.' : undefined}
              onClick={() => {
                setEditando(x.id)
                setNuevo(x.rol)
                setError(null)
              }}
            >
              Cambiar
            </button>
          </div>
        )
      })}
      {Object.entries(invitados).map(([id, inv]) => (
        <div key={id}>
          <b>{inv.nombre}</b>
          <span>
            {inv.rol} · invitación enviada a {inv.correo} · {haceCuanto(inv.en, ahora)}
          </span>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => m.invitados.hacer(id, undefined, `Invitación a ${inv.nombre} retirada`)}
          >
            Retirar
          </button>
        </div>
      ))}
    </div>
  )
}

function FilaInvitar() {
  const { p, m } = useCtx()
  const invitados = useMapa(m.invitados)
  const [abierto, setAbierto] = useState(false)
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [rol, setRol] = useState<Rol>('Banquero')
  const [error, setError] = useState<string | null>(null)
  const usados = [p.yo.correo, ...Object.values(invitados).map((i) => i.correo)]
  const enviar = () => {
    const d = { nombre: nombre.trim(), correo: correo.trim(), rol }
    const err = errorInvitacion(d, usados)
    if (err) return setError(err)
    const n = Object.keys(invitados).length + 1
    m.invitados.hacer(
      `INV-${Date.now().toString(36)}-${n}`,
      { ...d, en: Date.now() },
      `Invitación enviada a ${d.nombre}`,
      {
        detalle: `${d.rol} · ${d.correo}. Entra cuando acepte la invitación.`,
      },
    )
    setNombre('')
    setCorreo('')
    setError(null)
    setAbierto(false)
  }
  return (
    <div className={`aj-r${abierto ? ' wide' : ''}`}>
      <div className="aj-l">
        <b>Invitar a una persona</b>
        {abierto ? (
          <span>Le llega un correo para crear su acceso; queda en la lista de personas.</span>
        ) : null}
      </div>
      <div className="aj-c">
        {abierto ? (
          <div className="aj-fm aj-fm3">
            <label className="aj-fl" htmlFor="aj-inv-nombre">
              <span>Nombre y apellido</span>
              <input
                id="aj-inv-nombre"
                className="aj-in"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </label>
            <label className="aj-fl" htmlFor="aj-inv-correo">
              <span>Correo</span>
              <input
                id="aj-inv-correo"
                className="aj-in"
                type="email"
                placeholder={`nombre@${p.dominio}`}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
            </label>
            <label className="aj-fl" htmlFor="aj-inv-rol">
              <span>Rol</span>
              <select id="aj-inv-rol" value={rol} onChange={(e) => setRol(e.target.value as Rol)}>
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <MsgError texto={error} />
            <Botones>
              <button className="btn btn-primary" type="button" onClick={enviar}>
                Enviar invitación
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setAbierto(false)
                  setError(null)
                }}
              >
                Cancelar
              </button>
            </Botones>
          </div>
        ) : (
          <button className="btn btn-secondary" type="button" onClick={() => setAbierto(true)}>
            Invitar
          </button>
        )}
      </div>
    </div>
  )
}

// ───────────────────────── seguridad e integraciones ─────────────────────────

const SESIONES = [
  { id: 'chrome-mac', nombre: 'Chrome · Mac · Santiago', cuando: 'esta sesión', actual: true },
  {
    id: 'safari-iphone',
    nombre: 'Safari · iPhone · Santiago',
    cuando: 'hace 2 horas',
    actual: false,
  },
  { id: 'chrome-windows', nombre: 'Chrome · Windows · Lima', cuando: 'ayer 18:40', actual: false },
] as const

function ListaSesiones() {
  const { m } = useCtx()
  const cerradas = useMapa(m.sesiones)
  const ahora = useAhora()
  return (
    <div className="aj-li">
      {SESIONES.map((s) => {
        const c = cerradas[s.id]
        return (
          <div key={s.id}>
            <b>{s.nombre}</b>
            <span>{c ? `cerrada por ti · ${haceCuanto(c.en, ahora)}` : s.cuando}</span>
            {s.actual || c ? (
              <i />
            ) : (
              <button
                className="btn btn-ghost"
                type="button"
                aria-label={`Cerrar la sesión ${s.nombre}`}
                onClick={() =>
                  m.sesiones.hacer(s.id, { en: Date.now() }, `Sesión cerrada · ${s.nombre}`, {
                    detalle: 'Ese dispositivo tendrá que volver a entrar.',
                  })
                }
              >
                Cerrar
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

function ItemConexion({
  id,
  nombre,
  detalle,
  conectado: inicial = false,
}: {
  id: string
  nombre: string
  detalle: string
  conectado?: boolean
}) {
  const { m } = useCtx()
  const conexiones = useMapa(m.conexiones)
  const ahora = useAhora()
  const [abierto, setAbierto] = useState(false)
  const c = conexiones[id]
  const conectado = c ? c.conectado : inicial
  const estado = conectado ? (id === 'correo' ? 'verificado' : 'conectado') : 'sin conectar'
  const cuando = c
    ? ` · ${c.probada ? 'probada' : conectado ? 'conectado' : 'desconectado'} ${haceCuanto(c.probada ?? c.en, ahora)}`
    : ''
  const cambiar = (v: boolean) => {
    setAbierto(false)
    m.conexiones.hacer(
      id,
      v === inicial ? undefined : { conectado: v, en: Date.now() },
      v ? `${nombre} conectado` : `${nombre} desconectado`,
      {
        detalle: v
          ? 'Ya puede recibir y enviar con varenne.'
          : 'Deja de recibir y enviar; lo hecho queda registrado.',
      },
    )
  }
  const esAsistente = id === 'claude'
  return (
    <div>
      <b>{nombre}</b>
      <span>
        {esAsistente
          ? conectado
            ? detalle
            : `desconectado${cuando || ''}`
          : `${detalle} · ${estado}`}
        {!esAsistente ? cuando : null}
      </span>
      {esAsistente ? (
        <button className="btn btn-ghost" type="button" onClick={() => cambiar(!conectado)}>
          {conectado ? 'Desconectar' : 'Conectar'}
        </button>
      ) : !conectado ? (
        <button
          className="btn btn-ghost"
          type="button"
          aria-label={`Conectar ${nombre}`}
          onClick={() => cambiar(true)}
        >
          Conectar
        </button>
      ) : abierto ? (
        <span className="aj-bt">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              setAbierto(false)
              m.conexiones.hacer(
                id,
                { conectado: true, probada: Date.now(), en: c?.en ?? Date.now() },
                `${nombre}: conexión probada, responde bien`,
              )
            }}
          >
            Probar
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => cambiar(false)}>
            Desconectar
          </button>
        </span>
      ) : (
        <button
          className="btn btn-ghost"
          type="button"
          aria-label={`Configurar ${nombre}`}
          onClick={() => setAbierto(true)}
        >
          Configurar
        </button>
      )}
    </div>
  )
}

/** Panel desplegable de una fila `.aj-r` con su botón. */
function FilaPanel({
  titulo,
  descripcion,
  boton,
  children,
}: {
  titulo: string
  descripcion: string
  boton: string
  children: ReactNode
}) {
  const [abierto, setAbierto] = useState(false)
  return (
    <div className={`aj-r${abierto ? ' wide' : ''}`}>
      <div className="aj-l">
        <b>{titulo}</b>
        <span>{descripcion}</span>
      </div>
      <div className="aj-c aj-col">
        <button
          className="btn btn-secondary"
          type="button"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? 'Ocultar' : boton}
        </button>
        {abierto ? children : null}
      </div>
    </div>
  )
}

interface FilaAcceso {
  quien: string
  que: string
  cuando: string
}

function FilaHistorialAccesos() {
  const { p, m } = useCtx()
  const cerradas = useMapa(m.sesiones)
  const ahora = useAhora()
  const filas: FilaAcceso[] = [
    ...SESIONES.filter((s) => cerradas[s.id]).map((s) => ({
      quien: p.yo.nombre,
      que: `Cerró la sesión ${s.nombre}`,
      cuando: haceCuanto(cerradas[s.id]!.en, ahora),
    })),
    ...SESIONES.map((s) => ({
      quien: p.yo.nombre,
      que: `Entró desde ${s.nombre}`,
      cuando: s.cuando,
    })),
  ]
  const columnas: Columna<FilaAcceso>[] = [
    { titulo: 'Quién', valor: (f) => f.quien },
    { titulo: 'Qué', valor: (f) => f.que },
    { titulo: 'Cuándo', valor: (f) => f.cuando },
  ]
  return (
    <FilaPanel
      titulo="Historial de accesos"
      descripcion="Cada acceso queda registrado: quién, qué y cuándo."
      boton="Ver historial"
    >
      <div className="aj-li" role="table" aria-label="Historial de accesos">
        {filas.map((f, i) => (
          <div key={i} role="row">
            <b role="cell">{f.que}</b>
            <span role="cell">{f.quien}</span>
            <span role="cell">{f.cuando}</span>
          </div>
        ))}
      </div>
      <Botones>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => exportarCSV('Historial de accesos', columnas, filas)}
        >
          Descargar CSV
        </button>
      </Botones>
    </FilaPanel>
  )
}

function FilaTablaRating() {
  type F = (typeof EQUIVALENCIAS_RATING)[number]
  const columnas: Columna<F>[] = [
    { titulo: 'S&P', valor: (f) => f.sp },
    { titulo: 'Moody’s', valor: (f) => f.moodys },
    { titulo: 'Fitch', valor: (f) => f.fitch },
    { titulo: 'Escala local', valor: (f) => f.local },
  ]
  return (
    <FilaPanel
      titulo="Escala de rating"
      descripcion="Equivalencias entre S&P, Moody’s, Fitch y clasificadoras locales."
      boton="Ver tabla"
    >
      <div className="aj-tb">
        <table>
          <thead>
            <tr>
              {columnas.map((c) => (
                <th key={c.titulo}>{c.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EQUIVALENCIAS_RATING.map((f) => (
              <tr key={f.sp}>
                <td>{f.sp}</td>
                <td>{f.moodys}</td>
                <td>{f.fitch}</td>
                <td>{f.local}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Botones>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => exportarCSV('Escala de rating', columnas, EQUIVALENCIAS_RATING)}
        >
          Descargar CSV
        </button>
      </Botones>
    </FilaPanel>
  )
}

/** Registro de Ask varenne: los cambios a su configuración en la sesión, con quién y cuándo. */
function FilaRegistroAsk() {
  const { p, m } = useCtx()
  const historial = useHistorial(m.valores.clave)
  const ahora = useAhora()
  const filas = historial.filter((h: Hecho) => (h.entidad ?? '').startsWith('ask|'))
  return (
    <FilaPanel
      titulo="Registro"
      descripcion="Cada respuesta guarda sus fuentes, alcance y fecha."
      boton="Ver registro"
    >
      <div className="aj-li">
        {filas.length ? (
          filas.map((h) => (
            <div key={h.id}>
              <b>{h.texto.replace(/ · guardado$/, '')}</b>
              <span>{p.yo.nombre}</span>
              <span>{haceCuanto(h.en, ahora)}</span>
            </div>
          ))
        ) : (
          <div>
            <b>Configuración vigente</b>
            <span>
              Nadie la ha cambiado en esta sesión. Cada cambio queda aquí, con quién y cuándo.
            </span>
            <i />
          </div>
        )}
      </div>
    </FilaPanel>
  )
}

const SOLICITUDES: Record<
  Solicitud['tipo'],
  {
    titulo: string
    descripcion: string
    boton: string
    aviso: string
    campos: Campo[]
    minimoNota: number
  }
> = {
  custodio: {
    titulo: 'Agregar un custodio',
    descripcion: 'varenne arma el mapeo y te lo propone.',
    boton: 'Solicitar',
    aviso: 'Custodio solicitado a varenne',
    campos: [
      { id: 'nombre', rotulo: 'Custodio', tipo: 'texto', ayuda: 'Nombre del custodio' },
      {
        id: 'canal',
        rotulo: 'Cómo llega la cartola',
        tipo: 'select',
        opciones: ['SFTP', 'API', 'Correo', 'Portal del custodio'],
      },
      { id: 'nota', rotulo: 'Nota (opcional)', tipo: 'area' },
    ],
    minimoNota: 0,
  },
  exportacion: {
    titulo: 'Exportar mis datos',
    descripcion: 'Entrega en 5 días hábiles, verificando identidad y alcance.',
    boton: 'Solicitar exportación',
    aviso: 'Exportación solicitada · entrega en 5 días hábiles',
    campos: [
      {
        id: 'alcance',
        rotulo: 'Alcance',
        tipo: 'select',
        opciones: ['Toda la organización', 'Solo mis datos personales'],
      },
      { id: 'formato', rotulo: 'Formato', tipo: 'select', opciones: ['Excel', 'CSV', 'JSON'] },
    ],
    minimoNota: 0,
  },
  borrado: {
    titulo: 'Solicitar borrado',
    descripcion: 'Lo que la ley obliga a conservar no se borra; se te informa qué queda y por qué.',
    boton: 'Solicitar',
    aviso: 'Borrado solicitado',
    campos: [
      {
        id: 'que',
        rotulo: 'Qué borrar',
        tipo: 'select',
        opciones: [
          'Datos de una persona que dejó la organización',
          'Una familia que dejó de ser cliente',
          'Archivos cargados por error',
        ],
      },
      { id: 'nota', rotulo: 'Detalle', tipo: 'area', ayuda: 'A quién o a qué se refiere' },
    ],
    minimoNota: 10,
  },
}

function FilaSolicitud({ tipo }: { tipo: Solicitud['tipo'] }) {
  const { p, m } = useCtx()
  const d = SOLICITUDES[tipo]
  const todas = useMapa(m.solicitudes)
  const ahora = useAhora()
  const [form, setForm] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const mias = Object.entries(todas).filter(([, s]) => s.tipo === tipo)
  const enviar = () => {
    if (!form) return
    const nota = (form.nota ?? '').trim()
    if (tipo === 'custodio' && (form.nombre ?? '').trim().length < 3)
      return setError('Escribe el nombre del custodio.')
    if (nota.length < d.minimoNota)
      return setError(`Escribe el detalle (al menos ${d.minimoNota} caracteres).`)
    const titulo =
      tipo === 'custodio'
        ? `Agregar custodio · ${(form.nombre ?? '').trim()}`
        : tipo === 'exportacion'
          ? `Exportar datos · ${form.alcance} · ${form.formato}`
          : `Borrado · ${form.que}`
    const detalle =
      tipo === 'custodio'
        ? [`Canal: ${form.canal}.`, nota].filter(Boolean).join(' ')
        : nota || `${form.alcance ?? ''}`
    solicitar(m, p.lado, tipo, titulo, detalle, d.aviso)
    setForm(null)
    setError(null)
  }
  const retirar = (id: string, s: Solicitud) =>
    hacer({
      texto: `Solicitud retirada · ${s.ticket}`,
      clave: m.solicitudes.clave,
      entidad: id,
      aplicar: () => {
        m.solicitudes.poner(id, undefined)
        TICKETS.poner(s.ticket, undefined)
      },
      deshacer: () => {
        m.solicitudes.poner(id, s)
        TICKETS.poner(s.ticket, {
          numero: s.ticket,
          titulo: s.titulo,
          detalle: s.detalle,
          origen: `/${p.lado}/ajustes`,
          referencias: [],
          lado: p.lado,
          en: s.en,
        })
      },
      textoDeshecho: `Solicitud repuesta · ${s.ticket}`,
    })
  return (
    <div className={`aj-r${form || mias.length ? ' wide' : ''}`}>
      <div className="aj-l">
        <b>{d.titulo}</b>
        <span>{d.descripcion}</span>
      </div>
      <div className="aj-c aj-col">
        {mias.length ? (
          <div className="aj-li">
            {mias.map(([id, s]) => (
              <div key={id}>
                <b>{s.titulo}</b>
                <span>
                  {s.ticket} · enviada a varenne · {haceCuanto(s.en, ahora)}
                </span>
                <button className="btn btn-ghost" type="button" onClick={() => retirar(id, s)}>
                  Retirar
                </button>
              </div>
            ))}
          </div>
        ) : null}
        {form ? (
          <div className="aj-fm">
            {d.campos.map((c) => {
              const id = `aj-sol-${tipo}-${c.id}`
              return (
                <label key={c.id} className="aj-fl" htmlFor={id}>
                  <span>{c.rotulo}</span>
                  {c.tipo === 'select' ? (
                    <select
                      id={id}
                      aria-label={c.rotulo}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    >
                      {(c.opciones ?? []).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : c.tipo === 'area' ? (
                    <textarea
                      id={id}
                      aria-label={c.rotulo}
                      className="aj-ta"
                      rows={3}
                      placeholder={c.ayuda}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    />
                  ) : (
                    <input
                      id={id}
                      aria-label={c.rotulo}
                      className="aj-in"
                      type="text"
                      placeholder={c.ayuda}
                      value={form[c.id]}
                      onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                    />
                  )}
                </label>
              )
            })}
            <MsgError texto={error} />
            <Botones>
              <button className="btn btn-primary" type="button" onClick={enviar}>
                Enviar solicitud
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setForm(null)
                  setError(null)
                }}
              >
                Cancelar
              </button>
            </Botones>
          </div>
        ) : (
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() =>
              setForm(Object.fromEntries(d.campos.map((c) => [c.id, c.opciones?.[0] ?? ''])))
            }
          >
            {d.boton}
          </button>
        )}
      </div>
    </div>
  )
}

function FilaConstancias() {
  const { m } = useCtx()
  const todas = useMapa(m.solicitudes)
  const ahora = useAhora()
  const borrados = Object.entries(todas).filter(([, s]) => s.tipo === 'borrado')
  return (
    <FilaPanel
      titulo="Evidencia de borrado"
      descripcion="Cada borrado deja constancia de qué, cuándo y bajo qué regla."
      boton="Ver constancias"
    >
      <div className="aj-li">
        {borrados.length ? (
          borrados.map(([id, s]) => (
            <div key={id}>
              <b>{s.titulo}</b>
              <span>
                {s.ticket} · en revisión de varenne desde {haceCuanto(s.en, ahora)}: la constancia
                se emite al borrar
              </span>
              <i />
            </div>
          ))
        ) : (
          <div>
            <b>Ningún borrado en curso</b>
            <span>Cuando pidas uno, su constancia aparece aquí.</span>
            <i />
          </div>
        )}
      </div>
    </FilaPanel>
  )
}

// ───────────────────────── acuerdo de operación: versiones ─────────────────────────

/** Términos del acuerdo tal como se ven en la sección (con los cambios del borrador o de la propuesta). */
const TERMINOS_OPA: readonly [string, string][] = [
  ['Hora de compromiso de publicación', '09:30'],
  ['Meta de cierres a tiempo', '95 %'],
  ['Días hábiles', 'Calendario de Chile'],
  ['Cierre mensual', 'Quinto día hábil'],
  ['Plazo de respuesta a preguntas', 'Hasta las 18:00 del mismo día'],
]
const PRIORIDADES =
  'Crítico 1 h · 4 h; Material 4 h · 1 día; Menor 1 día · 3 días; Informativo 1 día · 5 días'

function ListaVersiones() {
  const { p, valores, propuestas } = useCtx()
  const ahora = useAhora()
  const prop = propuestas.opa
  const terminos = (conCambios: boolean) => [
    ...TERMINOS_OPA.map(
      ([r, ini]) => `${r}: ${conCambios ? textoValor(leer(valores, 'opa', r, ini)) : ini}`,
    ),
    `Publicación parcial: ${conCambios ? textoValor(leer(valores, 'opa', 'Publicación parcial', true)) : 'activado'}`,
    `Prioridades de tickets (primera respuesta · resolución): ${PRIORIDADES}`,
  ]
  const pdf = (version: string, lineas: string[]) => {
    const archivo = `${nombreArchivo(`Acuerdo de operación ${version}`)}.pdf`
    descargarBlob(
      archivo,
      new Blob([pdfSimple(`Acuerdo de operación · ${version}`, lineas)], {
        type: 'application/pdf',
      }),
    )
    return archivo
  }
  const verPdf = (version: string, lineas: string[]) => {
    const archivo = pdf(version, lineas)
    accionHecha(`PDF descargado · ${archivo}`)
  }
  return (
    <div className="aj-li">
      {prop ? (
        <div>
          <b>Versión 4</b>
          <span>
            propuesta por {porQuien(p, prop.personaId)} · {haceCuanto(prop.en, ahora)} · espera
            aprobación
          </span>
          <button
            className="btn btn-ghost"
            type="button"
            aria-label="Ver PDF de la versión 4"
            onClick={() =>
              verPdf('Versión 4', [
                `Propuesta por ${quien(p, prop.personaId)} · espera aprobación de una persona distinta.`,
                `Motivo: ${prop.motivo}`,
                '',
                ...terminos(true),
              ])
            }
          >
            Ver PDF
          </button>
        </div>
      ) : null}
      <div>
        <b>Versión 3</b>
        <span>vigente desde 1 sep 2026 · firmó {p.firmaAcuerdo} · aprobó varenne</span>
        <button
          className="btn btn-ghost"
          type="button"
          aria-label="Ver PDF de la versión 3"
          onClick={() =>
            verPdf('Versión 3', [
              `Vigente desde 1 sep 2026 · firmó ${p.firmaAcuerdo} · aprobó varenne.`,
              '',
              ...terminos(false),
            ])
          }
        >
          Ver PDF
        </button>
      </div>
      <div>
        <b>Versión 2</b>
        <span>1 mar 2026 a 31 ago 2026</span>
        <button
          className="btn btn-ghost"
          type="button"
          aria-label="Ver PDF de la versión 2"
          onClick={() =>
            verPdf('Versión 2', [
              'Vigente del 1 mar 2026 al 31 ago 2026.',
              'Reemplazada por la versión 3 el 1 sep 2026.',
            ])
          }
        >
          Ver PDF
        </button>
      </div>
    </div>
  )
}

// ───────────────────────── cuerpo ─────────────────────────

export default function AjustesCuerpo(p: PropsAjustesCuerpo) {
  const ambito = p.lado === 'cliente' ? `cliente.ajustes.${p.firmaId}` : 'bpo.ajustes'
  const m = mapasAjustes(ambito)
  const valores = useMapa(m.valores)
  const propuestas = useMapa(m.propuestas)
  const [abierta, setAbierta] = useState<string | null>(null)
  const { valor: sec, set: setSec } = useSesion<SeccionAjustes>(`${ambito}.seccion`, 'apa')

  // Controles «se guarda solo, al cambiar»: el valor vive en la sesión (origen + cambios).
  const bloqueada = (s: string) => !!propuestas[s]
  const c = {
    sel: (s: string, rotulo: string, inicial: string) => ({
      'aria-label': rotulo,
      value: String(leer(valores, s, rotulo, inicial)),
      disabled: bloqueada(s),
      onChange: (e: ChangeEvent<HTMLSelectElement>) =>
        guardarAjuste(m, s, rotulo, inicial, e.target.value),
    }),
    marca: (s: string, rotulo: string, inicial: boolean) => ({
      'aria-label': rotulo,
      checked: leer(valores, s, rotulo, inicial) === true,
      disabled: bloqueada(s),
      onChange: (e: ChangeEvent<HTMLInputElement>) =>
        guardarAjuste(m, s, rotulo, inicial, e.target.checked),
    }),
    sw: (s: string, rotulo: string, inicial: boolean) => {
      const v = leer(valores, s, rotulo, inicial) === true
      return {
        'aria-label': rotulo,
        'aria-checked': v,
        disabled: bloqueada(s),
        onClick: () => guardarAjuste(m, s, rotulo, inicial, !v),
      }
    },
  }

  // Apariencia: el tema lo aplica gn.js en toda la app; aquí se elige con aviso y Deshacer.
  const tema = useTema()
  const t = TEMAS[tema.c] ?? TEMAS[TEMA_INICIAL.c]!
  const leftOn = tema.leftOn
  const leftOff = !leftOn
  const washL = leftOn ? (TEMAS[tema.l] ?? TEMAS.lavanda!).velo : t.velo
  const washR = t.velo2
  const accent = t.acento
  const cname = t.nombre
  const anillo = (on: boolean) =>
    on ? '0 0 0 2px #FFFFFF, 0 0 0 4px #0B0B0C' : 'inset 0 0 0 1px rgba(0,0,0,.14)'
  const swatches = Object.entries(TEMAS).map(([id, x]) => ({
    name: x.nombre,
    fill: x.acento,
    on: id === tema.c,
    ring: anillo(id === tema.c),
    pick: () => cambiarTema({ c: id }),
  }))
  const leftSwatches = Object.entries(TEMAS).map(([id, x]) => ({
    name: x.nombre,
    fill: x.velo,
    on: id === tema.l,
    ring: anillo(id === tema.l),
    pick: () => cambiarTema({ l: id }),
  }))
  const leftOnStr = leftOn
  const switchBg = leftOn ? '#0B0B0C' : '#DADCE0'
  const switchJustify = leftOn ? 'flex-end' : 'flex-start'
  const toggleLeft = () => cambiarTema({ leftOn: !leftOn })
  const reset = () => cambiarTema(TEMA_INICIAL)

  return (
    <CtxAjustes.Provider value={{ p, m, valores, propuestas, abierta, setAbierta }}>
      <EstilosPantalla hojas={HOJAS_CUERPO} />
      <div
        className="aj-lay"
        style={{
          display: 'grid',
          gridTemplateColumns: '220px minmax(0,1fr)',
          gap: '32px',
          alignItems: 'start',
        }}
      >
        <nav aria-label="Secciones de ajustes" className="aj-nav">
          <div className="aj-ng">Tú</div>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'apa' ? 'page' : 'false'}
            onClick={() => setSec('apa')}
          >
            Apariencia
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'cta' ? 'page' : 'false'}
            onClick={() => setSec('cta')}
          >
            Cuenta
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'reg' ? 'page' : 'false'}
            onClick={() => setSec('reg')}
          >
            Idioma y región
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'not' ? 'page' : 'false'}
            onClick={() => setSec('not')}
          >
            Notificaciones
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'seg' ? 'page' : 'false'}
            onClick={() => setSec('seg')}
          >
            Seguridad y sesiones
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'acc' ? 'page' : 'false'}
            onClick={() => setSec('acc')}
          >
            Accesibilidad y atajos
          </button>
          <div className="aj-ng">Tu organización</div>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'per' ? 'page' : 'false'}
            onClick={() => setSec('per')}
          >
            Personas y accesos
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'opa' ? 'page' : 'false'}
            onClick={() => setSec('opa')}
          >
            Acuerdo de operación
          </button>
          <div className="aj-ng">Operación y datos</div>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'cus' ? 'page' : 'false'}
            onClick={() => setSec('cus')}
          >
            Custodios y entregas
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'prc' ? 'page' : 'false'}
            onClick={() => setSec('prc')}
          >
            Precios y valorización
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'rec' ? 'page' : 'false'}
            onClick={() => setSec('rec')}
          >
            Conciliación
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'dec' ? 'page' : 'false'}
            onClick={() => setSec('dec')}
          >
            Precisión y redondeo
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'pol' ? 'page' : 'false'}
            onClick={() => setSec('pol')}
          >
            Política de inversión
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'fee' ? 'page' : 'false'}
            onClick={() => setSec('fee')}
          >
            Comisiones
          </button>
          <div className="aj-ng">Reportes</div>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'rpt' ? 'page' : 'false'}
            onClick={() => setSec('rpt')}
          >
            Reportes y entregas
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'brd' ? 'page' : 'false'}
            onClick={() => setSec('brd')}
          >
            Marca en reportes y portal
          </button>
          <div className="aj-ng">Sistema</div>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'ask' ? 'page' : 'false'}
            onClick={() => setSec('ask')}
          >
            Ask varenne e inteligencia artificial
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'dat' ? 'page' : 'false'}
            onClick={() => setSec('dat')}
          >
            Datos y retención
          </button>
          <button
            type="button"
            className="aj-n"
            aria-current={sec === 'int' ? 'page' : 'false'}
            onClick={() => setSec('int')}
          >
            Integraciones
          </button>
        </nav>{' '}
        <div style={{ display: 'grid', gap: '18px', minWidth: '0' }}>
          {sec === 'cta' ? (
            <section className="card aj-s" aria-labelledby="aj-cta">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-cta">
                    Cuenta
                  </h2>
                  <div className="card-s">Quién eres en {p.organizacion} y qué puedes ver.</div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nombre</b>
                </div>
                <div className="aj-c">
                  <CampoTexto sec="cta" rotulo="Nombre" inicial={p.yo.nombre} />
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Correo</b>
                  <span>Con este correo entras. La contraseña no la guarda varenne.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">{p.yo.correo}</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Rol y alcance</b>
                  <span>
                    No puedes cambiar tu propio rol: lo hace un administrador de tu organización.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">{p.yo.rolTexto}</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Pantalla de inicio</b>
                  <span>La primera pantalla al entrar.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('cta', 'Pantalla de inicio', p.inicios[0] ?? '')}>
                    {p.inicios.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Firma en mensajes</b>
                  <span>Aparece al final de lo que envías a las familias.</span>
                </div>
                <div className="aj-c">
                  <CampoTexto sec="cta" rotulo="Firma en mensajes" inicial={p.yo.firma} />
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-TEN-USR-01</div>
            </section>
          ) : null}
          {sec === 'reg' ? (
            <section className="card aj-s" aria-labelledby="aj-reg">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-reg">
                    Idioma y región
                  </h2>
                  <div className="card-s">
                    Cómo ves fechas, números y monedas. No cambia ningún cálculo.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Idioma</b>
                  <span>Todo texto sale del catálogo de idioma.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'Idioma', 'Español (Chile)')}>
                    <option>Español (Chile)</option>
                    <option>Español (Perú)</option>
                    <option>Español (México)</option>
                    <option>English (US)</option>
                    <option>Português (Brasil)</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Formato de números</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'Formato de números', '1.234,56')}>
                    <option>1.234,56</option>
                    <option>1,234.56</option>
                    <option>1 234,56</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Formato de fecha</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'Formato de fecha', '22 sep 2026')}>
                    <option>22 sep 2026</option>
                    <option>22-09-2026</option>
                    <option>2026-09-22</option>
                    <option>09/22/2026</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Zona horaria</b>
                  <span>
                    Las horas de corte siempre se guardan con su zona; aquí eliges cómo las ves.
                  </span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'Zona horaria', 'Santiago (UTC−3)')}>
                    <option>Santiago (UTC−3)</option>
                    <option>Lima (UTC−5)</option>
                    <option>Ciudad de México (UTC−6)</option>
                    <option>Nueva York (UTC−4)</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Moneda de presentación</b>
                  <span>En qué moneda se muestran los consolidados por defecto.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'Moneda de presentación', 'CLP')}>
                    <option>CLP</option>
                    <option>USD</option>
                    <option>UF</option>
                    <option>PEN</option>
                    <option>EUR</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cifras en millones (MM)</b>
                  <span>
                    Muestra los montos en MM con un decimal; al pasar el cursor ves la cifra
                    completa.
                  </span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('reg', 'Cifras en millones (MM)', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>La semana empieza el</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('reg', 'La semana empieza el', 'Lunes')}>
                    <option>Lunes</option>
                    <option>Domingo</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Feriados en el calendario</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>Chile</span>
                    <span>Perú</span>
                    <span>México</span>
                    <span>Colombia</span>
                    <span>Estados Unidos</span>
                  </span>
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-TEN-LOC-01</div>
            </section>
          ) : null}
          {sec === 'not' ? (
            <section className="card aj-s" aria-labelledby="aj-not">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-not">
                    Notificaciones
                  </h2>
                  <div className="card-s">
                    Qué te avisamos y por dónde. Lo que bloquea un cierre siempre se avisa en la
                    app.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cierre publicado</b>
                  <span>Cuando el cierre del día queda disponible.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input type="checkbox" {...c.marca('not', 'Cierre publicado · App', true)} />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cierre publicado · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cierre publicado · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cierre atrasado</b>
                  <span>Si pasa la hora de compromiso sin publicar.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input type="checkbox" {...c.marca('not', 'Cierre atrasado · App', true)} />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cierre atrasado · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input type="checkbox" {...c.marca('not', 'Cierre atrasado · Móvil', true)} />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Pregunta de varenne</b>
                  <span>Una pregunta que frena un cierre si no se responde.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Pregunta de varenne · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Pregunta de varenne · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Pregunta de varenne · Móvil', true)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Ticket respondido o por vencer</b>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Ticket respondido o por vencer · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Ticket respondido o por vencer · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Ticket respondido o por vencer · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Precio desfasado o sin precio</b>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Precio desfasado o sin precio · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Precio desfasado o sin precio · Correo', false)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Precio desfasado o sin precio · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cartera fuera de política</b>
                  <span>Incumplimiento o a 2 puntos del límite.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cartera fuera de política · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cartera fuera de política · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Cartera fuera de política · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Vencimientos y eventos de capital</b>
                  <span>Vencimientos, llamados de capital y eventos corporativos próximos.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Vencimientos y eventos de capital · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Vencimientos y eventos de capital · Correo', true)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Vencimientos y eventos de capital · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Reporte enviado o rebotado</b>
                </div>
                <div className="aj-c">
                  <span className="aj-cn">
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Reporte enviado o rebotado · App', true)}
                      />
                      App
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Reporte enviado o rebotado · Correo', false)}
                      />
                      Correo
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        {...c.marca('not', 'Reporte enviado o rebotado · Móvil', false)}
                      />
                      Móvil
                    </label>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Resumen diario por correo</b>
                  <span>Un solo correo con todo lo del día.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('not', 'Resumen diario por correo', '08:00')}>
                    <option>08:00</option>
                    <option>09:30, tras el cierre</option>
                    <option>18:00</option>
                    <option>No enviar</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>No molestar</b>
                  <span>Fuera de este horario solo llega lo que bloquea un cierre.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('not', 'No molestar', '20:00 a 07:00')}>
                    <option>20:00 a 07:00</option>
                    <option>22:00 a 06:00</option>
                    <option>Nunca</option>
                  </select>
                </div>
              </div>
              <div className="aj-ref">
                Fuente en el SDD: CAP-WF-QUEUE-01 · CAP-ADV-OPP-01 · CAP-RPT-DLV-01
              </div>
            </section>
          ) : null}
          {sec === 'seg' ? (
            <section className="card aj-s" aria-labelledby="aj-seg">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-seg">
                    Seguridad y sesiones
                  </h2>
                  <div className="card-s">Cómo entras y desde dónde está abierta tu cuenta.</div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Verificación en dos pasos</b>
                  <span>Pide un código además de tu contraseña.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('seg', 'Verificación en dos pasos', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Método</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('seg', 'Método', 'App de autenticación')}>
                    <option>App de autenticación</option>
                    <option>Llave de seguridad</option>
                    <option>Código por correo</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cerrar sesión por inactividad</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('seg', 'Cerrar sesión por inactividad', '15 minutos')}>
                    <option>15 minutos</option>
                    <option>30 minutos</option>
                    <option>1 hora</option>
                    <option>4 horas</option>
                  </select>
                </div>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Sesiones abiertas</b>
                  <span>Puedes cerrar cualquiera.</span>
                </div>
                <div className="aj-c">
                  <ListaSesiones />
                </div>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Asistentes conectados</b>
                  <span>
                    Asistentes de IA con acceso de solo lectura a lo publicado, con tu misma sesión.
                    No ven RUT, correos ni números de cuenta.
                  </span>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <ItemConexion
                      id="claude"
                      nombre="Claude · solo lectura"
                      detalle="último uso hoy 09:12 · 3 herramientas"
                      conectado
                    />
                  </div>
                </div>
              </div>
              <FilaHistorialAccesos />
              <div className="aj-ref">
                Fuente en el SDD: CAP-TEN-USR-01 · CAP-MCP-CLI-01 · CAP-IDV-PRV-01
              </div>
            </section>
          ) : null}
          {sec === 'acc' ? (
            <section className="card aj-s" aria-labelledby="aj-acc">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-acc">
                    Accesibilidad y atajos
                  </h2>
                  <div className="card-s">Para trabajar más cómodo.</div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Movimiento reducido</b>
                  <span>Sin deslizamientos ni escalas; solo fundidos cortos.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('acc', 'Movimiento reducido', 'Según mi sistema')}>
                    <option>Según mi sistema</option>
                    <option>Siempre</option>
                    <option>Nunca</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Tamaño de texto</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('acc', 'Tamaño de texto', 'Normal')}>
                    <option>Normal</option>
                    <option>Grande</option>
                    <option>Muy grande</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Densidad de tablas</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('acc', 'Densidad de tablas', 'Cómoda')}>
                    <option>Cómoda</option>
                    <option>Compacta</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Atajos de teclado</b>
                  <span>⌘K buscar · E pantalla completa · F bloque · ? ver todos</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('acc', 'Atajos de teclado', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Contraste alto</b>
                  <span>Líneas y textos secundarios más oscuros.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('acc', 'Contraste alto', false)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-UI-SYS-01</div>
            </section>
          ) : null}
          {sec === 'per' ? (
            <section className="card aj-s" aria-labelledby="aj-per">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-per">
                    Personas y accesos
                  </h2>
                  <div className="card-s">
                    Quién entra y qué puede hacer. Una organización nunca queda sin administrador.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Personas</b>
                  <span>
                    Cambiar un rol revoca el acceso anterior y crea uno nuevo; la historia no se
                    borra.
                  </span>
                </div>
                <div className="aj-c">
                  <ListaPersonas />
                </div>
              </div>
              {p.clientes ? (
                <div className="aj-r wide">
                  <div className="aj-l">
                    <b>Clientes que atiende el BPO</b>
                    <span>
                      Cada firma ve solo lo suyo; el equipo del BPO opera las {p.clientes.length}.
                    </span>
                  </div>
                  <div className="aj-c">
                    <div className="aj-li">
                      {p.clientes.map((x) => (
                        <div key={x.id}>
                          <b>{x.nombre}</b>
                          <span>{x.detalle}</span>
                          <i />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
              <FilaInvitar />
              <div className="aj-r">
                <div className="aj-l">
                  <b>Roles disponibles</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>Administrador</span>
                    <span>Operaciones</span>
                    <span>Revisor</span>
                    <span>Banquero</span>
                    <span>Familia</span>
                    <span>Solo lectura</span>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Aprobación con cuatro ojos</b>
                  <span>Quien propone un cambio no puede aprobarlo.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Siempre activa</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Verificación en dos pasos obligatoria</b>
                  <span>Para todas las personas de la organización.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('per', 'Verificación en dos pasos obligatoria', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-TEN-USR-01 · CAP-TEN-ROL-01</div>
            </section>
          ) : null}
          {sec === 'opa' ? (
            <section className="card aj-s" aria-labelledby="aj-opa">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-opa">
                    Acuerdo de operación
                  </h2>
                  <div className="card-s">
                    El contrato de servicio es la configuración que ejecuta el sistema. No se edita:
                    se propone una versión nueva y se firma.
                  </div>
                </div>
                <AccionesPolitica sec="opa" vigente="Versión 3 · vigente desde 1 sep 2026" />
              </div>
              <PanelPropuesta sec="opa" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Hora de compromiso de publicación</b>
                  <span>El cierre diario se publica antes de esta hora.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('opa', 'Hora de compromiso de publicación', '09:30')}>
                    <option>09:30</option>
                    <option>09:00</option>
                    <option>10:00</option>
                    <option>11:00</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Meta de cierres a tiempo</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('opa', 'Meta de cierres a tiempo', '95 %')}>
                    <option>95 %</option>
                    <option>90 %</option>
                    <option>98 %</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Publicación parcial</b>
                  <span>
                    Si falta una familia, se publican las demás a la hora y esa queda pendiente.
                  </span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('opa', 'Publicación parcial', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Días hábiles</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('opa', 'Días hábiles', 'Calendario de Chile')}>
                    <option>Calendario de Chile</option>
                    <option>Chile y Estados Unidos</option>
                    <option>Lunes a viernes sin feriados</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cierre mensual</b>
                  <span>Día hábil en que se publican las cartolas del mes.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('opa', 'Cierre mensual', 'Quinto día hábil')}>
                    <option>Quinto día hábil</option>
                    <option>Tercer día hábil</option>
                    <option>Décimo día hábil</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Plazo de respuesta a preguntas</b>
                  <span>
                    Tiempo que tiene tu equipo antes de que la familia quede fuera del cierre.
                  </span>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'opa',
                      'Plazo de respuesta a preguntas',
                      'Hasta las 18:00 del mismo día',
                    )}
                  >
                    <option>Hasta las 18:00 del mismo día</option>
                    <option>24 horas hábiles</option>
                    <option>48 horas hábiles</option>
                  </select>
                </div>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Prioridades de tickets</b>
                  <span>Primera respuesta y resolución por prioridad.</span>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <div>
                      <b>Crítico</b>
                      <span>1 h · 4 h</span>
                      <i />
                    </div>
                    <div>
                      <b>Material</b>
                      <span>4 h · 1 día</span>
                      <i />
                    </div>
                    <div>
                      <b>Menor</b>
                      <span>1 día · 3 días</span>
                      <i />
                    </div>
                    <div>
                      <b>Informativo</b>
                      <span>1 día · 5 días</span>
                      <i />
                    </div>
                  </div>
                </div>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Versiones</b>
                </div>
                <div className="aj-c">
                  <ListaVersiones />
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-TEN-OPA-01 · CAP-OPS-MET-01</div>
            </section>
          ) : null}
          {sec === 'cus' ? (
            <section className="card aj-s" aria-labelledby="aj-cus">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-cus">
                    Custodios y entregas
                  </h2>
                  <div className="card-s">
                    Por dónde llega cada cartola, a qué hora se espera y qué pasa si no llega.
                  </div>
                </div>
                <AccionesPolitica sec="cus" vigente="Vigente desde 1 sep 2026" />
              </div>
              <PanelPropuesta sec="cus" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Entregas por custodio</b>
                  <span>
                    Canal · ventana esperada ({DIA_VENTANA}) · corte. {ROTULO_VENTANAS}.
                  </span>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    {p.custodios.map((x) => (
                      <ItemEditable key={x.id} sec="cus" nombre={x.nombre} texto={x.texto} />
                    ))}
                    {p.proveedorPrecios ? (
                      <ItemEditable
                        sec="cus"
                        nombre="Proveedor de precios"
                        texto={p.proveedorPrecios}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Si un archivo requerido no llega al corte</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'cus',
                      'Si un archivo requerido no llega al corte',
                      'No correr y avisar',
                    )}
                  >
                    <option>No correr y avisar</option>
                    <option>Correr con el dato anterior, marcado como provisional</option>
                    <option>Decidir cada vez</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Gracia después de la ventana</b>
                  <span>Tiempo antes de marcar «con retraso».</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('cus', 'Gracia después de la ventana', '15 minutos')}>
                    <option>15 minutos</option>
                    <option>30 minutos</option>
                    <option>1 hora</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Reintentos automáticos</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('cus', 'Reintentos automáticos', 'Cada 10 minutos hasta el corte')}
                  >
                    <option>Cada 10 minutos hasta el corte</option>
                    <option>Cada 30 minutos</option>
                    <option>No reintentar</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Credenciales</b>
                  <span>
                    Nunca se escriben aquí: viajan por un canal seguro y se rotan cada 90 días.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Gestionadas por varenne</span>
                </div>
              </div>
              <FilaSolicitud tipo="custodio" />
              <div className="aj-ref">
                Fuente en el SDD: CAP-DH-DEL-01 · CAP-WF-SCH-01 · CAP-OPS-CUST-01
              </div>
            </section>
          ) : null}
          {sec === 'prc' ? (
            <section className="card aj-s" aria-labelledby="aj-prc">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-prc">
                    Precios y valorización
                  </h2>
                  <div className="card-s">
                    De dónde sale cada precio, en qué orden, y qué pasa cuando dos fuentes no
                    coinciden.
                  </div>
                </div>
                <AccionesPolitica sec="prc" vigente="Política 4 · vigente desde 1 jul 2026" />
              </div>
              <PanelPropuesta sec="prc" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Orden de fuentes: fondos</b>
                  <span>Se usa la primera fuente con dato vigente.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>1 · CMF</span>
                    <span>2 · Administradora</span>
                    <span>3 · Custodio</span>
                    <span>4 · Manual</span>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Orden de fuentes: acciones y ETF</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>1 · Bolsa de Santiago</span>
                    <span>2 · Bloomberg</span>
                    <span>3 · Custodio</span>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Orden de fuentes: renta fija</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>1 · Bloomberg</span>
                    <span>2 · Custodio</span>
                    <span>3 · Calculado por términos</span>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Alternativos</b>
                  <span>El NAV conserva su fecha; nunca se estima.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">NAV reportado por el administrador</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Antigüedad máxima de un precio</b>
                  <span>Pasado este plazo se marca «precio desfasado».</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('prc', 'Antigüedad máxima de un precio', '1 día hábil')}>
                    <option>1 día hábil</option>
                    <option>3 días hábiles</option>
                    <option>5 días hábiles</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Diferencia entre fuentes que abre un caso</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('prc', 'Diferencia entre fuentes que abre un caso', '0,5 %')}>
                    <option>0,5 %</option>
                    <option>1 %</option>
                    <option>2 %</option>
                  </select>
                </div>
              </div>
              <FilaEditable
                sec="prc"
                rotulo="Variación diaria que pide revisión"
                inicial="Por tipo de activo: acción ±5 %, renta fija ±1 %, fondo ±2 %."
                boton="Editar umbrales"
              />
              <div className="aj-r">
                <div className="aj-l">
                  <b>Si ninguna fuente responde</b>
                  <span>Nunca se inventa un precio.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Se abre un caso</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Tipo de cambio</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('prc', 'Tipo de cambio', 'Dólar observado · Banco Central de Chile')}
                  >
                    <option>Dólar observado · Banco Central de Chile</option>
                    <option>Cierre Bloomberg</option>
                    <option>El del custodio</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Moneda de consolidación</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('prc', 'Moneda de consolidación', 'CLP')}>
                    <option>CLP</option>
                    <option>USD</option>
                    <option>UF</option>
                  </select>
                </div>
              </div>
              <FilaExcepciones tipo="proveedor" />
              <div className="aj-ref">
                Fuente en el SDD: CAP-MD-PRC-POL-01 · CAP-MD-POL-01 · CAP-MD-PRC-CTL-01 ·
                CAP-MD-FX-01
              </div>
            </section>
          ) : null}
          {sec === 'rec' ? (
            <section className="card aj-s" aria-labelledby="aj-rec">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-rec">
                    Conciliación
                  </h2>
                  <div className="card-s">
                    Cuándo una diferencia con el custodio es ruido de redondeo y cuándo frena una
                    publicación.
                  </div>
                </div>
                <AccionesPolitica sec="rec" vigente="Política 2 · vigente desde 1 jun 2026" />
              </div>
              <PanelPropuesta sec="rec" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Tolerancia técnica</b>
                  <span>
                    Se deriva de los decimales de cada fuente. No es configurable: una diferencia
                    dentro del redondeo no es una diferencia.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Automática</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Materialidad por monto</b>
                  <span>Bajo este monto la diferencia se registra, no bloquea.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rec', 'Materialidad por monto', '1.000 CLP')}>
                    <option>1.000 CLP</option>
                    <option>10.000 CLP</option>
                    <option>100.000 CLP</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Materialidad por porcentaje</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rec', 'Materialidad por porcentaje', '0,01 % de la posición')}>
                    <option>0,01 % de la posición</option>
                    <option>0,05 %</option>
                    <option>0,10 %</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Una diferencia material sin explicar</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'rec',
                      'Una diferencia material sin explicar',
                      'Bloquea la publicación de esa familia',
                    )}
                  >
                    <option>Bloquea la publicación de esa familia</option>
                    <option>Publica como provisional</option>
                    <option>Solo avisa</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Caja</b>
                  <span>La caja se concilia aparte de las posiciones.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rec', 'Caja', 'Diaria, por cuenta y moneda')}>
                    <option>Diaria, por cuenta y moneda</option>
                    <option>Semanal</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Excepciones temporales</b>
                  <span>
                    Publicar con una diferencia conocida exige motivo, aprobador distinto y fecha de
                    término.
                  </span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rec', 'Excepciones temporales', 'Máximo 5 días hábiles')}>
                    <option>Máximo 5 días hábiles</option>
                    <option>Máximo 10 días hábiles</option>
                    <option>No permitir</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Causas de diferencia</b>
                  <span>
                    Lista cerrada: precio, cantidad, operación en tránsito, evento corporativo,
                    mapeo, dato del custodio.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">6 causas</span>
                </div>
              </div>
              <div className="aj-ref">
                Fuente en el SDD: CAP-REC-POL-01 · CAP-REC-POS-01 · CAP-REC-CASH-01
              </div>
            </section>
          ) : null}
          {sec === 'dec' ? (
            <section className="card aj-s" aria-labelledby="aj-dec">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-dec">
                    Precisión y redondeo
                  </h2>
                  <div className="card-s">
                    Tres niveles: lo que dice el instrumento, cómo reporta cada custodio y con qué
                    precisión comparas. El cálculo nunca redondea; solo la presentación.
                  </div>
                </div>
                <AccionesPolitica sec="dec" vigente="Política 1 · vigente desde 1 ene 2026" />
              </div>
              <PanelPropuesta sec="dec" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nivel 1 · instrumento</b>
                  <span>
                    Decimales y factor de precio propios del activo. Se editan en la ficha de cada
                    activo.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">En Activos</span>
                </div>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Nivel 2 · custodio</b>
                  <span>Decimales con que llega cada cartola.</span>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <ItemEditable
                      sec="dec"
                      nombre="Andes Custodia"
                      texto={`cantidad 4 · precio 4 · monto 0 · trunca`}
                    />
                    <ItemEditable
                      sec="dec"
                      nombre="Puerto Valores"
                      texto={`cantidad 6 · precio 6 · monto 2 · redondea`}
                    />
                    <ItemEditable
                      sec="dec"
                      nombre="Atlas Global Custody"
                      texto={`cantidad 2 · precio 4 · monto 0 · redondea`}
                    />
                  </div>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nivel 3 · tu política: cantidades</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('dec', 'Nivel 3 · tu política: cantidades', '4 decimales')}>
                    <option>4 decimales</option>
                    <option>6 decimales</option>
                    <option>2 decimales</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nivel 3 · tu política: precios</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('dec', 'Nivel 3 · tu política: precios', '4 decimales')}>
                    <option>4 decimales</option>
                    <option>6 decimales</option>
                    <option>2 decimales</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nivel 3 · tu política: montos en CLP</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('dec', 'Nivel 3 · tu política: montos en CLP', 'Sin decimales')}
                  >
                    <option>Sin decimales</option>
                    <option>2 decimales</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Montos en otras monedas</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('dec', 'Montos en otras monedas', '2 decimales')}>
                    <option>2 decimales</option>
                    <option>4 decimales</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Método de redondeo al mostrar</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('dec', 'Método de redondeo al mostrar', 'Mitad al par (bancario)')}
                  >
                    <option>Mitad al par (bancario)</option>
                    <option>Mitad hacia arriba</option>
                    <option>Truncar</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Rentabilidades</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('dec', 'Rentabilidades', '2 decimales')}>
                    <option>2 decimales</option>
                    <option>1 decimal</option>
                    <option>4 decimales</option>
                  </select>
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-CALC-DEC-01</div>
            </section>
          ) : null}
          {sec === 'pol' ? (
            <section className="card aj-s" aria-labelledby="aj-pol">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-pol">
                    Política de inversión
                  </h2>
                  <div className="card-s">
                    Los límites se definen por cartera; aquí van las reglas comunes de evaluación.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Margen de alerta</b>
                  <span>Distancia al límite desde la que una cartera pasa a «alerta».</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('pol', 'Margen de alerta', '2 puntos')}>
                    <option>2 puntos</option>
                    <option>1 punto</option>
                    <option>3 puntos</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Tipos de límite</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>Rango por clase</span>
                    <span>Caja mínima</span>
                    <span>Máximo por emisor</span>
                    <span>Rating mínimo</span>
                    <span>Máximo por moneda</span>
                  </span>
                </div>
              </div>
              <FilaTablaRating />
              <div className="aj-r">
                <div className="aj-l">
                  <b>Instrumento sin rating</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('pol', 'Instrumento sin rating', 'Cuenta como alerta')}>
                    <option>Cuenta como alerta</option>
                    <option>Cuenta como incumplimiento</option>
                    <option>Se ignora</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Mirar a través de los fondos</b>
                  <span>Evalúa la exposición efectiva cuando el fondo informa su cartera.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('pol', 'Mirar a través de los fondos', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Aprobación de una política</b>
                  <span>Aprueba una persona distinta de quien la escribe.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Cuatro ojos</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Señales de varenne</b>
                  <span>Qué señales se calculan sobre cada posición.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>Emisor sobre el límite</span>
                    <span>Vencimiento en 60 días</span>
                    <span>Precio desfasado</span>
                    <span>Caja sobre 3 %</span>
                    <span>Pérdida sobre 5 %</span>
                    <span>Parte en garantía</span>
                  </span>
                </div>
              </div>
              <div className="aj-ref">Fuente en el SDD: CAP-ADV-POL-01 · CAP-ADV-OPP-01</div>
            </section>
          ) : null}
          {sec === 'fee' ? (
            <section className="card aj-s" aria-labelledby="aj-fee">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-fee">
                    Comisiones
                  </h2>
                  <div className="card-s">
                    Cada peso cobrado tiene su origen: esquema, base y período.
                  </div>
                </div>
                <AccionesPolitica sec="fee" vigente="Vigente desde 1 ene 2026" />
              </div>
              <PanelPropuesta sec="fee" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Esquemas</b>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <ItemEditable
                      sec="fee"
                      nombre="Asesoría estándar"
                      texto={`0,35 % anual · patrimonio medio · cobro trimestral`}
                    />
                    <ItemEditable
                      sec="fee"
                      nombre="Asesoría preferente"
                      texto={`0,25 % anual sobre 10.000 MM · cobro trimestral`}
                    />
                    <ItemEditable
                      sec="fee"
                      nombre="Éxito"
                      texto={`10 % sobre la referencia · marca de agua · anual`}
                    />
                  </div>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Base de cálculo</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('fee', 'Base de cálculo', 'Patrimonio medio diario')}>
                    <option>Patrimonio medio diario</option>
                    <option>Patrimonio a fin de período</option>
                    <option>Patrimonio a inicio de período</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Devengo</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('fee', 'Devengo', 'Diario')}>
                    <option>Diario</option>
                    <option>Mensual</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Validar las comisiones del custodio</b>
                  <span>Compara lo cobrado con el tarifario y abre un caso si no coincide.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('fee', 'Validar las comisiones del custodio', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>IVA</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('fee', 'IVA', 'Incluido')}>
                    <option>Incluido</option>
                    <option>Aparte</option>
                    <option>Exento</option>
                  </select>
                </div>
              </div>
              <div className="aj-ref">
                Fuente en el SDD: CAP-FEE-SCH-01 · CAP-FEE-ENG-01 · CAP-FEE-CUS-01
              </div>
            </section>
          ) : null}
          {sec === 'rpt' ? (
            <section className="card aj-s" aria-labelledby="aj-rpt">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-rpt">
                    Reportes y entregas
                  </h2>
                  <div className="card-s">
                    Qué se envía, a quién, cuándo y con qué aprobación. Solo se entrega lo
                    publicado.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cartola mensual</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'rpt',
                      'Cartola mensual',
                      'Quinto día hábil, automática tras aprobar',
                    )}
                  >
                    <option>Quinto día hábil, automática tras aprobar</option>
                    <option>A pedido</option>
                    <option>No enviar</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Informe trimestral</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rpt', 'Informe trimestral', 'Décimo día hábil del trimestre')}>
                    <option>Décimo día hábil del trimestre</option>
                    <option>A pedido</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Envío por evento</b>
                  <span>Como el cierre de un llamado de capital.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('rpt', 'Envío por evento', false)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Aprobación antes de enviar</b>
                  <span>Una persona revisa cada reporte antes de que salga.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rpt', 'Aprobación antes de enviar', 'Siempre')}>
                    <option>Siempre</option>
                    <option>Solo si cambió frente al mes anterior</option>
                    <option>Nunca</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Destinatarios</b>
                  <span>
                    Salen de las personas de cada familia y sus permisos; no se escriben direcciones
                    a mano.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Desde la ficha de la familia</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Canales</b>
                </div>
                <div className="aj-c">
                  <span className="aj-ch">
                    <span>Portal</span>
                    <span>Correo con enlace seguro</span>
                    <span>PDF adjunto</span>
                  </span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Caducidad de los enlaces</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('rpt', 'Caducidad de los enlaces', '30 días')}>
                    <option>30 días</option>
                    <option>7 días</option>
                    <option>90 días</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Si se corrige una cifra ya enviada</b>
                  <span>
                    Se avisa a quienes recibieron el reporte y se reemite con la nota de cambio.
                  </span>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('rpt', 'Si se corrige una cifra ya enviada', 'Reemitir y avisar')}
                  >
                    <option>Reemitir y avisar</option>
                    <option>Solo avisar</option>
                  </select>
                </div>
              </div>
              <FilaExcepciones tipo="idioma" />
              <div className="aj-ref">
                Fuente en el SDD: CAP-RPT-DLV-01 · CAP-RPT-PACK-01 · CAP-RPT-RUN-01
              </div>
            </section>
          ) : null}
          {sec === 'brd' ? (
            <section className="card aj-s" aria-labelledby="aj-brd">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-brd">
                    Marca en reportes y portal
                  </h2>
                  <div className="card-s">
                    Cómo te ven tus clientes. La marca no cambia cifras, métodos ni notas
                    obligatorias.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <FilaLogo />
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nombre legal</b>
                  <span>Aparece en el pie de cada reporte.</span>
                </div>
                <div className="aj-c">
                  <CampoTexto sec="brd" rotulo="Nombre legal" inicial={p.nombreLegal} />
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Cómo aparece varenne</b>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'brd',
                      'Cómo aparece varenne',
                      'Tu marca primero, varenne en segundo plano',
                    )}
                  >
                    <option>Tu marca primero, varenne en segundo plano</option>
                    <option>Solo tu marca</option>
                    <option>varenne visible</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Color de los reportes</b>
                </div>
                <div className="aj-c">
                  <select {...c.sel('brd', 'Color de los reportes', 'El de tu espacio')}>
                    <option>El de tu espacio</option>
                    <option>Negro</option>
                    <option>Personalizado</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Nombre del asistente</b>
                  <span>Cómo se llama el asistente frente a tus clientes.</span>
                </div>
                <div className="aj-c">
                  <CampoTexto sec="brd" rotulo="Nombre del asistente" inicial="Ask varenne" />
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Dominio del portal</b>
                  <span>Requiere verificar que el dominio es tuyo.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">{p.dominioPortal}</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Remitente de correos</b>
                  <span>Con SPF, DKIM y DMARC verificados.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">{p.remitente}</span>
                </div>
              </div>
              <FilaExcepciones tipo="pie" />
              <div className="aj-ref">Fuente en el SDD: CAP-RPT-BRD-01</div>
            </section>
          ) : null}
          {sec === 'ask' ? (
            <section className="card aj-s" aria-labelledby="aj-ask">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-ask">
                    Ask varenne e inteligencia artificial
                  </h2>
                  <div className="card-s">
                    varenne prepara; la decisión es tuya. El modelo nunca escribe datos por su
                    cuenta.
                  </div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Ask varenne</b>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('ask', 'Ask varenne', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Qué puede ver</b>
                  <span>El mismo alcance que tú, nunca más.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Tu alcance</span>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Acciones que propone</b>
                  <span>
                    Todo borrador muestra el antes y el después, y espera tu confirmación.
                  </span>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel('ask', 'Acciones que propone', 'Proponer y esperar confirmación')}
                  >
                    <option>Proponer y esperar confirmación</option>
                    <option>Solo responder preguntas</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Clasificación automática de movimientos</b>
                  <span>Bajo este nivel de certeza, el caso pasa a una persona.</span>
                </div>
                <div className="aj-c">
                  <select
                    {...c.sel(
                      'ask',
                      'Clasificación automática de movimientos',
                      'Certeza mínima 95 %',
                    )}
                  >
                    <option>Certeza mínima 95 %</option>
                    <option>90 %</option>
                    <option>99 %</option>
                  </select>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Propuestas de equivalencias</b>
                  <span>
                    Las propone varenne; las aprueba una persona distinta de quien las propone.
                  </span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('ask', 'Propuestas de equivalencias', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Datos personales</b>
                  <span>RUT, correos y cuentas no se envían al modelo.</span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Siempre enmascarados</span>
                </div>
              </div>
              <FilaRegistroAsk />
              <div className="aj-ref">
                Fuente en el SDD: CAP-AI-CHT-01 · CAP-AI-GWY-01 · CAP-AI-SKL-01
              </div>
            </section>
          ) : null}
          {sec === 'dat' ? (
            <section className="card aj-s" aria-labelledby="aj-dat">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-dat">
                    Datos y retención
                  </h2>
                  <div className="card-s">
                    Cuánto se conserva cada tipo de dato y cómo se pide una exportación o un
                    borrado.
                  </div>
                </div>
                <AccionesPolitica sec="dat" vigente="Política vigente desde 1 ene 2026" />
              </div>
              <PanelPropuesta sec="dat" />
              <p className="aj-nt">
                Este ajuste es una política con vigencia: no se edita, se propone una versión nueva
                y la aprueba una persona distinta. Lo que cambies aquí queda como propuesta.
              </p>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Plazos de conservación</b>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <div>
                      <b>Cartolas y archivos de custodios</b>
                      <span>10 años desde el cierre del período</span>
                      <i />
                    </div>
                    <div>
                      <b>Cálculos y reportes publicados</b>
                      <span>10 años</span>
                      <i />
                    </div>
                    <div>
                      <b>Mensajes y tickets</b>
                      <span>6 años desde el cierre del caso</span>
                      <i />
                    </div>
                    <div>
                      <b>Registro de accesos</b>
                      <span>2 años</span>
                      <i />
                    </div>
                  </div>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Retención legal</b>
                  <span>
                    Suspende cualquier borrado mientras haya un reclamo o una investigación.
                  </span>
                </div>
                <div className="aj-c">
                  <span className="aj-ro">Sin retenciones activas</span>
                </div>
              </div>
              <FilaSolicitud tipo="exportacion" />
              <FilaSolicitud tipo="borrado" />
              <FilaConstancias />
              <div className="aj-ref">Fuente en el SDD: CAP-DAT-RET-01 · CAP-CMP-ASS-01</div>
            </section>
          ) : null}
          {sec === 'int' ? (
            <section className="card aj-s" aria-labelledby="aj-int">
              <div className="aj-h">
                <div>
                  <h2 className="card-t" id="aj-int">
                    Integraciones
                  </h2>
                  <div className="card-s">Lo que varenne conecta con tus otras herramientas.</div>
                </div>
                <span className="mini">Se guarda solo, al cambiar.</span>
              </div>
              <div className="aj-r wide">
                <div className="aj-l">
                  <b>Conexiones</b>
                </div>
                <div className="aj-c">
                  <div className="aj-li">
                    <ItemConexion
                      id="clickup"
                      nombre="ClickUp"
                      detalle="tareas internas desde un caso"
                      conectado
                    />
                    <ItemConexion
                      id="correo"
                      nombre="Correo"
                      detalle="envío de cartolas y avisos"
                      conectado
                    />
                    <ItemConexion
                      id="calendario"
                      nombre="Calendario"
                      detalle="cortes, cierres y reuniones"
                    />
                    <ItemConexion
                      id="contabilidad"
                      nombre="Contabilidad"
                      detalle="exportación de asientos"
                    />
                    <ItemConexion
                      id="firma"
                      nombre="Firma electrónica"
                      detalle="propuestas y acuerdos"
                    />
                  </div>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Asistentes de IA externos</b>
                  <span>Solo lectura, solo lo publicado, con la sesión de cada persona.</span>
                </div>
                <div className="aj-c">
                  <button
                    type="button"
                    className="aj-sw"
                    role="switch"
                    {...c.sw('int', 'Asistentes de IA externos', true)}
                  >
                    <i />
                  </button>
                </div>
              </div>
              <div className="aj-r">
                <div className="aj-l">
                  <b>Exportación programada</b>
                  <span>Posiciones y movimientos a tu propio almacén.</span>
                </div>
                <div className="aj-c">
                  <select {...c.sel('int', 'Exportación programada', 'No exportar')}>
                    <option>No exportar</option>
                    <option>Diaria, tras el cierre</option>
                    <option>Semanal</option>
                  </select>
                </div>
              </div>
              <div className="aj-ref">
                Fuente en el SDD: CAP-MCP-CLI-01 · CAP-IDV-PRV-01 · CAP-ACC-PST-01
              </div>
            </section>
          ) : null}
          {sec === 'apa' ? (
            <div style={{ display: 'grid', gap: '18px' }}>
              <section className="card" aria-labelledby="aj-color">
                <div>
                  <div className="card-t" id="aj-color">
                    Color de tu espacio
                  </div>
                  <div className="card-s">
                    Tiñe el velo de la parte alta, la selección, el foco y la serie en foco de los
                    gráficos. Nunca el texto ni los botones.
                  </div>
                </div>{' '}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                  {swatches.map((s, i18) => (
                    <button
                      key={i18}
                      type="button"
                      onClick={s?.pick}
                      aria-pressed={s?.on}
                      aria-label={s?.name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        border: '0',
                        background: 'none',
                        padding: '4px',
                        cursor: 'pointer',
                        font: '500 12px/1 var(--font-sans)',
                        color: 'var(--p-n-600)',
                      }}
                    >
                      <span
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: s?.fill,
                          boxShadow: s?.ring,
                        }}
                      />
                      {s?.name}
                    </button>
                  ))}
                </div>
              </section>{' '}
              <section className="card aj-velo-card" aria-labelledby="aj-velo">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '16px',
                  }}
                >
                  <div>
                    <div className="card-t" id="aj-velo">
                      {'Color del velo izquierdo '}
                      <span style={{ fontWeight: '400', color: 'var(--p-n-600)' }}>· opcional</span>
                    </div>
                    <div className="card-s">
                      Por defecto el velo usa tu color en los dos lados. Si quieres, el lado
                      izquierdo puede llevar otro.
                    </div>
                  </div>{' '}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={leftOnStr}
                    aria-label="Usar otro color a la izquierda"
                    onClick={toggleLeft}
                    style={{
                      flex: 'none',
                      width: '48px',
                      height: '28px',
                      borderRadius: '99px',
                      border: '0',
                      padding: '3px',
                      cursor: 'pointer',
                      background: switchBg,
                      display: 'flex',
                      justifyContent: switchJustify,
                    }}
                  >
                    <span
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: 'var(--p-n-0)',
                        boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                      }}
                    />
                  </button>
                </div>{' '}
                {leftOn ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                    {leftSwatches.map((l, i19) => (
                      <button
                        key={i19}
                        type="button"
                        onClick={l?.pick}
                        aria-pressed={l?.on}
                        aria-label={l?.name}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '8px',
                          border: '0',
                          background: 'none',
                          padding: '4px',
                          cursor: 'pointer',
                          font: '500 12px/1 var(--font-sans)',
                          color: 'var(--p-n-600)',
                        }}
                      >
                        <span
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: l?.fill,
                            boxShadow: l?.ring,
                          }}
                        />
                        {l?.name}
                      </button>
                    ))}
                  </div>
                ) : null}{' '}
                {leftOff ? (
                  <div className="mini">
                    {'Usa tu color · '}
                    {cname}.
                  </div>
                ) : null}
              </section>{' '}
              <section className="card" aria-labelledby="aj-prev">
                <div className="card-t" id="aj-prev">
                  Vista previa
                </div>{' '}
                <div
                  style={{
                    position: 'relative',
                    height: '170px',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    background: 'var(--p-n-0)',
                    boxShadow: '0 0 0 1px var(--p-n-200)',
                    isolation: 'isolate',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: '0',
                      zIndex: '-1',
                      background: `radial-gradient(60% 110% at 10% 0%,${washL} 0%,rgba(255,255,255,0) 72%),radial-gradient(50% 100% at 90% 0%,${washR} 0%,rgba(255,255,255,0) 72%)`,
                    }}
                  />{' '}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '14px 18px',
                      borderBottom: '1px solid rgba(11,11,12,.06)',
                      background: 'rgba(255,255,255,.5)',
                    }}
                  >
                    <img
                      src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'}
                      alt="varenne"
                      style={{ height: '13px', width: 'auto' }}
                    />
                    <span style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--p-n-600)' }}>
                      Visión general
                    </span>
                    <span style={{ marginLeft: 'auto' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          borderRadius: '99px',
                          background: 'var(--p-n-0)',
                          boxShadow: '0 0 0 1px var(--p-n-200)',
                          color: 'var(--p-st-info-ink)',
                          font: '600 12px/1 var(--font-sans)',
                        }}
                      >
                        <i
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: 'var(--p-st-info-ink)',
                            display: 'inline-block',
                          }}
                        />
                        Ask varenne
                      </span>
                    </span>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'var(--p-n-900)',
                        color: 'var(--p-n-0)',
                        font: '500 10px/24px var(--font-sans)',
                        textAlign: 'center',
                      }}
                    >
                      {iniciales(p.yo.nombre)}
                    </span>
                  </div>{' '}
                  <div style={{ padding: '18px', display: 'grid', gap: '10px' }}>
                    <b style={{ font: '500 22px/1.2 var(--font-sans)', letterSpacing: '-.4px' }}>
                      El patrimonio llegó a {PATRIMONIO_PREVIA}.
                    </b>{' '}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '5px 11px',
                          borderRadius: '99px',
                          border: '1px solid var(--p-n-900)',
                          font: '500 12px/1 var(--font-sans)',
                        }}
                      >
                        <i
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: accent,
                            display: 'inline-block',
                          }}
                        />
                        Toda la firma
                      </span>
                      <span
                        style={{
                          height: '6px',
                          width: '180px',
                          borderRadius: '3px',
                          background: 'var(--p-n-200)',
                          overflow: 'hidden',
                        }}
                      >
                        <i
                          style={{
                            display: 'block',
                            height: '100%',
                            width: '68%',
                            background: accent,
                          }}
                        />
                      </span>
                      <span
                        style={{
                          padding: '8px 14px',
                          borderRadius: '99px',
                          background: 'var(--p-n-900)',
                          color: 'var(--p-n-0)',
                          font: '500 12px/1 var(--font-sans)',
                        }}
                      >
                        Exportar
                      </span>
                    </div>
                  </div>
                </div>{' '}
                <div className="mini">Así se verá en todas tus pantallas.</div>
              </section>{' '}
              <section className="card" aria-labelledby="aj-reglas">
                <div className="card-t" id="aj-reglas">
                  Qué cambia y qué no
                </div>
                <div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '14px minmax(0,1fr)',
                      gap: '12px',
                      alignItems: 'start',
                      padding: '12px 0',
                      borderTop: '1px solid var(--p-n-200)',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        marginTop: '4px',
                        background: 'var(--p-n-900)',
                      }}
                    />
                    <div>
                      <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Negro siempre</b>
                      <div
                        style={{
                          font: '400 13px/1.45 var(--font-sans)',
                          color: 'var(--p-n-600)',
                        }}
                      >
                        Logo, texto, cifras y botones principales.
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '14px minmax(0,1fr)',
                      gap: '12px',
                      alignItems: 'start',
                      padding: '12px 0',
                      borderTop: '1px solid var(--p-n-200)',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        marginTop: '4px',
                        background: accent,
                      }}
                    />
                    <div>
                      <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Tu color</b>
                      <div
                        style={{
                          font: '400 13px/1.45 var(--font-sans)',
                          color: 'var(--p-n-600)',
                        }}
                      >
                        Solo acentos: el velo, la selección, el foco y la serie en foco de los
                        gráficos.
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '14px minmax(0,1fr)',
                      gap: '12px',
                      alignItems: 'start',
                      padding: '12px 0',
                      borderTop: '1px solid var(--p-n-200)',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        marginTop: '4px',
                        background: 'var(--p-st-info-ink)',
                      }}
                    />
                    <div>
                      <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Azul, solo varenne</b>
                      <div
                        style={{
                          font: '400 13px/1.45 var(--font-sans)',
                          color: 'var(--p-n-600)',
                        }}
                      >
                        Ask varenne y lo que varenne responde o recomienda.
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '14px minmax(0,1fr)',
                      gap: '12px',
                      alignItems: 'start',
                      padding: '12px 0',
                      borderTop: '1px solid var(--p-n-200)',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        marginTop: '4px',
                        background: 'var(--p-st-ok-ink)',
                      }}
                    />
                    <div>
                      <b style={{ font: '500 14px/1.3 var(--font-sans)' }}>Estados</b>
                      <div
                        style={{
                          font: '400 13px/1.45 var(--font-sans)',
                          color: 'var(--p-n-600)',
                        }}
                      >
                        Un punto y una palabra: a favor, en proceso, atención.
                      </div>
                    </div>
                  </div>
                </div>
              </section>{' '}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" type="button" onClick={reset}>
                  Restablecer
                </button>
                <span className="mini" style={{ alignSelf: 'center' }}>
                  Se guarda solo, al elegir.
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </CtxAjustes.Provider>
  )
}
