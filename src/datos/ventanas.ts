// Ventanas de entrega por custodio: única fuente en src/datos/extra/ventanas.json (dato propio).
// Quillay trae la hora de llegada y si llegó a tiempo, pero no la ventana pactada.
import VQ from '@/datos/extra/ventanas.json'
import V02 from '@/datos/extra/firmas/ORG-EJ-02/ventanas.json'
import V03 from '@/datos/extra/firmas/ORG-EJ-03/ventanas.json'
import V04 from '@/datos/extra/firmas/ORG-EJ-04/ventanas.json'
import { extraActiva } from '@/datos/firma-activa'
import { SIN_DATO } from '@/datos/vistas'

const VENTANAS = await extraActiva<typeof VQ>('ventanas')

export interface Ventana {
  custodioId: string
  canal: string
  desde: string
  hasta: string
  corte: string
  requerido: boolean
}

export const ROTULO_VENTANAS: string = VENTANAS.rotulo
export const DIA_VENTANA: string = VENTANAS.dia
/** Día en que se esperan los archivos del corte vigente (AAAA-MM-DD). */
export const FECHA_ENTREGA: string = VENTANAS.fechaEntrega

export const ventanaDe = (custodioId: string): Ventana | undefined => VENTANAS.custodios.find((v) => v.custodioId === custodioId)

export interface VentanaFuente {
  id: string
  nombre: string
  canal: string
  desde: string
  hasta: string
  corte: string
  requerido: boolean
}
/** Ventana de una fuente de precios (Banco Central, administradoras, proveedores), por su id «FTE-…». */
export const ventanaFuente = (id: string): VentanaFuente | undefined => VENTANAS.fuentes.find((v) => v.id === id)

/** «SFTP · 06:00 a 09:00 · corte 10:00», o «Sin dato». */
export function textoVentana(custodioId: string): string {
  const v = ventanaDe(custodioId)
  return v ? `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}` : SIN_DATO
}

/** Ventana del proveedor de precios (opcional): «SFTP · 07:00 a 07:30 · corte 08:30». */
export function textoVentanaPrecios(): string {
  const v = VENTANAS.proveedorPrecios
  return `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}`
}

/** Ventanas de custodios de cada firma que atiende el BPO (cada una en su ventanas.json; Quillay en el de arriba). */
const POR_FIRMA: Record<string, { custodios: Ventana[] }> = {
  'ORG-EJ-01': VQ,
  'ORG-EJ-02': V02,
  'ORG-EJ-03': V03,
  'ORG-EJ-04': V04,
}
/** Ventana pactada de un custodio con una firma dada (multi-cliente del BPO). */
export const ventanaDeFirma = (firmaId: string, custodioId: string): Ventana | undefined =>
  (POR_FIRMA[firmaId] ?? VQ).custodios.find((v) => v.custodioId === custodioId)
