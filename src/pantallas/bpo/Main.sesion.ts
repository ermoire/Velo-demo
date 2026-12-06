// Mi día (BPO) · lo personal que la persona agrega o marca en la sesión, con «Deshacer» (src/comp/sesion.ts).
// Claves de una sola pantalla (prefijo bpo.midia). La marca «hecho» es personal: no resuelve el caso en la operación
// (eso se hace en Proceso del día y queda en RESOLUCIONES_CASO, que Mi día también lee).
import { cambiarSesion, definirMapa } from '@/comp/sesion'

export interface Hecho {
  en: number
}
/** Por id de pendiente: claveGlobal(firmaId, código) para los de varenne, «o…» para los propios. */
export const HECHOS_MIDIA = definirMapa<Hecho>('bpo.midia.hechos')

export interface PendientePropio {
  id: string
  t: string
  en: number
}
export const CLAVE_PROPIOS = 'bpo.midia.propios'

export interface EventoPropio {
  t: string
  n: string
  en: number
}
export const CLAVE_AGENDA = 'bpo.midia.agenda'

export function marcarHecho(id: string, titulo: string, hecho: boolean): void {
  HECHOS_MIDIA.hacer(id, hecho ? { en: Date.now() } : undefined, hecho ? 'Pendiente marcado como hecho' : 'Pendiente reabierto', {
    detalle: titulo,
  })
}

export function agregarPropio(t: string): void {
  const nuevo: PendientePropio = { id: `o${Date.now().toString(36)}`, t, en: Date.now() }
  cambiarSesion<PendientePropio[]>(CLAVE_PROPIOS, [], (a) => [...a, nuevo], 'Pendiente agregado', { detalle: t })
}

export function quitarPropio(id: string, t: string): void {
  cambiarSesion<PendientePropio[]>(CLAVE_PROPIOS, [], (a) => a.filter((x) => x.id !== id), 'Pendiente quitado', { detalle: t })
}

export function agregarEvento(t: string, n: string): void {
  cambiarSesion<EventoPropio[]>(CLAVE_AGENDA, [], (a) => [...a, { t, n, en: Date.now() }], `Agregado a tu agenda · ${t}`, {
    detalle: n,
  })
}
