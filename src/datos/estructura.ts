// Selectores puros de estructura (ADR-025 D3 · ADR-058 D5): las vistas que se pueden pedir sobre una firma, con su
// valor bruto (100 % de lo que entra al perímetro) y su valor efectivo (aplicando titularidad y propiedad vigentes a
// la fecha). Reciben la estructura y el DatosApex de la firma; no guardan estado.
//
//   vistaCuenta · vistaLibro · vistaPortafolio · vistaParteBruta · vistaParteLookThrough · vistaFamiliaConsolidada ·
//   vistaGrupo (ad hoc) · vistaScope (un ReportingScope guardado)
//
// Reglas:
// - Valuation es aditiva dentro de una moneda: los totales van por moneda base (CLP y USD separados, sin convertir).
// - Look-through: la participación de una parte en otra es la suma, sobre cada camino del grafo, del producto de los
//   % vigentes a la fecha. El grafo debe ser acíclico (si no, se lanza un error).
// - Familia consolidada sin doble conteo: cada cuenta aparece una vez, ponderada por la participación efectiva del
//   grupo en sus titulares (persona miembro = 100 %; entidad = Σ % de sus dueños × participación del grupo en ellos;
//   entidad miembro sin dueños declarados, como una fundación = 100 %).
// - Titularidad incompleta (enmienda de ADR-025): si los titulares de una cuenta suman menos de 100, el efectivo no
//   incluye la parte sin declarar y la vista devuelve los puntos faltantes por cuenta para mostrarlos junto al total.
// Importes con decimal.js (string decimal); participación en % con 4 decimales.
import { Decimal } from '@/varenne/decimal'
import type { DatosApex, MonedaBase, Posicion } from '@/varenne/tipos'
import type { AccountHolder, EstructuraFirma, InvestmentBook, Party, ReportingScope, Vigencia } from './estructura-tipos'

type Dec = InstanceType<typeof Decimal>
const D = (x: Dec | string | number): Dec => new Decimal(x)
const CERO = D(0)
const dpDe = (m: MonedaBase) => (m === 'CLP' ? 0 : 2)
const dinero = (x: Dec, m: MonedaBase) => x.toDecimalPlaces(dpDe(m), Decimal.ROUND_HALF_UP).toFixed(dpDe(m))
const pctTxt = (fraccion: Dec) => fraccion.times(100).toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4)

export type TipoVista = 'cuenta' | 'libro' | 'portafolio' | 'parte_bruta' | 'parte_look_through' | 'familia_consolidada' | 'grupo'

export interface LineaVista {
  cuentaId: string
  /** Libro de inversión cuando la línea es un libro (vistas de libro y portafolio); null si es la cuenta entera. */
  libroId: string | null
  carteraId: string
  custodioId: string
  moneda: MonedaBase
  /** 100 % de la cuenta o del libro. */
  bruto: string
  /** Participación efectiva del sujeto de la vista, en % (4 decimales). */
  participacion: string
  efectivo: string
  /** Titulares vigentes de la cuenta. */
  titulares: { partyId: string; pct: string }[]
  /** Puntos de titularidad sin declarar (100 − suma de titulares), o null si la cuenta suma 100. */
  faltante: string | null
}

export interface Vista {
  tipo: TipoVista
  titulo: string
  fecha: string
  lookThrough: boolean
  lineas: LineaVista[]
  monedas: MonedaBase[]
  totales: Partial<Record<MonedaBase, { bruto: string; efectivo: string; lineas: number }>>
  /** Cuentas con titularidad incompleta que entran a la vista (mostrar junto al total). */
  faltantes: { cuentaId: string; puntos: string }[]
}

// ───────────────────────── vigencia y búsquedas ─────────────────────────

export const vigente = (x: Vigencia, fecha: string): boolean => x.validFrom <= fecha && (x.validTo === null || fecha < x.validTo)
export const corteDe = (d: DatosApex): string => d.firma.corte

