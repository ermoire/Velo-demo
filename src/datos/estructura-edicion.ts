// Edición de la estructura por el cliente (ADR-058 D1/D4 · ADR-025 y su enmienda de titularidad).
//
// Un cambio no edita el pasado: cierra la versión vigente en `desde` (validTo = desde) y abre una nueva desde esa fecha.
// Este módulo es puro: valida un cambio contra una estructura, lo aplica (devuelve otra estructura, sin tocar la de
// entrada), calcula su efecto en las cifras (antes → después) y superpone los cambios guardados en la sesión.
//
//   validarCambio(e, d, cambio)            → problemas en línea ({ campo, texto }); vacío = se puede confirmar
//   aplicarCambio(e, cambio, id)           → estructura con la nueva versión
//   efectoCambio(e, d, cambio)             → cifras antes y después (familia consolidada y nodo tocado)
//   estructuraConCambios(e, d, registros)  → base + cambios en orden (los que ya no validan se omiten)
//
// Validaciones: participación 0 < % ≤ 100 y dueños de una parte ≤ 100 en toda ventana; sin ciclos; reparto de una cuenta
// ≤ 100 (si suma menos, el faltante queda visible y abre un ítem de cola del cliente); un libro pertenece a una sola
// cuenta; un libro tiene cero o un portafolio por intervalo, sin solapes; la nueva versión empieza después de la vigente
// y no antes del corte (los cierres publicados no se reescriben).
import { Decimal } from '@/varenne/decimal'
import type { DatosApex, MonedaBase } from '@/varenne/tipos'
import type { AccountHolder, EstructuraFirma, InvestmentBook, Ownership, ReportingScope } from './estructura-tipos'
import { corteDe, grupoDeFamilia, parte, verificarAciclico, vigente, vistaCuenta, vistaFamiliaConsolidada, vistaLibro, vistaParteLookThrough, vistaPortafolio, vistaScope, type Vista } from './estructura'

type Dec = InstanceType<typeof Decimal>
const D = (x: Dec | string | number): Dec => new Decimal(x)

// ───────────────────────── tipos ─────────────────────────

export type Cambio =
  | { tipo: 'participacion_alta'; ownerPartyId: string; ownedPartyId: string; pct: string; desde: string; evidencia: string }
  | { tipo: 'participacion_cambio'; ownershipId: string; pct: string; desde: string; evidencia: string }
  | { tipo: 'participacion_cierre'; ownershipId: string; desde: string; evidencia: string }
  | { tipo: 'reparto'; cuentaId: string; titulares: { partyId: string; pct: string }[]; desde: string; evidencia: string }
  | { tipo: 'libro_nuevo'; cuentaId: string; nombre: string; posicionIds: string[]; managedPortfolioId: string | null; desde: string; evidencia: string }
  | { tipo: 'libro_portafolio'; libroId: string; managedPortfolioId: string | null; desde: string; evidencia: string }
  | { tipo: 'perimetro'; scopeId: string | null; nombre: string; monedaBase: MonedaBase; miembros: { tipo: 'cuenta' | 'libro' | 'portafolio'; id: string }[]; desde: string; evidencia: string }

export type TipoCambio = Cambio['tipo']

export interface Problema {
  /** Campo del formulario al que se refiere (para mostrarlo junto a él). */
  campo: 'owner' | 'owned' | 'pct' | 'desde' | 'evidencia' | 'ownership' | 'cuenta' | 'titulares' | 'libro' | 'portafolio' | 'posiciones' | 'nombre' | 'miembros'
  texto: string
}

/** Un cambio guardado en la sesión (clave compartida 'estructura.cambios', por claveGlobal(firma, id)). */
export interface RegistroCambio {
  id: string // EC-0001
  firmaId: string
  cambio: Cambio
  /** Frase corta en pasado para listas y avisos. */
  resumen: string
  /** Quien lo propuso (id de `personas` de la firma). */
  personaId: string
  en: number
  estado: 'propuesto' | 'aprobado' | 'rechazado'
  revision?: { personaId: string; motivo?: string; en: number }
}

// ───────────────────────── utilidades ─────────────────────────

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/
const fechaValida = (s: string) => FECHA_ISO.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'))
const ddmmaaaa = (iso: string) => `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`

