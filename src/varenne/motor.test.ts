// Origen: ermoire/varenne@d56202d app/piloto/_datos/motor.test.ts
import { describe, expect, it } from 'vitest'

import { DATOS } from './lectura'
import { correrMotor } from './motor'
import type { DatosApex } from './tipos'

/** Motor en vivo del piloto (AUTH-2026-12-03-PILOTO-APEX-PREVIEW). Pruebas sobre datos de ejemplo (regla 23). */
describe('piloto Apex · motor en vivo', () => {
  it('sobre el conjunto de ejemplo, las siete comprobaciones cuadran en todos sus casos', () => {
    const c = correrMotor(DATOS)
    expect(c.comprobaciones).toHaveLength(7)
    for (const x of c.comprobaciones) {
      expect(`${x.id} ${x.cuadran}/${x.evaluadas}`).toBe(`${x.id} ${x.evaluadas}/${x.evaluadas}`)
      expect(x.evaluadas).toBeGreaterThan(0)
      expect(x.ejemplo).not.toBe('')
    }
    expect(c.huellaInsumo).toMatch(/^[0-9a-f]{64}$/)
  })

  it('si una posición cambia, la suma de posiciones y los totales por custodio dejan de cuadrar (regla 4, sin float)', () => {
    const alterado = JSON.parse(JSON.stringify(DATOS)) as DatosApex
    const p = alterado.posiciones[0]
    if (!p) throw new Error('sin posiciones')
    ;(p as { valor: string }).valor = `${p.valor}1`
    const c = correrMotor(alterado)
    const por = Object.fromEntries(c.comprobaciones.map((x) => [x.id, x]))
    expect(por['suma-posiciones']?.cuadran).toBeLessThan(por['suma-posiciones']?.evaluadas ?? 0)
    expect(por.custodios?.cuadran).toBeLessThan(por.custodios?.evaluadas ?? 0)
    expect(c.huellaInsumo).not.toBe(correrMotor(DATOS).huellaInsumo)
  })
})
