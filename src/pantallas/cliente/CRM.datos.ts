// Datos del CRM: propios de la pantalla (no hay CRM en Quillay) y coherentes con la firma. Todo importe es un
// string decimal en pesos y se muestra con formato.millones; la pantalla no suma nada (los totales vienen en el JSON).
import datos from '@/datos/extra/crm.json'
import { millones, fechaCorta, fecha } from '@/varenne/formato'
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

export const rotuloHoy = (): string => `Datos de ejemplo propios del CRM · al ${fecha(datos.hoy)}`
export { SIN_DATO }
