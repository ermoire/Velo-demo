// Datos propios de «Mis solicitudes» (src/datos/extra/clisolic.json), coherentes con Quillay Patrimonial.
// La pantalla solo lee: los plazos y las horas relativas vienen ya resueltos en el JSON.
import type CLISOLIC from '@/datos/extra/clisolic.json'
import { extraActiva } from '@/datos/firma-activa'

// Extra de la firma activa (Quillay: src/datos/extra/clisolic.json; las demás: extra/firmas/<ID>/clisolic.json).
const datos = await extraActiva<typeof CLISOLIC>('clisolic')

export type EstadoSolicitud = 0 | 1 | 2 | 3 | 4

export interface ActividadSolicitud {
  ts: string
  cuando: string
  who: string
  kind: 'c' | 's' | 'm' | 'e'
  st?: number
  txt: string
  body?: string
}

export interface PlazoSolicitud {
  sq: string
  txt: string
  sub: string
  bar: boolean
  pct?: number
  bcls?: string
}

export interface Solicitud {
  id: string
  title: string
  fam: string
  typ: string
  sev: string | null
  st: EstadoSolicitud
  asg: string | null
  created: string
  creadaCuando: string
  need: string
  met: boolean | null
  link: string | null
  restanteMin: number
  plazo: PlazoSolicitud
  acts: ActividadSolicitud[]
}

export const SOLICITUDES = datos.solicitudes as unknown as Solicitud[]
export const FAMILIAS_SOLICITUD: string[] = datos.familias
export const OBJETIVOS: Record<string, string[]> = datos.objetivos
export const ROTULO_SOLICITUDES = datos.rotulo
export const HOY_SOLICITUDES = datos.hoy