function pctValido(s: string): Dec | null {
  const t = s.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  return D(t)
}
/** Normaliza «12,5» → «12.5»; devuelve el texto tal cual si no es un número. */
export const normalizarPct = (s: string): string => {
  const p = pctValido(s)
  return p ? p.toString() : s.trim()
}
const pctTxt = (x: Dec | string) => D(x).toString().replace('.', ',')

const nombre = (e: EstructuraFirma, partyId: string) => parte(e, partyId)?.nombre ?? partyId

/** Fechas de borde (validFrom/validTo) ≥ `desde`, más `desde`: donde una suma por ventana puede cambiar. */
function bordes(xs: readonly { validFrom: string; validTo: string | null }[], desde: string): string[] {
  const s = new Set([desde])
  for (const x of xs) {
    if (x.validFrom > desde) s.add(x.validFrom)
    if (x.validTo !== null && x.validTo > desde) s.add(x.validTo)
  }
  return [...s].sort()
}

function siguienteVersion(ids: readonly string[], base: string): string {
  const raiz = base.replace(/\.v\d+$/, '')
  let n = 2
  while (ids.includes(`${raiz}.v${n}`)) n++
  return `${raiz}.v${n}`
}

function comunes(c: Cambio, corte: string, out: Problema[]) {
  if (!fechaValida(c.desde)) out.push({ campo: 'desde', texto: 'Indica la fecha de vigencia (dd-mm-aaaa).' })
  else if (c.desde < corte) out.push({ campo: 'desde', texto: `No se edita el pasado: la nueva versión rige desde el ${ddmmaaaa(corte)} (último cierre) o después.` })
  if (c.evidencia.trim().length < 3) out.push({ campo: 'evidencia', texto: 'Indica la evidencia: escritura, contrato, pacto o instrucción firmada.' })
}

// ───────────────────────── validar ─────────────────────────

