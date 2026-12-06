// Rentabilidad, referencias y política de inversión que Quillay no trae: src/datos/extra/referencias.json, generado una
// sola vez por scripts/generar-referencias.mjs a partir de Quillay (series de referencia por perfil y moneda, rangos de
// la política, TWR de familias y firma, atribución, riesgo, costos, renta fija, flujos esperados, fondos privados).
// Aquí solo se busca: ninguna función suma, pondera ni convierte importes. Todas las pantallas leen de este módulo,
// así una misma cifra (p. ej. la referencia de un perfil) es la misma en todas.
import type REFERENCIAS from '@/datos/extra/referencias.json'
import { extraActiva } from '@/datos/firma-activa'
import { DATOS, cartera, perfilDe, rentabilidad } from '@/varenne/lectura'
import type { ClaseRaiz, PuenteLinea } from '@/varenne/tipos'

// Extra de la firma activa (mismo formato en las 4 firmas).
const datos = await extraActiva<typeof REFERENCIAS>('referencias')

export interface SerieReferencia {
  nombre: string
  meses: Readonly<Record<string, string>>
  ventanas: Readonly<Record<string, string>>
}
export interface Rango {
  min: string
  max: string
}
export interface CostosVentana {
  montos: readonly string[]
  pcts: readonly string[]
  total: string
  pct: string
}
export interface RentaFija {
  valor: string
  peso: string
  tir: string
  duracion: string
  dv01: string
  devengado: string
  vencimientos: readonly { anio: string; monto: string }[]
  clasificacion: readonly { etiqueta: string; peso: string }[]
}
export interface Riesgo {
  volatilidad: string
  maximaCaida: string
  mesesCaida: string
  sharpe: string
  tasaLibre: string
  beta: string
  caidas: readonly { mes: string; pct: string }[]
}
export interface AlcanceRef {
  /** TWR de familias y firma (las carteras la traen del cierre). */
  twr?: Readonly<Record<string, string>>
  twrMeses?: Readonly<Record<string, string>>
  referencia: Readonly<Record<string, string>>
  exceso: Readonly<Record<string, string>>
  referenciaMeses: Readonly<Record<string, string>>
  riesgo: Riesgo
  region: readonly { etiqueta: string; peso: string }[]
  liquidez: { plazos: readonly { plazo: string; peso: string }[]; sieteDias: string }
  concentracion: { cinco: string; diez: string }
  rentaFija: RentaFija | null
  flujosEsperados: { meses: readonly { mes: string; cupones: string; dividendos: string; vencimientos: string; total: string }[]; rentas: string; total: string }
  atribucion: Readonly<Record<string, Readonly<Partial<Record<ClaseRaiz, string>>>>>
  tirDinero: Readonly<Record<string, string>>
  cambiario: Readonly<Record<string, { cambiario: string; valorizacion: string }>>
  costos: Readonly<Record<string, CostosVentana>>
  ter: string | null
  mensual: readonly { mes: string; flujosNetos: string; resultado: string }[]
  capitalAportado: string
  desvios?: Readonly<Record<ClaseRaiz, { desvio: string; estado: 'dentro' | 'sobre' | 'bajo' }>>
  fueraDeRango?: string
  /** Año calendario encadenado de una cartera y de su referencia. */
  anual?: Readonly<Record<string, { twr: string; referencia: string }>>
  realizado: string
  ventasAnio: string
}
interface Datos {
  corte: string
  referencias: Readonly<Record<string, { perfilId: string; composicion: string; CLP: SerieReferencia; USD: SerieReferencia }>>
  politica: Readonly<Record<string, { rangos: Readonly<Record<ClaseRaiz, Rango>>; limiteEmisor: string; version: string; vigenteDesde: string }>>
  completadas: Readonly<Record<string, { twr: Readonly<Record<string, { pct: string; fraccion: string }>>; mes: string; pctMes: string | null }>>
  conceptosCosto: readonly { concepto: string; como: string }[]
  plazos: readonly string[]
  alcances: Readonly<Record<string, Readonly<Record<string, AlcanceRef>>>>
  fondosPrivados: Readonly<Record<string, { tvpi: string; dpi: string; tir: string; porLlamar: string; navAl: string; anioInicial: string }>>
  banqueros: Readonly<Record<string, Readonly<Record<string, { twr: string; referencia: string; exceso: string }>>>>
}

// Extra de la firma activa (docs/DATOS-FIRMAS.md): los ids de cartera y familia son locales a cada firma.
export const REF = (await extraActiva<typeof REFERENCIAS>('referencias')) as unknown as Datos

/** Datos de rentabilidad de un alcance («organizacion», «familia:F01», «cartera:C01») en una moneda. */
export function refAlcance(clave: string, moneda: string): AlcanceRef | undefined {
  return REF.alcances[clave]?.[moneda]
}

