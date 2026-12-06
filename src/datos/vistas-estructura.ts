// Posiciones por estructura (ADR-058 · ADR-025 D3/D7/D8 y enmienda de titularidad): lo que pintan /cliente/posiciones y
// /bpo/posiciones arriba de la tabla por instrumento. Selectores puros con los textos ya formateados (es-CL, «MM CLP»);
// las cifras salen de src/datos/estructura.ts (decimal.js) y de las posiciones de la firma. Nada se calcula en el JSX.
//
//   MODOS / opcionesSujeto       «Ver por» y sus sujetos (familia, parte, portafolio, cuenta, libro, perímetro)
//   vistaDe                      la Vista del SDD del sujeto elegido
//   mapaFamilia                  el bosque: partes → sociedades (con %) → cuentas → libros, con 100 % y efectivo
//   tablaVista                   líneas de la vista con sus posiciones (100 % y efectiva) y el detalle de cada una
//   bosqueFirmas                 BPO con «Todos los clientes»: una fila por firma y sus relaciones
import { Decimal } from '@/varenne/decimal'
import { fecha as fechaTxt, millones, monto, numero, precio as precioTxt } from '@/varenne/formato'
import type { ClaseRaiz, DatosApex, MonedaBase, Posicion } from '@/varenne/tipos'
import type { EstructuraFirma, Party } from './estructura-tipos'
import {
  corteDe,
  grupoDeFamilia,
  librosDeCuenta,
  miembrosVigentes,
  parte,
  participacionGrupo,
  titulares,
  vigente,
  vistaCuenta,
  vistaFamiliaConsolidada,
  vistaLibro,
  vistaParteBruta,
  vistaParteLookThrough,
  vistaPortafolio,
  vistaScope,
  type Vista,
} from './estructura'

type Dec = InstanceType<typeof Decimal>
const D = (x: Dec | string | number): Dec => new Decimal(x)

export type Modo = 'familia' | 'parte_bruta' | 'parte_lt' | 'portafolio' | 'cuenta' | 'libro' | 'perimetro'

export const MODOS: { id: Modo; nombre: string; ayuda: string }[] = [
  { id: 'familia', nombre: 'Familia consolidada', ayuda: 'Todas sus personas y sociedades, con look-through y sin doble conteo.' },
  { id: 'parte_lt', nombre: 'Parte con look-through', ayuda: 'Una persona o entidad con su participación efectiva en lo que posee.' },
  { id: 'parte_bruta', nombre: 'Parte al 100 %', ayuda: 'Las cuentas de las que es titular directa, enteras.' },
  { id: 'portafolio', nombre: 'Portafolio gestionado', ayuda: 'Sus libros, que pueden venir de varias cuentas y custodios.' },
  { id: 'cuenta', nombre: 'Cuenta de custodia', ayuda: 'La cuenta al 100 %, una línea por libro.' },
  { id: 'libro', nombre: 'Libro de inversión', ayuda: 'La unidad mínima: una cuenta y una asignación gestionada.' },
  { id: 'perimetro', nombre: 'Perímetro guardado', ayuda: 'Una agrupación guardada por la firma (ReportingScope).' },
]

/** Modos que aplican al modelo de la firma: un wealth manager no tiene grafo (ADR-025 D8). */
export const modosDe = (e: EstructuraFirma) => (e.modelo === 'wealth_manager' ? MODOS.filter((m) => m.id !== 'parte_lt').map((m) => (m.id === 'familia' ? { ...m, nombre: 'Cliente consolidado', ayuda: 'El cliente con todas sus cuentas.' } : m)) : MODOS)

const CLASE: Record<ClaseRaiz, string> = { renta_fija: 'Renta fija', renta_variable: 'Renta variable', alternativos: 'Alternativos', caja: 'Caja', multiactivo: 'Multiactivo', derivados: 'Derivados', otros: 'Otros' }
const TIPO_PARTE: Record<Party['tipo'], string> = { persona: 'Persona', sociedad: 'Sociedad', fundacion: 'Fundación', fideicomiso: 'Fideicomiso', vehiculo: 'Vehículo' }
const CAT: Record<string, string> = { OK: 'Precio al día', SIN_PRECIO: 'Sin precio', INCOHERENTE: 'Precio incoherente', DESFASADO: 'Precio desfasado', ARRASTRADO: 'Precio arrastrado', SIN_TESTIGO: 'Precio sin testigo' }

