// CRM · cuerpo de la pantalla con las acciones en sesión: nuevo prospecto, mover de etapa, agendar, registrar
// actividad. Cada acción va al almacén de la sesión (Deshacer en el aviso) y la pantalla pinta datos + sesión.
import { Fragment, useState, type FormEvent } from 'react'
import { definirMapa, haceCuanto, useAhora, useMapa, ETAPAS_PROSPECTO, PROSPECTOS_CRM, type ProspectoSesion } from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import {
  ACTIVIDADES_BASE,
  BANQUEROS,
  ETAPAS,
  HOY,
  ORIGENES,
  PROSPECTOS_BASE,
  UNIDAD_MM,
  banquero,
  cifraMM,
  contactos,
  detalleProspecto,
  fechaActividad,
  nombreEtapa,
  pesoSobrePatrimonio,
  quien,
  rotuloHoy,
  subReuniones,
  tituloActividades,
  tituloEmbudo,
} from './CRM.datos'
import {
  actividadesConSesion,
  columnas,
  fechaValida,
  leerMontoMM,
  prospectosConSesion,
  resumenAgenda,
  resumenEmbudo,
  type Actividad,
  type ActividadSesion,
  type Prospecto,
  type RegistroActividad,
} from './CRM.sesion'

/** Actividades nuevas (agendadas o registradas) y registros de lo que pasó: solo los lee esta pantalla. */
export const ACTIVIDADES_CRM = definirMapa<ActividadSesion>('cliente.crm.actividades')
export const REGISTROS_CRM = definirMapa<RegistroActividad>('cliente.crm.registros')

