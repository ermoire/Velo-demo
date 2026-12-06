// El DatosApex de la firma activa (localStorage 'varenne:firma'; por defecto Quillay Patrimonial).
// Carga solo el archivo de esa firma (await de nivel superior: los módulos que lo importan esperan a que llegue).
// src/varenne/lectura.ts lo importa en lugar de quillay.json: todas las pantallas leen la firma activa.
import type { DatosApex } from '@/varenne/tipos'
import { firmaActiva } from './firma-seleccion'
import { cargarDatos, cargarExtra } from './firmas-carga'

export const FIRMA_ACTIVA: string = firmaActiva()

const datos: DatosApex = await cargarDatos(FIRMA_ACTIVA)
export default datos

/**
 * Un extra de la firma activa (src/datos/extra/<nombre>.json en Quillay; src/datos/extra/firmas/<ID>/<nombre>.json en
 * las demás). Uso en un módulo de datos de pantalla, con await de nivel superior y el tipo del JSON de Quillay:
 *
 *   import type CRM from '@/datos/extra/crm.json'
 *   const datos = await extraActiva<typeof CRM>('crm')
 */
export const extraActiva = <T = unknown>(nombre: string): Promise<T> => cargarExtra<T>(FIRMA_ACTIVA, nombre)
