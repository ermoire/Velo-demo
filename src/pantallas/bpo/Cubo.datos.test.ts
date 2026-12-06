import { describe, expect, it } from 'vitest'
import Decimal from 'decimal.js'
import { FIRMAS } from '@/datos/firma-seleccion'
import { fuenteCubo } from './Cubo.datos'

describe('cubo BPO multi-cliente', () => {
  it('con todos los clientes, el total de cada corte es la suma de los cubos de las 4 firmas', () => {
    const U = fuenteCubo('todas')
    expect(U.universo).toBe(true)
    for (const cur of ['CLP', 'USD'] as const) {
      const u = U.cuboDe(cur, 'clase', 'firma')
      for (const corte of Object.keys(u.porCorte)) {
        const suma = FIRMAS.reduce(
          (a, f) => a.plus(fuenteCubo(f.id).cuboDe(cur, 'clase', 'custodio').porCorte[corte]!.gran),
          new Decimal(0),
        )
        expect(
          new Decimal(u.porCorte[corte]!.gran).minus(suma).abs().lte('0.000001'),
          `${cur} ${corte}`,
        ).toBe(true)
      }
    }
  })
  it('la columna de cada cliente cuadra con el total de su firma', () => {
    const U = fuenteCubo('todas')
    const u = U.cuboDe('CLP', 'clase', 'firma')
    const t = u.porCorte[U.corte]!
    u.cols.forEach((c, j) => {
      const propio = fuenteCubo(c.k).cuboDe('CLP', 'clase', 'custodio').porCorte[U.corte]!.gran
      expect(new Decimal(t.cols[j]!.v).minus(propio).abs().lte('0.000001'), c.k).toBe(true)
    })
  })
  it('«firma» solo existe con todos los clientes y nunca en los dos ejes', () => {
    const una = fuenteCubo(FIRMAS[1]!.id)
    expect(una.universo).toBe(false)
    expect(una.filasDisponibles).not.toContain('firma')
    expect(una.colsDisponibles).not.toContain('firma')
    expect(fuenteCubo('todas').tiene('firma', 'firma')).toBe(false)
    expect(fuenteCubo('todas').tiene('cliente', 'firma')).toBe(true)
  })
})
