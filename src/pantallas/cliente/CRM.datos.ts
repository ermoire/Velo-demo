// Datos del CRM: propios de la pantalla (no hay CRM en Quillay) y coherentes con la firma. Todo importe es un
// string decimal en pesos y se muestra con formato.millones; la pantalla no suma nada (los totales vienen en el JSON).
import datos from '@/datos/extra/crm.json'
import { millones, fechaCorta } from '@/varenne/formato'
import { nombrePersona } from '@/varenne/lectura'
import { SIN_DATO } from '@/datos/vistas'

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
const banquero = (id: string | null): string => (id === null ? 'sin asignar' : nombrePersona(id))

export const embudo = (): ColumnaEmbudo[] =>
  datos.etapas.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    filas: e.prospectos.map((p) => ({ nombre: p.nombre, detalle: `${p.nota} · ${montoMM(p.monto)} · ${banquero(p.banqueroId)}` })),
  }))

export const actividades = (): FilaActividad[] =>
  datos.actividades.map((a) => ({ fecha: fechaCorta(a.fecha), con: a.con, para: a.para, banquero: banquero(a.banqueroId), vencida: a.vencida }))

// Mismo corte y formato que el filtro de fecha de la barra («Hoy · 30 nov 2026»).
export const rotuloHoy = (): string => `Referencia interna del CRM · al ${fechaCorta(datos.hoy)} ${datos.hoy.slice(0, 4)}`
export { SIN_DATO }