export const pctTxt = (s: string, dp = 2) => {
  const x = D(s)
  return `${numero(x.toFixed(x.isInteger() ? 0 : dp), x.isInteger() ? 0 : dp)} %`
}
const mm = (v: string, m: MonedaBase) => millones(v, m)
const nombreParte = (e: EstructuraFirma, id: string) => parte(e, id)?.nombre ?? id
const refCuenta = (d: DatosApex, id: string) => d.cuentas.find((c) => c.id === id)?.referencia ?? id
const custodio = (d: DatosApex, id: string) => d.custodios.find((c) => c.id === id)?.nombre ?? id

export interface Opcion {
  id: string
  nombre: string
  sub?: string
}

// ───────────────────────── alcance de una relación ─────────────────────────

export interface AlcanceGrupo {
  grupoId: string
  personas: string[]
  entidades: string[]
  cuentas: string[]
}

/** Partes, entidades y cuentas que entran al mapa de una relación (miembros, lo que poseen hacia abajo y sus dueños). */
export function alcanceGrupo(e: EstructuraFirma, d: DatosApex, grupoId: string, fecha = corteDe(d)): AlcanceGrupo {
  const g = e.clientGroups.find((x) => x.id === grupoId)
  const partes = new Set(miembrosVigentes(e, grupoId, fecha).map((m) => m.partyId))
  // hacia abajo: lo que poseen los miembros
  let cambio = true
  while (cambio) {
    cambio = false
    for (const o of e.ownership)
      if (vigente(o, fecha) && partes.has(o.ownerPartyId) && !partes.has(o.ownedPartyId)) {
        partes.add(o.ownedPartyId)
        cambio = true
      }
  }
  // dueños directos de las entidades (aunque sean de otra relación: vehículo compartido)
  for (const o of e.ownership) if (vigente(o, fecha) && partes.has(o.ownedPartyId)) partes.add(o.ownerPartyId)
  // cuentas: las de la relación y las que le tocan por titularidad o propiedad (participación efectiva > 0)
  const cuentas = new Set<string>(vistaFamiliaConsolidada(e, d, grupoId, fecha).lineas.map((l) => l.cuentaId))
  if (g) for (const c of e.custodyAccounts) if (c.familiaId === g.familiaId) cuentas.add(c.id)
  const orden = e.parties.map((p) => p.id)
  const ps = [...partes].sort((a, b) => orden.indexOf(a) - orden.indexOf(b))
  return {
    grupoId,
    personas: ps.filter((p) => parte(e, p)?.tipo === 'persona'),
    entidades: ps.filter((p) => parte(e, p)?.tipo !== 'persona'),
    cuentas: e.custodyAccounts.map((c) => c.id).filter((c) => cuentas.has(c)),
  }
}

// ───────────────────────── sujetos ─────────────────────────

export function opcionesSujeto(e: EstructuraFirma, d: DatosApex, modo: Modo, grupoId: string, fecha = corteDe(d)): Opcion[] {
  const a = alcanceGrupo(e, d, grupoId, fecha)
  const g = e.clientGroups.find((x) => x.id === grupoId)
  switch (modo) {
    case 'familia':
      return e.clientGroups.map((x) => ({ id: x.id, nombre: x.nombre }))
    case 'parte_bruta':
    case 'parte_lt':
      return [...a.personas, ...a.entidades].map((p) => ({ id: p, nombre: nombreParte(e, p), sub: TIPO_PARTE[parte(e, p)?.tipo ?? 'persona'] }))
    case 'portafolio':
      return e.managedPortfolios.filter((m) => m.familiaId === g?.familiaId).map((m) => ({ id: m.id, nombre: m.nombre, sub: m.monedaBase }))
    case 'cuenta':
      return a.cuentas.map((c) => ({ id: c, nombre: `Cuenta ${refCuenta(d, c)}`, sub: custodio(d, d.cuentas.find((x) => x.id === c)?.custodioId ?? '') }))
    case 'libro':
      return a.cuentas.flatMap((c) => librosDeCuenta(e, c, fecha).map((b) => ({ id: b.id, nombre: `${b.nombre} · ${refCuenta(d, c)}` })))
    case 'perimetro':
      return e.reportingScopes.map((s) => ({ id: s.id, nombre: s.nombre }))
  }
}

