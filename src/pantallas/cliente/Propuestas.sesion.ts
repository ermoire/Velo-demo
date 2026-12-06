// Propuestas · lógica pura de la sesión: superpone a src/datos/extra/propuestas.json las propuestas creadas,
// editadas y los cambios de estado hechos en la sesión, y deriva el resumen. Montos en pesos, string decimal.
import Decimal from 'decimal.js'

export type EstadoPropuesta = 'Borrador' | 'Enviada' | 'Aceptada' | 'Rechazada'

export interface PropuestaBase {
  id: string
  nombre: string
  nota: string
  perfilId: string
  monto: string
  /** Texto del estado tal como viene en los datos («Enviada hace 6 días»). */
  estado: string
  banqueroId: string
  actualizada: string
}

/** Propuesta creada en la sesión. */
export interface PropuestaNueva {
  nombre: string
  nota: string
  perfilId: string
  monto: string
  banqueroId: string
  personaId: string
  en: number
}
/** Edición de una propuesta (perfil, monto, nota). */
export interface EdicionPropuesta {
  perfilId: string
  monto: string
  nota: string
  personaId: string
  en: number
}
/** Cambio de estado (enviar, aceptada, rechazada, volver a borrador). */
export interface CambioEstado {
  estado: EstadoPropuesta
  motivo?: string
  personaId: string
  en: number
}

export interface Propuesta {
  id: string
  nombre: string
  nota: string
  perfilId: string
  monto: string
  banqueroId: string
  estado: EstadoPropuesta
  /** Texto de la pastilla: el de los datos si nada cambió («Enviada hace 6 días»), si no el estado. */
  rotulo: string
  /** Fecha ISO de los datos (las de la sesión no tienen: se muestran con «ahora», «hace 2 min»). */
  actualizada?: string
  /** Hora de la última acción de la sesión sobre la propuesta. */
  en?: number
  editada: boolean
  nueva: boolean
  motivo?: string
}

/** «Enviada hace 6 días» → «Enviada». */
export const estadoDe = (texto: string): EstadoPropuesta => {
  const t = texto.toLowerCase()
  if (t.startsWith('enviada')) return 'Enviada'
  if (t.startsWith('aceptada')) return 'Aceptada'
  if (t.startsWith('rechazada')) return 'Rechazada'
  return 'Borrador'
}

export const TONO: Record<EstadoPropuesta, string> = { Borrador: '', Enviada: 'w', Aceptada: 'a', Rechazada: 'e' }

export function propuestasConSesion(
  base: readonly PropuestaBase[],
  nuevas: Readonly<Record<string, PropuestaNueva>>,
  ediciones: Readonly<Record<string, EdicionPropuesta>>,
  estados: Readonly<Record<string, CambioEstado>>,
): Propuesta[] {
  const deDatos: Propuesta[] = base.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    nota: p.nota,
    perfilId: p.perfilId,
    monto: p.monto,
    banqueroId: p.banqueroId,
    estado: estadoDe(p.estado),
    rotulo: p.estado,
    actualizada: p.actualizada,
    editada: false,
    nueva: false,
  }))
  const deSesion: Propuesta[] = Object.entries(nuevas)
    .sort((a, b) => a[1].en - b[1].en)
    .map(([id, p]) => ({
      id,
      nombre: p.nombre,
      nota: p.nota,
      perfilId: p.perfilId,
      monto: p.monto,
      banqueroId: p.banqueroId,
      estado: 'Borrador',
      rotulo: 'Borrador',
      en: p.en,
      editada: false,
      nueva: true,
    }))
  return [...deDatos, ...deSesion].map((p) => {
    let r = p
    const ed = ediciones[p.id]
    if (ed) r = { ...r, perfilId: ed.perfilId, monto: ed.monto, nota: ed.nota, en: Math.max(r.en ?? 0, ed.en), editada: true }
    const st = estados[p.id]
    if (st)
      r = {
        ...r,
        estado: st.estado,
        rotulo: st.estado,
        en: Math.max(r.en ?? 0, st.en),
        ...(st.motivo ? { motivo: st.motivo } : {}),
      }
    return r
  })
}

export interface ResumenPropuestas {
  /** En curso: todas salvo las rechazadas. */
  enCurso: number
  monto: string
  enviadas: Propuesta[]
}

export function resumenPropuestas(ps: readonly Propuesta[]): ResumenPropuestas {
  const enCurso = ps.filter((p) => p.estado !== 'Rechazada')
  return {
    enCurso: enCurso.length,
    monto: enCurso.reduce((s, p) => s.plus(p.monto), new Decimal(0)).toFixed(0),
    enviadas: ps.filter((p) => p.estado === 'Enviada'),
  }
}

/** Qué acciones ofrece cada estado. */
export function accionesDe(estado: EstadoPropuesta): ('editar' | 'enviar' | 'aceptada' | 'rechazada' | 'borrador')[] {
  switch (estado) {
    case 'Borrador':
      return ['editar', 'enviar']
    case 'Enviada':
      return ['aceptada', 'rechazada', 'borrador']
    case 'Aceptada':
    case 'Rechazada':
      return ['borrador']
  }
}

/** Monto por clase: peso objetivo del perfil (en %) sobre el monto de la propuesta, en pesos enteros. */
export function montoPorClase(monto: string, pesoPct: string): string {
  return new Decimal(monto).times(pesoPct).div(100).toFixed(0)
}