/** Problemas del cambio contra la estructura `e` (que ya incluye los cambios previos de la sesión). */
export function validarCambio(e: EstructuraFirma, d: DatosApex, c: Cambio): Problema[] {
  const corte = corteDe(d)
  const out: Problema[] = []
  comunes(c, corte, out)
  const fechaOk = !out.some((p) => p.campo === 'desde')

  switch (c.tipo) {
    case 'participacion_alta': {
      const owner = parte(e, c.ownerPartyId)
      const owned = parte(e, c.ownedPartyId)
      if (!owner) out.push({ campo: 'owner', texto: 'Elige el dueño.' })
      if (!owned) out.push({ campo: 'owned', texto: 'Elige la sociedad o vehículo que posee.' })
      else if (owned.tipo === 'persona') out.push({ campo: 'owned', texto: 'Una persona no tiene dueños: elige una sociedad, fundación, fideicomiso o vehículo.' })
      if (owner && owned && owner.id === owned.id) out.push({ campo: 'owned', texto: 'Una parte no puede ser dueña de sí misma.' })
      validarPct(c.pct, out)
      if (owner && owned && owner.id !== owned.id && fechaOk) {
        if (e.ownership.some((o) => o.ownerPartyId === owner.id && o.ownedPartyId === owned.id && vigente(o, c.desde)))
          out.push({ campo: 'owned', texto: `${owner.nombre} ya tiene una participación vigente en ${owned.nombre}: cámbiala en vez de crear otra.` })
        else if (!out.some((p) => p.campo === 'pct')) sumaDuenos(e, c, out)
      }
      break
    }
    case 'participacion_cambio': {
      const o = e.ownership.find((x) => x.id === c.ownershipId)
      if (!o) {
        out.push({ campo: 'ownership', texto: 'Elige la participación que cambia.' })
        break
      }
      validarPct(c.pct, out)
      if (fechaOk) versionPosterior(o, c.desde, out, 'ownership')
      const p = pctValido(c.pct)
      if (p && p.eq(o.pct)) out.push({ campo: 'pct', texto: `La participación ya es ${pctTxt(o.pct)} %.` })
      if (fechaOk && !out.length) sumaDuenos(e, c, out)
      break
    }
    case 'participacion_cierre': {
      const o = e.ownership.find((x) => x.id === c.ownershipId)
      if (!o) out.push({ campo: 'ownership', texto: 'Elige la participación que se cierra.' })
      else if (fechaOk) versionPosterior(o, c.desde, out, 'ownership')
      break
    }
    case 'reparto': {
      const cuenta = e.custodyAccounts.find((x) => x.id === c.cuentaId)
      if (!cuenta) {
        out.push({ campo: 'cuenta', texto: 'Elige la cuenta.' })
        break
      }
      if (c.titulares.length === 0) out.push({ campo: 'titulares', texto: 'La cuenta necesita al menos un titular.' })
      const ids = c.titulares.map((t) => t.partyId)
      if (ids.some((id) => !parte(e, id))) out.push({ campo: 'titulares', texto: 'Elige cada titular.' })
      if (new Set(ids).size !== ids.length) out.push({ campo: 'titulares', texto: 'Un titular aparece dos veces: deja una sola fila por titular.' })
      let suma = D(0)
      for (const t of c.titulares) {
        const p = pctValido(t.pct)
        if (!p || p.lte(0) || p.gt(100)) {
          out.push({ campo: 'pct', texto: `El porcentaje de ${nombre(e, t.partyId)} debe ser mayor que 0 y como máximo 100.` })
          continue
        }
        suma = suma.plus(p)
      }
      if (suma.gt(100)) out.push({ campo: 'pct', texto: `El reparto suma ${pctTxt(suma)} %: no puede pasar de 100.` })
      const actuales = e.accountHolders.filter((h) => h.cuentaId === c.cuentaId)
      if (fechaOk) {
        const vig = actuales.filter((h) => vigente(h, c.desde))
        const ultimo = vig.reduce((a, h) => (h.validFrom > a ? h.validFrom : a), '')
        if (ultimo && c.desde <= ultimo) out.push({ campo: 'desde', texto: `El reparto vigente rige desde el ${ddmmaaaa(ultimo)}: la nueva versión debe empezar después.` })
        const firma = (xs: { partyId: string; pct: string }[]) => xs.map((x) => `${x.partyId}:${normalizarPct(x.pct)}`).sort().join()
        if (firma(vig) === firma(c.titulares)) out.push({ campo: 'titulares', texto: 'El reparto es igual al vigente: cambia algún titular o porcentaje.' })
      }
      break
    }
    case 'libro_nuevo': {
      const cuenta = e.custodyAccounts.find((x) => x.id === c.cuentaId)
      if (!cuenta) {
        out.push({ campo: 'cuenta', texto: 'Elige la cuenta del libro.' })
        break
      }
      if (c.nombre.trim().length < 3) out.push({ campo: 'nombre', texto: 'Ponle un nombre al libro (por ejemplo «Libro de renta fija»).' })
      if (c.posicionIds.length === 0) out.push({ campo: 'posiciones', texto: 'Elige al menos una posición para el libro.' })
      const ajenas = c.posicionIds.filter((id) => d.posiciones.find((p) => p.id === id)?.cuentaId !== c.cuentaId)
      if (ajenas.length) out.push({ campo: 'posiciones', texto: `Un libro pertenece a una sola cuenta: ${ajenas.length === 1 ? 'una posición es' : `${ajenas.length} posiciones son`} de otra cuenta.` })
      if (fechaOk) {
        const libros = e.investmentBooks.filter((b) => b.cuentaId === c.cuentaId && vigente(b, c.desde))
        const enLibros = new Set(libros.flatMap((b) => b.posicionIds))
        if (c.posicionIds.some((id) => !ajenas.includes(id) && !enLibros.has(id))) out.push({ campo: 'posiciones', texto: 'Una posición no está en ningún libro vigente de la cuenta.' })
        const origen = libros.filter((b) => b.posicionIds.some((id) => c.posicionIds.includes(id)))
        const ultimo = origen.reduce((a, b) => (b.validFrom > a ? b.validFrom : a), '')
        if (ultimo && c.desde <= ultimo) out.push({ campo: 'desde', texto: `El libro de origen rige desde el ${ddmmaaaa(ultimo)}: la nueva versión debe empezar después.` })
      }
      if (c.managedPortfolioId) portafolioDeLaFamilia(e, c.managedPortfolioId, cuenta.familiaId, out)
      break
    }
    case 'libro_portafolio': {
      const b = e.investmentBooks.find((x) => x.id === c.libroId)
      if (!b) {
        out.push({ campo: 'libro', texto: 'Elige el libro.' })
        break
      }
      if (fechaOk) versionPosterior(b, c.desde, out, 'libro')
      if (b.managedPortfolioId === c.managedPortfolioId) out.push({ campo: 'portafolio', texto: c.managedPortfolioId ? 'El libro ya está en ese portafolio.' : 'El libro ya está sin portafolio.' })
      const cuenta = e.custodyAccounts.find((x) => x.id === b.cuentaId)
      if (c.managedPortfolioId && cuenta) portafolioDeLaFamilia(e, c.managedPortfolioId, cuenta.familiaId, out)
      break
    }
    case 'perimetro': {
      const n = c.nombre.trim()
      if (n.length < 3) out.push({ campo: 'nombre', texto: 'Ponle un nombre al perímetro.' })
      else if (e.reportingScopes.some((s) => s.id !== c.scopeId && s.nombre.trim().toLowerCase() === n.toLowerCase())) out.push({ campo: 'nombre', texto: 'Ya hay un perímetro con ese nombre.' })
      if (c.miembros.length === 0) out.push({ campo: 'miembros', texto: 'Elige al menos una cuenta, libro o portafolio.' })
      const claves = c.miembros.map((m) => `${m.tipo}:${m.id}`)
      if (new Set(claves).size !== claves.length) out.push({ campo: 'miembros', texto: 'Un miembro está repetido.' })
      const existe = (m: { tipo: string; id: string }) =>
        m.tipo === 'cuenta' ? e.custodyAccounts.some((x) => x.id === m.id) : m.tipo === 'libro' ? e.investmentBooks.some((x) => x.id === m.id) : e.managedPortfolios.some((x) => x.id === m.id)
      if (c.miembros.some((m) => !existe(m))) out.push({ campo: 'miembros', texto: 'Un miembro no existe en la estructura.' })
      if (c.scopeId) {
        const s = e.reportingScopes.find((x) => x.id === c.scopeId)
        if (!s) out.push({ campo: 'nombre', texto: 'El perímetro ya no existe.' })
        else if (s.tipo !== 'view_group') out.push({ campo: 'miembros', texto: 'Solo las agrupaciones ad hoc se editan aquí.' })
      }
      break
    }
  }
  // Sin ciclos (solo pueden aparecer al agregar una participación).
  if (c.tipo === 'participacion_alta' && !out.length) {
    try {
      const sig = aplicarCambio(e, c, 'tmp')
      for (const f of bordes(sig.ownership, c.desde)) verificarAciclico(sig, f)
    } catch {
      out.push({ campo: 'owned', texto: `Crearía un ciclo de propiedad: ${nombre(e, c.ownedPartyId)} ya es dueña, directa o indirectamente, de ${nombre(e, c.ownerPartyId)}.` })
    }
  }
  return out
}