const COLS = '76px minmax(0,2.4fr) minmax(0,1fr) 150px'
const nuevoId = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}`

// ───────────── Nuevo prospecto ─────────────

interface BorradorProspecto {
  nombre: string
  origen: ProspectoSesion['origen']
  nota: string
  monto: string
  banqueroId: string
  etapa: string
}
const PROSPECTO_VACIO: BorradorProspecto = { nombre: '', origen: 'referida', nota: '', monto: '', banqueroId: USUARIO_ID, etapa: 'primer' }

function FormProspecto({ existentes, alCerrar }: { existentes: readonly Prospecto[]; alCerrar: () => void }) {
  const [b, setB] = useState(PROSPECTO_VACIO)
  const [err, setErr] = useState<Partial<Record<'nombre' | 'monto', string>>>({})
  const set = (k: keyof BorradorProspecto) => (e: { target: { value: string } }) => {
    setB({ ...b, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const nombre = b.nombre.trim()
    const monto = leerMontoMM(b.monto)
    const errores: typeof err = {}
    if (nombre.length < 3) errores.nombre = 'Escribe el nombre de la familia o sociedad.'
    else if (existentes.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase()))
      errores.nombre = 'Ese prospecto ya está en el embudo.'
    if (monto === null) errores.monto = `Escribe el monto estimado en ${UNIDAD_MM}, por ejemplo 450 o 1.200.`
    if (errores.nombre || errores.monto) return setErr(errores)
    const id = nuevoId('crm-n')
    PROSPECTOS_CRM.hacer(
      id,
      {
        nombre,
        nota: b.nota.trim(),
        origen: b.origen,
        monto: monto!,
        banqueroId: b.banqueroId || null,
        etapa: b.etapa,
        personaId: USUARIO_ID,
        en: Date.now(),
      },
      `Prospecto creado · ${nombre}`,
      { detalle: `En ${nombreEtapa(b.etapa)} · ${cifraMM(monto!)} ${UNIDAD_MM}`, textoDeshecho: `Prospecto retirado · ${nombre}` },
    )
    alCerrar()
  }
  return (
    <form className="cx-form" onSubmit={enviar} noValidate aria-label="Nuevo prospecto">
      <h3>Nuevo prospecto</h3>
      <div className="field">
        <label htmlFor="crm-nombre">Familia o sociedad</label>
        <input id="crm-nombre" className="input" value={b.nombre} onChange={set('nombre')} aria-invalid={!!err.nombre} autoComplete="off" />
        {err.nombre ? <span className="err">{err.nombre}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="crm-monto">Monto estimado ({UNIDAD_MM})</label>
        <input id="crm-monto" className="input" inputMode="decimal" value={b.monto} onChange={set('monto')} aria-invalid={!!err.monto} placeholder="450" />
        {err.monto ? <span className="err">{err.monto}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="crm-origen">Cómo llegó</label>
        <select id="crm-origen" className="input" value={b.origen} onChange={set('origen')}>
          {ORIGENES.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="crm-banquero">Banquero</label>
        <select id="crm-banquero" className="input" value={b.banqueroId} onChange={set('banqueroId')}>
          {BANQUEROS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
          <option value="">Sin asignar</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="crm-etapa">Etapa</label>
        <select id="crm-etapa" className="input" value={b.etapa} onChange={set('etapa')}>
          {ETAPAS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="crm-nota">Nota</label>
        <input id="crm-nota" className="input" value={b.nota} onChange={set('nota')} placeholder="referida por Familia Altamira" autoComplete="off" />
      </div>
      <div className="cx-acts">
        <button className="btn btn-primary" type="submit">
          Crear prospecto
        </button>
        <button className="btn btn-secondary" type="button" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

// ───────────── Agendar / registrar actividad ─────────────

type Modo = 'agendada' | 'registrada'
interface BorradorActividad {
  con: string
  para: string
  fecha: string
  banqueroId: string
}

function FormActividad({ modo, conocidos, alCerrar }: { modo: Modo; conocidos: readonly string[]; alCerrar: () => void }) {
  const [b, setB] = useState<BorradorActividad>({ con: '', para: '', fecha: HOY, banqueroId: USUARIO_ID })
  const [err, setErr] = useState<Partial<Record<keyof BorradorActividad, string>>>({})
  const set = (k: keyof BorradorActividad) => (e: { target: { value: string } }) => {
    setB({ ...b, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }
  const agenda = modo === 'agendada'
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const errores: typeof err = {}
    if (b.con.trim().length < 3) errores.con = 'Elige o escribe con quién es.'
    if (b.para.trim().length < 5) errores.para = agenda ? 'Cuenta para qué es la reunión o la llamada.' : 'Cuenta qué pasó en pocas palabras.'
    if (!fechaValida(b.fecha)) errores.fecha = 'Elige una fecha.'
    else if (agenda && b.fecha < HOY) errores.fecha = `Para agendar, elige una fecha desde el ${fechaActividad(HOY)}.`
    else if (!agenda && b.fecha > HOY) errores.fecha = `Lo registrado ya ocurrió: elige una fecha hasta el ${fechaActividad(HOY)}.`
    if (Object.values(errores).some(Boolean)) return setErr(errores)
    const con = b.con.trim()
    ACTIVIDADES_CRM.hacer(
      nuevoId('crm-a'),
      { fecha: b.fecha, con, para: b.para.trim(), banqueroId: b.banqueroId || null, tipo: modo, personaId: USUARIO_ID, en: Date.now() },
      agenda ? `Actividad agendada · ${con}, ${fechaActividad(b.fecha)}` : `Actividad registrada · ${con}`,
      { detalle: b.para.trim(), textoDeshecho: agenda ? 'Actividad quitada de la agenda' : 'Registro quitado' },
    )
    alCerrar()
  }
  return (
    <form className="cx-form" onSubmit={enviar} noValidate aria-label={agenda ? 'Agendar actividad' : 'Registrar actividad'}>
      <h3>{agenda ? 'Agendar' : 'Registrar actividad'}</h3>
      <div className="field">
        <label htmlFor="act-con">Con quién</label>
        <input id="act-con" className="input" list="act-con-l" value={b.con} onChange={set('con')} aria-invalid={!!err.con} autoComplete="off" />
        <datalist id="act-con-l">
          {conocidos.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        {err.con ? <span className="err">{err.con}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="act-fecha">Fecha</label>
        <input
          id="act-fecha"
          className="input"
          type="date"
          value={b.fecha}
          onChange={set('fecha')}
          aria-invalid={!!err.fecha}
          {...(agenda ? { min: HOY } : { max: HOY })}
        />
        {err.fecha ? <span className="err">{err.fecha}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="act-banquero">Banquero</label>
        <select id="act-banquero" className="input" value={b.banqueroId} onChange={set('banqueroId')}>
          {BANQUEROS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
          <option value="">Sin asignar</option>
        </select>
      </div>
      <div className="field cx-full">
        <label htmlFor="act-para">{agenda ? 'Para qué' : 'Qué pasó'}</label>
        <input
          id="act-para"
          className="input"
          value={b.para}
          onChange={set('para')}
          aria-invalid={!!err.para}
          placeholder={agenda ? 'revisión trimestral · llevar la cartola de noviembre' : 'llamada: confirma el aporte de diciembre'}
          autoComplete="off"
        />
        {err.para ? <span className="err">{err.para}</span> : null}
      </div>
      <div className="cx-acts">
        <button className="btn btn-primary" type="submit">
          {agenda ? 'Agendar' : 'Registrar'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

function RegistrarFila({ a, alCerrar }: { a: Actividad; alCerrar: () => void }) {
  const [nota, setNota] = useState('')
  const [err, setErr] = useState('')
  const guardar = () => {
    if (nota.trim().length < 5) return setErr('Cuenta qué pasó en pocas palabras.')
    REGISTROS_CRM.hacer(a.id, { nota: nota.trim(), personaId: USUARIO_ID, en: Date.now() }, `Actividad registrada · ${a.con}`, {
      detalle: nota.trim(),
      textoDeshecho: `Registro quitado · ${a.con}`,
    })
    alCerrar()
  }
  const id = `reg-${a.id}`
  return (
    <div className="cx-reg">
      <label htmlFor={id}>Qué pasó con {a.con}</label>
      <textarea
        id={id}
        className="input cx-ta"
        value={nota}
        onChange={(e) => {
          setNota(e.target.value)
          setErr('')
        }}
        aria-invalid={!!err}
        placeholder="Llamé; confirma la cuenta en dólares el lunes."
      />
      {err ? <span className="cx-err">{err}</span> : null}
      <div className="cx-acts">
        <button className="btn btn-primary" type="button" onClick={guardar}>
          Guardar registro
        </button>
        <button className="btn btn-secondary" type="button" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

const ROTULO_ESTADO: Record<Actividad['estado'], string> = {
  pendiente: '',
  vencida: 'Vencido',
  hecha: 'Registrada',
  registrada: 'Registrada',
  agendada: 'Agendada',
}

// ───────────── Cuerpo ─────────────

export default function CuerpoCRM() {
  const ahora = useAhora()
  const nuevos = useMapa(PROSPECTOS_CRM)
  const etapas = useMapa(ETAPAS_PROSPECTO)
  const actsNuevas = useMapa(ACTIVIDADES_CRM)
  const registros = useMapa(REGISTROS_CRM)
  const [formP, setFormP] = useState(false)
  const [formA, setFormA] = useState<Modo | null>(null)
  const [registrando, setRegistrando] = useState<string | null>(null)

  const ps = prospectosConSesion(PROSPECTOS_BASE, nuevos, etapas)
  const re = resumenEmbudo(ps)
  const acts = actividadesConSesion(ACTIVIDADES_BASE, actsNuevas, registros)
  const ra = resumenAgenda(acts, HOY)

  const mover = (p: Prospecto, etapa: string) => {
    const original = nuevos[p.id]?.etapa ?? PROSPECTOS_BASE.find((x) => x.id === p.id)?.etapa
    ETAPAS_PROSPECTO.hacer(
      p.id,
      etapa === original ? undefined : { etapa, personaId: USUARIO_ID, en: Date.now() },
      `${p.nombre} pasó a ${nombreEtapa(etapa)}`,
      { detalle: `Antes en ${nombreEtapa(p.etapa)}`, textoDeshecho: `${p.nombre} volvió a ${nombreEtapa(p.etapa)}` },
    )
  }

  return (
    <div className="pg">
      <div className="page-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>CRM: cada familia, sus personas y lo próximo que hay que hacer.</h1>{' '}
          <div className="pg-meta">Embudo y agenda de la firma · {rotuloHoy()}</div>
        </div>
      </div>{' '}
      <div className="wip-b">
        <span className="vx-tag a">En construcción</span>
        <span>El embudo y la agenda ya se usan; la ficha de la familia y los avisos llegan en las próximas entregas.</span>
        <span className="vx-fsp" />
        <a className="vx-ib" href="/cliente/clisolic">
          Cuéntanos qué necesitas
        </a>
      </div>{' '}
      <div className="vx-k">
        <div>
          <span className="l">Prospectos activos</span>
          <span className="v">{re.activos}</span>
          <span className="s">{re.referidos} llegaron por referidos</span>
        </div>{' '}
        <div>
          <span className="l">Patrimonio en conversación</span>
          <span className="v">
            {cifraMM(re.monto)}
            <small>{UNIDAD_MM}</small>
          </span>
          <span className="s">{pesoSobrePatrimonio(re.monto)}</span>
        </div>{' '}
        <div>
          <span className="l">Reuniones esta semana</span>
          <span className="v">{ra.semana}</span>
          <span className="s">{subReuniones(ra.revisiones)}</span>
        </div>{' '}
        <div>
          <span className="l">Seguimientos vencidos</span>
          <span className={`v ${ra.vencidos ? 'vx-warn' : ''}`}>{ra.vencidos}</span>
          <span className="s">{ra.vencidos ? `el más antiguo, hace ${ra.masAntiguoDias} días` : 'al día'}</span>
        </div>
      </div>{' '}
      <section className="vx-s" aria-labelledby="crm-p">
        <div className="vx-sh">
          <div>
            <h2 id="crm-p">{tituloEmbudo(re)}</h2>
            <p>Embudo de prospectos por etapa · {UNIDAD_MM} estimados</p>
          </div>
          <div className="vx-tools">
            <button className="vx-ib" type="button" onClick={() => setFormP(!formP)} aria-expanded={formP}>
              Nuevo prospecto
            </button>
          </div>
        </div>{' '}
        {formP ? <FormProspecto existentes={ps} alCerrar={() => setFormP(false)} /> : null}
        <div className="wip-cols">
          {columnas(ETAPAS, ps).map((c) => (
            <div key={c.id} className="wip-col">
              <h3>
                {c.nombre + ' '}
                <span>{c.prospectos.length}</span>
              </h3>
              {c.prospectos.map((p) => (
                <div key={p.id} className="wip-card" data-prospecto={p.id}>
                  {p.nombre}
                  <small>{detalleProspecto(p)}</small>
                  {p.creadoEn || p.movidoEn ? (
                    <span className="cx-quien">
                      {p.movidoEn
                        ? `${quien(etapas[p.id]!.personaId)} lo moviste · ${haceCuanto(p.movidoEn, ahora)}`
                        : `${quien(nuevos[p.id]!.personaId)} lo creaste · ${haceCuanto(p.creadoEn!, ahora)}`}
                    </span>
                  ) : null}
                  <div className="cx-card-f">
                    <select className="cx-sel" aria-label={`Mover ${p.nombre} a otra etapa`} value={p.etapa} onChange={(e) => mover(p, e.target.value)}>
                      {ETAPAS.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.id === p.etapa ? e.nombre : `Mover a ${e.nombre}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>{' '}
      <div className="vx-2">
        <section className="vx-s" aria-labelledby="crm-a">
          <div className="vx-sh">
            <div>
              <h2 id="crm-a">{tituloActividades(ra)}</h2>
              <p>Próximas actividades con clientes y prospectos</p>
            </div>
            <div className="vx-tools">
              <button className="vx-ib" type="button" onClick={() => setFormA(formA === 'agendada' ? null : 'agendada')} aria-expanded={formA === 'agendada'}>
                Agendar
              </button>
              <button className="vx-ib" type="button" onClick={() => setFormA(formA === 'registrada' ? null : 'registrada')} aria-expanded={formA === 'registrada'}>
                Registrar actividad
              </button>
            </div>
          </div>{' '}
          {formA ? <FormActividad key={formA} modo={formA} conocidos={contactos(ps)} alCerrar={() => setFormA(null)} /> : null}
          <div className="vk-w" data-vk-w="ux-crm-1">
            <div className="vk-tt" data-vk-for="ux-crm-1" />
            <div
              className="vx-g"
              data-vk="ux-crm-1"
              data-vk-name="Agenda del CRM"
              data-vk-h=".vx-r.h"
              data-vk-r=".vx-r:not(.h):not(.t)"
              role="table"
              aria-label="Agenda del CRM"
            >
              <div className="vx-r h" style={{ gridTemplateColumns: COLS }}>
                <span>Fecha</span>
                <span>Con quién y para qué</span>
                <span>Banquero</span>
                <span />
              </div>
              {acts.map((a) => (
                <Fragment key={a.id}>
                  <div className="vx-r" style={{ gridTemplateColumns: COLS }} data-actividad={a.id}>
                    <span>{fechaActividad(a.fecha)}</span>
                    <span>
                      {a.con}
                      <small>{a.para}</small>
                      {a.nota ? <small>{`Registro: ${a.nota}`}</small> : null}
                    </span>
                    <span>{banquero(a.banqueroId)}</span>
                    <span className="cx-acts">
                      {a.estado === 'vencida' ? <span className="vx-tag w">Vencido</span> : null}
                      {a.en !== undefined && ROTULO_ESTADO[a.estado] ? (
                        <span className="chip">{`${ROTULO_ESTADO[a.estado]} · ${haceCuanto(a.en, ahora)}`}</span>
                      ) : null}
                      {a.estado === 'vencida' || a.estado === 'pendiente' || a.estado === 'agendada' ? (
                        <button className="vx-ib cx-mini" type="button" onClick={() => setRegistrando(registrando === a.id ? null : a.id)} aria-expanded={registrando === a.id}>
                          Registrar
                        </button>
                      ) : null}
                    </span>
                  </div>
                  {registrando === a.id ? <RegistrarFila a={a} alCerrar={() => setRegistrando(null)} /> : null}
                </Fragment>
              ))}
            </div>
          </div>
        </section>{' '}
        <section className="vx-s" aria-labelledby="crm-n">
          <div className="vx-sh">
            <div>
              <h2 id="crm-n">Lo que tendrá este módulo</h2>
              <p>Orden propuesto de construcción</p>
            </div>
          </div>{' '}
          <ol className="wip-ul">
            <li>Ficha de la familia: personas, sociedades, apoderados y documentos, junto a su cartola.</li>
            <li>Embudo de prospectos con monto estimado, etapa y banquero.</li>
            <li>Agenda, minutas y tareas; Ask varenne redacta la minuta desde tus notas.</li>
            <li>Avisos: cumpleaños, vencimientos de mandatos y documentos por renovar.</li>
          </ol>
        </section>
      </div>
    </div>
  )
}
