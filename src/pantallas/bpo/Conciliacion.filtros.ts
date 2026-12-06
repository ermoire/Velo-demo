// Filtros de /bpo/conciliacion en la URL y pregunta a la firma preparada desde el panel de una diferencia.
//   ?cliente=ORG-EJ-02&familia=F03&cuenta=CTA-012   (ids locales de la firma; «cliente» es la firma del BPO)
// «Abrir en Conciliación» del Monitor arma este enlace (urlConciliacion en Gerencial.datos) y la pantalla llega filtrada.
import { definirMapa } from '@/comp/sesion'
import { claveGlobal, esFirma, leerClaveGlobal } from '@/datos/firmas'
import { TODAS } from '@/datos/cliente-bpo'

export interface FiltrosUrl {
  /** Firma del BPO (ORG-EJ-0X) o null. */
  cliente: string | null
  /** Familia como clave global firma/familia, o null. */
  familia: string | null
  /** Cuenta como clave global firma/cuenta, o null. */
  cuenta: string | null
}

const limpio = (v: string | null) => (v && /^[\w.-]{1,40}$/.test(v) ? v : null)

/** Lee los filtros de una búsqueda («?cliente=…»). Familia y cuenta sin cliente válido no aplican. */
export function filtrosDeUrl(busqueda: string | null | undefined): FiltrosUrl {
  const q = new URLSearchParams(busqueda ?? '')
  const c = q.get('cliente')
  const cliente = esFirma(c) ? c : null
  const familia = limpio(q.get('familia'))
  const cuenta = limpio(q.get('cuenta'))
  return {
    cliente,
    familia: cliente && familia ? claveGlobal(cliente, familia) : null,
    cuenta: cliente && cuenta ? claveGlobal(cliente, cuenta) : null,
  }
}

/** URL con los filtros vigentes (los que no aplican se omiten). */
export function urlDeFiltros(ruta: string, clienteElegido: string | null | undefined, familia: string, cuenta: string): string {
  const q = new URLSearchParams()
  const f = familia !== 'all' ? leerClaveGlobal(familia) : null
  const c = cuenta !== 'all' ? leerClaveGlobal(cuenta) : null
  const cliente = clienteElegido && clienteElegido !== TODAS ? clienteElegido : (f?.firmaId ?? c?.firmaId ?? null)
  if (cliente) q.set('cliente', cliente)
  if (f && f.firmaId === cliente) q.set('familia', f.id)
  if (c && c.firmaId === cliente) q.set('cuenta', c.id)
  const s = q.toString()
  return s ? `${ruta}?${s}` : ruta
}

/** Pregunta a la firma preparada sobre una diferencia (por clave global de la cuenta-día). Solo la lee Conciliación. */
export interface PreguntaConciliacion {
  texto: string
  personaId: string
  en: number
}
export const PREGUNTAS_CONCILIACION = definirMapa<PreguntaConciliacion>('bpo.conciliacion.preguntas')
