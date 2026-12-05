// Aritmética de presentación de «Carteras» (BPO), con decimal.js: encadenar los TWR mensuales persistidos en una
// curva acumulada, sumar valores y pesos de un conjunto de posiciones y expresar una parte como % de un total.
// Las cifras de entrada salen siempre de src/datos/quillay.json o de src/datos/extra (vía sus selectores).
import Decimal from 'decimal.js'

const D = (x: string | null | undefined) => new Decimal(x ?? '0')

/** Curva acumulada en % a partir de rentabilidades mensuales en %: empieza en 0 y encadena (1 + r) mes a mes. */
export function acumular(pcts: readonly (string | null)[]): string[] {
  let f = new Decimal(1)
  const out = ['0']
  for (const p of pcts) {
    f = f.times(D(p).div(100).plus(1))
    out.push(f.minus(1).times(100).toFixed(4))
  }
  return out
}

export const sumar = (xs: readonly (string | null | undefined)[]): string => xs.reduce((s, x) => s.plus(D(x)), new Decimal(0)).toFixed(6)

export const restar = (a: string | null | undefined, b: string | null | undefined): string => D(a).minus(D(b)).toFixed(6)

/** Parte como % del total (cero si el total es cero). */
export function proporcion(parte: string | null | undefined, total: string | null | undefined): string {
  const t = D(total)
  return t.isZero() ? '0' : D(parte).div(t).times(100).toFixed(4)
}

/**
 * Peso por clase de un conjunto de carteras de una misma moneda: suma del valor de cada clase sobre la suma de su
 * patrimonio. Sirve para el total del mapa de política y para las filas que agrupan una familia.
 */
export function pesosDeConjunto(
  carteras: readonly { patrimonio: string; clases: Readonly<Record<string, string>> }[],
  claves: readonly string[],
): { patrimonio: string; pesos: Record<string, string> } {
  const pat = sumar(carteras.map((c) => c.patrimonio))
  const pesos: Record<string, string> = {}
  for (const k of claves) pesos[k] = proporcion(sumar(carteras.map((c) => c.clases[k] ?? '0')), pat)
  return { patrimonio: pat, pesos }
}
