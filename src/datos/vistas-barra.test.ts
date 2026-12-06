import { describe, expect, it } from 'vitest'
import { mensajesBarra } from './vistas-barra'

describe('mensajesBarra', () => {
  it('lista los canales con preguntas sin responder de la firma activa', () => {
    const m = mensajesBarra()
    expect(m.cantidad).toBe(3)
    expect(m.canales.map((c) => [c.nombre, c.detalle])).toEqual([
      ['Familia Beltrán', '2 sin responder'],
      ['Familia Donoso', '1 sin responder'],
    ])
    expect(m.pie).toMatch(/^Datos al corte /)
  })

  it('descuenta las tarjetas respondidas en la sesión y quita el canal al llegar a cero', () => {
    const m = mensajesBarra({ 'INC-20261201-0012': { r: 'ok' }, 'INC-20261202-0011': { r: 'ok' } })
    expect(m.cantidad).toBe(1)
    expect(m.canales.map((c) => c.id)).toEqual(['beltran'])
  })
})