/** La vista del SDD para el sujeto; null si el sujeto ya no existe (p. ej. se deshizo el cambio que lo creó). */
export function vistaDe(e: EstructuraFirma, d: DatosApex, modo: Modo, sujetoId: string, fecha = corteDe(d)): Vista | null {
  try {
    switch (modo) {
      case 'familia':
        return vistaFamiliaConsolidada(e, d, sujetoId, fecha)
      case 'parte_bruta':
        return parte(e, sujetoId) ? vistaParteBruta(e, d, sujetoId, fecha) : null
      case 'parte_lt':
        return parte(e, sujetoId) ? vistaParteLookThrough(e, d, sujetoId, fecha) : null
      case 'portafolio':
        return vistaPortafolio(e, d, sujetoId, fecha)
      case 'cuenta':
        return e.custodyAccounts.some((c) => c.id === sujetoId) ? vistaCuenta(e, d, sujetoId, fecha) : null
      case 'libro': {
        const b = e.investmentBooks.find((x) => x.id === sujetoId && vigente(x, fecha))
        return b ? vistaLibro(e, d, b.id, fecha) : null
      }
      case 'perimetro':
        return vistaScope(e, d, sujetoId, fecha)
    }
  } catch {
    return null
  }
}

/** Relación (grupo) desde la que se mira un sujeto, para el mapa. */
export function grupoDeSujeto(e: EstructuraFirma, modo: Modo, sujetoId: string): string | null {
  const porFamilia = (f: string | undefined) => (f ? (grupoDeFamilia(e, f)?.id ?? null) : null)
  switch (modo) {
    case 'familia':
      return sujetoId
    case 'parte_bruta':
    case 'parte_lt':
      return e.clientGroups.find((g) => g.miembros.some((m) => m.partyId === sujetoId))?.id ?? porFamilia(e.custodyAccounts.find((c) => e.accountHolders.some((h) => h.cuentaId === c.id && h.partyId === sujetoId))?.familiaId)
    case 'portafolio':
      return porFamilia(e.managedPortfolios.find((m) => m.id === sujetoId)?.familiaId)
    case 'cuenta':
      return porFamilia(e.custodyAccounts.find((c) => c.id === sujetoId)?.familiaId)
    case 'libro': {
      const b = e.investmentBooks.find((x) => x.id === sujetoId)
      return porFamilia(e.custodyAccounts.find((c) => c.id === b?.cuentaId)?.familiaId)
    }
    case 'perimetro': {
      const m = e.reportingScopes.find((s) => s.id === sujetoId)?.miembros[0]
      if (!m) return null
      if (m.tipo === 'grupo') return m.id
      if (m.tipo === 'parte') return grupoDeSujeto(e, 'parte_lt', m.id)
      if (m.tipo === 'portafolio') return grupoDeSujeto(e, 'portafolio', m.id)
      if (m.tipo === 'libro') return grupoDeSujeto(e, 'libro', m.id)
      return grupoDeSujeto(e, 'cuenta', m.id)
    }
  }
}

// ───────────────────────── cifras ─────────────────────────

export interface CifraTxt {
  moneda: MonedaBase
  bruto: string
  efectivo: string
}
/** «1.234,5 MM CLP» por moneda (CLP y USD no se suman). */
export const cifrasDe = (v: Vista): CifraTxt[] => v.monedas.map((m) => ({ moneda: m, bruto: mm(v.totales[m]?.bruto ?? '0', m), efectivo: mm(v.totales[m]?.efectivo ?? '0', m) }))

