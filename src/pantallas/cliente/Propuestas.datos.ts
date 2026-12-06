// Datos de Propuestas: propios de la pantalla y coherentes con Quillay (perfiles, clases raíz, banqueros).
// Los pesos de la propuesta son los del perfil de la firma; los importes de la propuesta de los datos vienen en el
// JSON; los de una propuesta creada o editada en la sesión salen del perfil × monto (decimal, Propuestas.sesion.ts).
import type PROPUESTAS from '@/datos/extra/propuestas.json'
import { extraActiva } from '@/datos/firma-activa'
import { DATOS, ETIQUETA_CLASE, nombrePersona, perfilDe } from '@/varenne/lectura'
import { anchoBarra, fechaCorta, millones, porcentaje } from '@/varenne/formato'
import { USUARIO_ID } from '@/datos/vistas-barra'
import type { ClaseRaiz } from '@/varenne/tipos'
import { montoPorClase, type EstadoPropuesta, type Propuesta, type PropuestaBase, type ResumenPropuestas } from './Propuestas.sesion'

// Extra de la firma activa (Quillay u otra de las 4 firmas: mismo formato).
const datos = await extraActiva<typeof PROPUESTAS>('propuestas')

export const ROTULO = datos.rotulo
export const DETALLE = datos.detalle
export const HOY = datos.hoy
export const montoMM = (v: string): string => millones(v, datos.moneda)
/** Cifra en millones sin unidad («1.900,0»). */
export const cifraMM = (v: string): string => montoMM(v).replace(/ MM .*$/, '')
export const UNIDAD_MM = montoMM('0').replace(/^\S+ /, '')

export const PROPUESTAS_BASE: PropuestaBase[] = datos.propuestas.map((p) => ({
  id: p.id,
  nombre: p.nombre,
  nota: p.nota,
  perfilId: p.perfilId,
  monto: p.monto,
  estado: p.estado,
  banqueroId: p.banqueroId,
  actualizada: p.actualizada,
}))

export const PERFILES: { id: string; nombre: string }[] = DATOS.perfiles.map((p) => ({ id: p.id, nombre: p.nombre }))
export const nombrePerfil = (id: string): string => perfilDe(id)?.nombre ?? id

export const BANQUEROS: { id: string; nombre: string }[] = [...new Set(datos.propuestas.map((p) => p.banqueroId))]
  .sort()
  .map((id) => ({ id, nombre: nombrePersona(id) }))
export const banquero = (id: string): string => nombrePersona(id)
export const quien = (personaId: string): string => (personaId === USUARIO_ID ? 'Tú' : nombrePersona(personaId))

/** Familias de la firma (Quillay) para sugerir a quién va una propuesta; se suman los prospectos del CRM. */
export const FAMILIAS: string[] = DATOS.familias.map((f) => f.nombre)

const PALABRAS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']
const enPalabras = (n: number): string => PALABRAS[n] ?? String(n)

/** «Cuatro propuestas en curso por 5.300,0 MM CLP; una espera respuesta hace 6 días.» */
export function tituloLista(r: ResumenPropuestas, esperaDiasDatos: string = datos.resumen.esperaDias): string {
  const curso = `${enPalabras(r.enCurso)} ${r.enCurso === 1 ? 'propuesta' : 'propuestas'} en curso por ${montoMM(r.monto)}`
  const n = r.enviadas.length
  if (n === 0) return `${curso}; ninguna espera respuesta.`
  const deDatos = r.enviadas.some((p) => p.en === undefined)
  const desde = deDatos ? `hace ${esperaDiasDatos} días` : 'desde hoy'
  if (n === 1) return `${curso}; una espera respuesta ${desde}.`
  return `${curso}; ${enPalabras(n).toLowerCase()} esperan respuesta, la más antigua ${desde}.`
}

export const fechaFila = (iso: string): string => fechaCorta(iso)

export interface FilaClase {
  clase: string
  hoy: string | null
  hoyAncho: string
  propuesta: string
  propuestaAncho: string
  monto: string
}

const esDetalle = (p: Propuesta): boolean => p.id === DETALLE.propuestaId && !p.editada

/** Clases de activo de la propuesta: % objetivo del perfil y monto; «hoy» solo para la propuesta que lo trae en los datos. */
export function clasesDe(p: Propuesta): FilaClase[] {
  const objetivo = perfilDe(p.perfilId)?.objetivo
  const conHoy = p.id === DETALLE.propuestaId
  return DETALLE.clases.map((c) => {
    const peso = objetivo?.[c.clase as ClaseRaiz] ?? '0'
    return {
      clase: ETIQUETA_CLASE[c.clase as ClaseRaiz],
      hoy: conHoy ? porcentaje(c.hoy, 0) : null,
      hoyAncho: conHoy ? anchoBarra(c.hoy) : '0',
      propuesta: porcentaje(peso, 0),
      propuestaAncho: anchoBarra(peso),
      monto: cifraMM(esDetalle(p) ? c.monto : montoPorClase(p.monto, peso)),
    }
  })
}

const LARGO: Record<EstadoPropuesta, string> = {
  Borrador: 'Propuesta en borrador',
  Enviada: 'Propuesta enviada',
  Aceptada: 'Propuesta aceptada',
  Rechazada: 'Propuesta rechazada',
}
export const estadoLargo = (e: EstadoPropuesta): string => LARGO[e]

export const tituloDetalle = (p: Propuesta): string =>
  esDetalle(p) ? DETALLE.titulo : `${p.nombre}: perfil ${nombrePerfil(p.perfilId).toLowerCase()} por ${montoMM(p.monto)}.`

/** Indicadores esperados: solo los de la propuesta de los datos con su perfil original. */
export const indicadoresDe = (p: Propuesta) => (p.id === DETALLE.propuestaId && p.perfilId === DETALLE.perfilId ? DETALLE.indicadores : [])

// Mismo corte y formato que el filtro de fecha de la barra («Hoy · 30 nov 2026»).
export const rotuloHoy = (): string => `Referencia interna · al ${fechaCorta(datos.hoy)} ${datos.hoy.slice(0, 4)}`
