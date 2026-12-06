// Menú único del lado cliente: las mismas entradas, en el mismo orden, en todas las pantallas.
// Antes había dos menús (gerencial y de operación) copiados a mano en cada pantalla.
import { contadoresMenu } from '@/datos/vistas-barra'

type Contador = keyof ReturnType<typeof contadoresMenu>

export interface EntradaMenu {
  id: string
  etiqueta: string
  href: string
  /** Texto gris a la derecha. */
  detalle?: string
  /** Número a la derecha, leído de contadoresMenu(), con su texto. */
  contador?: { clave: Contador; texto: string }
  /** Encabezado de una sección: lleva a la primera pantalla de la sección; nunca queda activo. */
  seccion?: boolean
  /** Fila dentro de la sección anterior (sangrada). */
  hija?: boolean
  /** Grupo que encabeza las migas («Gerencial › CRM»); las hijas lo toman de su sección. */
  grupo?: Grupo
  /** Rótulo de la fila en las migas, si difiere de la etiqueta (como en el HTML original). */
  miga?: string
}

type Grupo = 'Gerencial' | 'Operación'
const G: Grupo = 'Gerencial'
const O: Grupo = 'Operación'

export const ENTRADAS_MENU: EntradaMenu[] = [
  { id: 'insights', etiqueta: 'Insights', href: '/cliente/insights', grupo: G },
  { id: 'home', etiqueta: 'Ask varenne', href: '/cliente/home', grupo: G },
  { id: 'crm', etiqueta: 'CRM', href: '/cliente/crm', detalle: 'en construcción', grupo: G },
  {
    id: 'propuestas',
    etiqueta: 'Propuestas',
    href: '/cliente/propuestas',
    detalle: 'en construcción',
    grupo: G,
  },
  {
    id: 'preguntas',
    etiqueta: 'Mensajes',
    href: '/cliente/preguntas',
    contador: { clave: 'mensajes', texto: ' sin responder' },
    grupo: G,
  },
  {
    id: 'cartolas',
    etiqueta: 'Cartolas',
    href: '/cliente/cartola',
    detalle: 'reporting de clientes',
    seccion: true,
    grupo: O,
  },
  { id: 'cartola', etiqueta: 'Cartola 360', href: '/cliente/cartola', hija: true },
  { id: 'posiciones', etiqueta: 'Posiciones', href: '/cliente/posiciones', hija: true },
  { id: 'carteras', etiqueta: 'Carteras', href: '/cliente/carteras', hija: true },
  {
    id: 'datos',
    etiqueta: 'Datos',
    href: '/cliente/precios',
    detalle: 'lo que varenne recibe',
    seccion: true,
    grupo: O,
  },
  { id: 'precios', etiqueta: 'Precios', href: '/cliente/precios', hija: true },
  { id: 'activos', etiqueta: 'Activos', href: '/cliente/activos', hija: true },
  { id: 'movimientos', etiqueta: 'Movimientos', href: '/cliente/movimientos', hija: true },
  // Cajón «Editar estructura» de Posiciones (participaciones, titulares, libros, perímetros); no es una pantalla aparte.
  { id: 'estructura', etiqueta: 'Estructura', href: '/cliente/posiciones?panel=estructura', hija: true },
  {
    id: 'cierre',
    etiqueta: 'Cierre',
    href: '/cliente/operacion',
    detalle: 'cómo trabaja varenne Ops',
    seccion: true,
    grupo: O,
  },
  {
    id: 'operacion',
    etiqueta: 'Operación en vivo',
    href: '/cliente/operacion',
    detalle: 'hoy, paso a paso',
    hija: true,
  },
  { id: 'cierresla', etiqueta: 'Calidad y SLA', href: '/cliente/cierresla', hija: true },
  {
    id: 'main',
    etiqueta: 'Cierre de hoy',
    href: '/cliente/main',
    contador: { clave: 'porRevisar', texto: ' por revisar' },
    hija: true,
  },
  {
    id: 'clivalidar',
    etiqueta: 'Tickets',
    href: '/cliente/clivalidar',
    contador: { clave: 'tickets', texto: ' esperan tu respuesta' },
    hija: true,
  },
  { id: 'cubo', etiqueta: 'Cubo', href: '/cliente/cubo', grupo: G },
  {
    id: 'cuboops',
    etiqueta: 'Cubo de operación',
    href: '/cliente/cuboops',
    grupo: O,
    miga: 'Cubo',
  },
  {
    id: 'clisolic',
    etiqueta: 'Soporte',
    href: '/cliente/clisolic',
    detalle: 'tus pedidos a varenne',
    grupo: O,
  },
]

export const PIE_MENU = [
  { etiqueta: 'Ajustes', href: '/cliente/ajustes' },
  { etiqueta: 'Ayuda', href: '/cliente/clisolic' },
]

/** Pantallas cuya entrada activa o migas no salen directo de su propia fila del menú. */
const ESPECIALES: Record<string, { activa?: string; migas: string[] }> = {
  '/cliente/clisolic': { activa: 'clisolic', migas: [O, 'Soporte', 'Mis solicitudes'] },
  '/cliente/cliestado': { activa: 'clisolic', migas: [O, 'Soporte', 'Estado del servicio'] },
  '/cliente/ajustes': { migas: ['Ajustes'] },
  '/cliente/head': { migas: ['Head', 'Inicio'] },
}

const sinBarraFinal = (ruta: string) => ruta.replace(/\/+$/, '') || '/'

/** Fila del menú que corresponde a la ruta (nunca un encabezado de sección). */
export function entradaActiva(ruta: string): EntradaMenu | undefined {
  const r = sinBarraFinal(ruta)
  const esp = ESPECIALES[r]
  if (esp) return ENTRADAS_MENU.find((e) => e.id === esp.activa)
  return ENTRADAS_MENU.find((e) => e.href === r && !e.seccion)
}

/** Migas de la pantalla, como en los HTML: grupo del menú › sección (si la fila es hija) › fila. */
export function migasDe(ruta: string): string[] {
  const r = sinBarraFinal(ruta)
  const esp = ESPECIALES[r]
  if (esp) return esp.migas
  const i = ENTRADAS_MENU.findIndex((e) => e.href === r && !e.seccion)
  if (i < 0) return []
  const e = ENTRADAS_MENU[i]
  const fila = e.miga ?? e.etiqueta
  const sec = e.hija ? ENTRADAS_MENU.slice(0, i).findLast((x) => x.seccion) : undefined
  const grupo = sec ? sec.grupo : e.grupo
  return [grupo, sec?.etiqueta, fila].filter((m): m is string => !!m)
}

/** Teclas 1 a 9: las primeras nueve filas de primer nivel (secciones incluidas). */
export function teclasMenu(): Map<string, number> {
  const m = new Map<string, number>()
  for (const e of ENTRADAS_MENU) if (!e.hija && m.size < 9) m.set(e.id, m.size + 1)
  return m
}

/** Altura de una fila del menú (px) y posición del punto en la fila 0 (ver .vk-r y .vk-dot en el CSS de cada pantalla). */
export const ALTO_FILA = 42
export const Y_PRIMERA = 25
export const yDeFila = (i: number) => Y_PRIMERA + ALTO_FILA * i
