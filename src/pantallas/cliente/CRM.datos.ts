// Datos del CRM: propios de la pantalla (no hay CRM en Quillay) y coherentes con la firma. Todo importe es un
// string decimal en pesos y se muestra con formato.millones. Los contadores se derivan de las filas (CRM.sesion.ts)
// y coinciden con el resumen del JSON mientras no haya cambios en la sesión.
import Decimal from 'decimal.js'
import type CRM from '@/datos/extra/crm.json'
import { extraActiva } from '@/datos/firma-activa'
import { millones, fechaCorta, numero } from '@/varenne/formato'
import { nombrePersona } from '@/varenne/lectura'
import { resumenPorMoneda } from '@/datos/vistas'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { idDe, type ActividadBase, type Etapa, type Prospecto, type ResumenAgenda, type ResumenEmbudo } from './CRM.sesion'

// Extra de la firma activa (Quillay u otra de las 4 firmas: mismo formato).
const datos = await extraActiva<typeof CRM>('crm')

export const ROTULO = datos.rotulo
export const MONEDA = datos.moneda
export const HOY = datos.hoy

export const montoMM = (v: string): string => millones(v, MONEDA)
/** Cifra en millones sin el rótulo de unidad («900,0»): el embudo lleva la unidad en el subtítulo. */
export const cifraMM = (v: string): string => montoMM(v).replace(/ MM .*$/, '')
/** Unidad de las cifras en millones («MM CLP»). */
export const UNIDAD_MM = montoMM('0').replace(/^\S+ /, '')

export const ETAPAS: Etapa[] = datos.etapas.map((e) => ({ id: e.id, nombre: e.nombre }))
export const nombreEtapa = (id: string): string => ETAPAS.find((e) => e.id === id)?.nombre ?? id

export const PROSPECTOS_BASE: Omit<Prospecto, 'creadoEn' | 'movidoEn'>[] = datos.etapas.flatMap((e) =>
  e.prospectos.map((p) => ({
    id: idDe(p.nombre),
    nombre: p.nombre,
    nota: p.nota,
    origen: p.origen,
    monto: p.monto,
    banqueroId: p.banqueroId,
    etapa: e.id,
  })),
)

export const ACTIVIDADES_BASE: ActividadBase[] = datos.actividades.map((a) => ({
  fecha: a.fecha,
  con: a.con,
  para: a.para,
  banqueroId: a.banqueroId,
  vencida: a.vencida,
}))

/** Banqueros que aparecen en el CRM (para los selectores). */
export const BANQUEROS: { id: string; nombre: string }[] = [
  ...new Set(
    [...datos.etapas.flatMap((e) => e.prospectos.map((p) => p.banqueroId)), ...datos.actividades.map((a) => a.banqueroId)].filter(
      (x): x is string => x !== null,
    ),
  ),
]
  .sort()
  .map((id) => ({ id, nombre: nombrePersona(id) }))

export const ORIGENES: { id: 'referida' | 'evento' | 'web' | 'otro'; nombre: string }[] = [
  { id: 'referida', nombre: 'Referida' },
  { id: 'evento', nombre: 'Evento' },
  { id: 'web', nombre: 'Sitio web' },
  { id: 'otro', nombre: 'Otro' },
]

/** Con quién puede ser una actividad: las familias y prospectos que ya están en el CRM. */
export const contactos = (ps: readonly Prospecto[]): string[] =>
  [...new Set([...datos.actividades.map((a) => a.con), ...ps.map((p) => p.nombre)])].sort((a, b) => a.localeCompare(b, 'es'))

/** Patrimonio en conversación como porcentaje del patrimonio administrado en la misma moneda (Quillay, último corte). */
export const pesoSobrePatrimonio = (monto: string): string => {
  const org = resumenPorMoneda().find((r) => r.moneda === MONEDA)
  if (!org || new Decimal(org.patrimonio).isZero()) return 'estimado por el CRM'
  const pct = new Decimal(monto).div(org.patrimonio).times(100).toFixed(1)
  return `${numero(pct, 1)} % del patrimonio actual en ${MONEDA}`
}

const PALABRAS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']
/** «siete» para 7; cifras sobre diez quedan en número. */
const enPalabras = (n: number, femenino = false): string => {
  const w = PALABRAS[n] ?? String(n)
  return femenino && n === 1 ? 'una' : w
}
const pl = (n: number, uno: string, varios: string): string => (n === 1 ? uno : varios)
const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1)

export const tituloEmbudo = (r: ResumenEmbudo): string => {
  const base = `${mayuscula(enPalabras(r.activos))} ${pl(r.activos, 'prospecto', 'prospectos')}`
  const n = r.cierre.length
  if (n === 0) return `${base}, ninguno en cierre.`
  if (n === 1) return `${base}, uno en cierre: ${r.cierre[0]!.nombre} por ${montoMM(r.montoCierre)}.`
  return `${base}, ${enPalabras(n)} en cierre por ${montoMM(r.montoCierre)}.`
}

export const tituloActividades = (r: ResumenAgenda): string => {
  const v = r.vencidos
  const s = r.semana
  const venc = v === 0 ? 'No hay seguimientos vencidos' : v === 1 ? 'Un seguimiento está vencido' : `${mayuscula(enPalabras(v))} seguimientos están vencidos`
  const reu = s === 0 ? 'no hay reuniones esta semana' : `hay ${enPalabras(s, true)} ${pl(s, 'reunión', 'reuniones')} esta semana`
  return `${venc} y ${reu}.`
}

export const subReuniones = (n: number): string =>
  n === 0 ? 'ninguna es revisión trimestral' : `${n} ${pl(n, 'es revisión trimestral', 'son revisiones trimestrales')}`

export const banquero = (id: string | null): string => (id === null ? 'sin asignar' : nombrePersona(id))
/** «Tú» para quien usa el portal; el nombre para el resto. */
export const quien = (personaId: string): string => (personaId === USUARIO_ID ? 'Tú' : nombrePersona(personaId))

export const detalleProspecto = (p: Prospecto): string => `${p.nota ? p.nota + ' · ' : ''}${cifraMM(p.monto)} · ${banquero(p.banqueroId)}`

export const fechaActividad = (iso: string): string => fechaCorta(iso)

// Mismo corte y formato que el filtro de fecha de la barra («Hoy · 30 nov 2026»).
export const rotuloHoy = (): string => `Referencia interna del CRM · al ${fechaCorta(datos.hoy)} ${datos.hoy.slice(0, 4)}`
