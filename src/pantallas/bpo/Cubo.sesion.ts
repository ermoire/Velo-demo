// Estado de sesión del cubo BPO: cubos guardados y borradores de reporte, por configuración del cubo.
// Solo los lee /bpo/cubo (claves con prefijo de ruta, ver docs/ACCIONES.md).
import { definirMapa } from '@/comp/sesion'

export interface CuboGuardado {
  nombre: string
  en: number
}

export const CUBOS_GUARDADOS = definirMapa<CuboGuardado>('bpo.cubo.guardados')
export const REPORTES_CUBO = definirMapa<CuboGuardado>('bpo.cubo.reportes')

/** Configuración del cubo: cliente (todas o firma), moneda, filas, columnas y período. */
export const claveCubo = (alcance: string, cur: string, rd: string, cd: string, per: string): string =>
  [alcance, cur, rd, cd, per].join('|')
