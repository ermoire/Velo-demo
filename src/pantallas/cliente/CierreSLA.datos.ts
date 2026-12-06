// Lecturas tipadas de «Cierre y SLA» (src/datos/extra/cierresla.json y su versión por firma): dato propio de la pantalla,
// de la firma activa (extraActiva). La pantalla solo busca y da formato.
import type CIERRESLA from '@/datos/extra/cierresla.json'
import { extraActiva } from '@/datos/firma-activa'

const datos = await extraActiva<typeof CIERRESLA>('cierresla')

export interface Alcance {
  id: string
  name: string
  sub: string
  nombre: string
  carteras: number
  cuadHoy: number
  cuadObs: number
  sinCuad: number
  famId: string | null
}
export interface Kpi {
  l: string
  v: string
  u: string
  s: string
  cls: string
}
export interface CeldaDia {
  btn: boolean
  flat: boolean
  d: number
  n: string
  cls: string
  t: string
  s: string
}
export interface PasoDia {
  h: string
  name: string
  d: string
  who: string
  cls: string
}
export interface AbiertoDia {
  fam: string | null
  t: string
  d: string
  tag: string
  cls: string
  href: string
}
export interface DiaCierre {
  title: string
  sub: string
  tag: string
  tagCls: string
  steps: PasoDia[]
  open: AbiertoDia[]
  clean: boolean
  openLbl: string
}
export interface Compromiso {
  name: string
  sub: string
  meta: string
  res: string
  det: string
  cls: string
  tag: string
  tagCls: string
  why: string
  serie: string[]
  tr: { h: string; cls: string }[]
}
export interface Causa {
  name: string
  sub: string
  n: string
  src: string
  bar: string
  done: string
  barCls: string
}
export interface MesCierre {
  id: string
  name: string
  sub: string
  lower: string
  actual: boolean
  diaInicial: number
  headline: string
  perName: string
  meta: Record<string, string>
  kpis: Record<string, Kpi[]>
  cells: CeldaDia[]
  calTitle: string
  dias: Record<string, DiaCierre>
  slaTitle: string
  slas: Compromiso[]
  qTitle: string
  causes: Causa[]
}
interface DatosCierre {
  rotulo: string
  corte: string
  mesInicial: string
  alcances: Alcance[]
  meses: MesCierre[]
  /** Textos fijos de la sección; las filas y el conteo salen de la cola de Quillay (ticketsHaciaLaFirma). */
  tickets: {
    sub: string
    nota: string
  }
  nota: string
}

export const CIERRE = datos as unknown as DatosCierre
export const ALCANCES = CIERRE.alcances
export const MESES = CIERRE.meses
export const mesDe = (id: string): MesCierre =>
  MESES.find((m) => m.id === id) ?? (MESES[0] as MesCierre)
export const alcanceDe = (id: string): Alcance =>
  ALCANCES.find((a) => a.id === id) ?? (ALCANCES[0] as Alcance)

/** Reemplaza los marcadores {n}, {cuadHoy}, {cuadObs} y {sinCuad} por las carteras del alcance. */
export function conAlcance(texto: string, a: Alcance): string {
  return texto
    .replace(/\{n\}/g, String(a.carteras))
    .replace(/\{cuadHoy\}/g, String(a.cuadHoy))
    .replace(/\{cuadObs\}/g, String(a.cuadObs))
    .replace(/\{sinCuad\}/g, String(a.sinCuad))
}
