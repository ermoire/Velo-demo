// Origen: ermoire/varenne@d56202d app/piloto/_datos/lectura.ts
import datos from '@/datos/firma-activa'
import type {
  Alcance,
  Cartera,
  ClaseRaiz,
  Cuenta,
  Custodio,
  DatosApex,
  Familia,
  Instrumento,
  ItemCola,
  Movimiento,
  Perfil,
  Persona,
  Posicion,
  PrecioAlCorte,
  Rentabilidad,
  ResumenMoneda,
  Snapshot,
} from './tipos'

/**
 * Lectura del conjunto de ejemplo. Solo busca, filtra y ordena lo que el generador persistió:
 * ninguna función de aquí suma, pondera ni convierte importes (§3.10 de la v3; cliente v2 §7.1).
 *
 * Es el único punto que importa el JSON y vive solo en el servidor: ningún componente de cliente lo
 * importa. Cuando exista la lectura viva, esta capa se reemplaza por las vistas de `reporting.*` y las
 * pantallas no cambian.
 */
export const DATOS = datos as unknown as DatosApex

export type PerfilAudiencia = 'equipo' | 'firma'
export type Busqueda = Record<string, string | string[] | undefined>

export function param(q: Busqueda, k: string): string | null {
  const v = q[k]
  if (v === undefined) return null
  return Array.isArray(v) ? (v[0] ?? null) : v
}

export const firma = DATOS.firma
export const snapshot: Snapshot = DATOS.snapshot

const porId = <T extends { id: string }>(xs: readonly T[]) => new Map(xs.map((x) => [x.id, x]))
const CARTERAS = porId(DATOS.carteras)
const CUENTAS = porId(DATOS.cuentas)
const FAMILIAS = porId(DATOS.familias)
const INSTRUMENTOS = porId(DATOS.instrumentos)
const CUSTODIOS = porId(DATOS.custodios)
const PERSONAS = porId(DATOS.personas)
const PERFILES = porId(DATOS.perfiles)
const PRECIOS = new Map(DATOS.precios.map((p) => [p.instrumentoId, p]))

export const cartera = (id: string): Cartera | undefined => CARTERAS.get(id)
export const cuenta = (id: string): Cuenta | undefined => CUENTAS.get(id)
export const familia = (id: string): Familia | undefined => FAMILIAS.get(id)
export const instrumento = (id: string): Instrumento | undefined => INSTRUMENTOS.get(id)
export const custodio = (id: string): Custodio | undefined => CUSTODIOS.get(id)
export const persona = (id: string | null): Persona | undefined => (id === null ? undefined : PERSONAS.get(id))
export const perfilDe = (id: string): Perfil | undefined => PERFILES.get(id)
export const precioDe = (instrumentoId: string): PrecioAlCorte | undefined => PRECIOS.get(instrumentoId)

export const nombreInstrumento = (id: string) => instrumento(id)?.nombre ?? 'Instrumento no encontrado'
export const nombreCartera = (id: string | null) => (id === null ? '—' : (cartera(id)?.nombre ?? 'Cartera no encontrada'))
export const nombreFamilia = (id: string | null) => (id === null ? '—' : (familia(id)?.nombre ?? 'Familia no encontrada'))
export const nombreCustodio = (id: string) => custodio(id)?.nombre ?? 'Custodio no encontrado'
export const nombrePersona = (id: string | null) => persona(id)?.nombre ?? 'Sin asignar'

export const ETIQUETA_CLASE: Record<ClaseRaiz, string> = {
  renta_fija: 'Renta fija',
  renta_variable: 'Renta variable',
  alternativos: 'Alternativos',
  caja: 'Caja',
  multiactivo: 'Multiactivo',
  derivados: 'Derivados',
  otros: 'Otros',
}

// ───────────────────────── alcance (cliente v2 §2.4) ─────────────────────────

/**
 * `?alcance=organizacion|familia:{id}|cartera:{id}`. Un alcance inexistente o fuera de la organización
 * se trata igual que uno inexistente: `null`, y la pantalla responde «Recurso no encontrado» (D-11).
 */
export function leerAlcance(q: Busqueda): Alcance | null {
  const clave = param(q, 'alcance') ?? 'organizacion'
  return DATOS.alcances[clave] ?? null
}
export const alcancePorClave = (clave: string): Alcance | undefined => DATOS.alcances[clave]

