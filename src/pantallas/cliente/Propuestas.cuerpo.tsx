// Propuestas · cuerpo con acciones en sesión: nueva propuesta, editar, enviar y cambiar de estado (aceptada,
// rechazada con motivo, volver a borrador). Todo va al almacén de la sesión con «Deshacer» en el aviso.
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { definirMapa, haceCuanto, useAhora, useMapa, PROSPECTOS_CRM } from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { PROSPECTOS_BASE } from './CRM.datos'
import { leerMontoMM, montoAMM } from './CRM.sesion'
import {
  BANQUEROS,
  DETALLE,
  FAMILIAS,
  PERFILES,
  PROPUESTAS_BASE,
  UNIDAD_MM,
  banquero,
  cifraMM,
  clasesDe,
  estadoLargo,
  fechaFila,
  indicadoresDe,
  montoMM,
  nombrePerfil,
  quien,
  rotuloHoy,
  tituloDetalle,
  tituloLista,
} from './Propuestas.datos'
import {
  TONO,
  accionesDe,
  estadoDe,
  propuestasConSesion,
  resumenPropuestas,
  type CambioEstado,
  type EdicionPropuesta,
  type Propuesta,
  type PropuestaNueva,
} from './Propuestas.sesion'

export const PROPUESTAS_NUEVAS = definirMapa<PropuestaNueva>('cliente.propuestas.nuevas')
export const PROPUESTAS_EDICIONES = definirMapa<EdicionPropuesta>('cliente.propuestas.ediciones')
export const PROPUESTAS_ESTADOS = definirMapa<CambioEstado>('cliente.propuestas.estados')

const COLS = 'minmax(220px,2.2fr) 1fr 1fr 1.2fr 1.3fr 1fr'

interface Borrador {
  nombre: string
  perfilId: string
  monto: string
  banqueroId: string
  nota: string
}

