// Origen: ermoire/varenne@d56202d app/piloto/_datos/formato.ts
/**
 * Formato es-CL de cifras que ya vienen calculadas como string decimal. Solo presentación: mueve la
 * coma, agrupa miles y redondea para mostrar (half-up, con BigInt). Nunca convierte a float ni opera
 * entre cifras (§3.10 de la v3). Negativos con el signo − (U+2212), como pide varenne-2.
 */

const MENOS = '−'

/** Redondea un string decimal a `dp` decimales (half-up) y devuelve [negativo, entero, fracción]. */
function partes(valor: string, dp: number): [boolean, string, string] {
  const limpio = valor.trim()
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(limpio)
  if (!m) throw new Error(`No es un decimal: ${valor}`)
  const neg = m[1] === '-'
  const ent = m[2] === '' || m[2] === undefined ? '0' : m[2]
  const fr = m[3] ?? ''
  const escala = 10n ** BigInt(dp)
  const todo = BigInt(ent + fr.padEnd(fr.length, '0') || '0')
  const den = 10n ** BigInt(fr.length)
  let q = (todo * escala) / den
  const resto = (todo * escala) % den
  if (resto * 2n >= den && den > 1n) q += 1n
  const s = q.toString().padStart(dp + 1, '0')
  const entero = dp > 0 ? s.slice(0, -dp) : s
  const frac = dp > 0 ? s.slice(-dp) : ''
  const esCero = /^0*$/.test(entero + frac)
  return [neg && !esCero, entero, frac]
}

function agrupar(entero: string): string {
  return entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** «1.234.567,89» con `dp` decimales. */
export function numero(valor: string, dp = 0, conSigno = false): string {
  const [neg, ent, fr] = partes(valor, dp)
  const cuerpo = `${agrupar(ent)}${dp > 0 ? `,${fr}` : ''}`
  if (neg) return `${MENOS}${cuerpo}`
  if (conSigno && !/^0*$/.test(ent + fr)) return `+${cuerpo}`
  return cuerpo
}

/** Decimales por moneda en tablas (unidad mínima declarada en el ejemplo). */
export function decimalesDe(moneda: string): number {
  return moneda === 'CLP' ? 0 : 2
}

/** Importe completo de tabla: «1.234.567» (CLP) o «12.345,67» (USD). */
export function monto(valor: string, moneda: string): string {
  return numero(valor, decimalesDe(moneda))
}

/** Importe con su moneda: «1.234.567 CLP». */
export function montoConMoneda(valor: string, moneda: string): string {
  return `${monto(valor, moneda)} ${etiquetaMoneda(moneda)}`
}

/**
 * Cifra de resumen en millones: CLP con 1 decimal y USD con 2 (cliente v2 §4.3). El rótulo es «MM»
 * (D-APEX-08, modificada por el dueño el 03-12-2026): en el uso financiero chileno «M» se lee como miles.
 */
export function millones(valor: string, moneda: string): string {
  const [neg, ent, fr] = partes(valor, 6)
  const desplazado = `${neg ? '-' : ''}${ent.length > 6 ? ent.slice(0, -6) : '0'}.${ent.length > 6 ? ent.slice(-6) : ent.padStart(6, '0')}${fr}`
  return `${numero(desplazado, moneda === 'CLP' ? 1 : 2)} MM ${etiquetaMoneda(moneda)}`
}

/** Porcentaje ya persistido: «2,06 %». */
export function porcentaje(valor: string | null, dp = 2, conSigno = false): string {
  if (valor === null) return 'Sin dato'
  return `${numero(valor, dp, conSigno)} %`
}

/** Precio en la moneda del instrumento. */
export function precio(valor: string, moneda: string): string {
  const dp = moneda === 'CLF' ? 4 : moneda === 'USD' ? 2 : 2
  return `${numero(valor, dp)} ${etiquetaMoneda(moneda)}`
}

export function cantidad(valor: string, dp: number): string {
  return numero(valor, dp)
}

export function etiquetaMoneda(moneda: string): string {
  return moneda === 'CLF' ? 'UF' : moneda
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

/** «30-11-2026». */
export function fecha(iso: string | null): string {
  if (iso === null) return 'Sin fecha'
  return `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`
}

/** «30 nov». */
export function fechaCorta(iso: string): string {
  return `${Number(iso.slice(8, 10))} ${MESES[Number(iso.slice(5, 7)) - 1] ?? ''}`
}

/** «nov 2026». */
export function mesCorto(iso: string): string {
  return `${MESES[Number(iso.slice(5, 7)) - 1] ?? ''} ${iso.slice(0, 4)}`
}

/** «noviembre de 2026». */
export function mesLargo(iso: string): string {
  return `${MESES_LARGOS[Number(iso.slice(5, 7)) - 1] ?? ''} de ${iso.slice(0, 4)}`
}

/** «02-12-2026 10:41 (hora de ejemplo)». La zona sale del dato, no de un literal de país. */
export function fechaHora(isoConZona: string): string {
  const f = isoConZona.slice(0, 10)
  const h = isoConZona.slice(11, 16)
  return `${fecha(f)} ${h}`
}

/** Plural simple: «1 posición», «3 posiciones». */
export function plural(n: number, uno: string, varios: string): string {
  return `${numero(String(n))} ${n === 1 ? uno : varios}`
}

/** Signo de un string decimal sin convertirlo a número. */
export function signo(valor: string | null): -1 | 0 | 1 {
  if (valor === null) return 0
  const t = valor.trim()
  if (/^[+-]?0*(\.0*)?$/.test(t)) return 0
  return t.startsWith('-') ? -1 : 1
}

/** Ancho de barra (0–100) para un peso persistido; presentación, no cálculo financiero. */
export function anchoBarra(peso: string): string {
  const [neg, ent, fr] = partes(peso, 1)
  if (neg) return '0'
  const v = `${ent}.${fr}`
  return Number(v) > 100 ? '100' : v
}
