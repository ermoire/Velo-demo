// Posiciones por estructura (SDD: ADR-058 · ADR-025 D3/D7/D8 y enmienda de titularidad), arriba de la tabla por
// instrumento en /cliente/posiciones y /bpo/posiciones. Primero el bosque (mapa de partes → sociedades con % → cuentas →
// libros, con el 100 % y el efectivo, y los puntos de titularidad faltantes junto al total) y luego la tabla del nodo
// elegido, que baja hasta la posición y su detalle.
//
// Cliente: edita la estructura (EditorEstructura) y ve sus cambios como «pendientes de revisión». BPO: elige el cliente
// (SelectorClienteBpo; con «Todos los clientes» ve el bosque de las 4 firmas) y aprueba o rechaza lo que propuso el
// cliente. Los cambios viven en la sesión (ESTRUCTURA_CAMBIOS, clave 'estructura.cambios'; docs/ACCIONES.md).
import { Fragment, useEffect, useMemo, useState } from 'react'
import EstadoAccion from '@/comp/EstadoAccion'
import Efecto from '@/comp/EfectoCambio'
import EditorEstructura, { type PestanaEditor } from '@/comp/EditorEstructura'
import { ESTRUCTURA_CAMBIOS, haceCuanto, useAhora, useMapa, useSesion } from '@/comp/sesion'
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import type { EstructuraFirma } from '@/datos/estructura-tipos'
import {
  claveCambio,
  colaTitularidad,
  efectoCambio,
  estructuraConCambios,
  registrosDeFirma,
  type RegistroCambio,
} from '@/datos/estructura-edicion'
import {
  MODOS,
  filaFirma,
  filasRelaciones,
  grupoDeSujeto,
  mapaFamilia,
  modosDe,
  opcionesSujeto,
  tablaVista,
  vistaDe,
  type FilaVista,
  type Modo,
  type NodoMapa,
} from '@/datos/vistas-estructura'
import { fecha as fechaTxt, millones, numero } from '@/varenne/formato'
import type { DatosApex } from '@/varenne/tipos'

export interface FirmaEstructura {
  id: string
  nombre: string
  datos: DatosApex
  estructura: EstructuraFirma
}

interface Ver {
  grupoId: string
  modo: Modo
  sujetoId: string
}

interface Props {
  lado: 'cliente' | 'bpo'
  /** Firmas que se pueden mirar (cliente: la activa; BPO: las 4). */
  firmas: FirmaEstructura[]
  /** Firma elegida o 'todas' (solo BPO). */
  elegida: string
  /** Quien firma o revisa (id de `personas`). */
  personaId: string
  /** BPO: el selector de cliente (SelectorClienteBpo) y cómo elegir una firma desde el bosque. */
  selector?: React.ReactNode
  onElegirFirma?: (id: string) => void
}

const TODAS = 'todas'

export default function EstructuraPosiciones({
  lado,
  firmas,
  elegida,
  personaId,
  selector,
  onElegirFirma,
}: Props) {
  const cambios = useMapa(ESTRUCTURA_CAMBIOS)
  const ahora = useAhora()
  const vistas = useSesion<Record<string, Ver>>(`posiciones.estructura.${lado}`, {})
  const firma = firmas.find((f) => f.id === elegida)

  // Estructura de cada firma con los cambios de la sesión: el cliente ve lo suyo (propuesto o aprobado); el BPO, lo aprobado.
  const efectivas = useMemo(() => {
    const m = new Map<
      string,
      { e: EstructuraFirma; registros: RegistroCambio[]; omitidos: string[] }
    >()
    for (const f of firmas) {
      const registros = registrosDeFirma(cambios, f.id)
      const aplicar = registros.filter((r) =>
        lado === 'cliente' ? r.estado !== 'rechazado' : r.estado === 'aprobado',
      )
      const { estructura, omitidos } = estructuraConCambios(f.estructura, f.datos, aplicar)
      m.set(f.id, { e: estructura, registros, omitidos })
    }
    return m
  }, [firmas, cambios, lado])

  if (lado === 'bpo' && (elegida === TODAS || !firma)) {
    return (
      <section className="ep" aria-labelledby="ep-t">
        <Cabecera
          titulo="Estructura de los clientes"
          sub="Todos los clientes: el valor al 100 % de sus cuentas y el efectivo declarado por titularidad, por moneda. Elige un cliente para ver su estructura y sus posiciones."
        >
          {selector}
        </Cabecera>
        <BosqueFirmas firmas={firmas} efectivas={efectivas} onElegir={onElegirFirma} />
        <Propuestas firmas={firmas} efectivas={efectivas} personaId={personaId} ahora={ahora} />
      </section>
    )
  }
  if (!firma) return null
  const ef = efectivas.get(firma.id)!
  return (
    <EstructuraFirmaVista
      key={firma.id}
      lado={lado}
      firma={firma}
      firmas={firmas}
      e={ef.e}
      registros={ef.registros}
      omitidos={ef.omitidos}
      efectivas={efectivas}
      vistas={vistas}
      personaId={personaId}
      ahora={ahora}
      selector={selector}
    />
  )
}

