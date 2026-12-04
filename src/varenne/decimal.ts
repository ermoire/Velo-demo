// Origen: ermoire/varenne@d56202d lib/decimal.ts
import DecimalJs from 'decimal.js'

/**
 * R4 de CLAUDE.md: importes, cantidades y precios se calculan en Decimal, nunca en float.
 * Este clon es la única configuración de aritmética del proyecto; importa `Decimal` desde
 * aquí y no desde `decimal.js` directamente.
 *
 * ADR-066 D2: la precisión de trabajo del motor financiero es 128 dígitos significativos
 * (working_precision = 128, contexto FINANCIAL_128 del golden GC-CALC-DEC-01). Ese contrato
 * enmienda prospectivamente la configuración 34 de ADR-006: la working precision es explícita
 * y no depende del default de la librería.
 *
 * `toExpNeg` y `toExpPos` empujan la notación exponencial fuera del rango que puede tener
 * un valor canónico real (capacidad 48 enteros / 30 fraccionales, ADR-066 D1), para que
 * `toString()` nunca devuelva "1e+21" en una UI, un reporte o una serialización API.
 *
 * ADR-066 D5: no hay redondeo implícito. El modo por defecto del clon sigue siendo
 * ROUND_HALF_UP para las rutas ya firmadas (CAP-CALC-VAL-01 R2, ADR-006), pero todo redondeo
 * nuevo debe pasar por `roundAtBoundary` con su RoundingBoundary explícito (escala, modo y
 * etapa); half-up a unidad menor dejó de ser una regla universal.
 */
export const Decimal = DecimalJs.clone({
  precision: 128,
  toExpNeg: -31,
  toExpPos: 64,
})

export type DecimalValue = InstanceType<typeof Decimal>

/** Modos de redondeo admitidos por un RoundingBoundary (ADR-066 D5, GC-CALC-DEC-01). */
export type BoundaryRoundingMode = 'ROUND_HALF_UP' | 'ROUND_HALF_EVEN' | 'ROUND_DOWN'

/** Etapas en que una FieldPrecisionRule puede autorizar redondeo (ADR-066 D3). */
export type RoundingStage =
  | 'INPUT'
  | 'COMPONENT'
  | 'EACH_LINE'
  | 'OPERATION'
  | 'PERIOD'
  | 'FINAL_TOTAL'
  | 'REPORT_FIELD'

/**
 * Un RoundingBoundary es el único punto donde un valor financiero se redondea.
 * Viene de una MethodVersion o FieldPrecisionRule; nunca se inventa en el punto de uso.
 */
export interface RoundingBoundary {
  scale: number
  mode: BoundaryRoundingMode
  stage: RoundingStage
}

const ROUNDING_MODE_CODES: Record<BoundaryRoundingMode, DecimalJs.Rounding> = {
  ROUND_HALF_UP: DecimalJs.ROUND_HALF_UP,
  ROUND_HALF_EVEN: DecimalJs.ROUND_HALF_EVEN,
  ROUND_DOWN: DecimalJs.ROUND_DOWN,
}

/**
 * Redondea `value` en un boundary autorizado y devuelve un Decimal nuevo; el canónico de
 * entrada no se modifica (GC-CALC-DEC-01 DEC-R08/DEC-R09: la cifra publicada y el canónico
 * son distinguibles). El llamador persiste input, output, escala, modo, stage y policy.
 */
export function roundAtBoundary(
  value: DecimalValue | string,
  boundary: RoundingBoundary,
): DecimalValue {
  if (!Number.isInteger(boundary.scale) || boundary.scale < 0) {
    throw new RangeError(`RoundingBoundary.scale inválido: ${boundary.scale}`)
  }
  const mode = ROUNDING_MODE_CODES[boundary.mode]
  if (mode === undefined) {
    throw new RangeError(`RoundingBoundary.mode desconocido: ${String(boundary.mode)}`)
  }
  return new Decimal(value).toDecimalPlaces(boundary.scale, mode)
}

/** Error de una operación decimal que rechaza en vez de producir NaN o Infinity. */
export class DecimalOperationError extends Error {
  readonly code: 'DIVISION_BY_ZERO'

  constructor(code: 'DIVISION_BY_ZERO', message: string) {
    super(message)
    this.name = 'DecimalOperationError'
    this.code = code
  }
}

/**
 * División fail-closed: un denominador cero se rechaza con DIVISION_BY_ZERO y nunca
 * produce NaN ni Infinity (ADR-066 D2, GC-CALC-DEC-01 DEC-A03: non_finite_values FORBIDDEN).
 */
export function divideExact(
  numerator: DecimalValue | string,
  denominator: DecimalValue | string,
): DecimalValue {
  const divisor = new Decimal(denominator)
  if (divisor.isZero()) {
    throw new DecimalOperationError('DIVISION_BY_ZERO', 'división por cero rechazada')
  }
  return new Decimal(numerator).div(divisor)
}