function validarPct(s: string, out: Problema[]) {
  const p = pctValido(s)
  if (!p || p.lte(0) || p.gt(100)) out.push({ campo: 'pct', texto: 'El porcentaje debe ser mayor que 0 y como máximo 100.' })
}

/** La nueva versión de `x` empieza después de la vigente y dentro de su ventana (no se edita el pasado, sin solapes). */
function versionPosterior(x: { validFrom: string; validTo: string | null }, desde: string, out: Problema[], campo: Problema['campo']) {
  if (desde <= x.validFrom) out.push({ campo: 'desde', texto: `La versión vigente rige desde el ${ddmmaaaa(x.validFrom)}: la nueva debe empezar después.` })
  else if (x.validTo !== null && desde >= x.validTo) out.push({ campo, texto: `Esa versión ya terminó el ${ddmmaaaa(x.validTo)}.` })
}

function portafolioDeLaFamilia(e: EstructuraFirma, mpId: string, familiaId: string, out: Problema[]) {
  const mp = e.managedPortfolios.find((x) => x.id === mpId)
  if (!mp) out.push({ campo: 'portafolio', texto: 'Elige un portafolio gestionado.' })
  else if (mp.familiaId !== familiaId) out.push({ campo: 'portafolio', texto: 'Ese portafolio es de otra relación: un libro solo se asigna a portafolios de su misma relación.' })
}