export const parte = (e: EstructuraFirma, id: string): Party | undefined => e.parties.find((p) => p.id === id)
export const grupoDeFamilia = (e: EstructuraFirma, familiaId: string) => e.clientGroups.find((g) => g.familiaId === familiaId)
export const librosDeCuenta = (e: EstructuraFirma, cuentaId: string, fecha: string): InvestmentBook[] => e.investmentBooks.filter((b) => b.cuentaId === cuentaId && vigente(b, fecha))
export const librosDePortafolio = (e: EstructuraFirma, mpId: string, fecha: string): InvestmentBook[] => e.investmentBooks.filter((b) => b.managedPortfolioId === mpId && vigente(b, fecha))
export const titulares = (e: EstructuraFirma, cuentaId: string, fecha: string): AccountHolder[] => e.accountHolders.filter((h) => h.cuentaId === cuentaId && vigente(h, fecha))
export const cuentasDeTitular = (e: EstructuraFirma, partyId: string, fecha: string): string[] => [...new Set(e.accountHolders.filter((h) => h.partyId === partyId && vigente(h, fecha)).map((h) => h.cuentaId))]
export const miembrosVigentes = (e: EstructuraFirma, grupoId: string, fecha: string) => e.clientGroups.find((g) => g.id === grupoId)?.miembros.filter((m) => vigente(m, fecha)) ?? []

/** Suma de % de titulares vigentes de una cuenta (string decimal). */
export const sumaTitulares = (e: EstructuraFirma, cuentaId: string, fecha: string): string => titulares(e, cuentaId, fecha).reduce((a, h) => a.plus(h.pct), CERO).toString()

/** Puntos sin declarar de una cuenta (100 − suma), o null si suma 100. */
export function faltanteTitularidad(e: EstructuraFirma, cuentaId: string, fecha: string): string | null {
  const f = D(100).minus(sumaTitulares(e, cuentaId, fecha))
  return f.isZero() ? null : f.toString()
}

// ───────────────────────── valor ─────────────────────────

const posicionesPorId = new WeakMap<DatosApex, Map<string, Posicion>>()
function posicion(d: DatosApex, id: string): Posicion | undefined {
  let m = posicionesPorId.get(d)
  if (!m) {
    m = new Map(d.posiciones.map((p) => [p.id, p]))
    posicionesPorId.set(d, m)
  }
  return m.get(id)
}
const sumaPos = (ps: readonly Posicion[]): Dec => ps.reduce((a, p) => a.plus(p.valor), CERO)

/** Valor de mercado de una cuenta al corte, en la moneda base de su cartera. */
export function valorCuenta(d: DatosApex, cuentaId: string): { moneda: MonedaBase; valor: string } {
  const ps = d.posiciones.filter((p) => p.cuentaId === cuentaId)
  const cuenta = d.cuentas.find((c) => c.id === cuentaId)
  const moneda = ps[0]?.monedaBase ?? d.carteras.find((c) => c.id === cuenta?.carteraId)?.monedaBase ?? 'CLP'
  return { moneda, valor: dinero(sumaPos(ps), moneda) }
}

/** Valor de un libro: suma de las posiciones asignadas. */
export function valorLibro(d: DatosApex, libro: InvestmentBook): { moneda: MonedaBase; valor: string } {
  const ps = libro.posicionIds.map((id) => posicion(d, id)).filter((p): p is Posicion => p !== undefined)
  const moneda = ps[0]?.monedaBase ?? valorCuenta(d, libro.cuentaId).moneda
  return { moneda, valor: dinero(sumaPos(ps), moneda) }
}

// ───────────────────────── propiedad (look-through) ─────────────────────────

/** Lanza si el grafo de propiedad vigente a la fecha tiene un ciclo. */
export function verificarAciclico(e: EstructuraFirma, fecha: string): void {
  const hijos = new Map<string, string[]>()
  for (const o of e.ownership.filter((x) => vigente(x, fecha))) hijos.set(o.ownerPartyId, [...(hijos.get(o.ownerPartyId) ?? []), o.ownedPartyId])
  const estado = new Map<string, 1 | 2>()
  const visitar = (n: string, camino: string[]) => {
    if (estado.get(n) === 2) return
    if (estado.get(n) === 1) throw new Error(`Ciclo de propiedad: ${[...camino, n].join(' → ')}`)
    estado.set(n, 1)
    for (const h of hijos.get(n) ?? []) visitar(h, [...camino, n])
    estado.set(n, 2)
  }
  for (const n of hijos.keys()) visitar(n, [])
}

