// Selectores de la barra superior del cliente (búsqueda, pendientes y cuenta). Solo leen y dan formato:
// nada se calcula. Todo sale de Quillay Patrimonial (src/varenne/lectura) y lleva su fecha de corte.
import { DATOS, colaPara, nombreFamilia, nombreCartera, persona, pendientesDeLaFirma } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import type { ItemCola } from '@/varenne/tipos'
import { porRevisar } from '@/datos/vistas-main'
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

export function pendientesBarra(): PendientesBarra {
  const xs = pendientesDeLaFirma()
  return {
    cantidad: xs.length,
    items: xs.map((i) => ({ titulo: `${nombreFamilia(i.familiaId)} · ${i.codigo}`, detalle: detalleItem(i) })),
    pie: `Corte ${fecha(DATOS.firma.corte)}`,
  }
}


/** Números del menú lateral: cierres por revisar, tickets que esperan a la firma y canales sin responder. */
export function contadoresMenu(
  /** Preguntas respondidas en la sesión (RESPUESTAS_PREGUNTAS): dejan de contar como pendientes. */
  respondidas: Readonly<Record<string, unknown>> = {},
): { porRevisar: number; tickets: number; mensajes: number } {
  return {
    porRevisar: porRevisar(),
    tickets: pendientesDeLaFirma().filter((i) => !respondidas[i.codigo]).length,
    mensajes: datosMensajes.canales.filter((c) => {
      const tarjetas = c.mensajes.filter((m) => {
        const codigo = (m as { tarjeta?: { codigo: string } }).tarjeta?.codigo
        return codigo !== undefined && respondidas[codigo] !== undefined
      })
      return c.pendientes - tarjetas.length > 0
    }).length,
  }
}
