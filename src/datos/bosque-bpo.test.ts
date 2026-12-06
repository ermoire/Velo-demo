import { describe, expect, it } from 'vitest'
import { Decimal } from '@/varenne/decimal'
import { casosBosque, familiasBosque, firmasBosque, totalBosque } from './bosque-bpo'
import { datosDe, FIRMAS } from './firmas'

describe('bosque del BPO (Carteras, Cartola 360, slide de cartola)', () => {
  it('lista las 72 familias o clientes de las 4 firmas, con clave global única', () => {
    const fs = familiasBosque()
    expect(fs.length).toBe(FIRMAS.reduce((a, f) => a + f.familias, 0))
    expect(fs.length).toBeGreaterThanOrEqual(70)
    expect(new Set(fs.map((f) => f.clave)).size).toBe(fs.length)
  })

  it('el patrimonio en pesos de las familias suma el de la firma (decimal.js, sin doble conteo)', () => {
    for (const f of FIRMAS) {
      const d = datosDe(f.id)
      const org = d.alcances.organizacion?.monedas.find((m) => m.moneda === 'CLP')?.patrimonio ?? '0'
      const suma = d.familias.reduce((a, x) => a.plus(d.alcances[`familia:${x.id}`]?.monedas.find((m) => m.moneda === 'CLP')?.patrimonio ?? '0'), new Decimal(0))
      expect(suma.toFixed(0)).toBe(new Decimal(org).toFixed(0))
    }
  })

  it('una firma elegida muestra solo lo suyo y el total es la suma de las firmas', () => {
    const una = familiasBosque(['ORG-EJ-03'])
    expect(una.every((x) => x.firmaId === 'ORG-EJ-03')).toBe(true)
    const fs = firmasBosque()
    const t = totalBosque(fs)
    expect(t.familias).toBe(fs.reduce((a, f) => a + f.familias, 0))
    expect(t.casos.total).toBe(casosBosque().length)
    expect(t.patrimonio.totalClp).toBe(fs.reduce((a, f) => a.plus(f.patrimonio.totalClp), new Decimal(0)).toFixed(0))
  })

  it('los casos de cartola son las cuentas-día que no cuadran sin toque, con prioridad por firma', () => {
    for (const f of FIRMAS) {
      const cs = casosBosque([f.id])
      expect(cs.length).toBe(datosDe(f.id).cuentasDia.filter((c) => c.veredicto !== 'CUADRA_SIN_TOQUE').length)
      expect(cs.map((c) => c.prioridad)).toEqual(cs.map((_, i) => i + 1))
    }
  })
})
