// Datos del CRM: propios de la pantalla (no hay CRM en Quillay) y coherentes con la firma. Todo importe es un
// string decimal en pesos y se muestra con formato.millones; la pantalla no suma nada (los totales vienen en el JSON).
import Decimal from 'decimal.js'
import datos from '@/datos/extra/crm.json'
import { millones, fechaCorta, fecha, numero } from '@/varenne/formato'
import { nombrePersona } from '@/varenne/lectura'
import { SIN_DATO, resumenPorMoneda } from '@/datos/vistas'

export interface FilaProspecto {
  nombre: string
  detalle: string
}
export interface ColumnaEmbudo {
  id: string
  nombre: string
  filas: FilaProspecto[]
}
export interface FilaActividad {
  fecha: string
  con: string
  para: string
  banquero: string
  vencida: boolean
}

export const ROTULO = datos.rotulo
export const RESUMEN = datos.resumen
export const MONEDA = datos.moneda

export const montoMM = (v: string): string => millones(v, MONEDA)
/** Cifra en millones sin el rótulo de unidad («900,0»): el embudo lleva la unidad en el subtítulo. */
export const cifraMM = (v: string): string => montoMM(v).replace(/ MM .*$/, '')
/** Unidad de las cifras en millones («MM CLP»). */
export const UNIDAD_MM = montoMM('0').replace(/^\S+ /, '')

/** Patrimonio en conversación como porcentaje del patrimonio administrado en la misma moneda (Quillay, último corte). */
export const pesoSobrePatrimonio = (): string => {
  const org = resumenPorMoneda().find((r) => r.moneda === MONEDA)
  if (!org || new Decimal(org.patrimonio).isZero()) return 'estimado por el CRM'
  const pct = new Decimal(RESUMEN.patrimonioEnConversacion).div(org.patrimonio).times(100).toFixed(1)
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

export const tituloEmbudo = (): string => {
  const total = Number(RESUMEN.prospectosActivos)
  const cierre = datos.etapas.find((e) => e.id === 'cierre')?.prospectos.length ?? 0
  const base = `${mayuscula(enPalabras(total))} ${pl(total, 'prospecto', 'prospectos')}`
  if (cierre === 0) return `${base}, ninguno en cierre.`
  return `${base}, ${enPalabras(cierre)} en cierre: ${RESUMEN.enCierre.nombre} por ${montoMM(RESUMEN.enCierre.monto)}.`
}

export const tituloActividades = (): string => {
  const v = Number(RESUMEN.seguimientosVencidos)
  const r = Number(RESUMEN.reunionesSemana)
  const venc = v === 0 ? 'No hay seguimientos vencidos' : `${mayuscula(enPalabras(v))} ${pl(v, 'seguimiento está vencido', 'seguimientos están vencidos')}`
  const reu = r === 0 ? 'no hay reuniones esta semana' : `hay ${enPalabras(r, true)} ${pl(r, 'reunión', 'reuniones')} esta semana`
  return `${venc} y ${reu}.`
}

export const subReuniones = (): string => {
  const n = Number(RESUMEN.revisionesTrimestrales)
  return n === 0 ? 'ninguna es revisión trimestral' : `${n} ${pl(n, 'es revisión trimestral', 'son revisiones trimestrales')}`
}
const banquero = (id: string | null): string => (id === null ? 'sin asignar' : nombrePersona(id))

export const embudo = (): ColumnaEmbudo[] =>
  datos.etapas.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    filas: e.prospectos.map((p) => ({ nombre: p.nombre, detalle: `${p.nota} · ${cifraMM(p.monto)} · ${banquero(p.banqueroId)}` })),
  }))

export const actividades = (): FilaActividad[] =>
  datos.actividades.map((a) => ({ fecha: fechaCorta(a.fecha), con: a.con, para: a.para, banquero: banquero(a.banqueroId), vencida: a.vencida }))

// Mismo corte y formato que el filtro de fecha de la barra («Hoy · 30 nov 2026»).
export const rotuloHoy = (): string => `Referencia interna del CRM · al ${fechaCorta(datos.hoy)} ${datos.hoy.slice(0, 4)}`
export { SIN_DATO }
