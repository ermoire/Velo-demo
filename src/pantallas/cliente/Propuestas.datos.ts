// Datos de Propuestas: propios de la pantalla y coherentes con Quillay (perfiles, clases raíz, banqueros).
// Los pesos de la propuesta son los del perfil de la firma; los importes vienen en el JSON, no se calculan aquí.
import datos from '@/datos/extra/propuestas.json'
import { ETIQUETA_CLASE, nombrePersona, perfilDe } from '@/varenne/lectura'
import { anchoBarra, fechaCorta, millones, porcentaje } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'
import type { ClaseRaiz } from '@/varenne/tipos'

export const ROTULO = datos.rotulo
export const RESUMEN = datos.resumen
export const DETALLE = datos.detalle
export const montoMM = (v: string): string => millones(v, datos.moneda)

export interface FilaPropuesta {
  id: string
  nombre: string
  nota: string
  perfil: string
  monto: string
  estado: string
  tono: string
  banquero: string
  actualizada: string
  activa: boolean
}

export const propuestas = (): FilaPropuesta[] =>
  datos.propuestas.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    nota: p.nota,
    perfil: perfilDe(p.perfilId)?.nombre ?? SIN_DATO,
    monto: montoMM(p.monto),
    estado: p.estado,
    tono: p.tono,
    banquero: nombrePersona(p.banqueroId),
    actualizada: fechaCorta(p.actualizada),
    activa: p.id === datos.detalle.propuestaId,
  }))

export interface FilaClase {
  clase: string
  hoy: string
  hoyAncho: string
  propuesta: string
  propuestaAncho: string
  monto: string
}

export const clasesDetalle = (): FilaClase[] => {
  const objetivo = perfilDe(datos.detalle.perfilId)?.objetivo
  return datos.detalle.clases.map((c) => {
    const p = objetivo?.[c.clase as ClaseRaiz] ?? null
    return {
      clase: ETIQUETA_CLASE[c.clase as ClaseRaiz],
      hoy: porcentaje(c.hoy, 0),
      hoyAncho: anchoBarra(c.hoy),
      propuesta: p === null ? SIN_DATO : porcentaje(p, 0),
      propuestaAncho: p === null ? '0' : anchoBarra(p),
      monto: montoMM(c.monto),
    }
  })
}

// Mismo corte y formato que el filtro de fecha de la barra («Hoy · 30 nov 2026»).
export const rotuloHoy = (): string => `Referencia interna · al ${fechaCorta(datos.hoy)} ${datos.hoy.slice(0, 4)}`