/** Dueños de la parte poseída ≤ 100 en cada ventana desde `desde`, con el cambio aplicado. */
function sumaDuenos(e: EstructuraFirma, c: Extract<Cambio, { tipo: 'participacion_alta' | 'participacion_cambio' }>, out: Problema[]) {
  const sig = aplicarCambio(e, c, 'tmp')
  const owned = c.tipo === 'participacion_alta' ? c.ownedPartyId : e.ownership.find((o) => o.id === c.ownershipId)?.ownedPartyId
  if (!owned) return
  const aristas = sig.ownership.filter((o) => o.ownedPartyId === owned)
  for (const f of bordes(aristas, c.desde)) {
    const s = aristas.filter((o) => vigente(o, f)).reduce((a, o) => a.plus(o.pct), D(0))
    if (s.gt(100)) {
      out.push({ campo: 'pct', texto: `Los dueños de ${nombre(e, owned)} sumarían ${pctTxt(s)} % desde el ${ddmmaaaa(f)}: el máximo es 100.` })
      return
    }
  }
}

// ───────────────────────── aplicar ─────────────────────────

/** Estructura con el cambio aplicado como versión nueva (no valida: llama antes a validarCambio). */
export function aplicarCambio(e: EstructuraFirma, c: Cambio, id: string): EstructuraFirma {
  const cerrar = <T extends { validTo: string | null }>(x: T, hasta: string): T => ({ ...x, validTo: hasta })
  switch (c.tipo) {
    case 'participacion_alta': {
      const o: Ownership = { id: `OWN-${id}`, ownerPartyId: c.ownerPartyId, ownedPartyId: c.ownedPartyId, pct: normalizarPct(c.pct), validFrom: c.desde, validTo: null, evidencia: c.evidencia.trim() }
      return { ...e, ownership: [...e.ownership, o] }
    }
    case 'participacion_cambio': {
      const ids = e.ownership.map((o) => o.id)
      const ownership = e.ownership.flatMap((o) =>
        o.id === c.ownershipId
          ? [cerrar(o, c.desde), { ...o, id: siguienteVersion(ids, o.id), pct: normalizarPct(c.pct), validFrom: c.desde, validTo: o.validTo, evidencia: c.evidencia.trim() }]
          : [o],
      )
      return { ...e, ownership }
    }
    case 'participacion_cierre':
      return { ...e, ownership: e.ownership.map((o) => (o.id === c.ownershipId ? cerrar(o, c.desde) : o)) }
    case 'reparto': {
      const accountHolders = e.accountHolders.map((h) => (h.cuentaId === c.cuentaId && vigente(h, c.desde) ? cerrar(h, c.desde) : h))
      const nuevos: AccountHolder[] = c.titulares.map((t) => ({ cuentaId: c.cuentaId, partyId: t.partyId, pct: normalizarPct(t.pct), validFrom: c.desde, validTo: null, evidencia: c.evidencia.trim() }))
      return { ...e, accountHolders: [...accountHolders, ...nuevos] }
    }
    case 'libro_nuevo': {
      const mover = new Set(c.posicionIds)
      const ids = e.investmentBooks.map((b) => b.id)
      const libros: InvestmentBook[] = []
      for (const b of e.investmentBooks) {
        if (b.cuentaId !== c.cuentaId || !vigente(b, c.desde) || !b.posicionIds.some((p) => mover.has(p))) {
          libros.push(b)
          continue
        }
        libros.push(cerrar(b, c.desde))
        const quedan = b.posicionIds.filter((p) => !mover.has(p))
        if (quedan.length) {
          const vid = siguienteVersion([...ids, ...libros.map((x) => x.id)], b.id)
          libros.push({ ...b, id: vid, posicionIds: quedan, validFrom: c.desde, evidencia: c.evidencia.trim() })
        }
      }
      const n = e.investmentBooks.filter((b) => b.cuentaId === c.cuentaId && !/\.v\d+$/.test(b.id)).length + 1
      let nid = `BK-${c.cuentaId}-${n}`
      while (libros.some((b) => b.id === nid)) nid += 'b'
      libros.push({ id: nid, cuentaId: c.cuentaId, nombre: c.nombre.trim(), managedPortfolioId: c.managedPortfolioId, validFrom: c.desde, validTo: null, posicionIds: [...c.posicionIds], evidencia: c.evidencia.trim() })
      return { ...e, investmentBooks: libros }
    }
    case 'libro_portafolio': {
      const ids = e.investmentBooks.map((b) => b.id)
      const investmentBooks = e.investmentBooks.flatMap((b) =>
        b.id === c.libroId ? [cerrar(b, c.desde), { ...b, id: siguienteVersion(ids, b.id), managedPortfolioId: c.managedPortfolioId, validFrom: c.desde, evidencia: c.evidencia.trim() }] : [b],
      )
      return { ...e, investmentBooks }
    }
    case 'perimetro': {
      const nuevos = c.miembros.map((m) => ({ ...m, validFrom: c.desde, validTo: null }))
      if (!c.scopeId) {
        const s: ReportingScope = { id: `RS-${id}`, tipo: 'view_group', nombre: c.nombre.trim(), lookThrough: false, monedaBase: c.monedaBase, miembros: nuevos, creadoPor: 'cliente', evidencia: c.evidencia.trim() }
        return { ...e, reportingScopes: [...e.reportingScopes, s] }
      }
      const clave = (m: { tipo: string; id: string }) => `${m.tipo}:${m.id}`
      const quiero = new Set(c.miembros.map(clave))
      const reportingScopes = e.reportingScopes.map((s) => {
        if (s.id !== c.scopeId) return s
        const vig = new Set(s.miembros.filter((m) => vigente(m, c.desde)).map(clave))
        const miembros = [...s.miembros.map((m) => (vigente(m, c.desde) && !quiero.has(clave(m)) ? cerrar(m, c.desde) : m)), ...nuevos.filter((m) => !vig.has(clave(m)))]
        return { ...s, nombre: c.nombre.trim(), monedaBase: c.monedaBase, miembros, evidencia: c.evidencia.trim() }
      })
      return { ...e, reportingScopes }
    }
  }
}

