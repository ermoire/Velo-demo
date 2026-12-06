// Series de «Operación en vivo» (cliente) que Quillay no trae porque solo tiene un corte: días de respuesta del equipo
// de la familia por mes, carteras con diferencia abierta por día y cartolas y posiciones por día hábil del mes.
// Única fuente: src/datos/extra/operacion-cliente.json, que escribe scripts/generar-operacion-cliente.mjs (determinista).
// El último punto de cada serie coincide con el corte de Quillay. Aquí solo se lee.
import type OPCJ from '@/datos/extra/operacion-cliente.json'
import { extraActiva } from '@/datos/firma-activa'

const OPC = await extraActiva<typeof OPCJ>('operacion-cliente')

export interface RespuestaMes {
  mes: string
  /** Días hábiles promedio, decimal como string («1.4»). */
  dias: string
}
export interface DiferenciasDia {
  fecha: string
  carteras: number
}
export interface DiarioOperacion {
  fecha: string
  cartolas: number
  posiciones: number
}

export const respuestaPorMes = (): RespuestaMes[] => OPC.respuesta
export const diferenciasPorDia = (): DiferenciasDia[] => OPC.diferencias
export const diariosOperacion = (): DiarioOperacion[] => OPC.diarios
