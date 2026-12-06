// Estado de sesión de Ajustes (cliente y BPO): una colección por lado, con prefijo de ruta
// («cliente.ajustes.valores», «bpo.ajustes.propuestas»…). Ver docs/ACCIONES.md, «Ajustes».
import { useSyncExternalStore } from 'react'
import { definirMapa, hacer, siguienteTicket, TICKETS, type MapaSesion } from './sesion'
import {
  claveAjuste,
  normalizarTema,
  textoGuardado,
  textoTema,
  textoValor,
  type Cambio,
  type EleccionTema,
  type Lado,
  type Rol,
  type ValorAjuste,
  type ValorCampo,
} from './ajustes.logica'

export interface PropuestaAjustes {
  cambios: Cambio[]
  motivo: string
  personaId: string
  en: number
}
export interface CambioRol {
  rol: Rol
  antes: Rol
  personaId: string
  en: number
}
export interface Invitado {
  nombre: string
  correo: string
  rol: Rol
  en: number
}
export interface Conexion {
  conectado: boolean
  /** Última prueba de conexión hecha en la sesión. */
  probada?: number
  en: number
}
export interface Solicitud {
  tipo: 'custodio' | 'exportacion' | 'borrado'
  titulo: string
  detalle: string
  ticket: string
  en: number
}

export interface MapasAjustes {
  /** `sec|rótulo` → valor cambiado (selects, casillas, interruptores, textos, ítems editados, excepciones). */
  valores: MapaSesion<ValorAjuste>
  /** sección de política → propuesta enviada a aprobación. */
  propuestas: MapaSesion<PropuestaAjustes>
  /** id de sesión abierta → cerrada en esta sesión. */
  sesiones: MapaSesion<{ en: number }>
  /** id de integración o asistente → estado de la conexión. */
  conexiones: MapaSesion<Conexion>
  /** id de persona → rol nuevo. */
  roles: MapaSesion<CambioRol>
  /** id de invitación → invitación enviada. */
  invitados: MapaSesion<Invitado>
  /** id → solicitud a varenne (también abre un ticket en TICKETS). */
  solicitudes: MapaSesion<Solicitud>
}

const cache = new Map<string, MapasAjustes>()

/**
 * Colecciones de un ámbito: «cliente.ajustes.<firmaId>» (cada firma tiene sus propios ajustes) o «bpo.ajustes».
 * Se crean una vez por ámbito.
 */
export function mapasAjustes(ambito: string): MapasAjustes {
  const hecho = cache.get(ambito)
  if (hecho) return hecho
  const p = ambito
  const m: MapasAjustes = {
    valores: definirMapa(`${p}.valores`),
    propuestas: definirMapa(`${p}.propuestas`),
    sesiones: definirMapa(`${p}.sesiones`),
    conexiones: definirMapa(`${p}.conexiones`),
    roles: definirMapa(`${p}.roles`),
    invitados: definirMapa(`${p}.invitados`),
    solicitudes: definirMapa(`${p}.solicitudes`),
  }
  cache.set(ambito, m)
  return m
}

/** Guarda un ajuste como acción (aviso + Deshacer). Volver al valor de origen borra la entrada. */
export function guardarAjuste(
  m: MapasAjustes,
  sec: string,
  rotulo: string,
  inicial: ValorCampo,
  valor: ValorCampo,
  texto?: string,
): void {
  const k = claveAjuste(sec, rotulo)
  const antes = m.valores.get(k)?.valor ?? inicial
  if (antes === valor) return
  m.valores.hacer(
    k,
    valor === inicial ? undefined : { valor, inicial, rotulo },
    texto ?? textoGuardado(sec, rotulo, valor),
    { textoDeshecho: `${rotulo}: vuelve a ${textoValor(antes)}` },
  )
}

/** Solicitud a varenne: queda en la sección y abre un ticket (lo ven Solicitudes y Proceso). Deshacer quita ambos. */
export function solicitar(
  m: MapasAjustes,
  lado: Lado,
  tipo: Solicitud['tipo'],
  titulo: string,
  detalle: string,
  texto: string,
): void {
  const numero = siguienteTicket()
  const id = `${tipo}-${numero}`
  const en = Date.now()
  hacer({
    texto: `${texto} · ${numero}`,
    detalle: 'varenne la atiende; la ves también en tus solicitudes.',
    clave: m.solicitudes.clave,
    entidad: id,
    aplicar: () => {
      m.solicitudes.poner(id, { tipo, titulo, detalle, ticket: numero, en })
      TICKETS.poner(numero, {
        numero,
        titulo,
        detalle,
        origen: `/${lado}/ajustes`,
        referencias: [],
        lado,
        en,
      })
    },
    deshacer: () => {
      m.solicitudes.poner(id, undefined)
      TICKETS.poner(numero, undefined)
    },
    textoDeshecho: `Solicitud retirada · ${numero}`,
  })
}

// ───────────────────────── tema (gn.js lo guarda en localStorage y lo aplica a toda la app) ─────────────────────────

interface VkTheme {
  read(): Partial<EleccionTema>
  save(o: EleccionTema): void
}
const vk = (): VkTheme | undefined => (window as unknown as { __vkTheme?: VkTheme }).__vkTheme
const EVENTO = 'varenne:tema'
// Respaldo cuando gn.js aún no cargó (pruebas o primer pintado): se lee del mismo localStorage.
const CLAVE_LOCAL = 'vk-theme'

function leerTemaCrudo(): string {
  try {
    return localStorage.getItem(CLAVE_LOCAL) ?? ''
  } catch {
    return ''
  }
}

export function leerTema(): EleccionTema {
  const v = vk()
  if (v) return normalizarTema(v.read())
  try {
    return normalizarTema(JSON.parse(leerTemaCrudo() || '{}') as Partial<EleccionTema>)
  } catch {
    return normalizarTema(undefined)
  }
}

function guardarTema(o: EleccionTema): void {
  const v = vk()
  if (v) v.save(o)
  else {
    try {
      localStorage.setItem(CLAVE_LOCAL, JSON.stringify(o))
    } catch {
      /* sin almacenamiento: se aplica igual en esta pantalla */
    }
  }
  window.dispatchEvent(new Event(EVENTO))
}

/** Tema vigente; se repinta al cambiarlo aquí, en el selector de color de la barra o en otra pestaña. */
export function useTema(): EleccionTema {
  const crudo = useSyncExternalStore(
    (fn) => {
      window.addEventListener(EVENTO, fn)
      window.addEventListener('storage', fn)
      // El selector de color de gn.js (barra) guarda sin avisar: se escucha su clic.
      const clic = () => setTimeout(fn, 0)
      document.addEventListener('click', clic)
      return () => {
        window.removeEventListener(EVENTO, fn)
        window.removeEventListener('storage', fn)
        document.removeEventListener('click', clic)
      }
    },
    () => JSON.stringify(leerTema()),
    () => '',
  )
  return crudo ? (JSON.parse(crudo) as EleccionTema) : normalizarTema(undefined)
}

/** Cambia el tema como acción: aviso + Deshacer, que vuelve exactamente al tema anterior. */
export function cambiarTema(cambio: Partial<EleccionTema>): void {
  const antes = leerTema()
  const despues = normalizarTema({ ...antes, ...cambio })
  if (JSON.stringify(antes) === JSON.stringify(despues)) return
  hacer({
    texto: textoTema(antes, despues),
    clave: 'ajustes.tema',
    aplicar: () => guardarTema(despues),
    deshacer: () => guardarTema(antes),
  })
}