/** «Falta confirmar quién es dueño de 20 puntos de la cuenta •••• 1005» (enmienda de titularidad, D3). */
export function textoFaltantes(d: DatosApex, faltantes: readonly { cuentaId: string; puntos: string }[]): string | null {
  if (!faltantes.length) return null
  const partes = faltantes.map((f) => `${numero(f.puntos, D(f.puntos).isInteger() ? 0 : 2)} ${D(f.puntos).eq(1) ? 'punto' : 'puntos'} de la cuenta ${refCuenta(d, f.cuentaId)}`)
  return `Falta confirmar quién es dueño de ${partes.join(' y ')}`
}

// ───────────────────────── mapa (bosque) ─────────────────────────

export interface NodoMapa {
  id: string
  tipo: 'persona' | 'entidad' | 'cuenta' | 'libro'
  nombre: string
  sub: string
  /** Relaciones con % («60 % de Altamira Holding»), titulares, portafolio… */
  enlaces: string[]
  bruto: string | null
  efectivo: string | null
  faltante: string | null
  vigencia: string
  evidencia: string
  /** Modo y sujeto que abre al hacer clic. */
  abre: { modo: Modo; sujetoId: string }
  /** Cuenta del libro (para sangrar libros bajo su cuenta). */
  cuentaId?: string
}

export interface MapaFamilia {
  titulo: string
  conGrafo: boolean
  columnas: { id: 'personas' | 'entidades' | 'cuentas' | 'libros'; titulo: string; nodos: NodoMapa[] }[]
  total: CifraTxt[]
  faltante: string | null
  cuentas: number
  libros: number
}

const doble = (xs: CifraTxt[], k: 'bruto' | 'efectivo') => (xs.length ? xs.map((x) => x[k]).join(' · ') : null)