function Cabecera({
  titulo,
  sub,
  children,
}: {
  titulo: string
  sub: string
  children?: React.ReactNode
}) {
  return (
    <div className="ep-h">
      <div className="ep-h-t">
        <h2 id="ep-t">{titulo}</h2>
        <p>{sub}</p>
      </div>
      <div className="ep-h-a">{children}</div>
    </div>
  )
}

// ───────────────────────── una firma ─────────────────────────

function EstructuraFirmaVista({
  lado,
  firma,
  firmas,
  e,
  registros,
  omitidos,
  efectivas,
  vistas,
  personaId,
  ahora,
  selector,
}: {
  selector?: React.ReactNode
  lado: 'cliente' | 'bpo'
  firma: FirmaEstructura
  firmas: FirmaEstructura[]
  e: EstructuraFirma
  registros: RegistroCambio[]
  omitidos: string[]
  efectivas: Map<string, { e: EstructuraFirma; registros: RegistroCambio[]; omitidos: string[] }>
  vistas: ReturnType<typeof useSesion<Record<string, Ver>>>
  personaId: string
  ahora: number
}) {
  const d = firma.datos
  const wm = e.modelo === 'wealth_manager'
  const porDefecto: Ver = {
    grupoId: e.clientGroups[0]?.id ?? '',
    modo: 'familia',
    sujetoId: e.clientGroups[0]?.id ?? '',
  }
  const guardada = vistas.valor[firma.id]
  const ver: Ver =
    guardada &&
    e.clientGroups.some((g) => g.id === guardada.grupoId) &&
    modosDe(e).some((m) => m.id === guardada.modo)
      ? guardada
      : porDefecto
  const poner = (v: Ver) => vistas.set((antes) => ({ ...antes, [firma.id]: v }))
  const opciones = useMemo(
    () => opcionesSujeto(e, d, ver.modo, ver.grupoId),
    [e, d, ver.modo, ver.grupoId],
  )
  const sujetoId = opciones.some((o) => o.id === ver.sujetoId)
    ? ver.sujetoId
    : (opciones[0]?.id ?? '')
  const vista = useMemo(
    () => (sujetoId ? vistaDe(e, d, ver.modo, sujetoId) : null),
    [e, d, ver.modo, sujetoId],
  )
  const tabla = useMemo(() => (vista ? tablaVista(e, d, vista) : null), [e, d, vista])
  const mapa = useMemo(() => mapaFamilia(e, d, ver.grupoId), [e, d, ver.grupoId])
  const resaltar = useMemo(
    () =>
      new Set([...(vista?.lineas ?? []).flatMap((l) => [l.cuentaId, l.libroId ?? '']), sujetoId]),
    [vista, sujetoId],
  )
  const pendientes = registros.filter((r) => r.estado === 'propuesto')
  const cola = useMemo(() => colaTitularidad(e, d), [e, d])
  const g = e.clientGroups.find((x) => x.id === ver.grupoId)
  const colaGrupo = cola.filter((c) => c.familiaId === g?.familiaId)

  const [editor, setEditor] = useState<{ pestana: PestanaEditor; cuentaId?: string } | null>(null)
  useEffect(() => {
    if (
      lado === 'cliente' &&
      new URLSearchParams(window.location.search).get('panel') === 'estructura'
    )
      setEditor({ pestana: 'participaciones' })
  }, [lado])

  const elegirModo = (modo: Modo) => {
    const ops = opcionesSujeto(e, d, modo, ver.grupoId)
    poner({ ...ver, modo, sujetoId: modo === 'familia' ? ver.grupoId : (ops[0]?.id ?? '') })
  }
  const elegirGrupo = (grupoId: string) =>
    poner({
      grupoId,
      modo: ver.modo,
      sujetoId:
        ver.modo === 'familia' ? grupoId : (opcionesSujeto(e, d, ver.modo, grupoId)[0]?.id ?? ''),
    })
  const elegirSujeto = (id: string) => {
    if (ver.modo === 'familia') return poner({ ...ver, grupoId: id, sujetoId: id })
    const gid = ver.modo === 'perimetro' ? grupoDeSujeto(e, 'perimetro', id) : null
    poner({ ...ver, sujetoId: id, grupoId: gid ?? ver.grupoId })
  }
  const abrirNodo = (n: NodoMapa) => poner({ ...ver, modo: n.abre.modo, sujetoId: n.abre.sujetoId })

  const modo = modosDe(e).find((m) => m.id === ver.modo) ?? MODOS[0]!
  const exportar = () => {
    if (!tabla) return
    const filas = tabla.filas.flatMap((f) => f.posiciones.map((p) => ({ f, p })))
    const cols: Columna<{ f: FilaVista; p: FilaVista['posiciones'][number] }>[] = [
      { titulo: 'Cuenta o libro', valor: (x) => x.f.nombre },
      { titulo: 'Titulares', valor: (x) => x.f.titulares },
      { titulo: 'Participación', valor: (x) => x.f.participacion },
      { titulo: 'Instrumento', valor: (x) => x.p.nombre },
      { titulo: 'Clase', valor: (x) => x.p.clase },
      { titulo: 'Cantidad', valor: (x) => x.p.cantidad },
      { titulo: 'Valor al 100 %', valor: (x) => x.p.bruto },
      { titulo: 'Valor efectivo', valor: (x) => x.p.efectivo },
    ]
    exportarXLSX(`Posiciones ${tabla.titulo}`, cols, filas, [
      hojaContexto([
        ['Firma', firma.nombre],
        ['Ver por', modo.nombre],
        ['Vista', tabla.titulo],
        ['Vigente al', tabla.fecha],
        ...tabla.totales.map((t): [string, string] => [
          `Total ${t.moneda}`,
          `${t.bruto} al 100 % · ${t.efectivo} efectivo`,
        ]),
        ...(tabla.faltante ? [['Titularidad', tabla.faltante] as [string, string]] : []),
      ]),
    ])
  }

  return (
    <section className="ep" aria-labelledby="ep-t">
      <Cabecera
        titulo={lado === 'bpo' ? `Estructura de ${firma.nombre}` : 'Estructura'}
        sub={`${modo.ayuda} Vigente al ${fechaTxt(d.firma.corte)}, con las posiciones del cierre.`}
      >
        {selector}
        {lado === 'cliente' ? (
          <button
            className="btn btn-secondary ep-btn"
            type="button"
            onClick={() => setEditor({ pestana: 'participaciones' })}
          >
            Editar estructura
          </button>
        ) : null}
      </Cabecera>

      <div className="ep-ver" role="group" aria-label="Ver por">
        <label className="ep-campo">
          <span>{wm ? 'Cliente' : 'Relación'}</span>
          <select value={ver.grupoId} onChange={(ev) => elegirGrupo(ev.target.value)}>
            {e.clientGroups.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="ep-campo">
          <span>Ver por</span>
          <select value={ver.modo} onChange={(ev) => elegirModo(ev.target.value as Modo)}>
            {modosDe(e).map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </label>
        {ver.modo !== 'familia' ? (
          <label className="ep-campo ep-campo-l">
            <span>{modo.nombre}</span>
            <select value={sujetoId} onChange={(ev) => elegirSujeto(ev.target.value)}>
              {opciones.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre}
                  {o.sub ? ` · ${o.sub}` : ''}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {/* El bosque */}
      <div className="ep-mapa" aria-label={`Mapa de la estructura de ${mapa.titulo}`}>
        <div className="ep-mapa-h">
          <div>
            <h3>{mapa.titulo}</h3>
            <p>
              {wm
                ? 'Cliente → cuentas → libros. Sin sociedades: el cliente es titular directo de sus cuentas.'
                : mapa.conGrafo
                  ? 'Personas → sociedades con su % → cuentas → libros. Toca un nodo para ver sus posiciones.'
                  : 'Personas → cuentas → libros. Esta relación no declara sociedades.'}
            </p>
          </div>
          <div className="ep-tot" aria-label="Total de la relación">
            {mapa.total.map((t) => (
              <div key={t.moneda}>
                <span className="l">Al 100 % · {t.moneda}</span>
                <b>{t.bruto}</b>
                <span className="l">Efectivo</span>
                <b className="ep-ef">{t.efectivo}</b>
              </div>
            ))}
            {mapa.faltante ? <p className="ep-falta">{mapa.faltante}</p> : null}
          </div>
        </div>
        <div className={`ep-cols n${mapa.columnas.length}`}>
          {mapa.columnas.map((c) => (
            <div key={c.id} className="ep-col">
              <div className="ep-col-t">
                {c.titulo} <small>{c.nodos.length}</small>
              </div>
              {c.nodos.length === 0 ? (
                <div className="ep-vacio">Ninguno en esta relación.</div>
              ) : null}
              {c.nodos.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`ep-n ep-n-${n.tipo}${resaltar.has(n.id) ? ' on' : ''}${pendientes.some((r) => tocaNodo(r, n.id, firma.estructura)) ? ' pend' : ''}`}
                  aria-pressed={n.abre.sujetoId === sujetoId && n.abre.modo === ver.modo}
                  onClick={() => abrirNodo(n)}
                >
                  <b>{n.nombre}</b>
                  <small>{n.sub}</small>
                  {n.enlaces.map((x) => (
                    <span key={x} className="ep-enl">
                      {x}
                    </span>
                  ))}
                  {n.bruto || n.efectivo ? (
                    <span className="ep-vals">
                      {n.bruto ? (
                        <span>
                          <i>100 %</i> {n.bruto}
                        </span>
                      ) : null}
                      {n.efectivo ? (
                        <span>
                          <i>
                            {n.tipo === 'persona' || n.tipo === 'entidad' ? 'Efectiva' : wm ? 'Cliente' : 'Familia'}
                          </i>{' '}
                          {n.efectivo}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  {n.faltante ? <span className="ep-chip-falta">{n.faltante}</span> : null}
                  {pendientes.some((r) => tocaNodo(r, n.id, firma.estructura)) ? (
                    <span className="ep-chip-pend">
                      {lado === 'cliente'
                        ? 'Cambio pendiente de revisión'
                        : 'Cambio propuesto por el cliente'}
                    </span>
                  ) : null}
                  <span className="ep-ev">
                    {n.vigencia}
                    {n.evidencia ? ` · ${n.evidencia}` : ''}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Cola del cliente por titularidad incompleta (enmienda ADR-025 D4) */}
      {colaGrupo.length ? (
        <div className="ep-cola" role="status">
          {colaGrupo.map((c) => (
            <div key={c.id} className="ep-cola-i">
              <span className="chip chip-warn">
                Ítem de cola · {lado === 'cliente' ? 'lo resuelve tu firma' : 'dueño: el cliente'}
              </span>
              <span>
                Falta confirmar quién es dueño de {numero(c.puntos, 0)} puntos de la cuenta{' '}
                {c.referencia}. Mientras tanto el efectivo no incluye esa parte.
              </span>
              {lado === 'cliente' ? (
                <button
                  type="button"
                  className="vx-ib"
                  onClick={() => setEditor({ pestana: 'titulares', cuentaId: c.cuentaId })}
                >
                  Completar el reparto
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {/* La vista del nodo elegido */}
      {tabla ? (
        <TablaNodo tabla={tabla} modo={modo.nombre} exportar={exportar} sinGrafo={wm} />
      ) : (
        <p className="ep-vacio">Este sujeto ya no está vigente. Elige otro.</p>
      )}

      {lado === 'cliente' ? (
        <TusCambios firma={firma} registros={registros} omitidos={omitidos} ahora={ahora} />
      ) : (
        <Propuestas
          firmas={firmas.filter((f) => f.id === firma.id)}
          efectivas={efectivas}
          personaId={personaId}
          ahora={ahora}
        />
      )}

      {lado === 'cliente' && editor ? (
        <EditorEstructura
          firma={firma}
          e={e}
          registros={registros}
          grupoId={ver.grupoId}
          personaId={personaId}
          inicial={editor}
          cerrar={() => {
            setEditor(null)
            if (window.location.search.includes('panel=estructura'))
              window.history.replaceState(null, '', window.location.pathname)
          }}
        />
      ) : null}
    </section>
  )
}

/** ¿El cambio toca este nodo del mapa? (para marcarlo como pendiente). */
function tocaNodo(r: RegistroCambio, id: string, base: EstructuraFirma): boolean {
  const c = r.cambio
  switch (c.tipo) {
    case 'participacion_alta':
      return c.ownerPartyId === id || c.ownedPartyId === id
    case 'participacion_cambio':
    case 'participacion_cierre': {
      const o = base.ownership.find((x) => x.id === c.ownershipId)
      return !!o && (o.ownerPartyId === id || o.ownedPartyId === id)
    }
    case 'reparto':
    case 'libro_nuevo':
      return c.cuentaId === id
    case 'libro_portafolio':
      return id.startsWith(c.libroId.replace(/\.v\d+$/, ''))
    case 'perimetro':
      return c.miembros.some((m) => m.id === id)
  }
}

// ───────────────────────── tabla del nodo ─────────────────────────

function TablaNodo({
  tabla,
  modo,
  exportar,
  sinGrafo,
}: {
  tabla: ReturnType<typeof tablaVista>
  modo: string
  exportar: () => void
  sinGrafo: boolean
}) {
  const [abierta, setAbierta] = useState<string | null>(
    tabla.filas.length === 1 ? (tabla.filas[0]?.clave ?? null) : null,
  )
  const [pos, setPos] = useState<string | null>(null)
  return (
    <div className="ep-vista">
      <div className="ep-vista-h">
        <div>
          <span className="ep-kick">
            {modo} · vigente al {tabla.fecha}
            {sinGrafo ? '' : tabla.lookThrough ? ' · con look-through' : ' · al 100 %'}
          </span>
          <h3>{tabla.titulo}</h3>
        </div>
        <button className="vx-ib" type="button" onClick={exportar}>
          Exportar a Excel
        </button>
      </div>
      <div className="ep-k">
        {tabla.totales.map((t) => (
          <Fragment key={t.moneda}>
            <div>
              <span className="l">Valor al 100 % · {t.moneda}</span>
              <span className="v">{t.bruto}</span>
              <span className="s">Las cuentas y libros que entran, enteros</span>
            </div>
            <div>
              <span className="l">Valor efectivo · {t.moneda}</span>
              <span className="v">{t.efectivo}</span>
              <span className={`s${tabla.faltante ? ' ep-falta' : ''}`}>
                {tabla.faltante ?? 'Con la titularidad y propiedad vigentes'}
              </span>
            </div>
          </Fragment>
        ))}
        {tabla.totales.length === 0 ? (
          <div>
            <span className="l">Valor</span>
            <span className="v">{millones('0', 'CLP')}</span>
            <span className="s">Sin cuentas vigentes en esta vista</span>
          </div>
        ) : null}
      </div>
      <div className="ep-t" role="table" aria-label={`Posiciones de ${tabla.titulo}`}>
        <div className="ep-tr h" role="row">
          <span role="columnheader">Cuenta o libro</span>
          <span role="columnheader">Titulares</span>
          <span role="columnheader" className="n">
            Participación
          </span>
          <span role="columnheader" className="n">
            Al 100 %
          </span>
          <span role="columnheader" className="n">
            Efectivo
          </span>
        </div>
        {tabla.filas.map((f) => (
          <Fragment key={f.clave}>
            <button
              type="button"
              className="ep-tr"
              role="row"
              aria-expanded={abierta === f.clave}
              onClick={() => setAbierta(abierta === f.clave ? null : f.clave)}
            >
              <span className="ep-nm">
                <svg className="ep-cv" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M8 5l5 5-5 5" />
                </svg>
                <span>
                  {f.nombre}
                  <small>{f.sub}</small>
                </span>
              </span>
              <span className="ep-tit">
                {f.titulares}
                {f.faltante ? <small className="ep-falta">{f.faltante}</small> : null}
              </span>
              <span className="n" data-l="Participación">
                {f.participacion}
              </span>
              <span className="n" data-l="Al 100 %">
                {f.bruto}
              </span>
              <span className="n ep-ef" data-l="Efectivo">
                {f.efectivo}
              </span>
            </button>
            {abierta === f.clave ? (
              <div className="ep-det">
                <div className="ep-ev">
                  {f.vigencia}
                  {f.evidencia ? ` · Evidencia: ${f.evidencia}` : ''}
                </div>
                <div className="ep-pt" role="table" aria-label={`Posiciones de ${f.nombre}`}>
                  <div className="ep-pr h" role="row">
                    <span>Instrumento</span>
                    <span>Clase</span>
                    <span className="n">Cantidad</span>
                    <span className="n">Al 100 %</span>
                    <span className="n">Efectivo</span>
                    <span className="n">Peso</span>
                  </div>
                  {f.posiciones.map((p) => (
                    <Fragment key={p.id}>
                      <button
                        type="button"
                        className="ep-pr"
                        role="row"
                        aria-expanded={pos === p.id}
                        onClick={() => setPos(pos === p.id ? null : p.id)}
                      >
                        <span className="ep-nm">
                          <span>
                            {p.nombre}
                            <small>{p.sub}</small>
                          </span>
                        </span>
                        <span data-l="Clase">{p.clase}</span>
                        <span className="n" data-l="Cantidad">
                          {p.cantidad}
                        </span>
                        <span className="n" data-l="Al 100 %">
                          {p.bruto}
                        </span>
                        <span className="n ep-ef" data-l="Efectivo">
                          {p.efectivo}
                        </span>
                        <span className="n" data-l="Peso">
                          {p.peso}
                        </span>
                      </button>
                      {pos === p.id ? (
                        <dl className="ep-pdet">
                          {p.detalle.map((x) => (
                            <div key={x.l}>
                              <dt>{x.l}</dt>
                              <dd>{x.v}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}
                    </Fragment>
                  ))}
                  {f.posiciones.length === 0 ? (
                    <div className="ep-vacio">Sin posiciones al cierre.</div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </Fragment>
        ))}
        {tabla.filas.length === 0 ? (
          <div className="ep-vacio">Ninguna cuenta entra a esta vista al {tabla.fecha}.</div>
        ) : null}
        <div className="ep-tr t" role="row">
          <span>
            Total de la vista
            <small>
              {tabla.filas.length} {tabla.filas.length === 1 ? 'línea' : 'líneas'} ·{' '}
              {tabla.nPosiciones} posiciones
            </small>
          </span>
          <span className={tabla.faltante ? 'ep-falta' : ''}>{tabla.faltante ?? ''}</span>
          <span className="n" />
          <span className="n" data-l="Al 100 %">
            {tabla.totales.map((t) => (
              <span key={t.moneda} className="ep-mon">
                {t.bruto}
              </span>
            ))}
          </span>
          <span className="n ep-ef" data-l="Efectivo">
            {tabla.totales.map((t) => (
              <span key={t.moneda} className="ep-mon">
                {t.efectivo}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}

// ───────────────────────── cambios del cliente ─────────────────────────

const ESTADO: Record<RegistroCambio['estado'], { cliente: string; bpo: string; tono: string }> = {
  propuesto: {
    cliente: 'Pendiente de revisión de varenne',
    bpo: 'Cambio propuesto por el cliente',
    tono: 'chip-warn',
  },
  aprobado: { cliente: 'Aprobado por varenne', bpo: 'Aprobado', tono: 'chip-ok' },
  rechazado: { cliente: 'Rechazado por varenne', bpo: 'Rechazado', tono: 'chip-err' },
}

function TusCambios({
  firma,
  registros,
  omitidos,
  ahora,
}: {
  firma: FirmaEstructura
  registros: RegistroCambio[]
  omitidos: string[]
  ahora: number
}) {
  if (!registros.length) return null
  return (
    <div className="ep-cambios">
      <h3>Tus cambios de estructura</h3>
      <p>
        Rigen desde su fecha de vigencia; la versión anterior queda guardada. varenne los revisa
        antes de usarlos en las cartolas.
      </p>
      {[...registros].reverse().map((r) => (
        <div key={r.id} className="ep-cambio">
          <div className="ep-cambio-t">
            <b>{r.resumen}</b>
            <small>
              {r.id} · rige desde {fechaTxt(r.cambio.desde)} · evidencia: {r.cambio.evidencia} · tú,{' '}
              {haceCuanto(r.en, ahora)}
            </small>
            {omitidos.includes(r.id) ? (
              <small className="ep-falta">
                Ya no se puede aplicar: dependía de un cambio que se deshizo.
              </small>
            ) : null}
            {r.estado === 'rechazado' && r.revision?.motivo ? (
              <small>Motivo: {r.revision.motivo}</small>
            ) : null}
          </div>
          <div className="ep-cambio-a">
            <EstadoAccion
              texto={ESTADO[r.estado].cliente}
              en={r.revision?.en ?? r.en}
              tono={ESTADO[r.estado].tono}
            />
            {r.estado === 'propuesto' ? (
              <button
                type="button"
                className="vx-ib"
                onClick={() =>
                  ESTRUCTURA_CAMBIOS.hacer(
                    claveCambio(firma.id, r.id),
                    undefined,
                    `Cambio retirado · ${r.id}`,
                    { detalle: r.resumen },
                  )
                }
              >
                Retirar
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}

// ───────────────────────── BPO: propuestas del cliente ─────────────────────────

function Propuestas({
  firmas,
  efectivas,
  personaId,
  ahora,
}: {
  firmas: FirmaEstructura[]
  efectivas: Map<string, { e: EstructuraFirma; registros: RegistroCambio[]; omitidos: string[] }>
  personaId: string
  ahora: number
}) {
  const [rechazo, setRechazo] = useState<{
    clave: string
    motivo: string
    intento: boolean
  } | null>(null)
  const filas = firmas.flatMap((f) => (efectivas.get(f.id)?.registros ?? []).map((r) => ({ f, r })))
  const pendientes = filas.filter((x) => x.r.estado === 'propuesto')
  const revisados = filas.filter((x) => x.r.estado !== 'propuesto').reverse()
  const decidir = (
    f: FirmaEstructura,
    r: RegistroCambio,
    estado: 'aprobado' | 'rechazado',
    motivo?: string,
  ) =>
    ESTRUCTURA_CAMBIOS.hacer(
      claveCambio(f.id, r.id),
      { ...r, estado, revision: { personaId, en: Date.now(), ...(motivo ? { motivo } : {}) } },
      `${estado === 'aprobado' ? 'Cambio de estructura aprobado' : 'Cambio de estructura rechazado'} · ${r.id}`,
      { detalle: `${f.nombre} · ${r.resumen}` },
    )
  return (
    <div className="ep-cambios">
      <h3>
        Cambios propuestos por el cliente <small>{pendientes.length} por revisar</small>
      </h3>
      <p>
        El cliente edita su estructura en su vista de Posiciones; cada cambio es una versión nueva
        con vigencia y evidencia. Al aprobarlo entra a las cifras de varenne.
      </p>
      {pendientes.length === 0 ? <div className="ep-vacio">No hay cambios por revisar.</div> : null}
      {pendientes.map(({ f, r }) => {
        const base = efectivas.get(f.id)?.e ?? f.estructura
        const ef = efectoCambio(base, f.datos, r.cambio, r.id)
        const clave = claveCambio(f.id, r.id)
        const autor = f.datos.personas.find((p) => p.id === r.personaId)?.nombre ?? r.personaId
        return (
          <div key={clave} className="ep-cambio">
            <div className="ep-cambio-t">
              <span className="chip chip-warn">Cambio propuesto por el cliente</span>
              <b>{r.resumen}</b>
              <small>
                {f.nombre} · {r.id} · rige desde {fechaTxt(r.cambio.desde)} · evidencia:{' '}
                {r.cambio.evidencia} · {autor}, {haceCuanto(r.en, ahora)}
              </small>
              {ef ? (
                <Efecto
                  ef={ef}
                  cuenta={(id) =>
                    `la cuenta ${f.datos.cuentas.find((x) => x.id === id)?.referencia ?? id}`
                  }
                />
              ) : (
                <small className="ep-falta">
                  Ya no se puede aplicar sobre la estructura aprobada: pide al cliente que lo vuelva
                  a proponer.
                </small>
              )}
              {rechazo?.clave === clave ? (
                <div className="ep-rech">
                  <label className="ep-campo ep-campo-l">
                    <span>Motivo del rechazo</span>
                    <textarea
                      rows={2}
                      value={rechazo.motivo}
                      onChange={(ev) => setRechazo({ ...rechazo, motivo: ev.target.value })}
                      placeholder="Qué falta o qué hay que corregir"
                    />
                  </label>
                  {rechazo.intento && rechazo.motivo.trim().length < 5 ? (
                    <small className="ep-err">
                      Escribe el motivo (al menos 5 letras): el cliente lo ve.
                    </small>
                  ) : null}
                  <div className="ep-acc">
                    <button
                      type="button"
                      className="btn btn-secondary ep-btn"
                      onClick={() => {
                        if (rechazo.motivo.trim().length < 5)
                          return setRechazo({ ...rechazo, intento: true })
                        decidir(f, r, 'rechazado', rechazo.motivo.trim())
                        setRechazo(null)
                      }}
                    >
                      Rechazar con este motivo
                    </button>
                    <button type="button" className="vx-ib" onClick={() => setRechazo(null)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
            {rechazo?.clave !== clave ? (
              <div className="ep-cambio-a">
                <button
                  type="button"
                  className="btn btn-primary ep-btn"
                  disabled={!ef}
                  onClick={() => decidir(f, r, 'aprobado')}
                >
                  Aprobar
                </button>
                <button
                  type="button"
                  className="btn btn-secondary ep-btn"
                  onClick={() => setRechazo({ clave, motivo: '', intento: false })}
                >
                  Rechazar
                </button>
              </div>
            ) : null}
          </div>
        )
      })}
      {revisados.length ? <h4>Revisados en esta sesión</h4> : null}
      {revisados.map(({ f, r }) => (
        <div key={claveCambio(f.id, r.id)} className="ep-cambio">
          <div className="ep-cambio-t">
            <b>{r.resumen}</b>
            <small>
              {f.nombre} · {r.id}
              {r.revision?.motivo ? ` · motivo: ${r.revision.motivo}` : ''}
            </small>
          </div>
          <div className="ep-cambio-a">
            <EstadoAccion
              texto={ESTADO[r.estado].bpo}
              en={r.revision?.en ?? r.en}
              tono={ESTADO[r.estado].tono}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// ───────────────────────── bosque de firmas (BPO, todos los clientes) ─────────────────────────

function BosqueFirmas({
  firmas,
  efectivas,
  onElegir,
}: {
  firmas: FirmaEstructura[]
  efectivas: Map<string, { e: EstructuraFirma; registros: RegistroCambio[] }>
  onElegir?: (id: string) => void
}) {
  const [abierta, setAbierta] = useState<string | null>(null)
  const filas = useMemo(
    () =>
      firmas.map((f) => ({
        f,
        fila: filaFirma(f.id, f.nombre, efectivas.get(f.id)?.e ?? f.estructura, f.datos),
      })),
    [firmas, efectivas],
  )
  const rel = useMemo(() => {
    const f = firmas.find((x) => x.id === abierta)
    return f ? filasRelaciones(efectivas.get(f.id)?.e ?? f.estructura, f.datos) : []
  }, [abierta, firmas, efectivas])
  return (
    <div className="ep-t ep-bosque" role="table" aria-label="Estructura por cliente">
      <div className="ep-tr h" role="row">
        <span>Cliente</span>
        <span>Relaciones</span>
        <span className="n">Cuentas</span>
        <span className="n">Al 100 %</span>
        <span className="n">Efectivo declarado</span>
      </div>
      {filas.map(({ f, fila }) => {
        const pend = (efectivas.get(f.id)?.registros ?? []).filter(
          (r) => r.estado === 'propuesto',
        ).length
        return (
          <Fragment key={f.id}>
            <button
              type="button"
              className="ep-tr"
              role="row"
              aria-expanded={abierta === f.id}
              onClick={() => setAbierta(abierta === f.id ? null : f.id)}
            >
              <span className="ep-nm">
                <svg className="ep-cv" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M8 5l5 5-5 5" />
                </svg>
                <span>
                  {fila.nombre}
                  <small>
                    {fila.modelo}
                    {pend
                      ? ` · ${pend} ${pend === 1 ? 'cambio propuesto' : 'cambios propuestos'}`
                      : ''}
                  </small>
                </span>
              </span>
              <span className="ep-tit">
                {fila.relaciones}
                {fila.faltante ? <small className="ep-falta">{fila.faltante}</small> : null}
              </span>
              <span className="n" data-l="Cuentas">
                {fila.cuentas}
              </span>
              <span className="n" data-l="Al 100 %">
                {fila.totales.map((t) => (
                  <span key={t.moneda} className="ep-mon">
                    {t.bruto}
                  </span>
                ))}
              </span>
              <span className="n ep-ef" data-l="Efectivo">
                {fila.totales.map((t) => (
                  <span key={t.moneda} className="ep-mon">
                    {t.efectivo}
                  </span>
                ))}
              </span>
            </button>
            {abierta === f.id ? (
              <div className="ep-det">
                <div className="ep-det-h">
                  <span className="ep-ev">Consolidado de cada relación, sin doble conteo.</span>
                  {onElegir ? (
                    <button type="button" className="vx-ib" onClick={() => onElegir(f.id)}>
                      Ver la estructura de {f.nombre}
                    </button>
                  ) : null}
                </div>
                <div className="ep-rels">
                  {rel.map((r) => (
                    <div key={r.id} className="ep-rel">
                      <b>{r.nombre}</b>
                      <small>
                        {r.cuentas} cuentas{r.faltante ? ' · titularidad incompleta' : ''}
                      </small>
                      {r.totales.map((t) => (
                        <span key={t.moneda}>
                          {t.bruto} · efectivo {t.efectivo}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </Fragment>
        )
      })}
    </div>
  )
}
