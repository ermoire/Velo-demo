// Cajón «Estructura» de /cliente/posiciones: el cliente agrega, cambia o cierra participaciones, reparte una cuenta
// conjunta, asigna posiciones a libros y libros a portafolios, y guarda perímetros. Validación en línea
// (validarCambio), vista previa del efecto en las cifras antes de confirmar (efectoCambio) y, al confirmar, el cambio va
// a la sesión (ESTRUCTURA_CAMBIOS) con «Deshacer»; varenne lo ve como «Cambio propuesto por el cliente».
// No se edita el pasado: cada cambio es una versión nueva desde la fecha de vigencia (ADR-058 D4).
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Efecto from '@/comp/EfectoCambio'
import type { FirmaEstructura } from '@/comp/EstructuraPosiciones'
import { ESTRUCTURA_CAMBIOS } from '@/comp/sesion'
import type { EstructuraFirma } from '@/datos/estructura-tipos'
import { librosDeCuenta, parte, titulares, vigente } from '@/datos/estructura'
import {
  claveCambio,
  efectoCambio,
  normalizarPct,
  resumenCambio,
  siguienteIdCambio,
  validarCambio,
  type Cambio,
  type Problema,
  type RegistroCambio,
} from '@/datos/estructura-edicion'
import { alcanceGrupo, pctTxt } from '@/datos/vistas-estructura'
import { Decimal } from '@/varenne/decimal'
import { fecha as fechaTxt, monto, numero } from '@/varenne/formato'

export type PestanaEditor = 'participaciones' | 'titulares' | 'libros' | 'perimetros'

const PESTANAS: { id: PestanaEditor; nombre: string }[] = [
  { id: 'participaciones', nombre: 'Participaciones' },
  { id: 'titulares', nombre: 'Titulares de cuenta' },
  { id: 'libros', nombre: 'Libros y portafolios' },
  { id: 'perimetros', nombre: 'Perímetros' },
]

interface Props {
  firma: FirmaEstructura
  /** Estructura con los cambios de la sesión ya aplicados. */
  e: EstructuraFirma
  registros: RegistroCambio[]
  grupoId: string
  personaId: string
  inicial: { pestana: PestanaEditor; cuentaId?: string }
  cerrar: () => void
}