export function mapaFamilia(e: EstructuraFirma, d: DatosApex, grupoId: string, fecha = corteDe(d)): MapaFamilia {
  const g = e.clientGroups.find((x) => x.id === grupoId)
  const a = alcanceGrupo(e, d, grupoId, fecha)
  const fam = vistaFamiliaConsolidada(e, d, grupoId, fecha)
  const miembros = new Map(miembrosVigentes(e, grupoId, fecha).map((m) => [m.partyId, m]))
  const ownVig = e.ownership.filter((o) => vigente(o, fecha))
  const nodoParte = (id: string): NodoMapa => {
    const p = parte(e, id)
    const m = miembros.get(id)
    const posee = ownVig.filter((o) => o.ownerPartyId === id).map((o) => `${pctTxt(o.pct)} de ${nombreParte(e, o.ownedPartyId)}`)
    const duenos = ownVig.filter((o) => o.ownedPartyId === id)
    const sumaD = duenos.reduce((s, o) => s.plus(o.pct), D(0))
    const enlaces = p?.tipo === 'persona' ? posee : [...(duenos.length ? [`Dueños: ${duenos.map((o) => `${nombreParte(e, o.ownerPartyId)} ${pctTxt(o.pct)}`).join(' · ')}`] : ['Sin dueños declarados: cuenta al 100 %']), ...(duenos.length && sumaD.lt(100) ? [`${pctTxt(D(100).minus(sumaD).toString())} de terceros fuera de la relación`] : []), ...posee]
    const bruta = cifrasDe(vistaParteBruta(e, d, id, fecha))
    const lt = e.modelo === 'wealth_manager' ? bruta : cifrasDe(vistaParteLookThrough(e, d, id, fecha))
    const otraRel = !m && p?.tipo === 'persona' ? ' · de otra relación' : ''
    const ev = m?.evidencia ?? duenos[0]?.evidencia ?? ''
    const desde = m?.validFrom ?? duenos[0]?.validFrom ?? null
    return {
      id,
      tipo: p?.tipo === 'persona' ? 'persona' : 'entidad',
      nombre: nombreParte(e, id),
      sub: `${TIPO_PARTE[p?.tipo ?? 'persona']}${m ? ` · ${m.rol === 'titular' ? 'titular de la relación' : m.rol === 'vehiculo' ? 'vehículo de la relación' : 'miembro'}` : otraRel} · ${p?.pais ?? ''}`,
      enlaces,
      bruto: doble(bruta, 'bruto'),
      efectivo: doble(lt, 'efectivo'),
      faltante: null,
      vigencia: desde ? `Vigente desde ${fechaTxt(desde)}` : '',
      evidencia: ev,
      abre: { modo: p?.tipo === 'persona' && e.modelo !== 'wealth_manager' ? 'parte_lt' : 'parte_bruta', sujetoId: id },
    }
  }
  const lineaFam = new Map(fam.lineas.map((l) => [l.cuentaId, l]))
  const nodoCuenta = (id: string): NodoMapa => {
    const c = d.cuentas.find((x) => x.id === id)
    const v = vistaCuenta(e, d, id, fecha)
    const m = v.monedas[0] ?? 'CLP'
    const lf = lineaFam.get(id)
    const tit = titulares(e, id, fecha)
    const falt = v.faltantes[0]?.puntos ?? null
    return {
      id,
      tipo: 'cuenta',
      nombre: `Cuenta ${c?.referencia ?? id}`,
      sub: `${custodio(d, c?.custodioId ?? '')} · ${m}`,
      enlaces: [tit.length ? `Titulares: ${tit.map((h) => `${nombreParte(e, h.partyId)} ${pctTxt(h.pct)}`).join(' · ')}` : 'Sin titulares declarados'],
      bruto: mm(v.totales[m]?.bruto ?? '0', m),
      efectivo: lf ? `${mm(lf.efectivo, m)} · ${pctTxt(lf.participacion)}` : `${mm('0', m)} · 0 %`,
      faltante: falt ? `Faltan ${numero(falt, D(falt).isInteger() ? 0 : 2)} puntos` : null,
      vigencia: tit[0] ? `Vigente desde ${fechaTxt(tit.reduce((a, h) => (h.validFrom > a ? h.validFrom : a), tit[0].validFrom))}` : '',
      evidencia: tit[0]?.evidencia ?? '',
      abre: { modo: 'cuenta', sujetoId: id },
    }
  }
  const libros: NodoMapa[] = a.cuentas.flatMap((cid) =>
    librosDeCuenta(e, cid, fecha).map((b) => {
      const v = vistaLibro(e, d, b.id, fecha)
      const m = v.monedas[0] ?? 'CLP'
      const lf = lineaFam.get(cid)
      const ef = lf ? D(v.totales[m]?.bruto ?? '0').times(lf.participacion).div(100) : D(0)
      const mp = b.managedPortfolioId ? e.managedPortfolios.find((x) => x.id === b.managedPortfolioId) : null
      return {
        id: b.id,
        tipo: 'libro' as const,
        nombre: b.nombre,
        sub: `Cuenta ${refCuenta(d, cid)} · ${b.posicionIds.length} ${b.posicionIds.length === 1 ? 'posición' : 'posiciones'}`,
        enlaces: [mp ? `→ ${mp.nombre}` : '→ Sin portafolio gestionado'],
        bruto: mm(v.totales[m]?.bruto ?? '0', m),
        efectivo: mm(ef.toString(), m),
        faltante: null,
        vigencia: `Vigente desde ${fechaTxt(b.validFrom)}`,
        evidencia: b.evidencia,
        abre: { modo: 'libro', sujetoId: b.id },
        cuentaId: cid,
      }
    }),
  )
  const conGrafo = e.modelo !== 'wealth_manager' && a.entidades.length > 0
  const columnas: MapaFamilia['columnas'] = [
    { id: 'personas', titulo: e.modelo === 'wealth_manager' ? 'Cliente' : 'Personas', nodos: a.personas.map(nodoParte) },
    ...(conGrafo ? [{ id: 'entidades' as const, titulo: 'Sociedades y vehículos', nodos: a.entidades.map(nodoParte) }] : []),
    { id: 'cuentas', titulo: 'Cuentas de custodia', nodos: a.cuentas.map(nodoCuenta) },
    { id: 'libros', titulo: 'Libros → portafolio', nodos: libros },
  ]
  return { titulo: g?.nombre ?? grupoId, conGrafo, columnas, total: cifrasDe(fam), faltante: textoFaltantes(d, fam.faltantes), cuentas: a.cuentas.length, libros: libros.length }
}

