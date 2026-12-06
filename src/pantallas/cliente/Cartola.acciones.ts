// Acciones de la Cartola 360 (cliente): vistas guardadas, envío a la familia y favoritas en el selector de alcance.
// Lógica pura (sin React) para poder probarla; la pantalla escribe con los mapas de src/comp/sesion.ts.
import { definirMapa } from '@/comp/sesion'
import { DATOS, cartera, familia } from '@/varenne/lectura'
import type { SelPantalla } from './Cartola.logica'

/** Una vista guardada: la selección completa de filtros con un nombre. */
export interface VistaGuardada {
  nombre: string
  sel: SelPantalla
  en: number
}
/** Por id en la firma («ORG-EJ-01/V-1»; ver `idEnFirma`). Solo la lee la Cartola: vive con prefijo de ruta. */
export const VISTAS_CARTOLA = definirMapa<VistaGuardada>('cliente.cartola.vistas')
/** Selección vigente de filtros (persiste al navegar; no es una acción). */
export const CLAVE_SEL_CARTOLA = 'cliente.cartola.sel'

/** Id siguiente para una vista nueva («V-3» si ya hay V-1 y V-2, aunque se haya borrado alguna). */
export function siguienteVista(vistas: Readonly<Record<string, VistaGuardada>>): string {
  const n = Object.keys(vistas)
    .map((k) => Number(k.replace(/\D/g, '')))
    .filter((x) => Number.isFinite(x))
  return `V-${(n.length ? Math.max(...n) : 0) + 1}`
}

/** Las mismas cinco decisiones de filtro. */
export function mismaSeleccion(a: SelPantalla, b: SelPantalla): boolean {
  return a.alcance === b.alcance && a.ventana === b.ventana && a.moneda === b.moneda && a.referencia === b.referencia && a.transparencia === b.transparencia
}

/** Id de la vista guardada que coincide con la selección, o '' si ninguna. */
export function vistaActiva(vistas: Readonly<Record<string, VistaGuardada>>, sel: SelPantalla): string {
  return Object.entries(vistas).find(([, v]) => mismaSeleccion(v.sel, sel))?.[0] ?? ''
}

/** Vistas ordenadas por nombre (es-CL). */
export function vistasOrdenadas(vistas: Readonly<Record<string, VistaGuardada>>): [string, VistaGuardada][] {
  return Object.entries(vistas).sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, 'es'))
}

/** Valida el nombre de una vista nueva: 3 a 60 caracteres y que no repita otro (sin distinguir mayúsculas). */
export function errorNombreVista(nombre: string, vistas: Readonly<Record<string, VistaGuardada>>): string | null {
  const t = nombre.trim()
  if (t.length < 3) return 'Ponle un nombre de al menos 3 caracteres.'
  if (t.length > 60) return 'El nombre puede tener hasta 60 caracteres.'
  const n = t.toLocaleLowerCase('es')
  if (Object.values(vistas).some((v) => v.nombre.trim().toLocaleLowerCase('es') === n)) return `Ya tienes una vista llamada «${t}».`
  return null
}

/** Familia que recibe la cartola de un alcance («familia:F01» o «cartera:C01»); null para toda la firma. */
export function familiaDeAlcance(clave: string): { id: string; nombre: string } | null {
  const [tipo, id = ''] = clave.split(':')
  const fid = tipo === 'familia' ? id : tipo === 'cartera' ? (cartera(id)?.familiaId ?? '') : ''
  const f = fid ? familia(fid) : undefined
  return f ? { id: f.id, nombre: f.nombre } : null
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface FormEnvio {
  correo: string
  mensaje: string
  pdf: boolean
  excel: boolean
}

/** Valida el formulario de envío: correo con forma de correo y al menos un adjunto. */
export function errorEnvio(f: FormEnvio): string | null {
  if (!f.correo.trim()) return 'Escribe el correo de la familia.'
  if (!CORREO.test(f.correo.trim())) return 'Revisa el correo: debe tener la forma nombre@dominio.cl.'
  if (!f.pdf && !f.excel) return 'Elige al menos un adjunto: PDF o Excel.'
  if (f.mensaje.length > 600) return 'El mensaje puede tener hasta 600 caracteres.'
  return null
}

/** Formatos elegidos, en el orden en que se muestran. */
export const formatosEnvio = (f: FormEnvio): string[] => [...(f.pdf ? ['PDF'] : []), ...(f.excel ? ['Excel'] : [])]

/** Carteras favoritas (ids de Carteras) que existen en los datos, como opciones del selector de alcance. */
export function opcionesFavoritas(ids: readonly string[]): { valor: string; etiqueta: string }[] {
  return ids
    .map((id) => DATOS.carteras.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => c !== undefined)
    .map((c) => ({ valor: `cartera:${c.id}`, etiqueta: `${c.nombre} · ${c.codigo}` }))
}