/**
 * Participación efectiva (fracción 0–1) de `sujeto` en `objetivo` a la fecha: 1 si son la misma parte; si no, la suma
 * sobre cada dueño directo del objetivo de pct × participación del sujeto en ese dueño (producto a lo largo de la cadena).
 */
export function participacionEfectiva(e: EstructuraFirma, sujeto: string, objetivo: string, fecha: string, _camino: readonly string[] = []): Dec {
  if (sujeto === objetivo) return D(1)
  if (_camino.includes(objetivo)) throw new Error(`Ciclo de propiedad en ${[..._camino, objetivo].join(' → ')}`)
  return e.ownership
    .filter((o) => o.ownedPartyId === objetivo && vigente(o, fecha))
    .reduce((a, o) => a.plus(D(o.pct).div(100).times(participacionEfectiva(e, sujeto, o.ownerPartyId, fecha, [..._camino, objetivo]))), CERO)
}

/** Participación (fracción) de un grupo de relación en una parte, sin doble conteo (ver cabecera). */
export function participacionGrupo(e: EstructuraFirma, grupoId: string, partyId: string, fecha: string, _camino: readonly string[] = []): Dec {
  if (_camino.includes(partyId)) throw new Error(`Ciclo de propiedad en ${[..._camino, partyId].join(' → ')}`)
  const miembros = miembrosVigentes(e, grupoId, fecha)
  const p = parte(e, partyId)
  if (p?.tipo === 'persona') return miembros.some((m) => m.partyId === partyId) ? D(1) : CERO
  const duenos = e.ownership.filter((o) => o.ownedPartyId === partyId && vigente(o, fecha))
  if (duenos.length === 0) return miembros.some((m) => m.partyId === partyId) ? D(1) : CERO
  return duenos.reduce((a, o) => a.plus(D(o.pct).div(100).times(participacionGrupo(e, grupoId, o.ownerPartyId, fecha, [..._camino, partyId]))), CERO)
}

/** Fracción de una cuenta que corresponde a un sujeto (parte o grupo): Σ titulares pct × participación en el titular. */
function fraccionCuenta(e: EstructuraFirma, cuentaId: string, fecha: string, enTitular: (partyId: string) => Dec): Dec {
  return titulares(e, cuentaId, fecha).reduce((a, h) => a.plus(D(h.pct).div(100).times(enTitular(h.partyId))), CERO)
}

// ───────────────────────── armado de vistas ─────────────────────────

function linea(e: EstructuraFirma, d: DatosApex, cuentaId: string, fecha: string, fraccion: Dec, libro: InvestmentBook | null = null): LineaVista {
  const cuenta = d.cuentas.find((c) => c.id === cuentaId)
  const v = libro ? valorLibro(d, libro) : valorCuenta(d, cuentaId)
  return {
    cuentaId,
    libroId: libro?.id ?? null,
    carteraId: cuenta?.carteraId ?? '',
    custodioId: cuenta?.custodioId ?? '',
    moneda: v.moneda,
    bruto: v.valor,
    participacion: pctTxt(fraccion),
    efectivo: dinero(D(v.valor).times(fraccion), v.moneda),
    titulares: titulares(e, cuentaId, fecha).map((h) => ({ partyId: h.partyId, pct: h.pct })),
    faltante: faltanteTitularidad(e, cuentaId, fecha),
  }
}

function armar(tipo: TipoVista, titulo: string, fecha: string, lookThrough: boolean, lineas: LineaVista[]): Vista {
  const monedas = (['CLP', 'USD'] as const).filter((m) => lineas.some((l) => l.moneda === m))
  const totales: Vista['totales'] = {}
  for (const m of monedas) {
    const ls = lineas.filter((l) => l.moneda === m)
    totales[m] = { bruto: dinero(ls.reduce((a, l) => a.plus(l.bruto), CERO), m), efectivo: dinero(ls.reduce((a, l) => a.plus(l.efectivo), CERO), m), lineas: ls.length }
  }
  const faltantes = [...new Map(lineas.filter((l) => l.faltante !== null).map((l) => [l.cuentaId, { cuentaId: l.cuentaId, puntos: l.faltante as string }])).values()]
  return { tipo, titulo, fecha, lookThrough, lineas, monedas: [...monedas], totales, faltantes }
}

