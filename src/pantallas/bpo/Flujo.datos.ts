// Flujo de ingesta · entregas del corte leídas de Quillay Patrimonial (una por cuenta, tipo de archivo y período).
// El JSON no trae hitos (inicio, límite, corte) ni etapas con duración: la pantalla los muestra como «Sin dato».
import { DATOS, cuenta, nombreCustodio, nombreFamilia } from '@/varenne/lectura'
import { SIN_DATO } from '@/datos/vistas'
import type { Entrega } from '@/varenne/tipos'

export const CORTE: string = DATOS.firma.corte

export type RecepcionVista = 'ok' | 'late' | 'miss'
export type ProcesoVista = 'ok' | 'warn' | 'err' | 'none'

export interface ArchivoEsperado {
  fl: 'mov' | 'sal'
  id: string
  cli: string
  cus: string
  name: string
  fmt: string
  via: string
  ini: string
  lim: string
  cor: string
  /** Hora de recepción en minutos desde medianoche, o null si no llegó. */
  arr: number | null
  rec: RecepcionVista
  proc: ProcesoVista
  ver: number
  controles: Entrega['controles']
  archivo: string
}

const REC: Record<Entrega['recepcion'], RecepcionVista> = {
  a_tiempo: 'ok',
  tarde: 'late',
  faltante: 'miss',
  pendiente: 'miss',
  sin_actividad: 'ok',
  sin_configurar: 'miss',
}

function minutos(iso: string | null): number | null {
  if (iso === null) return null
  const h = /T(\d{2}):(\d{2})/.exec(iso)
  return h ? Number(h[1]) * 60 + Number(h[2]) : null
}

function procesoDe(e: Entrega): ProcesoVista {
  if (e.recepcion === 'faltante') return 'none'
  if (e.controles.some((c) => c.resultado === 'falla')) return 'err'
  return 'ok'
}

export const ARCHIVOS: ArchivoEsperado[] = DATOS.entregas.map((e) => {
  const cta = cuenta(e.cuentaId)
  return {
    fl: e.tipoArchivo === 'movimientos' ? 'mov' : 'sal',
    id: e.id.replace('ENT-', ''),
    cli: nombreFamilia(cta?.familiaId ?? null),
    cus: nombreCustodio(e.custodioId),
    name: `${e.tipoArchivo === 'movimientos' ? 'Movimientos' : 'Saldos y posiciones'} · cuenta ${cta?.referencia ?? e.cuentaId}`,
    fmt: (e.archivo?.nombre.split('.').pop() ?? SIN_DATO).toUpperCase(),
    via: SIN_DATO,
    ini: '',
    lim: '',
    cor: '',
    arr: minutos(e.recibidoEn),
    rec: REC[e.recepcion],
    proc: procesoDe(e),
    ver: e.archivo?.version ?? 1,
    controles: e.controles,
    archivo: e.archivo?.nombre ?? SIN_DATO,
  }
})