export default function EditorEstructura({
  firma,
  e,
  registros,
  grupoId,
  personaId,
  inicial,
  cerrar,
}: Props) {
  const d = firma.datos
  const corte = d.firma.corte
  const [pestana, setPestana] = useState<PestanaEditor>(inicial.pestana)
  const [intento, setIntento] = useState(false)
  const [desde, setDesde] = useState(corte)
  const [evidencia, setEvidencia] = useState('')
  const a = useMemo(() => alcanceGrupo(e, d, grupoId), [e, d, grupoId])
  const g = e.clientGroups.find((x) => x.id === grupoId)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = (ev: KeyboardEvent) => ev.key === 'Escape' && cerrar()
    window.addEventListener('keydown', t)
    panel.current?.focus()
    return () => window.removeEventListener('keydown', t)
  }, [cerrar])

  // ── participaciones
  const [pAccion, setPAccion] = useState<'alta' | 'cambio' | 'cierre'>('alta')
  const [pOwner, setPOwner] = useState('')
  const [pOwned, setPOwned] = useState('')
  const [pId, setPId] = useState('')
  const [pPct, setPPct] = useState('')
  const partes = [...a.personas, ...a.entidades]
  const entidadesFirma = e.parties.filter((p) => p.tipo !== 'persona')
  const ownVig = e.ownership.filter(
    (o) =>
      vigente(o, desde < corte ? corte : desde) &&
      (partes.includes(o.ownerPartyId) || partes.includes(o.ownedPartyId)),
  )

  // ── titulares
  const [tCuenta, setTCuenta] = useState(inicial.cuentaId ?? a.cuentas[0] ?? '')
  const [tFilas, setTFilas] = useState<{ partyId: string; pct: string }[]>(() =>
    titulares(e, inicial.cuentaId ?? a.cuentas[0] ?? '', corte).map((h) => ({
      partyId: h.partyId,
      pct: h.pct.replace('.', ','),
    })),
  )
  const cargarTitulares = (cid: string) => {
    setTCuenta(cid)
    setTFilas(
      titulares(e, cid, corte).map((h) => ({ partyId: h.partyId, pct: h.pct.replace('.', ',') })),
    )
  }
  const sumaT = tFilas.reduce((s, f) => {
    try {
      return s.plus(normalizarPct(f.pct) || 0)
    } catch {
      return s
    }
  }, new Decimal(0))

  // ── libros
  const [lAccion, setLAccion] = useState<'portafolio' | 'nuevo'>('portafolio')
  const librosVig = a.cuentas.flatMap((c) => librosDeCuenta(e, c, corte))
  const [lLibro, setLLibro] = useState(librosVig[0]?.id ?? '')
  const [lMp, setLMp] = useState<string>('')
  const [lCuenta, setLCuenta] = useState(a.cuentas[0] ?? '')
  const [lNombre, setLNombre] = useState('')
  const [lPos, setLPos] = useState<string[]>([])
  const mps = e.managedPortfolios.filter((m) => m.familiaId === g?.familiaId)

  // ── perímetros
  const editables = e.reportingScopes.filter((s) => s.tipo === 'view_group')
  const [sId, setSId] = useState<string>('')
  const [sNombre, setSNombre] = useState('')
  const [sMoneda, setSMoneda] = useState<'CLP' | 'USD'>('CLP')
  const [sMiembros, setSMiembros] = useState<string[]>([])
  const cargarScope = (id: string) => {
    setSId(id)
    const s = e.reportingScopes.find((x) => x.id === id)
    setSNombre(s?.nombre ?? '')
    setSMoneda(s?.monedaBase ?? 'CLP')
    setSMiembros(
      s
        ? s.miembros
            .filter((m) => vigente(m, corte) && m.tipo !== 'parte' && m.tipo !== 'grupo')
            .map((m) => `${m.tipo}:${m.id}`)
        : [],
    )
  }
  const candidatos = [
    ...a.cuentas.map((c) => ({
      k: `cuenta:${c}`,
      grupo: 'Cuentas',
      nombre: `Cuenta ${d.cuentas.find((x) => x.id === c)?.referencia ?? c}`,
    })),
    ...librosVig.map((b) => ({
      k: `libro:${b.id}`,
      grupo: 'Libros',
      nombre: `${b.nombre} · ${d.cuentas.find((x) => x.id === b.cuentaId)?.referencia ?? b.cuentaId}`,
    })),
    ...mps.map((m) => ({ k: `portafolio:${m.id}`, grupo: 'Portafolios', nombre: m.nombre })),
  ]
  // miembros ya elegidos que no son de esta relación (perímetro existente) también se listan
  for (const k of sMiembros)
    if (!candidatos.some((c) => c.k === k))
      candidatos.push({ k, grupo: 'De otras relaciones', nombre: nombreMiembro(e, d, k) })

  // ── borrador del cambio
  const comun = { desde, evidencia }
  const cambio: Cambio | null = (() => {
    switch (pestana) {
      case 'participaciones':
        if (pAccion === 'alta')
          return {
            tipo: 'participacion_alta',
            ownerPartyId: pOwner,
            ownedPartyId: pOwned,
            pct: pPct,
            ...comun,
          }
        if (pAccion === 'cambio')
          return { tipo: 'participacion_cambio', ownershipId: pId, pct: pPct, ...comun }
        return { tipo: 'participacion_cierre', ownershipId: pId, ...comun }
      case 'titulares':
        return {
          tipo: 'reparto',
          cuentaId: tCuenta,
          titulares: tFilas.map((f) => ({ partyId: f.partyId, pct: f.pct })),
          ...comun,
        }
      case 'libros':
        if (lAccion === 'portafolio')
          return {
            tipo: 'libro_portafolio',
            libroId: lLibro,
            managedPortfolioId: lMp || null,
            ...comun,
          }
        return {
          tipo: 'libro_nuevo',
          cuentaId: lCuenta,
          nombre: lNombre,
          posicionIds: lPos,
          managedPortfolioId: lMp || null,
          ...comun,
        }
      case 'perimetros':
        return {
          tipo: 'perimetro',
          scopeId: sId || null,
          nombre: sNombre,
          monedaBase: sMoneda,
          miembros: sMiembros.map((k) => ({
            tipo: k.split(':')[0] as 'cuenta' | 'libro' | 'portafolio',
            id: k.slice(k.indexOf(':') + 1),
          })),
          ...comun,
        }
    }
  })()
  const problemas: Problema[] = useMemo(
    () => (cambio ? validarCambio(e, d, cambio) : []),
    [e, d, cambio],
  )
  const efecto = useMemo(
    () => (cambio && !problemas.length ? efectoCambio(e, d, cambio) : null),
    [e, d, cambio, problemas],
  )
  const [tocado, setTocado] = useState<Set<string>>(new Set())
  const err = (campo: Problema['campo']) =>
    intento || tocado.has(campo) ? problemas.filter((p) => p.campo === campo) : []
  const toca = (campo: Problema['campo']) =>
    setTocado((s) => (s.has(campo) ? s : new Set([...s, campo])))

  const confirmar = () => {
    setIntento(true)
    if (!cambio || problemas.length) return
    const id = siguienteIdCambio(registros.map((r) => r.id))
    const resumen = resumenCambio(e, d, cambio)
    ESTRUCTURA_CAMBIOS.hacer(
      claveCambio(firma.id, id),
      { id, firmaId: firma.id, cambio, resumen, personaId, en: Date.now(), estado: 'propuesto' },
      `Cambio de estructura guardado · ${id}`,
      {
        detalle: `${resumen}. Rige desde el ${fechaTxt(cambio.desde)}; varenne lo revisa.`,
        textoDeshecho: `Cambio ${id} deshecho`,
      },
    )
    cerrar()
  }

  const Errores = ({ campo }: { campo: Problema['campo'] }) => (
    <>
      {err(campo).map((p) => (
        <small key={p.texto} className="ep-err" role="alert">
          {p.texto}
        </small>
      ))}
    </>
  )
  const nombreP = (id: string) => parte(e, id)?.nombre ?? id

  return createPortal(
    <div className="ep-drawer-host">
      <div className="ep-veil" onClick={cerrar} aria-hidden="true" />
      <div
        className="ep-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ep-dt"
        tabIndex={-1}
        ref={panel}
      >
        <div className="ep-dh">
          <div>
            <span className="ep-kick">
              {firma.nombre} · {g?.nombre}
            </span>
            <h3 id="ep-dt">Editar estructura</h3>
            <p>
              Cada cambio es una versión nueva desde su fecha de vigencia; la anterior queda
              guardada. varenne lo revisa antes de usarlo en las cartolas.
            </p>
          </div>
          <button type="button" className="ep-x" onClick={cerrar} aria-label="Cerrar">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>
        <div className="ep-tabs" role="tablist" aria-label="Qué cambias">
          {PESTANAS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={pestana === p.id}
              onClick={() => {
                setPestana(p.id)
                setIntento(false)
                setTocado(new Set())
              }}
            >
              {p.nombre}
            </button>
          ))}
        </div>
        <div className="ep-db">
          {pestana === 'participaciones' ? (
            e.modelo === 'wealth_manager' && entidadesFirma.length === 0 ? (
              <p className="ep-nota">
                {firma.nombre} no declara sociedades ni vehículos: cada cliente es titular directo
                de sus cuentas (ADR-025 D8). Para repartir una cuenta entre personas usa «Titulares
                de cuenta».
              </p>
            ) : (
              <>
                <div className="seg ep-seg" role="group" aria-label="Acción">
                  {(['alta', 'cambio', 'cierre'] as const).map((x) => (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={pAccion === x}
                      onClick={() => (setPAccion(x), setIntento(false))}
                    >
                      {x === 'alta' ? 'Agregar' : x === 'cambio' ? 'Cambiar %' : 'Cerrar'}
                    </button>
                  ))}
                </div>
                {pAccion === 'alta' ? (
                  <div className="ep-grid">
                    <label className="ep-campo">
                      <span>Dueño</span>
                      <select
                        value={pOwner}
                        onChange={(ev) => (setPOwner(ev.target.value), toca('owner'))}
                      >
                        <option value="">Elige una persona o entidad</option>
                        {partes.map((p) => (
                          <option key={p} value={p}>
                            {nombreP(p)}
                          </option>
                        ))}
                      </select>
                      <Errores campo="owner" />
                    </label>
                    <label className="ep-campo">
                      <span>Posee</span>
                      <select
                        value={pOwned}
                        onChange={(ev) => (setPOwned(ev.target.value), toca('owned'))}
                      >
                        <option value="">Elige la sociedad o vehículo</option>
                        {entidadesFirma.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                      <Errores campo="owned" />
                    </label>
                  </div>
                ) : (
                  <label className="ep-campo ep-campo-l">
                    <span>Participación</span>
                    <select
                      value={pId}
                      onChange={(ev) => {
                        setPId(ev.target.value)
                        toca('ownership')
                        const o = e.ownership.find((x) => x.id === ev.target.value)
                        if (o && pAccion === 'cambio') setPPct(o.pct.replace('.', ','))
                      }}
                    >
                      <option value="">Elige la participación</option>
                      {ownVig.map((o) => (
                        <option key={o.id} value={o.id}>
                          {nombreP(o.ownerPartyId)} → {nombreP(o.ownedPartyId)} · {pctTxt(o.pct)}{' '}
                          desde {fechaTxt(o.validFrom)}
                        </option>
                      ))}
                    </select>
                    <Errores campo="ownership" />
                  </label>
                )}
                {pAccion !== 'cierre' ? (
                  <label className="ep-campo ep-campo-s">
                    <span>Porcentaje</span>
                    <span className="ep-pct">
                      <input
                        inputMode="decimal"
                        value={pPct}
                        onChange={(ev) => (setPPct(ev.target.value), toca('pct'))}
                        placeholder="0"
                        aria-label="Porcentaje"
                      />
                      <i>%</i>
                    </span>
                    <Errores campo="pct" />
                  </label>
                ) : null}
              </>
            )
          ) : null}

          {pestana === 'titulares' ? (
            <>
              <label className="ep-campo ep-campo-l">
                <span>Cuenta</span>
                <select
                  value={tCuenta}
                  onChange={(ev) => (cargarTitulares(ev.target.value), toca('cuenta'))}
                >
                  {a.cuentas.map((c) => {
                    const cu = d.cuentas.find((x) => x.id === c)
                    return (
                      <option key={c} value={c}>
                        Cuenta {cu?.referencia ?? c} ·{' '}
                        {d.custodios.find((x) => x.id === cu?.custodioId)?.nombre ?? ''} ·{' '}
                        {cu?.moneda}
                      </option>
                    )
                  })}
                </select>
                <Errores campo="cuenta" />
              </label>
              <div className="ep-tits" role="group" aria-label="Reparto de la cuenta">
                {tFilas.map((f, i) => (
                  <div key={i} className="ep-tit-f">
                    <select
                      aria-label={`Titular ${i + 1}`}
                      value={f.partyId}
                      onChange={(ev) => (
                        setTFilas(
                          tFilas.map((x, j) => (j === i ? { ...x, partyId: ev.target.value } : x)),
                        ),
                        toca('titulares')
                      )}
                    >
                      <option value="">Elige el titular</option>
                      {partes.map((p) => (
                        <option key={p} value={p}>
                          {nombreP(p)}
                        </option>
                      ))}
                    </select>
                    <span className="ep-pct">
                      <input
                        aria-label={`Porcentaje del titular ${i + 1}`}
                        inputMode="decimal"
                        value={f.pct}
                        onChange={(ev) => (
                          setTFilas(
                            tFilas.map((x, j) => (j === i ? { ...x, pct: ev.target.value } : x)),
                          ),
                          toca('pct')
                        )}
                      />
                      <i>%</i>
                    </span>
                    <button
                      type="button"
                      className="vx-ib"
                      onClick={() => (
                        setTFilas(tFilas.filter((_, j) => j !== i)),
                        toca('titulares')
                      )}
                      aria-label={`Quitar titular ${i + 1}`}
                    >
                      Quitar
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="vx-ib ep-add"
                  onClick={() => setTFilas([...tFilas, { partyId: '', pct: '' }])}
                >
                  Agregar titular
                </button>
              </div>
              <div
                className={`ep-suma${sumaT.gt(100) ? ' mal' : sumaT.lt(100) ? ' falta' : ''}`}
                aria-live="polite"
              >
                <span>Suma del reparto</span>
                <b>{pctTxt(sumaT.toString())}</b>
                <span>
                  {sumaT.gt(100)
                    ? 'No puede pasar de 100.'
                    : sumaT.lt(100)
                      ? `Faltan ${numero(new Decimal(100).minus(sumaT).toString(), new Decimal(100).minus(sumaT).isInteger() ? 0 : 2)} puntos: al guardar se abre un ítem en tu cola («falta confirmar quién es dueño de una parte») y el efectivo no incluye esa parte.`
                      : 'Completo.'}
                </span>
              </div>
              <Errores campo="titulares" />
              <Errores campo="pct" />
            </>
          ) : null}

          {pestana === 'libros' ? (
            <>
              <div className="seg ep-seg" role="group" aria-label="Acción">
                <button
                  type="button"
                  aria-pressed={lAccion === 'portafolio'}
                  onClick={() => (setLAccion('portafolio'), setIntento(false))}
                >
                  Libro → portafolio
                </button>
                <button
                  type="button"
                  aria-pressed={lAccion === 'nuevo'}
                  onClick={() => (setLAccion('nuevo'), setIntento(false))}
                >
                  Cuenta → libro nuevo
                </button>
              </div>
              {lAccion === 'portafolio' ? (
                <div className="ep-grid">
                  <label className="ep-campo">
                    <span>Libro</span>
                    <select
                      value={lLibro}
                      onChange={(ev) => (setLLibro(ev.target.value), toca('libro'))}
                    >
                      {librosVig.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nombre} · {d.cuentas.find((x) => x.id === b.cuentaId)?.referencia} ·
                          hoy en{' '}
                          {b.managedPortfolioId
                            ? (e.managedPortfolios.find((m) => m.id === b.managedPortfolioId)
                                ?.nombre ?? b.managedPortfolioId)
                            : 'ningún portafolio'}
                        </option>
                      ))}
                    </select>
                    <Errores campo="libro" />
                  </label>
                  <label className="ep-campo">
                    <span>Portafolio gestionado</span>
                    <select
                      value={lMp}
                      onChange={(ev) => (setLMp(ev.target.value), toca('portafolio'))}
                    >
                      <option value="">Sin portafolio (solo se reporta)</option>
                      {mps.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                    <Errores campo="portafolio" />
                  </label>
                  <p className="ep-nota">
                    Un libro está en cero o un portafolio a la vez: el actual deja de regir el día
                    en que empieza el nuevo, sin solapes ni huecos.
                  </p>
                </div>
              ) : (
                <>
                  <div className="ep-grid">
                    <label className="ep-campo">
                      <span>Cuenta</span>
                      <select
                        value={lCuenta}
                        onChange={(ev) => (
                          setLCuenta(ev.target.value),
                          setLPos([]),
                          toca('cuenta')
                        )}
                      >
                        {a.cuentas.map((c) => (
                          <option key={c} value={c}>
                            Cuenta {d.cuentas.find((x) => x.id === c)?.referencia ?? c}
                          </option>
                        ))}
                      </select>
                      <Errores campo="cuenta" />
                    </label>
                    <label className="ep-campo">
                      <span>Nombre del libro</span>
                      <input
                        value={lNombre}
                        onChange={(ev) => (setLNombre(ev.target.value), toca('nombre'))}
                        placeholder="Libro de renta fija"
                      />
                      <Errores campo="nombre" />
                    </label>
                    <label className="ep-campo">
                      <span>Portafolio gestionado</span>
                      <select
                        value={lMp}
                        onChange={(ev) => (setLMp(ev.target.value), toca('portafolio'))}
                      >
                        <option value="">Sin portafolio (solo se reporta)</option>
                        {mps.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nombre}
                          </option>
                        ))}
                      </select>
                      <Errores campo="portafolio" />
                    </label>
                  </div>
                  <fieldset className="ep-checks">
                    <legend>
                      Posiciones que pasan al libro nuevo (salen de su libro actual; la cuenta sigue
                      sumando lo mismo)
                    </legend>
                    {librosDeCuenta(e, lCuenta, corte).flatMap((b) =>
                      b.posicionIds.map((pid) => {
                        const p = d.posiciones.find((x) => x.id === pid)
                        const i = d.instrumentos.find((x) => x.id === p?.instrumentoId)
                        return (
                          <label key={pid} className="ep-check">
                            <input
                              type="checkbox"
                              checked={lPos.includes(pid)}
                              onChange={(ev) => (
                                setLPos(
                                  ev.target.checked
                                    ? [...lPos, pid]
                                    : lPos.filter((x) => x !== pid),
                                ),
                                toca('posiciones')
                              )}
                            />
                            <span>
                              {i?.nombre ?? pid}
                              <small>
                                {b.nombre} ·{' '}
                                {p ? `${monto(p.valor, p.monedaBase)} ${p.monedaBase}` : ''}
                              </small>
                            </span>
                          </label>
                        )
                      }),
                    )}
                    <Errores campo="posiciones" />
                  </fieldset>
                </>
              )}
            </>
          ) : null}

          {pestana === 'perimetros' ? (
            <>
              <div className="ep-grid">
                <label className="ep-campo">
                  <span>Perímetro</span>
                  <select value={sId} onChange={(ev) => cargarScope(ev.target.value)}>
                    <option value="">Nuevo perímetro</option>
                    {editables.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ep-campo">
                  <span>Nombre</span>
                  <input
                    value={sNombre}
                    onChange={(ev) => (setSNombre(ev.target.value), toca('nombre'))}
                    placeholder="Cuentas en dólares de la familia"
                  />
                  <Errores campo="nombre" />
                </label>
                <label className="ep-campo ep-campo-s">
                  <span>Moneda base</span>
                  <select
                    value={sMoneda}
                    onChange={(ev) => setSMoneda(ev.target.value as 'CLP' | 'USD')}
                  >
                    <option value="CLP">CLP</option>
                    <option value="USD">USD</option>
                  </select>
                </label>
              </div>
              <fieldset className="ep-checks">
                <legend>Miembros (un libro que entra por dos caminos se cuenta una vez)</legend>
                {['Cuentas', 'Libros', 'Portafolios', 'De otras relaciones'].map((gr) => {
                  const xs = candidatos.filter((c) => c.grupo === gr)
                  return xs.length ? (
                    <div key={gr} className="ep-checks-g">
                      <span className="ep-kick">{gr}</span>
                      {xs.map((c) => (
                        <label key={c.k} className="ep-check">
                          <input
                            type="checkbox"
                            checked={sMiembros.includes(c.k)}
                            onChange={(ev) => (
                              setSMiembros(
                                ev.target.checked
                                  ? [...sMiembros, c.k]
                                  : sMiembros.filter((x) => x !== c.k),
                              ),
                              toca('miembros')
                            )}
                          />
                          <span>{c.nombre}</span>
                        </label>
                      ))}
                    </div>
                  ) : null
                })}
                <Errores campo="miembros" />
              </fieldset>
            </>
          ) : null}

          <div className="ep-grid ep-vig">
            <label className="ep-campo ep-campo-s">
              <span>Vigente desde</span>
              <input
                type="date"
                value={desde}
                min={corte}
                onChange={(ev) => (setDesde(ev.target.value), toca('desde'))}
              />
              <Errores campo="desde" />
            </label>
            <label className="ep-campo">
              <span>Evidencia</span>
              <input
                value={evidencia}
                onChange={(ev) => (setEvidencia(ev.target.value), toca('evidencia'))}
                placeholder="Escritura, contrato, pacto o instrucción firmada"
              />
              <Errores campo="evidencia" />
            </label>
          </div>

          {efecto ? (
            <Efecto
              ef={efecto}
              cuenta={(id) => `la cuenta ${d.cuentas.find((x) => x.id === id)?.referencia ?? id}`}
            />
          ) : (
            <p className="ep-nota">
              {problemas.length
                ? 'Completa los campos para ver el efecto en las cifras antes de guardar.'
                : ''}
            </p>
          )}
        </div>
        <div className="ep-df">
          <span className="ep-nota">
            {intento && problemas.length
              ? `Revisa ${problemas.length === 1 ? 'un campo' : `${problemas.length} campos`}.`
              : `Rige desde el ${desde ? fechaTxt(desde) : '—'}`}
          </span>
          <button type="button" className="btn btn-secondary ep-btn" onClick={cerrar}>
            Cancelar
          </button>
          <button type="button" className="btn btn-primary ep-btn" onClick={confirmar}>
            Guardar cambio
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function nombreMiembro(e: EstructuraFirma, d: FirmaEstructura['datos'], k: string): string {
  const [tipo, ...resto] = k.split(':')
  const id = resto.join(':')
  if (tipo === 'cuenta') return `Cuenta ${d.cuentas.find((x) => x.id === id)?.referencia ?? id}`
  if (tipo === 'libro') {
    const b = e.investmentBooks.find((x) => x.id === id)
    return b
      ? `${b.nombre} · ${d.cuentas.find((x) => x.id === b.cuentaId)?.referencia ?? b.cuentaId}`
      : id
  }
  return e.managedPortfolios.find((x) => x.id === id)?.nombre ?? id
}