/** TWR de una cartera en una ventana: la del cierre o, si quedó pendiente, la encadenada de sus subperíodos. */
export function twrCartera(carteraId: string, ventana: string): string | null {
  return rentabilidad(carteraId, ventana)?.pct ?? REF.completadas[carteraId]?.twr[ventana]?.pct ?? null
}

/** TWR mensual de una cartera para un cierre de su serie («2026-11-30»). */
export function pctMesCartera(carteraId: string, fechaCierre: string): string | null {
  const s = DATOS.series.find((x) => x.carteraId === carteraId)?.meses.find((m) => m.fecha === fechaCierre)
  if (s?.pct != null) return s.pct
  const c = REF.completadas[carteraId]
  return c && c.mes === fechaCierre.slice(0, 7) ? c.pctMes : null
}

/** Meses de la serie de una cartera con su TWR (incluye el mes que el cierre dejó pendiente). */
export function mesesCartera(carteraId: string): { fecha: string; pct: string }[] {
  const s = DATOS.series.find((x) => x.carteraId === carteraId)
  return (s?.meses ?? []).flatMap((m) => {
    const p = pctMesCartera(carteraId, m.fecha)
    return p === null ? [] : [{ fecha: m.fecha, pct: p }]
  })
}

/** TWR de cualquier alcance en una moneda y ventana. */
export function twrAlcance(clave: string, moneda: string, ventana: string): string | null {
  if (clave.startsWith('cartera:')) return twrCartera(clave.slice(8), ventana)
  return refAlcance(clave, moneda)?.twr?.[ventana] ?? null
}

/** TWR mensual (últimos 12 cierres) de cualquier alcance: [{mes 'AAAA-MM', pct}]. */
export function twrMesesAlcance(clave: string, moneda: string): { mes: string; pct: string }[] {
  if (clave.startsWith('cartera:')) return mesesCartera(clave.slice(8)).slice(-12).map((m) => ({ mes: m.fecha.slice(0, 7), pct: m.pct }))
  return Object.entries(refAlcance(clave, moneda)?.twrMeses ?? {}).map(([mes, pct]) => ({ mes, pct }))
}

/** Nombre de la referencia de un alcance: la del perfil de la cartera o la combinada de las carteras. */
export function nombreReferencia(clave: string, moneda: string): string {
  if (clave.startsWith('cartera:')) {
    const c = cartera(clave.slice(8))
    const p = c ? perfilDe(c.perfilId) : undefined
    const r = p ? REF.referencias[p.referenciaId] : undefined
    if (r) return (moneda === 'USD' ? r.USD : r.CLP).nombre
  }
  return `Referencia combinada ${moneda}`
}

/** Referencia y exceso (puntos) de un alcance en una ventana. */
export function referenciaAlcance(clave: string, moneda: string, ventana: string): { nombre: string; pct: string; exceso: string } | null {
  const a = refAlcance(clave, moneda)
  const pct = a?.referencia[ventana]
  const exceso = a?.exceso[ventana]
  return pct === undefined || exceso === undefined ? null : { nombre: nombreReferencia(clave, moneda), pct, exceso }
}

/** Serie mensual de la referencia de un perfil en una moneda. */
export function seriePerfil(perfilId: string, moneda: string): SerieReferencia | undefined {
  const p = perfilDe(perfilId)
  const r = p ? REF.referencias[p.referenciaId] : undefined
  return r ? (moneda === 'USD' ? r.USD : r.CLP) : undefined
}

export const rangoPolitica = (perfilId: string, clase: ClaseRaiz): Rango | undefined => REF.politica[perfilId]?.rangos[clase]
export const politicaDe = (perfilId: string) => REF.politica[perfilId]

/**
 * Puente con todas sus líneas: el efecto cambiario separado de la valorización (las dos suman la valorización del
 * cierre) y, si no hubo movimientos por confirmar, el pendiente en cero.
 */
export function puenteCompleto(puente: readonly PuenteLinea[], clave: string, moneda: string, ventana: string): PuenteLinea[] {
  const cam = refAlcance(clave, moneda)?.cambiario[ventana]
  return puente.map((l) => {
    if (l.clave === 'cambiario' && l.monto === null && cam) return { ...l, monto: cam.cambiario, motivo: null }
    if (l.clave === 'valorizacion' && cam) return { ...l, monto: cam.valorizacion }
    if (l.clave === 'pendiente' && l.monto === null) return { ...l, monto: '0', motivo: null }
    return l
  })
}

/** Aportes netos y resultado de un mes que el cierre no abre en ventana (antes de junio de 2026). */
export function mensualAlcance(clave: string, moneda: string, mes: string): { flujosNetos: string; resultado: string } | undefined {
  return refAlcance(clave, moneda)?.mensual.find((m) => m.mes === mes)
}

export const fondoPrivado = (instrumentoId: string) => REF.fondosPrivados[instrumentoId]
export const banqueroRef = (personaId: string, moneda: string) => REF.banqueros[personaId]?.[moneda]
export const CONCEPTOS_COSTO = REF.conceptosCosto