// ───────────────────────── sesión: superponer ─────────────────────────

/**
 * Base + cambios (en el orden en que se hicieron). Un cambio que ya no valida contra el estado acumulado (porque se
 * deshizo otro del que dependía) se omite y se informa.
 */
export function estructuraConCambios(e: EstructuraFirma, d: DatosApex, registros: readonly RegistroCambio[]): { estructura: EstructuraFirma; omitidos: string[] } {
  let acc = e
  const omitidos: string[] = []
  for (const r of [...registros].sort((a, b) => a.en - b.en || a.id.localeCompare(b.id))) {
    if (validarCambio(acc, d, r.cambio).length) omitidos.push(r.id)
    else acc = aplicarCambio(acc, r.cambio, r.id)
  }
  return { estructura: acc, omitidos }
}

/** Próximo id de cambio de la firma («EC-0001», …) según los ya usados. */
export function siguienteIdCambio(usados: readonly string[]): string {
  const n = usados.map((u) => Number(u.replace(/\D/g, ''))).filter((x) => Number.isFinite(x))
  return `EC-${String((n.length ? Math.max(...n) : 0) + 1).padStart(4, '0')}`
}

// ───────────────────────── efecto en las cifras ─────────────────────────

export interface Cifra {
  moneda: MonedaBase
  bruto: string
  efectivo: string
}
export interface EfectoCambio {
  /** Qué se mide (familia consolidada, cuenta, libro, parte con look-through o perímetro). */
  sujeto: string
  fecha: string
  antes: Cifra[]
  despues: Cifra[]
  /** Puntos de titularidad sin declarar en las cuentas del sujeto, antes y después. */
  faltanteAntes: { cuentaId: string; puntos: string }[]
  faltanteDespues: { cuentaId: string; puntos: string }[]
}

const cifras = (v: Vista): Cifra[] => v.monedas.map((m) => ({ moneda: m, bruto: v.totales[m]?.bruto ?? '0', efectivo: v.totales[m]?.efectivo ?? '0' }))