// ───────────────────────── tabla de la vista ─────────────────────────

export interface FilaPosicion {
  id: string
  nombre: string
  sub: string
  clase: string
  cantidad: string
  bruto: string
  efectivo: string
  peso: string
  detalle: { l: string; v: string }[]
}
export interface FilaVista {
  clave: string
  nombre: string
  sub: string
  titulares: string
  participacion: string
  bruto: string
  efectivo: string
  faltante: string | null
  vigencia: string
  evidencia: string
  posiciones: FilaPosicion[]
}
export interface TablaVista {
  titulo: string
  fecha: string
  lookThrough: boolean
  filas: FilaVista[]
  totales: CifraTxt[]
  faltante: string | null
  nPosiciones: number
}

export function tablaVista(e: EstructuraFirma, d: DatosApex, v: Vista): TablaVista {
  const posPorId = new Map(d.posiciones.map((p) => [p.id, p]))
  const instr = new Map(d.instrumentos.map((i) => [i.id, i]))
  let n = 0
  const filas = v.lineas.map((l): FilaVista => {
    const libro = l.libroId ? e.investmentBooks.find((b) => b.id === l.libroId) : null
    const ps: Posicion[] = libro ? libro.posicionIds.map((id) => posPorId.get(id)).filter((p): p is Posicion => !!p) : d.posiciones.filter((p) => p.cuentaId === l.cuentaId)
    const total = ps.reduce((a, p) => a.plus(p.valor), D(0))
    const f = D(l.participacion).div(100)
    const dp = l.moneda === 'CLP' ? 0 : 2
    n += ps.length
    const mp = libro?.managedPortfolioId ? e.managedPortfolios.find((x) => x.id === libro.managedPortfolioId)?.nombre : null
    const tit = titulares(e, l.cuentaId, v.fecha)
    return {
      clave: `${l.cuentaId}|${l.libroId ?? ''}`,
      nombre: libro ? `${libro.nombre} · ${refCuenta(d, l.cuentaId)}` : `Cuenta ${refCuenta(d, l.cuentaId)}`,
      sub: `${custodio(d, l.custodioId)} · ${l.moneda}${mp ? ` · ${mp}` : ''}`,
      titulares: l.titulares.length ? l.titulares.map((t) => `${nombreParte(e, t.partyId)} ${pctTxt(t.pct)}`).join(' · ') : 'Sin titulares declarados',
      participacion: pctTxt(l.participacion),
      bruto: mm(l.bruto, l.moneda),
      efectivo: mm(l.efectivo, l.moneda),
      faltante: l.faltante ? `Faltan ${numero(l.faltante, D(l.faltante).isInteger() ? 0 : 2)} puntos` : null,
      vigencia: libro ? `Libro vigente desde ${fechaTxt(libro.validFrom)}` : tit[0] ? `Titularidad vigente desde ${fechaTxt(tit[0].validFrom)}` : '',
      evidencia: [libro?.evidencia, tit[0]?.evidencia].filter(Boolean).join(' · '),
      posiciones: [...ps]
        .sort((a, b) => D(b.valor).cmp(a.valor))
        .map((p) => {
          const i = instr.get(p.instrumentoId)
          return {
            id: p.id,
            nombre: i?.nombre ?? p.instrumentoId,
            sub: [i?.isin ?? i?.nemotecnico, custodio(d, p.custodioId)].filter(Boolean).join(' · '),
            clase: CLASE[p.clase],
            cantidad: numero(p.cantidad, i?.decimalesCantidad ?? 0),
            bruto: monto(p.valor, p.monedaBase),
            efectivo: monto(D(p.valor).times(f).toFixed(dp), p.monedaBase),
            peso: total.isZero() ? '0 %' : pctTxt(D(p.valor).div(total).times(100).toFixed(1), 1),
            detalle: [
              { l: 'Precio', v: `${precioTxt(p.precio, p.monedaInstrumento)} al ${fechaTxt(p.fechaPrecio)}` },
              { l: 'Estado del precio', v: CAT[p.categoriaPrecio] ?? p.categoriaPrecio },
              { l: 'Costo', v: `${monto(p.costo, p.monedaBase)} ${p.monedaBase}` },
              { l: 'No realizado', v: `${monto(p.noRealizado, p.monedaBase)} ${p.monedaBase}` },
              { l: 'Participación aplicada', v: `${pctTxt(l.participacion)} → ${monto(D(p.valor).times(f).toFixed(dp), p.monedaBase)} ${p.monedaBase}` },
              { l: 'Conversión', v: p.fxRateId ? `Tipo de cambio ${p.fxRateId}` : 'Sin conversión de moneda' },
              { l: 'Evidencia', v: `Cartola de ${custodio(d, p.custodioId)} al ${fechaTxt(corteDe(d))}` },
            ],
          }
        }),
    }
  })
  return { titulo: v.titulo, fecha: fechaTxt(v.fecha), lookThrough: v.lookThrough, filas, totales: cifrasDe(v), faltante: textoFaltantes(d, v.faltantes), nPosiciones: n }
}

