// Lo que Quillay no trae para Precios (BPO y cliente) y la ficha de Activos (cliente): única fuente en
// src/datos/extra/precios-extra.json, generado por scripts/generar-precios-extra.mjs (determinista).
// Por instrumento: precio según la cartola del custodio y su diferencia, segunda fuente (testigo), indicadores diarios
// de noviembre (estado de cada día hábil, rezago medio, días con desfase, mayor salto), volatilidad de 3 años y la
// ficha del maestro (rating, riesgo, sector, región, términos, documentos, alta y revisión). Todo viene calculado.
import type PRECIOS_EXTRA from '@/datos/extra/precios-extra.json'
import { extraActiva } from '@/datos/firma-activa'
import { nombreCustodio, nombrePersona } from '@/varenne/lectura'
import { fecha, numero } from '@/varenne/formato'
import type { PrecioAlCorte } from '@/varenne/tipos'

export interface CartolaCustodio {
  custodioId: string
  precio: string
  fecha: string
  difPct: string
}
export interface Testigo {
  fuente: string
  precio: string
  fecha: string
  difPct: string
}
export interface Diario {
  /** Precio vigente de cada día hábil del mes del corte (mismo orden que DIAS). */
  precios: string[]
  /** Un carácter por día hábil: «o» al día, «s» fuera de política. */
  estados: string
  rezagoMedio: string
  diasConDesfase: number
  mayorSalto: { pct: string; fecha: string }
}
export interface Terminos {
  cupon: string | null
  periodicidad: string
  vencimiento: string
  duracion: string
}
export interface Hito {
  fecha: string
  personaId: string
}
export interface Documento {
  nombre: string
  fecha: string
  formato: string
}
export interface FichaMaestro {
  /** Nemotécnico propio donde Quillay no lo trae; null si Quillay lo trae. */
  nemotecnico: string | null
  emisor: string | null
  rating: string
  clasificadora: string
  riesgo: number
  sector: string
  region: string
  tipoDeposito: string
  liquidacion: string
  indexacion: string
  terminos: Terminos | null
  fondo: { patrimonio: string; participes: number } | null
  alta: Hito
  revision: Hito
  ultimaEdicion: Hito
  documentos: Documento[]
}
export interface ExtraInstrumento {
  /** variacionMesPct: solo donde Quillay no la trae (caja y forward); si no, null. */
  precio: { variacionMesPct: string | null; cartola: CartolaCustodio; testigo: Testigo | null; diario: Diario }
  vol3a: string | null
  activo: FichaMaestro
}
export interface EventoBitacora {
  id: string
  fecha: string
  instrumentoId: string
  campo: string
  antes: string
  despues: string
  personaId: string
}

// Extra de la firma activa (docs/DATOS-FIRMAS.md).
const EXTRA = await extraActiva<typeof PRECIOS_EXTRA>('precios-extra')
const INSTRUMENTOS = EXTRA.instrumentos as unknown as Record<string, ExtraInstrumento>

/** Días hábiles del mes del corte (AAAA-MM-DD). */
export const DIAS: readonly string[] = EXTRA.dias
export const RESUMEN_MES = EXTRA.resumenMes
export const OPCIONES_ATRIBUTO: { sector: readonly string[]; region: readonly string[] } = EXTRA.opciones
/** Bitácora de cambios de definición del maestro, del más antiguo al más nuevo. */
export const BITACORA: readonly EventoBitacora[] = EXTRA.bitacora

export const extraDe = (instrumentoId: string): ExtraInstrumento | undefined => INSTRUMENTOS[instrumentoId]

/** Variación del mes del precio: la de Quillay o, si no la trae, la propia (caja y forward). */
export const variacionMes = (p: PrecioAlCorte): string | null => p.variacionMesPct ?? extraDe(p.instrumentoId)?.precio.variacionMesPct ?? null

// ───────────────────────── formato compartido ─────────────────────────

/** «+0,43 %» / «−13,91 %» / «0,00 %». */
export const difTxt = (pct: string): string => `${numero(pct, 2, true)} %`
/** ¿La diferencia es distinta de cero? */
export const difiere = (pct: string): boolean => !/^-?0(\.0+)?$/.test(pct)
/** «Andes Custodia». */
export const custodioCartola = (c: CartolaCustodio): string => nombreCustodio(c.custodioId)
/** «12,4 %» o, para derivados, la razón de que no se mida. */
export const volTxt = (v: string | null): string => (v === null ? 'No aplica (derivado)' : `${numero(v, 1)} %`)
/** «3 de 7». */
export const riesgoTxt = (n: number): string => `${n} de 7`
/** «Josefa Muñoz · 14-03-2026». */
export const hitoTxt = (h: Hito): string => `${nombrePersona(h.personaId)} · ${fecha(h.fecha)}`
/** «1,0 d». */
export const rezagoTxt = (v: string): string => `${numero(v, 1)} d`
