// Ingesta: lo que Quillay no trae para el Flujo de ingesta (archivos de precios del corte e historial de recepción
// de cada archivo en los cierres anteriores). Única fuente: src/datos/extra/ingesta.json, que escribe
// scripts/generar-ingesta.mjs (determinista). Aquí solo se busca.
import ING from '@/datos/extra/ingesta.json'
import type { Entrega } from '@/varenne/tipos'

export interface EntregaPrecio extends Omit<Entrega, 'custodioId' | 'cuentaId'> {
  fuenteId: string
  nombre: string
}
export interface RecepcionPasada {
  cierre: string
  /** Día en que se esperaba el archivo (AAAA-MM-DD). */
  fecha: string
  recepcion: 'a_tiempo' | 'tarde' | 'faltante'
  hora: string | null
}

export const ENTREGAS_PRECIO: EntregaPrecio[] = ING.precios as EntregaPrecio[]
const HIST = ING.historial as Record<string, RecepcionPasada[]>
const DUR = ING.duracionControles as Record<string, string>

/** Recepción del archivo en los cierres anteriores, del más reciente al más antiguo. */
export const historialRecepcion = (entregaId: string): RecepcionPasada[] => HIST[entregaId] ?? []
/** Duración de un control de precios («6 s»), o undefined si no es de los de precios. */
export const duracionControlPrecio = (qc: string): string | undefined => DUR[qc]