// ───────────────────────── bosque de firmas (BPO) ─────────────────────────

export interface FilaFirma {
  id: string
  nombre: string
  modelo: string
  relaciones: string
  cuentas: number
  totales: CifraTxt[]
  faltante: string | null
}

/** Una fila por firma: Σ cuentas al 100 % y Σ efectivo declarado (bruto × titulares), por moneda, con decimal.js. */
export function filaFirma(id: string, nombre: string, e: EstructuraFirma, d: DatosApex): FilaFirma {
  const fecha = corteDe(d)
  const acc: Record<MonedaBase, { b: Dec; f: Dec }> = { CLP: { b: D(0), f: D(0) }, USD: { b: D(0), f: D(0) } }
  for (const c of e.custodyAccounts) {
    const v = vistaCuenta(e, d, c.id, fecha)
    for (const m of v.monedas) {
      const b = D(v.totales[m]?.bruto ?? '0')
      const s = titulares(e, c.id, fecha).reduce((a, h) => a.plus(h.pct), D(0))
      acc[m].b = acc[m].b.plus(b)
      acc[m].f = acc[m].f.plus(b.times(s).div(100))
    }
  }
  const faltantes = e.custodyAccounts
    .map((c) => ({ cuentaId: c.id, puntos: D(100).minus(titulares(e, c.id, fecha).reduce((a, h) => a.plus(h.pct), D(0))).toString() }))
    .filter((x) => D(x.puntos).gt(0))
  return {
    id,
    nombre,
    modelo: e.modelo === 'wealth_manager' ? 'Wealth manager · sin grafo' : 'Family office',
    relaciones: `${e.clientGroups.length} ${e.modelo === 'wealth_manager' ? 'clientes' : 'familias'}`,
    cuentas: e.custodyAccounts.length,
    totales: (['CLP', 'USD'] as const).filter((m) => !acc[m].b.isZero()).map((m) => ({ moneda: m, bruto: mm(acc[m].b.toFixed(m === 'CLP' ? 0 : 2), m), efectivo: mm(acc[m].f.toFixed(m === 'CLP' ? 0 : 2), m) })),
    faltante: textoFaltantes(d, faltantes),
  }
}

/** Relaciones de una firma con su consolidado (100 % y efectivo). */
export function filasRelaciones(e: EstructuraFirma, d: DatosApex): { id: string; nombre: string; totales: CifraTxt[]; faltante: boolean; cuentas: number }[] {
  return e.clientGroups.map((g) => {
    const v = vistaFamiliaConsolidada(e, d, g.id)
    return { id: g.id, nombre: g.nombre, totales: cifrasDe(v), faltante: v.faltantes.length > 0, cuentas: v.lineas.length }
  })
}

/** Participación de la relación en una parte (para mostrar «la familia tiene 85 % de…»). */
export const participacionRelacion = (e: EstructuraFirma, grupoId: string, partyId: string, fecha: string) => pctTxt(participacionGrupo(e, grupoId, partyId, fecha).times(100).toFixed(4))