/** Ruta de ancestros del alcance (para la miga de alcance). */
export function ancestros(a: Alcance): Alcance[] {
  const ruta: Alcance[] = []
  let x: Alcance | undefined = a
  while (x) {
    ruta.unshift(x)
    x = x.padre === null ? undefined : DATOS.alcances[x.padre]
  }
  return ruta
}

/** Carteras de un alcance, en el orden del modelo. */
export function carterasDe(a: Alcance): Cartera[] {
  return a.monedas.flatMap((m) => m.carterasIds.map((id) => cartera(id)).filter((c): c is Cartera => c !== undefined))
}

/** Posiciones de un resumen por moneda, en el orden de la vista (valor descendente). */
export function posicionesDe(r: ResumenMoneda): Posicion[] {
  const ids = new Set(r.carterasIds)
  return DATOS.posiciones.filter((p) => ids.has(p.carteraId)).sort((a, b) => compararDecimal(b.valor, a.valor))
}

/** Rentabilidad persistida de una cartera en una ventana. */
export function rentabilidad(carteraId: string, ventana: string): Rentabilidad | undefined {
  return DATOS.rentabilidades.find((r) => r.carteraId === carteraId && r.ventana === ventana)
}

export function ventanaValida(v: string | null): string {
  return v !== null && DATOS.ventanas.some((x) => x.id === v) ? v : (DATOS.ventanas[0]?.id ?? '2026-11')
}
export const rotuloVentana = (v: string) => DATOS.ventanas.find((x) => x.id === v)?.rotulo ?? v

/**
 * Qué cierre puede ver la firma (cliente v2 §2.5; CAP-RPT-CART-01 R18): uno `approved` o `published`.
 * Decisión del piloto (RESULT.md, D-APEX-03): el cierre de **ejemplo**, rotulado «Dato de ejemplo» y
 * «Preliminar», también se muestra para poder enseñar la pantalla. Un cierre vivo `provisional` o
 * `reconciled` nunca entrega cifras a la firma.
 */
export function cierreVisibleParaFirma(s: Pick<Snapshot, 'estado' | 'origen'>): boolean {
  if (s.origen === 'ejemplo') return true
  return s.estado === 'approved' || s.estado === 'published'
}

// ───────────────────────── movimientos y cola ─────────────────────────

export function movimientosDe(filtro: { carteraIds?: readonly string[] | undefined; mes?: string | null | undefined }): Movimiento[] {
  return DATOS.movimientos.filter((m) => (filtro.carteraIds === undefined || filtro.carteraIds.includes(m.carteraId)) && (filtro.mes == null || m.fecha.startsWith(filtro.mes)))
}

/**
 * La cola que ve cada audiencia. La firma ve solo ítems `owner_side='cliente'`, de los tipos
 * `client_question` y `client_data_request`, nunca un borrador (cliente v2 §3.3, §10.3 pruebas 5 y 6).
 */
export function colaPara(perfil: PerfilAudiencia): ItemCola[] {
  if (perfil === 'equipo') return [...DATOS.cola]
  return DATOS.cola.filter((i) => i.ownerSide === 'cliente' && (i.tipo === 'client_question' || i.tipo === 'client_data_request') && i.estado !== 'borrador')
}

/** Un ítem por código, dentro de lo que la audiencia puede ver. Fuera de alcance = inexistente (D-11). */
export function itemPara(perfil: PerfilAudiencia, codigo: string | null): ItemCola | null {
  if (codigo === null) return null
  return colaPara(perfil).find((i) => i.codigo === codigo) ?? null
}

/** «Esperamos tu respuesta»: una sola función para la bandeja, el menú y la pantalla (cliente v2 §3.3). */
export function pendientesDeLaFirma(): ItemCola[] {
  return colaPara('firma').filter((i) => i.espera === 'cliente' && i.estado !== 'resuelto')
}

// ───────────────────────── comparación sin float ─────────────────────────

/** Compara dos strings decimales sin convertirlos a float (para ordenar filas). */
export function compararDecimal(a: string, b: string): number {
  const na = a.startsWith('-')
  const nb = b.startsWith('-')
  if (na !== nb) return na ? -1 : 1
  const [ea = '0', fa = ''] = a.replace('-', '').split('.')
  const [eb = '0', fb = ''] = b.replace('-', '').split('.')
  const largo = Math.max(fa.length, fb.length)
  const ba = BigInt(ea + fa.padEnd(largo, '0'))
  const bb = BigInt(eb + fb.padEnd(largo, '0'))
  const c = ba === bb ? 0 : ba > bb ? 1 : -1
  return na ? -c : c
}