function FormPropuesta({
  editar,
  sugerencias,
  alCerrar,
  alCrear,
}: {
  editar?: Propuesta
  sugerencias: readonly string[]
  alCerrar: () => void
  alCrear: (id: string) => void
}) {
  const [b, setB] = useState<Borrador>(
    editar
      ? { nombre: editar.nombre, perfilId: editar.perfilId, monto: montoAMM(editar.monto), banqueroId: editar.banqueroId, nota: editar.nota }
      : { nombre: '', perfilId: 'PER-MOD', monto: '', banqueroId: USUARIO_ID, nota: '' },
  )
  const [err, setErr] = useState<Partial<Record<'nombre' | 'monto', string>>>({})
  const set = (k: keyof Borrador) => (e: { target: { value: string } }) => {
    setB({ ...b, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const monto = leerMontoMM(b.monto)
    const errores: typeof err = {}
    if (!editar && b.nombre.trim().length < 3) errores.nombre = 'Escribe a qué familia o prospecto va la propuesta.'
    if (monto === null) errores.monto = `Escribe el monto en ${UNIDAD_MM}, por ejemplo 800 o 1.900.`
    if (errores.nombre || errores.monto) return setErr(errores)
    const nota = b.nota.trim()
    if (editar) {
      PROPUESTAS_EDICIONES.hacer(
        editar.id,
        { perfilId: b.perfilId, monto: monto!, nota, personaId: USUARIO_ID, en: Date.now() },
        `Propuesta guardada · ${editar.nombre}`,
        { detalle: `${nombrePerfil(b.perfilId)} · ${montoMM(monto!)}`, textoDeshecho: `Cambios descartados · ${editar.nombre}` },
      )
    } else {
      const id = `pr-n-${Date.now().toString(36)}`
      const nombre = b.nombre.trim()
      PROPUESTAS_NUEVAS.hacer(
        id,
        { nombre, nota: nota || 'propuesta nueva', perfilId: b.perfilId, monto: monto!, banqueroId: b.banqueroId, personaId: USUARIO_ID, en: Date.now() },
        `Propuesta creada · ${nombre}`,
        { detalle: `Borrador ${nombrePerfil(b.perfilId).toLowerCase()} por ${montoMM(monto!)}`, textoDeshecho: `Propuesta descartada · ${nombre}` },
      )
      alCrear(id)
    }
    alCerrar()
  }
  return (
    <form className="cx-form" onSubmit={enviar} noValidate aria-label={editar ? 'Editar propuesta' : 'Nueva propuesta'}>
      <h3>{editar ? `Editar propuesta · ${editar.nombre}` : 'Nueva propuesta'}</h3>
      {editar ? null : (
        <div className="field">
          <label htmlFor="pr-nombre">Familia o prospecto</label>
          <input id="pr-nombre" className="input" list="pr-nombre-l" value={b.nombre} onChange={set('nombre')} aria-invalid={!!err.nombre} autoComplete="off" />
          <datalist id="pr-nombre-l">
            {sugerencias.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {err.nombre ? <span className="err">{err.nombre}</span> : null}
        </div>
      )}
      <div className="field">
        <label htmlFor="pr-perfil">Perfil</label>
        <select id="pr-perfil" className="input" value={b.perfilId} onChange={set('perfilId')}>
          {PERFILES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="pr-monto">Monto ({UNIDAD_MM})</label>
        <input id="pr-monto" className="input" inputMode="decimal" value={b.monto} onChange={set('monto')} aria-invalid={!!err.monto} placeholder="1.900" />
        {err.monto ? <span className="err">{err.monto}</span> : null}
      </div>
      {editar ? null : (
        <div className="field">
          <label htmlFor="pr-banquero">Banquero</label>
          <select id="pr-banquero" className="input" value={b.banqueroId} onChange={set('banqueroId')}>
            {BANQUEROS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="field cx-full">
        <label htmlFor="pr-nota">Nota</label>
        <input id="pr-nota" className="input" value={b.nota} onChange={set('nota')} placeholder="aporte inicial sin invertir" autoComplete="off" />
      </div>
      <div className="cx-acts">
        <button className="btn btn-primary" type="submit">
          {editar ? 'Guardar cambios' : 'Crear borrador'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

function FormMotivo({ p, alCerrar }: { p: Propuesta; alCerrar: () => void }) {
  const [motivo, setMotivo] = useState('')
  const [err, setErr] = useState('')
  const guardar = () => {
    if (motivo.trim().length < 10) return setErr('Cuenta por qué la rechazaron (al menos 10 caracteres).')
    PROPUESTAS_ESTADOS.hacer(p.id, { estado: 'Rechazada', motivo: motivo.trim(), personaId: USUARIO_ID, en: Date.now() }, `Propuesta rechazada · ${p.nombre}`, {
      detalle: motivo.trim(),
      textoDeshecho: `${p.nombre} vuelve a Enviada`,
    })
    alCerrar()
  }
  return (
    <div className="cx-reg">
      <label htmlFor="pr-motivo">Motivo del rechazo</label>
      <textarea
        id="pr-motivo"
        className="input cx-ta"
        value={motivo}
        onChange={(e) => {
          setMotivo(e.target.value)
          setErr('')
        }}
        aria-invalid={!!err}
        placeholder="Prefieren mantener la caja hasta marzo."
      />
      {err ? <span className="cx-err">{err}</span> : null}
      <div className="cx-acts">
        <button className="btn btn-primary" type="button" onClick={guardar}>
          Marcar rechazada
        </button>
        <button className="btn btn-secondary" type="button" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

export default function CuerpoPropuestas() {
  const ahora = useAhora()
  const nuevas = useMapa(PROPUESTAS_NUEVAS)
  const ediciones = useMapa(PROPUESTAS_EDICIONES)
  const estados = useMapa(PROPUESTAS_ESTADOS)
  const prospectos = useMapa(PROSPECTOS_CRM)
  const [sel, setSel] = useState<string>(DETALLE.propuestaId)
  const [form, setForm] = useState<'nueva' | 'editar' | null>(null)
  const [rechazando, setRechazando] = useState(false)

  const ps = propuestasConSesion(PROPUESTAS_BASE, nuevas, ediciones, estados)
  const r = resumenPropuestas(ps)
  const p = ps.find((x) => x.id === sel) ?? ps[0]!
  const sugerencias = [
    ...new Set([...PROSPECTOS_BASE.map((x) => x.nombre), ...Object.values(prospectos).map((x) => x.nombre), ...FAMILIAS]),
  ]

  const elegir = (id: string) => {
    setSel(id)
    setForm(null)
    setRechazando(false)
  }
  const alTecla = (id: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      elegir(id)
    }
  }
  const cambiar = (estado: CambioEstado['estado'], texto: string, detalle?: string) => {
    const original = PROPUESTAS_BASE.find((x) => x.id === p.id)
    const vuelveAlOrigen = estado === (original ? estadoDe(original.estado) : 'Borrador')
    PROPUESTAS_ESTADOS.hacer(p.id, vuelveAlOrigen ? undefined : { estado, personaId: USUARIO_ID, en: Date.now() }, texto, {
      ...(detalle ? { detalle } : {}),
      textoDeshecho: `${p.nombre} vuelve a ${p.estado}`,
    })
  }
  const ultima = estados[p.id] ?? ediciones[p.id] ?? nuevas[p.id]
  const hecho = estados[p.id]
    ? { Borrador: 'la volviste a borrador', Enviada: 'la enviaste', Aceptada: 'la marcaste aceptada', Rechazada: 'la marcaste rechazada' }[estados[p.id]!.estado]
    : ediciones[p.id]
      ? 'la editaste'
      : nuevas[p.id]
        ? 'la creaste'
        : null
  const clases = clasesDe(p)
  const conHoy = clases.some((c) => c.hoy !== null)
  const colsDet = conHoy ? 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 70px 110px' : 'minmax(0,1.2fr) minmax(120px,2.4fr) 70px 110px'

  return (
    <div className="pg">
      <div className="page-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>Propuestas: de un perfil y un monto a una propuesta de inversión lista para enviar.</h1>{' '}
          <div className="pg-meta">Pesos objetivo según el perfil de la firma · {rotuloHoy()}</div>
        </div>
      </div>{' '}
      <div className="wip-b">
        <span className="vx-tag a">En construcción</span>
        <span>Borradores, envío y estados ya se usan; el documento con la marca de la firma y el paso a operación llegan después.</span>
        <span className="vx-fsp" />
        <a className="vx-ib" href="/cliente/clisolic">
          Cuéntanos qué necesitas
        </a>
      </div>{' '}
      <section className="vx-s" aria-labelledby="pr-l">
        <div className="vx-sh">
          <div>
            <h2 id="pr-l">{tituloLista(r)}</h2>
            <p>Propuestas por estado · importes estimados · elige una para ver su detalle</p>
          </div>
          <div className="vx-tools">
            <button className="vx-ib" type="button" onClick={() => setForm(form === 'nueva' ? null : 'nueva')} aria-expanded={form === 'nueva'}>
              Nueva propuesta
            </button>
          </div>
        </div>{' '}
        {form === 'nueva' ? <FormPropuesta sugerencias={sugerencias} alCerrar={() => setForm(null)} alCrear={setSel} /> : null}
        <div className="vk-w" data-vk-w="ux-propuestas-1">
          <div className="vk-tt" data-vk-for="ux-propuestas-1" />
          <div className="vx-ox">
            <div
              className="vx-g"
              style={{ minWidth: '820px' }}
              data-vk="ux-propuestas-1"
              data-vk-name="Propuestas en curso"
              data-vk-h=".vx-r.h"
              data-vk-r=".vx-r:not(.h):not(.t)"
              role="table"
              aria-label="Propuestas en curso"
            >
              <div className="vx-r h" style={{ gridTemplateColumns: COLS }}>
                <span>Familia o prospecto</span>
                <span>Perfil</span>
                <span className="n">Monto</span>
                <span>Estado</span>
                <span>Banquero</span>
                <span>Actualizada</span>
              </div>
              {ps.map((x) => (
                <div
                  key={x.id}
                  className={`vx-r cx-sel-r ${x.id === p.id ? 'on' : ''}`}
                  style={{ gridTemplateColumns: COLS }}
                  tabIndex={0}
                  aria-selected={x.id === p.id}
                  data-propuesta={x.id}
                  onClick={() => elegir(x.id)}
                  onKeyDown={alTecla(x.id)}
                >
                  <span>
                    {x.nombre}
                    <small>{x.nota}</small>
                  </span>
                  <span>{nombrePerfil(x.perfilId)}</span>
                  <span className="n">{cifraMM(x.monto)}</span>
                  <span>
                    <span className={`vx-tag ${TONO[x.estado]}`}>{x.rotulo}</span>
                  </span>
                  <span>{banquero(x.banqueroId)}</span>
                  <span>{x.en !== undefined ? haceCuanto(x.en, ahora) : x.actualizada ? fechaFila(x.actualizada) : ''}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="cx-bar" aria-live="polite">
          <span>
            <b>{p.nombre}</b> · {estadoLargo(p.estado).replace('Propuesta ', '')}
            {ultima && hecho ? <span className="cx-quien">{`${quien(ultima.personaId)} ${hecho} · ${haceCuanto(ultima.en, ahora)}`}</span> : null}
            {p.motivo ? <span className="cx-quien">{`Motivo: ${p.motivo}`}</span> : null}
          </span>
          <span className="vx-fsp" />
          <span className="cx-acts">
            {accionesDe(p.estado).map((a) =>
              a === 'editar' ? (
                <button key={a} className="vx-ib" type="button" onClick={() => setForm(form === 'editar' ? null : 'editar')} aria-expanded={form === 'editar'}>
                  Editar
                </button>
              ) : a === 'enviar' ? (
                <button
                  key={a}
                  className="vx-ib"
                  type="button"
                  onClick={() => {
                    setForm(null)
                    cambiar('Enviada', `Propuesta enviada · ${p.nombre}`, `${nombrePerfil(p.perfilId)} · ${montoMM(p.monto)} · queda esperando su respuesta`)
                  }}
                >
                  Enviar a la familia
                </button>
              ) : a === 'aceptada' ? (
                <button key={a} className="vx-ib" type="button" onClick={() => cambiar('Aceptada', `Propuesta aceptada · ${p.nombre}`)}>
                  Marcar aceptada
                </button>
              ) : a === 'rechazada' ? (
                <button key={a} className="vx-ib" type="button" onClick={() => setRechazando(!rechazando)} aria-expanded={rechazando}>
                  Marcar rechazada
                </button>
              ) : (
                <button key={a} className="vx-ib" type="button" onClick={() => cambiar('Borrador', `${p.nombre} vuelve a borrador`)}>
                  Volver a borrador
                </button>
              ),
            )}
          </span>
        </div>
        {form === 'editar' && p.estado === 'Borrador' ? (
          <FormPropuesta key={p.id} editar={p} sugerencias={sugerencias} alCerrar={() => setForm(null)} alCrear={setSel} />
        ) : null}
        {rechazando && p.estado === 'Enviada' ? <FormMotivo key={p.id} p={p} alCerrar={() => setRechazando(false)} /> : null}
      </section>{' '}
      <div className="vx-2">
        <section className="vx-s" aria-labelledby="pr-c">
          <div className="vx-sh">
            <div>
              <h2 id="pr-c">{tituloDetalle(p)}</h2>
              <p>
                {estadoLargo(p.estado)} · {montoMM(p.monto)} · % del patrimonio
                {conHoy ? ' · hoy en gris claro, propuesta en oscuro' : ` · pesos objetivo del perfil ${nombrePerfil(p.perfilId).toLowerCase()}`}
              </p>
            </div>
          </div>{' '}
          <div className="vk-w" data-vk-w="ux-propuestas-2">
            <div className="vk-tt" data-vk-for="ux-propuestas-2" />
            <div className="vx-ox">
              <div
                className="vx-g"
                style={{ minWidth: '560px' }}
                data-vk="ux-propuestas-2"
                data-vk-name="Propuesta por clase de activo"
                data-vk-h=".vx-r.h"
                data-vk-r=".vx-r:not(.h):not(.t)"
                role="table"
                aria-label="Propuesta por clase de activo"
              >
                <div className="vx-r h" style={{ gridTemplateColumns: colsDet }}>
                  <span>Clase de activo</span>
                  <span />
                  {conHoy ? <span className="n">Hoy</span> : null}
                  <span className="n">Propuesta</span>
                  <span className="n">Monto</span>
                </div>
                {clases.map((c) => (
                  <div key={c.clase} className="vx-r" style={{ gridTemplateColumns: colsDet }}>
                    <span>{c.clase}</span>
                    <span className="vx-bar">
                      {conHoy ? <i className="q" style={{ width: `${c.hoyAncho}%` }} /> : null}
                      <i style={{ width: `${c.propuestaAncho}%` }} />
                    </span>
                    {conHoy ? <span className="n">{c.hoy}</span> : null}
                    <span className="n">{c.propuesta}</span>
                    <span className="n">{c.monto}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {indicadoresDe(p).length ? (
            <div className="vx-k">
              {indicadoresDe(p).map((k) => (
                <div key={k.l}>
                  <span className="l">{k.l}</span>
                  <span className="v">{k.v}</span>
                  <span className="s">{k.s}</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>{' '}
        <section className="vx-s" aria-labelledby="pr-n">
          <div className="vx-sh">
            <div>
              <h2 id="pr-n">Lo que tendrá este módulo</h2>
              <p>Orden propuesto de construcción</p>
            </div>
          </div>{' '}
          <ol className="wip-ul">
            <li>Carteras modelo por perfil, con las franjas de la política de la firma.</li>
            <li>Propuesta para un cliente: su cartera de hoy frente a la propuesta, con costos e impuestos.</li>
            <li>Documento para enviar, con la marca de la firma, y registro de la aceptación.</li>
            <li>Al aceptarse, las órdenes pasan a operación y la propuesta queda ligada a la cartola.</li>
          </ol>
          <p className="vx-note">
            {`Ask varenne podrá armar el borrador desde una frase: «propuesta de perfil ${nombrePerfil(DETALLE.perfilId).toLowerCase()} para ${PROPUESTAS_BASE.find((x) => x.id === DETALLE.propuestaId)?.nombre ?? 'la familia'}, ${cifraMM(DETALLE.monto).replace(/,0$/, '')} millones, sin alternativos ilíquidos».`}
          </p>
        </section>
      </div>
    </div>
  )
}