/** Familia (grupo) a la que pertenece lo que toca el cambio. */
export function grupoDelCambio(e: EstructuraFirma, c: Cambio): string | null {
  const porCuenta = (cuentaId: string) => {
    const f = e.custodyAccounts.find((x) => x.id === cuentaId)?.familiaId
    return f ? (grupoDeFamilia(e, f)?.id ?? null) : null
  }
  const porParte = (partyId: string) => e.clientGroups.find((g) => g.miembros.some((m) => m.partyId === partyId))?.id ?? null
  switch (c.tipo) {
    case 'participacion_alta':
      return porParte(c.ownedPartyId) ?? porParte(c.ownerPartyId)
    case 'participacion_cambio':
    case 'participacion_cierre': {
      const o = e.ownership.find((x) => x.id === c.ownershipId)
      return o ? (porParte(o.ownedPartyId) ?? porParte(o.ownerPartyId)) : null
    }
    case 'reparto':
    case 'libro_nuevo':
      return porCuenta(c.cuentaId)
    case 'libro_portafolio': {
      const b = e.investmentBooks.find((x) => x.id === c.libroId)
      return b ? porCuenta(b.cuentaId) : null
    }
    case 'perimetro': {
      const m = c.miembros[0]
      if (!m) return null
      const cuenta = m.tipo === 'cuenta' ? m.id : m.tipo === 'libro' ? e.investmentBooks.find((b) => b.id === m.id)?.cuentaId : undefined
      if (cuenta) return porCuenta(cuenta)
      const mp = e.managedPortfolios.find((x) => x.id === m.id)
      return mp ? (grupoDeFamilia(e, mp.familiaId)?.id ?? null) : null
    }
  }
}

/**
 * Cifras antes y después del cambio, a la fecha en que rige (o al corte, si rige desde el corte), con las posiciones al
 * corte. Mide la familia consolidada cuando el cambio toca titularidad o propiedad, y el nodo tocado en los demás casos.
 */
export function efectoCambio(e: EstructuraFirma, d: DatosApex, c: Cambio, id = 'previa'): EfectoCambio | null {
  if (validarCambio(e, d, c).length) return null
  const fecha = c.desde < corteDe(d) ? corteDe(d) : c.desde
  const sig = aplicarCambio(e, c, id)
  const medir = (x: EstructuraFirma): { sujeto: string; v: Vista } | null => {
    const g = grupoDelCambio(e, c)
    switch (c.tipo) {
      case 'participacion_alta':
      case 'participacion_cambio':
      case 'participacion_cierre':
        if (g) return { sujeto: 'familia', v: vistaFamiliaConsolidada(x, d, g, fecha) }
        return { sujeto: 'parte', v: vistaParteLookThrough(x, d, c.tipo === 'participacion_alta' ? c.ownerPartyId : (e.ownership.find((o) => o.id === c.ownershipId)?.ownerPartyId ?? ''), fecha) }
      case 'reparto':
        return g ? { sujeto: 'familia', v: vistaFamiliaConsolidada(x, d, g, fecha) } : { sujeto: 'cuenta', v: vistaCuenta(x, d, c.cuentaId, fecha) }
      case 'libro_nuevo': {
        if (c.managedPortfolioId) return { sujeto: 'portafolio', v: vistaPortafolio(x, d, c.managedPortfolioId, fecha) }
        const nuevo = x.investmentBooks.find((y) => y.cuentaId === c.cuentaId && y.validFrom === c.desde && y.nombre === c.nombre.trim() && y.posicionIds.join() === c.posicionIds.join())
        return nuevo ? { sujeto: 'libro', v: vistaLibro(x, d, nuevo.id, fecha) } : null
      }
      case 'libro_portafolio': {
        const antes = e.investmentBooks.find((z) => z.id === c.libroId)?.managedPortfolioId ?? null
        const mp = c.managedPortfolioId ?? antes
        return mp ? { sujeto: 'portafolio', v: vistaPortafolio(x, d, mp, fecha) } : null
      }
      case 'perimetro': {
        const sid = c.scopeId ?? `RS-${id}`
        return x.reportingScopes.some((s) => s.id === sid) ? { sujeto: 'perimetro', v: vistaScope(x, d, sid, fecha) } : null
      }
    }
  }
  const a = medir(e)
  const b = medir(sig)
  if (!b) return null
  return {
    sujeto: b.sujeto,
    fecha,
    antes: a ? cifras(a.v) : [],
    despues: cifras(b.v),
    faltanteAntes: a?.v.faltantes ?? [],
    faltanteDespues: b.v.faltantes,
  }
}

/** Diferencia efectivo después − antes por moneda (string decimal), para «+12,4 MM CLP». */
export function deltaEfectivo(ef: EfectoCambio): { moneda: MonedaBase; delta: string }[] {
  const monedas = [...new Set([...ef.antes, ...ef.despues].map((x) => x.moneda))]
  return monedas.map((m) => ({
    moneda: m,
    delta: D(ef.despues.find((x) => x.moneda === m)?.efectivo ?? '0')
      .minus(ef.antes.find((x) => x.moneda === m)?.efectivo ?? '0')
      .toString(),
  }))
}

