// «Mis solicitudes» con lo hecho en la sesión: las solicitudes de src/datos/extra/clisolic.json, más las que el
// cliente creó (clave compartida TICKETS, lado cliente) y sus respuestas, mensajes y reaperturas
// (SEGUIMIENTO_SOLICITUDES). Lo usan CliSolic y CliEstado, para que las dos pantallas cuenten lo mismo.
import { haceCuanto, type SeguimientoSolicitud, type TicketSesion } from '@/comp/sesion'
import type { ActividadSolicitud, PlazoSolicitud, Solicitud } from './CliSolic.datos'

/** Minutos hábiles a texto, como el plazo del JSON: 540 min = 1 día hábil («1 día 6 h», «50 min»). */
export function horasHabiles(m: number): string {
  const d = Math.floor(m / 540),
    h = Math.floor((m % 540) / 60),
    mi = m % 60
  const o: string[] = []
  if (d) o.push(d + (d === 1 ? ' día' : ' días'))
  if (h) o.push(h + ' h')
  if (mi && !d) o.push(mi + ' min')
  return o.join(' ') || '0 min'
}

const SIN_PRIORIDAD: PlazoSolicitud = {
  sq: 'pend',
  txt: 'La define varenne',
  sub: 'Prioridad y plazo al recibirla',
  bar: false,
}

/** Plazo que vuelve a correr (al responder lo que varenne esperaba): mismo avance, sin pausa. */
function plazoCorriendo(t: Solicitud): PlazoSolicitud {
  if (!t.sev) return SIN_PRIORIDAD
  const pct = t.plazo.pct ?? 0
  return {
    sq: pct >= 75 ? 'wait' : 'ok',
    txt: 'Quedan ' + horasHabiles(t.restanteMin),
    sub: 'Horas hábiles · resolución',
    bar: true,
    pct,
    bcls: pct >= 75 ? 'wait' : '',
  }
}

function isoLocal(en: number): string {
  const d = new Date(en)
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}`
}

/** Solicitud nueva a partir del ticket que el cliente envió (desde aquí o desde Precios). */
export function solicitudDeTicket(t: TicketSesion, ahora: number): Solicitud {
  const desdeAqui = t.origen === '/cliente/clisolic'
  const cuando = haceCuanto(t.en, ahora)
  const act: ActividadSolicitud = {
    ts: isoLocal(t.en),
    cuando,
    who: 'Tú',
    kind: 'c',
    txt:
      (desdeAqui ? 'creaste la solicitud' : 'pediste este ticket desde Precios') +
      (t.urgente ? ' y la marcaste urgente' : ''),
    ...(t.detalle ? { body: t.detalle } : {}),
  }
  return {
    id: t.numero,
    title: t.titulo,
    fam: t.familia ?? 'Todas las familias',
    typ: t.tipo ?? 'Dato',
    sev: null,
    st: 0,
    asg: null,
    created: act.ts,
    creadaCuando: cuando,
    need: t.detalle ?? '',
    met: null,
    link: null,
    restanteMin: 0,
    plazo: SIN_PRIORIDAD,
    acts: [act],
  }
}

/** Aplica, en orden, los pasos que el cliente dio en la sesión sobre una solicitud. */
export function aplicarSeguimiento(
  t: Solicitud,
  seg: SeguimientoSolicitud | undefined,
  ahora: number,
): Solicitud {
  if (!seg || !seg.pasos.length) return t
  let r = t
  for (const p of seg.pasos) {
    const ts = isoLocal(p.en),
      cuando = haceCuanto(p.en, ahora)
    if (p.tipo === 'reabrir') {
      r = {
        ...r,
        st: 1,
        met: null,
        plazo: { ...SIN_PRIORIDAD, sub: 'Plazo nuevo al retomarla' },
        acts: [
          ...r.acts,
          { ts, cuando, who: 'Tú', kind: 'c', txt: 'reabriste la solicitud' },
          { ts, cuando, who: 'varenne', kind: 's', st: 1, txt: 'la retomó' },
        ],
      }
    } else if (p.tipo === 'respuesta' && r.st === 2) {
      r = {
        ...r,
        st: 1,
        plazo: plazoCorriendo(r),
        acts: [
          ...r.acts,
          { ts, cuando, who: 'Tú', kind: 'm', txt: 'respondiste', body: p.texto ?? '' },
          {
            ts,
            cuando,
            who: 'varenne',
            kind: 's',
            st: 1,
            txt: 'retomó tu solicitud · el plazo vuelve a correr',
          },
        ],
      }
    } else {
      r = {
        ...r,
        acts: [
          ...r.acts,
          { ts, cuando, who: 'Tú', kind: 'm', txt: 'escribiste', body: p.texto ?? '' },
        ],
      }
    }
  }
  return r
}

/** Solicitudes de origen + las creadas en la sesión (primero, la más nueva), con los pasos del cliente aplicados. */
export function solicitudesConSesion(
  base: readonly Solicitud[],
  tickets: Readonly<Record<string, TicketSesion>>,
  seguimiento: Readonly<Record<string, SeguimientoSolicitud>>,
  ahora: number,
): Solicitud[] {
  const nuevas = Object.values(tickets)
    .filter((t) => t.lado === 'cliente')
    .sort((a, b) => b.en - a.en)
    .map((t) => solicitudDeTicket(t, ahora))
  return [...nuevas, ...base].map((t) => aplicarSeguimiento(t, seguimiento[t.id], ahora))
}

/** Número de una solicitud para ordenar («SUP-0417» → 417, «T-0420» → 420). */
export const numeroSolicitud = (id: string): number => Number(id.replace(/\D/g, '')) || 0
