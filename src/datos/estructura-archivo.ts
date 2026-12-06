// Estructura ADR-058 de una firma sin cargar los DatosApex de las 4 (firmas.ts los carga todos). Para el cliente,
// que solo mira la firma activa.
import estructuraJson from '@/datos/extra/estructura.json'
import type { ArchivoEstructura, EstructuraFirma } from './estructura-tipos'

const ARCHIVO = estructuraJson as unknown as ArchivoEstructura

export function estructuraDeFirma(id: string): EstructuraFirma {
  const e = ARCHIVO.firmas[id]
  if (!e) throw new Error(`Sin estructura para la firma ${id}`)
  return e
}
