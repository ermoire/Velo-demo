// Franja de estado del acceso a la consola (bpo/Login): se deriva del corte de Quillay, no se escribe a mano.
import { DATOS } from '@/varenne/lectura'
import { ETAPAS } from '@/datos/vistas-bpo'
import { totalCartolas } from '@/datos/vistas-main'

export interface EstadoAcceso {
  t: string
  d: string
}

/** Etapa más atrasada entre las cuentas del día: el cierre no avanza más allá de ella. */
function pasoDelCierre(): number {
  const etapas: readonly string[] = ETAPAS
  const idx = DATOS.cuentasDia.map((c) => etapas.indexOf(c.etapa)).filter((i) => i >= 0)
  return idx.length ? Math.min(...idx) + 1 : ETAPAS.length
}

// Los cuatro servicios son los de «Estado de los servicios» (recepción, precios, motor y portal).
const SERVICIOS = 4

export function estadoAcceso(): EstadoAcceso[] {
  const paso = pasoDelCierre()
  return [
    { t: 'Cierre de hoy', d: `en curso · paso ${paso} de ${ETAPAS.length}` },
    { t: 'Custodios', d: `${totalCartolas()} recibidas` },
    { t: 'Servicios', d: `${SERVICIOS} de ${SERVICIOS} operando` },
  ]
}
