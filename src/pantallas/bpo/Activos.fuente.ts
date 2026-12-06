// Fuente de datos de Activos (cuerpo compartido /bpo/activos y /cliente/activos) según el alcance:
//  · cliente: la firma activa (la de la sesión, como el resto del lado cliente);
//  · BPO: las firmas que deja ver el selector «Cliente» (una o las 4).
// El maestro de activos (instrumentos, precios, series, ficha, atributos, versiones, documentos) es de mercado y es
// el mismo en todas las firmas: se toma la unión de los instrumentos de las firmas visibles. Lo que es de cada firma
// —carteras, posiciones, valor y peso en la firma (activos-mercado), contribución, cola de altas— se lee por firma.
// Las sumas entre firmas se hacen aquí con decimal.js; las pantallas solo dan formato.
//
// Uso: `await prepararActivos(firmas)` (o `use(prepararActivos(firmas))` en React) y luego `fijarAlcance(firmas)`
// antes de leer. Las funciones de lectura son síncronas y leen el alcance fijado.
import Decimal from 'decimal.js'
import { cargarDatos, cargarExtra, datosEnCache, extraEnCache } from '@/datos/firmas-carga'
import { firmaActiva, firmaCatalogo } from '@/datos/firma-seleccion'
import type { Cartera, Custodio, DatosApex, Familia, Instrumento, Posicion, PrecioAlCorte, PuntoSerie, TipoCambio } from '@/varenne/tipos'

/** Extras de cada firma que lee Activos. */
const EXTRAS = ['activos-mercado', 'activos-ficha', 'activos-altas', 'clisolic'] as const

const promesas = new Map<string, Promise<void>>()

/** Carga (una vez) los datos y extras de las firmas indicadas. Devuelve siempre la misma promesa por conjunto. */
export function prepararActivos(firmas: readonly string[]): Promise<void> {
  const clave = firmas.join(',')
  let p = promesas.get(clave)
  if (!p) {
    const q = Promise.all(firmas.flatMap((f) => [cargarDatos(f), ...EXTRAS.map((n) => cargarExtra(f, n))])).then(() => {
      // Marca la promesa como resuelta a la manera de React (use() no vuelve a suspender con ella).
      Object.assign(q, { status: 'fulfilled', value: undefined })
    })
    p = q
    promesas.set(clave, p)
  }
  return p
}

// ───────────────────────── alcance ─────────────────────────

// Por omisión, la firma activa (ya cargada: el lado cliente y las pruebas no necesitan preparar nada).
let FIRMAS_VISIBLES: string[] = [firmaActiva()]
await prepararActivos(FIRMAS_VISIBLES)
let CLAVE = FIRMAS_VISIBLES.join(',')

/** Fija las firmas que se leen (deben estar preparadas). */
export function fijarAlcance(firmas: readonly string[]): void {
  if (!firmas.length) return
  const c = firmas.join(',')
  if (c === CLAVE) return
  FIRMAS_VISIBLES = [...firmas]
  CLAVE = c
  memo.clear()
}

export const firmasVisibles = (): readonly string[] => FIRMAS_VISIBLES
/** Más de una firma a la vista (BPO con «Todos los clientes»). */
export const esUniverso = (): boolean => FIRMAS_VISIBLES.length > 1
export const claveAlcance = (): string => CLAVE
export const cortoFirma = (id: string): string => firmaCatalogo(id)?.corto ?? id
export const nombreFirma = (id: string): string => firmaCatalogo(id)?.nombre ?? id

const datos = (f: string): DatosApex => {
  const d = datosEnCache(f)
  if (!d) throw new Error(`Activos: la firma ${f} no está cargada (usa prepararActivos)`)
  return d
}
export const extra = <T>(f: string, nombre: (typeof EXTRAS)[number]): T => {
  const x = extraEnCache<T>(f, nombre)
  if (x === null) throw new Error(`Activos: el extra ${nombre} de ${f} no está cargado`)
  return x
}
/** Firma de referencia del maestro (la primera visible): ficha, atributos y versiones son iguales en todas. */
export const firmaMaestro = (): string => FIRMAS_VISIBLES[0]!

const memo = new Map<string, unknown>()
function memoizar<T>(k: string, f: () => T): T {
  if (memo.has(k)) return memo.get(k) as T
  const v = f()
  memo.set(k, v)
  return v
}

// ───────────────────────── maestro de mercado ─────────────────────────

/** Instrumentos de las firmas visibles (unión, en el orden de la primera firma y luego los propios de las demás). */
export const instrumentos = (): Instrumento[] =>
  memoizar('ins', () => {
    const vistos = new Map<string, Instrumento>()
    for (const f of FIRMAS_VISIBLES) for (const i of datos(f).instrumentos) if (!vistos.has(i.id)) vistos.set(i.id, i)
    return [...vistos.values()]
  })

const indice = <T>(k: string, xs: () => [string, T][]) => memoizar(k, () => new Map(xs()))

export const instrumento = (id: string): Instrumento | undefined =>
  indice('ins#', () => instrumentos().map((i) => [i.id, i] as [string, Instrumento])).get(id)

export const precioDe = (id: string): PrecioAlCorte | undefined =>
  indice('px#', () => {
    const out: [string, PrecioAlCorte][] = []
    for (const f of [...FIRMAS_VISIBLES].reverse()) for (const p of datos(f).precios) out.push([p.instrumentoId, p])
    return out
  }).get(id)

export const precios = (): PrecioAlCorte[] =>
  memoizar('px', () => instrumentos().map((i) => precioDe(i.id)).filter((p): p is PrecioAlCorte => !!p))

