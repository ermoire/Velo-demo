// CRM · lógica pura de la sesión: superpone a los datos de origen (src/datos/extra/crm.json) lo que se hizo en la
// sesión (prospectos creados, etapas movidas, actividades agendadas o registradas) y deriva los contadores.
// Sin React ni almacén: recibe los mapas ya leídos, así se prueba con Vitest. Montos en pesos, string decimal.
import Decimal from 'decimal.js'
import type { EtapaProspecto, ProspectoSesion } from '@/comp/sesion'

export interface Prospecto {
  id: string
  nombre: string
  nota: string
  origen: string
  monto: string
  banqueroId: string | null
  etapa: string
  /** Creado en la sesión (hora) o `undefined` si viene de los datos. */
  creadoEn?: number
  /** Movido de etapa en la sesión (hora). */
  movidoEn?: number
}

export interface Etapa {
  id: string
  nombre: string
}

/** Actividad agendada o registrada en la sesión («Agendar» / «Registrar actividad»). */
export interface ActividadSesion {
  fecha: string
  con: string
  para: string
  banqueroId: string | null
  tipo: 'agendada' | 'registrada'
  personaId: string
  en: number
}
/** Registro de lo que pasó en una actividad pendiente o vencida («Registrar»). */
export interface RegistroActividad {
  nota: string
  personaId: string
  en: number
}

export interface ActividadBase {
  fecha: string
  con: string
  para: string
  banqueroId: string | null
  vencida: boolean
}

export interface Actividad extends ActividadBase {
  id: string
  /** pendiente · vencida · hecha (registrada sobre una de los datos) · registrada (nueva, ya ocurrió) · agendada (nueva). */
  estado: 'pendiente' | 'vencida' | 'hecha' | 'registrada' | 'agendada'
  nota?: string
  en?: number
}

/** «Familia Ossa Reyes» → «familia-ossa-reyes» (id estable de las filas de los datos). */
export const idDe = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const idActividad = (a: { fecha: string; con: string }): string => `${a.fecha}-${idDe(a.con)}`

/** Prospectos de los datos + creados en la sesión, cada uno en su etapa vigente. */
export function prospectosConSesion(
  base: readonly Omit<Prospecto, 'creadoEn' | 'movidoEn'>[],
  nuevos: Readonly<Record<string, ProspectoSesion>>,
  etapas: Readonly<Record<string, EtapaProspecto>>,
): Prospecto[] {
  const creados: Prospecto[] = Object.entries(nuevos)
    .sort((a, b) => a[1].en - b[1].en)
    .map(([id, p]) => ({
      id,
      nombre: p.nombre,
      nota: p.nota,
      origen: p.origen,
      monto: p.monto,
      banqueroId: p.banqueroId,
      etapa: p.etapa,
      creadoEn: p.en,
    }))
  return [...base, ...creados].map((p) => {
    const m = etapas[p.id]
    return m ? { ...p, etapa: m.etapa, movidoEn: m.en } : { ...p }
  })
}

export interface ColumnaProspectos extends Etapa {
  prospectos: Prospecto[]
}

export const columnas = (etapas: readonly Etapa[], ps: readonly Prospecto[]): ColumnaProspectos[] =>
  etapas.map((e) => ({ ...e, prospectos: ps.filter((p) => p.etapa === e.id) }))

export interface ResumenEmbudo {
  activos: number
  referidos: number
  /** Suma de montos estimados, pesos (string decimal). */
  monto: string
  cierre: Prospecto[]
  montoCierre: string
}

export function resumenEmbudo(ps: readonly Prospecto[]): ResumenEmbudo {
  const suma = (xs: readonly Prospecto[]) => xs.reduce((s, p) => s.plus(p.monto), new Decimal(0)).toFixed(0)
  const cierre = ps.filter((p) => p.etapa === 'cierre')
  return {
    activos: ps.length,
    referidos: ps.filter((p) => p.origen === 'referida').length,
    monto: suma(ps),
    cierre,
    montoCierre: suma(cierre),
  }
}

/** Días entre dos fechas ISO (aaaa-mm-dd), sin horas ni zona. */
export function diasEntre(desde: string, hasta: string): number {
  const d = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)))
  return Math.round((d(hasta) - d(desde)) / 86_400_000)
}

/** Actividades de los datos + las de la sesión, ordenadas por fecha. */
export function actividadesConSesion(
  base: readonly ActividadBase[],
  nuevas: Readonly<Record<string, ActividadSesion>>,
  registros: Readonly<Record<string, RegistroActividad>>,
): Actividad[] {
  const deDatos: Actividad[] = base.map((a) => {
    const id = idActividad(a)
    const r = registros[id]
    if (r) return { ...a, id, estado: 'hecha', nota: r.nota, en: r.en, vencida: false }
    return { ...a, id, estado: a.vencida ? 'vencida' : 'pendiente' }
  })
  const deSesion: Actividad[] = Object.entries(nuevas).map(([id, a]) => {
    const r = registros[id]
    const estado = a.tipo === 'registrada' ? 'registrada' : r ? 'hecha' : 'agendada'
    return {
      id,
      fecha: a.fecha,
      con: a.con,
      para: a.para,
      banqueroId: a.banqueroId,
      vencida: false,
      estado,
      en: r?.en ?? a.en,
      ...(r ? { nota: r.nota } : {}),
    }
  })
  return [...deDatos, ...deSesion].sort((x, y) => x.fecha.localeCompare(y.fecha) || (x.en ?? 0) - (y.en ?? 0))
}

export interface ResumenAgenda {
  vencidos: number
  /** Días desde el vencido más antiguo sin registrar (0 si no hay). */
  masAntiguoDias: number
  /** Actividades por hacer en la semana que parte en `hoy` (siete días). */
  semana: number
  revisiones: number
}

export function resumenAgenda(acts: readonly Actividad[], hoy: string): ResumenAgenda {
  const vencidas = acts.filter((a) => a.estado === 'vencida')
  const porHacer = acts.filter((a) => {
    if (a.estado !== 'pendiente' && a.estado !== 'agendada') return false
    const d = diasEntre(hoy, a.fecha)
    return d >= 0 && d < 7
  })
  return {
    vencidos: vencidas.length,
    masAntiguoDias: vencidas.length ? Math.max(...vencidas.map((a) => diasEntre(a.fecha, hoy))) : 0,
    semana: porHacer.length,
    revisiones: porHacer.filter((a) => /revisión trimestral/i.test(a.para)).length,
  }
}

/** «900», «1.200», «450,5» (millones, como se escribe en es-CL) → pesos en string decimal; `null` si no es válido. */
export function leerMontoMM(texto: string): string | null {
  const t = texto.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null
  const v = new Decimal(t)
  if (v.lte(0)) return null
  return v.times(1_000_000).toFixed(0)
}

/** Pesos → millones como se escribe en el formulario («1900» o «450,5»). */
export function montoAMM(pesos: string): string {
  return new Decimal(pesos).div(1_000_000).toString().replace('.', ',')
}

/** Valida una fecha ISO aaaa-mm-dd real. */
export function fechaValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso
}