const nombreParte = (e: EstructuraFirma, id: string) => parte(e, id)?.nombre ?? id

/** Una cuenta al 100 % (view_account): una línea por libro vigente. */
export function vistaCuenta(e: EstructuraFirma, d: DatosApex, cuentaId: string, fecha = corteDe(d)): Vista {
  const libros = librosDeCuenta(e, cuentaId, fecha)
  const lineas = libros.length > 1 ? libros.map((b) => linea(e, d, cuentaId, fecha, D(1), b)) : [linea(e, d, cuentaId, fecha, D(1))]
  const ref = d.cuentas.find((c) => c.id === cuentaId)?.referencia ?? cuentaId
  return armar('cuenta', `Cuenta ${ref}`, fecha, false, lineas)
}

/** Un libro de inversión al 100 %. */
export function vistaLibro(e: EstructuraFirma, d: DatosApex, libroId: string, fecha = corteDe(d)): Vista {
  const b = e.investmentBooks.find((x) => x.id === libroId)
  if (!b) throw new Error(`Libro desconocido: ${libroId}`)
  return armar('libro', b.nombre, fecha, false, [linea(e, d, b.cuentaId, fecha, D(1), b)])
}

/** Un portafolio gestionado (view_mandate): sus libros vigentes, que pueden venir de varias cuentas y custodios. */
export function vistaPortafolio(e: EstructuraFirma, d: DatosApex, mpId: string, fecha = corteDe(d)): Vista {
  const mp = e.managedPortfolios.find((x) => x.id === mpId)
  if (!mp) throw new Error(`Portafolio desconocido: ${mpId}`)
  return armar('portafolio', mp.nombre, fecha, false, librosDePortafolio(e, mpId, fecha).map((b) => linea(e, d, b.cuentaId, fecha, D(1), b)))
}

/** Una parte al 100 % (view_party_gross): las cuentas de las que es titular directa, enteras. */
export function vistaParteBruta(e: EstructuraFirma, d: DatosApex, partyId: string, fecha = corteDe(d)): Vista {
  return armar('parte_bruta', `${nombreParte(e, partyId)} · al 100 %`, fecha, false, cuentasDeTitular(e, partyId, fecha).map((c) => linea(e, d, c, fecha, D(1))))
}

/** Una parte con look-through (view_party_look_through): toda cuenta en que tiene participación efectiva > 0. */
export function vistaParteLookThrough(e: EstructuraFirma, d: DatosApex, partyId: string, fecha = corteDe(d)): Vista {
  verificarAciclico(e, fecha)
  const lineas = e.custodyAccounts
    .map((c) => ({ c: c.id, f: fraccionCuenta(e, c.id, fecha, (h) => participacionEfectiva(e, partyId, h, fecha)) }))
    .filter((x) => x.f.gt(0))
    .map((x) => linea(e, d, x.c, fecha, x.f))
  return armar('parte_look_through', `${nombreParte(e, partyId)} · participación efectiva`, fecha, true, lineas)
}

/** Familia (grupo) consolidada con look-through y sin doble conteo (view_family_consolidated). */
export function vistaFamiliaConsolidada(e: EstructuraFirma, d: DatosApex, grupoId: string, fecha = corteDe(d)): Vista {
  verificarAciclico(e, fecha)
  const g = e.clientGroups.find((x) => x.id === grupoId)
  if (!g) throw new Error(`Grupo desconocido: ${grupoId}`)
  const lineas = e.custodyAccounts
    .map((c) => ({ c: c.id, f: fraccionCuenta(e, c.id, fecha, (h) => participacionGrupo(e, grupoId, h, fecha)) }))
    .filter((x) => x.f.gt(0))
    .map((x) => linea(e, d, x.c, fecha, x.f))
  return armar('familia_consolidada', `${g.nombre} · consolidado`, fecha, true, lineas)
}