export const seriePrecio = (id: string): readonly PuntoSerie[] => {
  for (const f of FIRMAS_VISIBLES) {
    const s = datos(f).seriesPrecio[id]
    if (s) return s
  }
  return []
}

export const tiposDeCambio = (): readonly TipoCambio[] => datos(firmaMaestro()).tiposDeCambio

export const custodios = (): Custodio[] =>
  memoizar('cus', () => {
    const m = new Map<string, Custodio>()
    for (const f of FIRMAS_VISIBLES) for (const c of datos(f).custodios) if (!m.has(c.id)) m.set(c.id, c)
    return [...m.values()]
  })
export const custodio = (id: string): Custodio | undefined => custodios().find((c) => c.id === id)

export const corte = (): string => datos(firmaMaestro()).firma.corte

// ───────────────────────── de cada firma ─────────────────────────

/** Posición con la firma a la que pertenece (los ids de cartera y cuenta son locales a cada firma). */
export type PosicionFirma = Posicion & { firmaId: string }

export const posiciones = (): PosicionFirma[] =>
  memoizar('pos', () => FIRMAS_VISIBLES.flatMap((f) => datos(f).posiciones.map((p) => ({ ...p, firmaId: f }))))

export const posicionesDe = (id: string): PosicionFirma[] =>
  indice('pos#', () => {
    const m = new Map<string, PosicionFirma[]>()
    for (const p of posiciones()) m.set(p.instrumentoId, [...(m.get(p.instrumentoId) ?? []), p])
    return [...m]
  }).get(id) ?? []

export const cartera = (firmaId: string, id: string): Cartera | undefined => datos(firmaId).carteras.find((c) => c.id === id)
export const familia = (firmaId: string, id: string): Familia | undefined => datos(firmaId).familias.find((c) => c.id === id)

export interface MercadoFirma {
  valores: { moneda: string; valor: string }[]
  valorClp: string
  pesoFirma: string
  var12: string | null
  vol3a: string | null
  rating: string
  escala: string
  riesgo: number
  duracion: string | null
}
const mercadoFirma = (f: string, id: string): MercadoFirma | undefined =>
  extra<{ instrumentos: Record<string, MercadoFirma> }>(f, 'activos-mercado').instrumentos[id]

/** Un cliente (firma) con posición en el activo: carteras y valor al corte en CLP. */
export interface PorCliente {
  firmaId: string
  corto: string
  carteras: number
  valorClp: string
  pesoFirma: string
}

/** Carteras y valor del activo en cada firma visible que lo tiene, en el orden del catálogo. */
export const porCliente = (id: string): PorCliente[] =>
  memoizar(`pc#${id}`, () =>
    FIRMAS_VISIBLES.flatMap((f) => {
      const n = new Set(posicionesDe(id).filter((p) => p.firmaId === f).map((p) => p.carteraId)).size
      const m = mercadoFirma(f, id)
      if (!n || !m) return []
      return [{ firmaId: f, corto: cortoFirma(f), carteras: n, valorClp: m.valorClp, pesoFirma: m.pesoFirma }]
    }),
  )

/**
 * Datos de mercado del activo en el alcance. Con una firma: los suyos. Con varias: valor (CLP y por moneda) sumado
 * con decimal.js entre firmas; peso «en la firma» no se suma (es de cada firma: va en porCliente). Rating, riesgo,
 * variación y volatilidad son del instrumento: iguales en todas.
 */
export const mercadoDe = (id: string): MercadoFirma | undefined =>
  memoizar(`mk#${id}`, () => {
    const xs = FIRMAS_VISIBLES.map((f) => mercadoFirma(f, id)).filter((m): m is MercadoFirma => !!m)
    if (!xs.length) return undefined
    if (FIRMAS_VISIBLES.length === 1) return xs[0]
    const porMoneda = new Map<string, Decimal>()
    for (const m of xs) for (const v of m.valores) porMoneda.set(v.moneda, (porMoneda.get(v.moneda) ?? new Decimal(0)).plus(v.valor))
    const base = xs[0]!
    return {
      ...base,
      valores: [...porMoneda].map(([moneda, v]) => ({ moneda, valor: v.toFixed(0) })),
      valorClp: xs.reduce((a, m) => a.plus(m.valorClp), new Decimal(0)).toFixed(0),
      pesoFirma: '',
    }
  })

/** Valor total al corte (CLP) de los activos de las firmas visibles: base de un peso «en los clientes». */
export const valorTotalClp = (): string =>
  memoizar('vt', () =>
    FIRMAS_VISIBLES.reduce(
      (a, f) =>
        Object.values(extra<{ instrumentos: Record<string, MercadoFirma> }>(f, 'activos-mercado').instrumentos).reduce(
          (b, m) => b.plus(m.valorClp),
          a,
        ),
      new Decimal(0),
    ).toFixed(0),
  )

/** Peso del activo en el valor de todos los clientes visibles (%, 2 decimales), con decimal.js. */
export const pesoClientes = (id: string): string => {
  const m = mercadoDe(id)
  const t = new Decimal(valorTotalClp())
  if (!m || t.isZero()) return '0'
  return new Decimal(m.valorClp).div(t).times(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2)
}

/** Contribución (puntos) de una posición, de la ficha de su firma. */
export const contribucion = (p: PosicionFirma): string =>
  extra<{ contribucion: Record<string, string> }>(p.firmaId, 'activos-ficha').contribucion[p.id] ?? '0'
