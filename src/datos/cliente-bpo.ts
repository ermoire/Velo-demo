// Cliente (firma) que mira el equipo BPO: «todas» o una de FIRMAS. Vive en la sesión y lo comparten todas las pantallas
// /bpo/*: elegirlo en una pantalla lo deja elegido en las demás. Las pantallas BPO filtran con firmasVisibles().
import { FIRMAS } from './firmas'
import { leerSesion, useSesion } from '@/comp/sesion'

export const CLAVE_CLIENTE_BPO = 'bpo.cliente'
export const TODAS = 'todas'

export const opcionesClienteBpo = (): { id: string; nombre: string }[] => [
  { id: TODAS, nombre: 'Todos los clientes' },
  ...FIRMAS.map((f) => ({ id: f.id, nombre: f.nombre })),
]

/** Hook: [id elegido, elegir]. Elegir no recarga: las pantallas recalculan con el nuevo valor. */
export function useClienteBpo(): [string, (id: string) => void] {
  const s = useSesion<string>(CLAVE_CLIENTE_BPO, TODAS)
  return [s.valor, (id: string) => s.set(id)]
}

/** Para código fuera de React. */
export const clienteBpo = (): string => leerSesion<string>(CLAVE_CLIENTE_BPO) ?? TODAS

/** Ids de las firmas que la pantalla debe mostrar según la elección. */
export const firmasVisibles = (elegido: string = clienteBpo()): string[] =>
  elegido === TODAS ? FIRMAS.map((f) => f.id) : FIRMAS.filter((f) => f.id === elegido).map((f) => f.id)