/** Agrupación ad hoc (view_group) de cuentas, libros o portafolios, al 100 %. Un mismo libro no se cuenta dos veces. */
export function vistaGrupo(e: EstructuraFirma, d: DatosApex, miembros: readonly { tipo: 'cuenta' | 'libro' | 'portafolio'; id: string }[], titulo = 'Agrupación', fecha = corteDe(d)): Vista {
  const libros = new Map<string, InvestmentBook>()
  for (const m of miembros) {
    const bs = m.tipo === 'cuenta' ? librosDeCuenta(e, m.id, fecha) : m.tipo === 'libro' ? e.investmentBooks.filter((b) => b.id === m.id) : librosDePortafolio(e, m.id, fecha)
    for (const b of bs) libros.set(b.id, b)
  }
  return armar('grupo', titulo, fecha, false, [...libros.values()].map((b) => linea(e, d, b.cuentaId, fecha, D(1), b)))
}

/** Un perímetro guardado (ReportingScope) con sus miembros vigentes a la fecha. */
export function vistaScope(e: EstructuraFirma, d: DatosApex, scopeId: string, fecha = corteDe(d)): Vista {
  const s: ReportingScope | undefined = e.reportingScopes.find((x) => x.id === scopeId)
  if (!s) throw new Error(`Perímetro desconocido: ${scopeId}`)
  const ms = s.miembros.filter((m) => vigente(m, fecha))
  const primero = ms[0]
  switch (s.tipo) {
    case 'view_account':
      return { ...vistaCuenta(e, d, primero?.id ?? '', fecha), titulo: s.nombre }
    case 'view_mandate':
      return { ...vistaPortafolio(e, d, primero?.id ?? '', fecha), titulo: s.nombre }
    case 'view_party_gross':
      return { ...vistaParteBruta(e, d, primero?.id ?? '', fecha), titulo: s.nombre }
    case 'view_party_look_through':
      return { ...vistaParteLookThrough(e, d, primero?.id ?? '', fecha), titulo: s.nombre }
    case 'view_family_consolidated':
      return { ...vistaFamiliaConsolidada(e, d, primero?.id ?? '', fecha), titulo: s.nombre }
    case 'view_group':
      return vistaGrupo(e, d, ms.filter((m): m is typeof m & { tipo: 'cuenta' | 'libro' | 'portafolio' } => m.tipo !== 'parte' && m.tipo !== 'grupo'), s.nombre, fecha)
  }
}

// ───────────────────────── control de la estructura ─────────────────────────

/** Problemas de coherencia entre la estructura y el DatosApex (vacío = todo cuadra). Lo usan las pruebas. */
export function problemasEstructura(e: EstructuraFirma, d: DatosApex, fecha = corteDe(d)): string[] {
  const out: string[] = []
  try {
    verificarAciclico(e, fecha)
  } catch (err) {
    out.push(String(err))
  }
  for (const c of d.cuentas) {
    if (!e.custodyAccounts.some((x) => x.id === c.id)) out.push(`Cuenta sin CustodyAccount: ${c.id}`)
    const libros = librosDeCuenta(e, c.id, fecha)
    if (libros.length === 0) out.push(`Cuenta sin libro: ${c.id}`)
    const enLibros = libros.flatMap((b) => b.posicionIds)
    const enCuenta = d.posiciones.filter((p) => p.cuentaId === c.id).map((p) => p.id)
    if (new Set(enLibros).size !== enLibros.length) out.push(`Posición en dos libros de ${c.id}`)
    if ([...enLibros].sort().join() !== [...enCuenta].sort().join()) out.push(`Los libros de ${c.id} no suman la cuenta (I4)`)
    const suma = D(sumaTitulares(e, c.id, fecha))
    if (suma.gt(100)) out.push(`Titulares de ${c.id} suman ${suma.toString()} > 100`)
  }
  const porDuenio = new Map<string, Dec>()
  for (const o of e.ownership.filter((x) => vigente(x, fecha))) porDuenio.set(o.ownedPartyId, (porDuenio.get(o.ownedPartyId) ?? CERO).plus(o.pct))
  for (const [id, s] of porDuenio) if (s.gt(100)) out.push(`Dueños de ${id} suman ${s.toString()} > 100`)
  return out
}
