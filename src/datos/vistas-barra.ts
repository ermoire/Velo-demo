// Selectores de la barra superior del cliente (búsqueda, pendientes y cuenta). Solo leen y dan formato:
// nada se calcula. Todo sale de Quillay Patrimonial (src/varenne/lectura) y lleva su fecha de corte.
import { DATOS, colaPara, nombreFamilia, nombreCartera, persona, pendientesDeLaFirma } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import type { ItemCola } from '@/varenne/tipos'
import { porRevisar } from '@/datos/vistas-main'
import { contadoresConSesion, pendientesConSesion, type SesionCierre } from '@/datos/cierre-sesion'
import type PREGUNTAS from '@/datos/extra/preguntas.json'
import { extraActiva } from '@/datos/firma-activa'

// Canales de Mensajes de la firma activa (contador del menú).
const datosMensajes = await extraActiva<typeof PREGUNTAS>('preguntas')

/** Quien tiene la sesión de ejemplo: la banquera administradora de la firma (P-10). */
export const USUARIO_ID = 'P-10'

export interface UsuarioBarra {
  nombre: string
  funcion: string
  iniciales: string
}

export function usuarioBarra(): UsuarioBarra {
  const p = persona(USUARIO_ID)
  const nombre = p?.nombre ?? 'Sin dato'
  const iniciales = nombre
    .split(' ')
    .map((x) => x.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return { nombre, funcion: p?.funcion ?? 'Sin dato', iniciales }
}

export interface ResultadoBusqueda {
  titulo: string
  detalle: string
  href: string
  claves: string
}

export interface GrupoBusqueda {
  grupo: string
  resultados: ResultadoBusqueda[]
}

const minus = (s: string) => s.toLowerCase()

export function gruposBusqueda(): GrupoBusqueda[] {
  const clientes = DATOS.familias.slice(0, 6).map((f) => ({
    titulo: f.nombre,
    detalle: 'Cartera',
    href: '/cliente/carteras',
    claves: minus(`clientes ${f.nombre} ${f.id}`),
  }))
  const cuentas = DATOS.cuentas.slice(0, 4).map((c) => ({
    titulo: c.id,
    detalle: `${nombreFamilia(c.familiaId)} · ${nombreCartera(c.carteraId)}`,
    href: '/cliente/carteras',
    claves: minus(`cuentas ${c.id} ${nombreFamilia(c.familiaId)}`),
  }))
  const activos = DATOS.instrumentos.slice(0, 3).map((i) => ({
    titulo: i.nombre,
    detalle: 'Ficha del activo',
    href: '/cliente/activos',
    claves: minus(`activos ${i.nombre} ${i.isin ?? ''}`),
  }))
  const tickets = colaPara('equipo')
    .slice(0, 3)
    .map((i) => ({
      titulo: `${i.codigo} · ${i.titulo}`,
      detalle: `${nombreFamilia(i.familiaId)} · ${i.clase}`,
      href: '/cliente/clivalidar',
      claves: minus(`tickets ${i.codigo} ${i.titulo}`),
    }))
  return [
    { grupo: 'Clientes', resultados: clientes },
    { grupo: 'Cuentas', resultados: cuentas },
    { grupo: 'Activos', resultados: activos },
    { grupo: 'Tickets', resultados: tickets },
  ]
}

export const rotuloBusqueda = (): string => `Resultados al corte ${fecha(DATOS.firma.corte)}`

export interface PendientesBarra {
  cantidad: number
  items: { titulo: string; detalle: string }[]
  pie: string
}

const detalleItem = (i: ItemCola) => `${i.pregunta?.tipo ?? i.clase} · desde ${fecha(i.abiertoEn.slice(0, 10))}`

/** Con `ses`, sin lo respondido en la sesión (src/datos/cierre-sesion.ts): la cifra de Main, Operación y SLA. */
export function pendientesBarra(ses?: SesionCierre): PendientesBarra {
  const xs = ses ? pendientesConSesion(ses) : pendientesDeLaFirma()
  return {
    cantidad: xs.length,
    items: xs.map((i) => ({ titulo: `${nombreFamilia(i.familiaId)} · ${i.codigo}`, detalle: detalleItem(i) })),
    pie: `Corte ${fecha(DATOS.firma.corte)}`,
  }
}

export interface MensajesBarra {
  cantidad: number
  canales: { id: string; nombre: string; detalle: string }[]
  pie: string
}

/** Canales de Mensajes con preguntas sin responder; descuenta las tarjetas respondidas en la sesión. */
export function mensajesBarra(respondidas: Readonly<Record<string, unknown>> = {}): MensajesBarra {
  const canales = datosMensajes.canales
    .map((c) => {
      const resueltas = c.mensajes.filter((m) => {
        const codigo = (m as { tarjeta?: { codigo: string } }).tarjeta?.codigo
        return codigo !== undefined && respondidas[codigo] !== undefined
      }).length
      return { id: c.id, nombre: c.nombre, n: Math.max(0, c.pendientes - resueltas) }
    })
    .filter((c) => c.n > 0)
  return {
    cantidad: canales.reduce((t, c) => t + c.n, 0),
    canales: canales.map((c) => ({ id: c.id, nombre: c.nombre, detalle: `${c.n} sin responder` })),
    pie: `Datos al corte ${fecha(DATOS.firma.corte)}`,
  }
}

/** Números del menú lateral: cierres por revisar, tickets que esperan a la firma y canales sin responder. */
/** Con `ses`, «por revisar» y «tickets» descuentan lo respondido o decidido en la sesión; los canales descuentan las
 *  tarjetas respondidas (RESPUESTAS_PREGUNTAS). */
export function contadoresMenu(ses?: SesionCierre): { porRevisar: number; tickets: number; mensajes: number } {
  const conSesion = ses ? contadoresConSesion(ses) : null
  const respondidas: Readonly<Record<string, unknown>> = ses?.respuestas ?? {}
  return {
    porRevisar: conSesion ? conSesion.porRevisar : porRevisar(),
    tickets: conSesion ? conSesion.tickets : pendientesDeLaFirma().length,
    mensajes: datosMensajes.canales.filter((c) => {
      const tarjetas = c.mensajes.filter((m) => {
        const codigo = (m as { tarjeta?: { codigo: string } }).tarjeta?.codigo
        return codigo !== undefined && respondidas[codigo] !== undefined
      })
      return c.pendientes - tarjetas.length > 0
    }).length,
  }
}
