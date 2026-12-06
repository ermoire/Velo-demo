// Selectores compartidos por las pantallas. Lo único que hacen es leer (src/varenne/lectura) y dar formato
// (src/varenne/formato): ninguna pantalla calcula. Si una cifra no existe en el JSON → «Sin dato», nunca 0.
// Una misma cartera tiene UN patrimonio: todas las pantallas lo piden aquí (Cartola, Posiciones, Carteras, Head…).
import { DATOS, alcancePorClave, cartera, familia, carterasDe } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import type { Alcance, ResumenMoneda } from '@/varenne/tipos'

/** Cifra que la firma no informa: nunca se muestra 0 ni «Sin dato». */
export const SIN_DATO = 'Sin registro'

/** Aplica `f` al valor o devuelve «Sin dato» si falta (null, undefined o vacío). */
export function conDato<T>(v: T | null | undefined, f: (x: T) => string): string {
  return v === null || v === undefined || (v as unknown) === '' ? SIN_DATO : f(v)
}

export const CORTE = DATOS.firma.corte
export const FIRMA = DATOS.firma.nombre
/** «Corte 30 nov 2026 · dato de ejemplo». Cada grupo de cifras lleva su fecha de corte. */
export const rotuloCorte = (): string => `Corte ${fecha(CORTE)}`

export function alcance(clave = 'organizacion'): Alcance | undefined {
  return alcancePorClave(clave)
}

/** Resumen por moneda de un alcance (la organización suma CLP y USD por separado, nunca juntos). */
export function resumenPorMoneda(clave = 'organizacion'): readonly ResumenMoneda[] {
  return alcancePorClave(clave)?.monedas ?? []
}

/** Patrimonio de una cartera en su moneda base, tal como lo persistió el generador. */
export function patrimonioCartera(carteraId: string): { valor: string; moneda: string } | null {
  const r = alcancePorClave(`cartera:${carteraId}`)?.monedas[0]
  return r ? { valor: r.patrimonio, moneda: r.moneda } : null
}

/** Patrimonio de una familia, por moneda (una cartera por moneda base; no se mezclan). */
export function patrimonioFamilia(familiaId: string): { valor: string; moneda: string }[] {
  return resumenPorMoneda(`familia:${familiaId}`).map((r) => ({ valor: r.patrimonio, moneda: r.moneda }))
}

export const carterasDeFamilia = (familiaId: string) => {
  const a = alcancePorClave(`familia:${familiaId}`)
  return a ? carterasDe(a) : []
}

export { DATOS, cartera, familia }
