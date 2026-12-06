import { beforeEach, describe, expect, it } from 'vitest'
import {
  SEGUIMIENTO_SOLICITUDES,
  TICKETS,
  deshacerHecho,
  siguienteTicket,
  usarAlmacen,
  usarMostrador,
  type TicketSesion,
} from '@/comp/sesion'
import { SOLICITUDES } from './CliSolic.datos'
import { horasHabiles, numeroSolicitud, solicitudesConSesion } from './CliSolic.sesion'

const AHORA = Date.UTC(2026, 11, 6, 15, 0)

beforeEach(() => {
  usarAlmacen()
  usarMostrador(() => {})
})

const ticket = (o: Partial<TicketSesion> = {}): TicketSesion => ({
  numero: 'T-0419',
  titulo: 'Falta la cartola de octubre',
  detalle: 'No llegó del custodio',
  urgente: true,
  origen: '/cliente/clisolic',
  referencias: [],
  lado: 'cliente',
  en: AHORA,
  familia: 'Familia Beltrán',
  tipo: 'Consulta',
  ...o,
})

describe('solicitudesConSesion', () => {
  it('sin sesión devuelve las solicitudes de los datos tal cual', () => {
    expect(solicitudesConSesion(SOLICITUDES, {}, {}, AHORA)).toEqual(SOLICITUDES)
  })

  it('una solicitud creada aparece primero, «Recibida», con la actividad de creación', () => {
    const [n, ...resto] = solicitudesConSesion(SOLICITUDES, { 'T-0419': ticket() }, {}, AHORA)
    expect(resto).toHaveLength(SOLICITUDES.length)
    expect(n).toMatchObject({
      id: 'T-0419',
      st: 0,
      fam: 'Familia Beltrán',
      typ: 'Consulta',
      sev: null,
      creadaCuando: 'ahora',
    })
    expect(n!.acts[0]).toMatchObject({
      who: 'Tú',
      kind: 'c',
      txt: 'creaste la solicitud y la marcaste urgente',
    })
  })

  it('los tickets del BPO no son solicitudes del cliente', () => {
    const xs = solicitudesConSesion(SOLICITUDES, { 'T-0419': ticket({ lado: 'bpo' }) }, {}, AHORA)
    expect(xs).toHaveLength(SOLICITUDES.length)
  })

  it('responder lo que varenne esperaba vuelve a «En curso» y el plazo corre', () => {
    const espera = SOLICITUDES.find((t) => t.st === 2)!
    const seg = {
      [espera.id]: { pasos: [{ tipo: 'respuesta' as const, texto: 'Desde enero', en: AHORA }] },
    }
    const r = solicitudesConSesion(SOLICITUDES, {}, seg, AHORA).find((t) => t.id === espera.id)!
    expect(r.st).toBe(1)
    expect(r.plazo.txt).toBe('Quedan ' + horasHabiles(espera.restanteMin))
    expect(r.acts.slice(-2).map((a) => a.txt)).toEqual([
      'respondiste',
      'retomó tu solicitud · el plazo vuelve a correr',
    ])
  })

  it('reabrir una resuelta la deja «En curso» sin cumplimiento', () => {
    const cerrada = SOLICITUDES.find((t) => t.st === 4)!
    const seg = { [cerrada.id]: { pasos: [{ tipo: 'reabrir' as const, en: AHORA }] } }
    const r = solicitudesConSesion(SOLICITUDES, {}, seg, AHORA).find((t) => t.id === cerrada.id)!
    expect(r).toMatchObject({ st: 1, met: null })
    expect(r.acts.at(-2)?.txt).toBe('reabriste la solicitud')
  })

  it('un mensaje no cambia el estado', () => {
    const t = SOLICITUDES.find((x) => x.st === 1)!
    const seg = { [t.id]: { pasos: [{ tipo: 'mensaje' as const, texto: 'Gracias', en: AHORA }] } }
    const r = solicitudesConSesion(SOLICITUDES, {}, seg, AHORA).find((x) => x.id === t.id)!
    expect(r.st).toBe(1)
    expect(r.acts.at(-1)).toMatchObject({ who: 'Tú', txt: 'escribiste', body: 'Gracias' })
  })
})

describe('acciones con Deshacer', () => {
  it('crear y deshacer usa TICKETS y siguienteTicket', () => {
    const numero = siguienteTicket()
    const h = TICKETS.hacer(numero, ticket({ numero }), numero + ' enviada a varenne')
    expect(solicitudesConSesion(SOLICITUDES, TICKETS.todos(), {}, AHORA)[0]!.id).toBe(numero)
    deshacerHecho(h.id)
    expect(TICKETS.get(numero)).toBeUndefined()
  })

  it('deshacer quita solo el último paso de la solicitud', () => {
    SEGUIMIENTO_SOLICITUDES.hacer(
      'SUP-0414',
      { pasos: [{ tipo: 'mensaje', texto: 'a', en: 1 }] },
      'uno',
    )
    const h = SEGUIMIENTO_SOLICITUDES.hacer(
      'SUP-0414',
      {
        pasos: [
          { tipo: 'mensaje', texto: 'a', en: 1 },
          { tipo: 'mensaje', texto: 'b', en: 2 },
        ],
      },
      'dos',
    )
    deshacerHecho(h.id)
    expect(SEGUIMIENTO_SOLICITUDES.get('SUP-0414')?.pasos).toHaveLength(1)
  })
})

describe('auxiliares', () => {
  it('horas hábiles como el plazo del JSON', () => {
    expect(horasHabiles(50)).toBe('50 min')
    expect(horasHabiles(1190)).toBe('2 días 1 h')
    expect(horasHabiles(0)).toBe('0 min')
  })
  it('número de solicitud para ordenar', () => {
    expect(numeroSolicitud('SUP-0417')).toBe(417)
    expect(numeroSolicitud('T-0420')).toBe(420)
  })
})
