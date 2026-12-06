// Resultados de los controles de QA que requieren una cuenta: src/datos/extra/qa.json, generado una sola vez por
// scripts/generar-qa.mjs a partir de Quillay, referencias.json y linaje.json. Aquí solo se busca: nada se calcula.
import type QA_Q from '@/datos/extra/qa.json'
import { extraActiva } from '@/datos/firma-activa'

const datos = await extraActiva<typeof QA_Q>('qa')

export interface QaRentabilidad {
  carteraId: string
  perfilId: string
  moneda: string
  /** TWR del mes (la del cierre o, si quedó pendiente, la encadenada de sus subperíodos). */
  twr: string | null
  referencia: string | null
  mwr: string | null
  flujo: string
  meses: number
  brecha: string | null
  difMwr: string | null
  /** Variación del valor del mes sin flujos, en %. */
  implicita: string | null
  difImplicita: string | null
  media: string | null
  desvio: string | null
  z: string | null
  /** Controles que la cartera no pasa. */
  fuera: string[]
}

export interface QaRollforward {
  posicionId: string
  inicial: string
  movimientos: string
  final: string
  diferencia: string
}

export interface QaConcentracion {
  carteraId: string
  emisor: string
  peso: string
  limite: string
  exceso: string
  posicionIds: string[]
}

interface Datos {
  corte: string
  periodo: string
  umbrales: { R01: Record<string, string>; R02: string; R03: string; R04: string }
  rentabilidades: QaRentabilidad[]
  rollforward: { revisados: number; anterior: string; excepciones: QaRollforward[] }
  concentracion: { revisados: number; excepciones: QaConcentracion[] }
}

export const QA = datos as unknown as Datos
export const qaRentabilidad = (carteraId: string): QaRentabilidad | undefined => QA.rentabilidades.find((r) => r.carteraId === carteraId)