/** Frase corta del cambio para listas y avisos («Participación de Ramón Altamira en Altamira Holding: 40 % → 35 %»). */
export function resumenCambio(e: EstructuraFirma, d: DatosApex, c: Cambio): string {
  const ref = (cuentaId: string) => d.cuentas.find((x) => x.id === cuentaId)?.referencia ?? cuentaId
  const mp = (id: string | null) => (id ? (e.managedPortfolios.find((x) => x.id === id)?.nombre ?? id) : 'sin portafolio')
  switch (c.tipo) {
    case 'participacion_alta':
      return `${nombre(e, c.ownerPartyId)} pasa a tener ${pctTxt(normalizarPct(c.pct))} % de ${nombre(e, c.ownedPartyId)}`
    case 'participacion_cambio': {
      const o = e.ownership.find((x) => x.id === c.ownershipId)
      return o ? `Participación de ${nombre(e, o.ownerPartyId)} en ${nombre(e, o.ownedPartyId)}: ${pctTxt(o.pct)} % → ${pctTxt(normalizarPct(c.pct))} %` : 'Participación cambiada'
    }
    case 'participacion_cierre': {
      const o = e.ownership.find((x) => x.id === c.ownershipId)
      return o ? `Participación de ${nombre(e, o.ownerPartyId)} en ${nombre(e, o.ownedPartyId)} cerrada` : 'Participación cerrada'
    }
    case 'reparto':
      return `Reparto de la cuenta ${ref(c.cuentaId)}: ${c.titulares.map((t) => `${nombre(e, t.partyId)} ${pctTxt(normalizarPct(t.pct))} %`).join(' · ')}`
    case 'libro_nuevo':
      return `Libro «${c.nombre.trim()}» en la cuenta ${ref(c.cuentaId)} con ${c.posicionIds.length} ${c.posicionIds.length === 1 ? 'posición' : 'posiciones'} · ${mp(c.managedPortfolioId)}`
    case 'libro_portafolio': {
      const b = e.investmentBooks.find((x) => x.id === c.libroId)
      return `${b?.nombre ?? c.libroId} de la cuenta ${b ? ref(b.cuentaId) : ''}: ${mp(b?.managedPortfolioId ?? null)} → ${mp(c.managedPortfolioId)}`
    }
    case 'perimetro':
      return `${c.scopeId ? 'Perímetro editado' : 'Perímetro nuevo'} «${c.nombre.trim()}» · ${c.miembros.length} ${c.miembros.length === 1 ? 'miembro' : 'miembros'}`
  }
}

/** Ítems de cola por titularidad incompleta (dueño: la firma cliente, enmienda ADR-025 D4), derivados de la estructura. */
export function colaTitularidad(e: EstructuraFirma, d: DatosApex, fecha = corteDe(d)): { id: string; cuentaId: string; referencia: string; puntos: string; familiaId: string }[] {
  return e.custodyAccounts
    .map((c) => {
      const suma = e.accountHolders.filter((h) => h.cuentaId === c.id && vigente(h, fecha)).reduce((a, h) => a.plus(h.pct), D(0))
      return { c, faltan: D(100).minus(suma) }
    })
    .filter((x) => x.faltan.gt(0))
    .map((x) => ({ id: `TIT-${x.c.id}`, cuentaId: x.c.id, referencia: d.cuentas.find((y) => y.id === x.c.id)?.referencia ?? x.c.id, puntos: x.faltan.toString(), familiaId: x.c.familiaId }))
}

/** Clave del cambio en la sesión: única entre firmas (como claveGlobal de firmas.ts, sin cargar las 4 firmas). */
export const claveCambio = (firmaId: string, id: string): string => `${firmaId}/${id}`

/** Registros de una firma guardados en la sesión, en el orden en que se hicieron. */
export const registrosDeFirma = (todos: Readonly<Record<string, RegistroCambio>>, firmaId: string): RegistroCambio[] =>
  Object.values(todos)
    .filter((r) => r.firmaId === firmaId)
    .sort((a, b) => a.en - b.en || a.id.localeCompare(b.id))
