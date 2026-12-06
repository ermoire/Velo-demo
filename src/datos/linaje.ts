// Linaje de cada posición y rentabilidad por posición: src/datos/extra/linaje.json, generado una sola vez por
// scripts/generar-linaje.mjs a partir de Quillay (archivos, filas, reglas y procesos que llevan una fila del archivo
// del custodio a la cifra del cierre; peso promedio, rentabilidad y contribución por ventana; renta fija y eventos).
// Aquí solo se busca: ninguna función suma, pondera ni convierte importes.
import type LINAJE_JSON from '@/datos/extra/linaje.json'
import { extraActiva } from '@/datos/firma-activa'

// Extra de la firma activa (docs/DATOS-FIRMAS.md).
const datos = await extraActiva<typeof LINAJE_JSON>('linaje')

/** [peso promedio, rentabilidad, contribución, efecto precio, efecto ingresos, efecto moneda, ingresos, precio inicial]. */
export type RentPosicion = readonly [string, string, string, string, string, string, string, string]
/** [peso promedio, rentabilidad, contribución, ingresos] de una clase en la cartera. */
export type RentClase = readonly [string, string, string, string]

export interface EventoInstrumento {
  tipo: 'vencimiento' | 'cupon' | 'dividendo' | 'distribucion' | 'llamado'
  fecha: string
}

export interface LinajePosicion {
  fila: number
  entregaId: string
  filaId: string
  nemotecnico: string
  hecho: string
  tiempos: { leida: string; clasificada: string; precio: string; valorizada: string; conciliada: string }
  tir: string | null
  duracion: string | null
  /** Miles de CLP (cartera en pesos) o USD. */
  dv01: string | null
  devengado: string | null
  evento: EventoInstrumento | null
  lotes: { n: number; desde: string } | null
  garantia: string | null
  emisor: { nombre: string; peso: string } | null
  rent: Readonly<Record<string, RentPosicion>>
}

export interface LinajeCartera {
  clases: Readonly<
    Record<string, { ventanas: Readonly<Record<string, RentClase>>; noRealizado: string; dv01: string | null; devengado: string | null; duracion: string | null }>
  >
  sumaContrib: Readonly<Record<string, string>>
  preparadoPor: string
  preparadoEn: string
  revisadoPor: string
  revisadoEn: string
}

export interface Regla {
  id: string
  version: string
  vigenteDesde: string
  aprobadaPor: string
  via: string
  lector: string
}

interface Datos {
  corte: string
  procesos: { ingesta: string; mapeo: string; precios: string; valorizacion: string; conciliacion: string }
  reglas: Readonly<Record<string, Regla>>
  archivos: Readonly<Record<string, { artefacto: string }>>
  carteras: Readonly<Record<string, LinajeCartera>>
  posiciones: Readonly<Record<string, LinajePosicion>>
}

export const LINAJE = datos as unknown as Datos
export const PROCESOS = LINAJE.procesos
export const linajeDe = (posicionId: string): LinajePosicion | undefined => LINAJE.posiciones[posicionId]
export const linajeCartera = (carteraId: string): LinajeCartera | undefined => LINAJE.carteras[carteraId]
export const reglaDe = (custodioId: string): Regla | undefined => LINAJE.reglas[custodioId]
export const artefactoDe = (entregaId: string): string | undefined => LINAJE.archivos[entregaId]?.artefacto
