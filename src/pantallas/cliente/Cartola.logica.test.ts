import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { refAlcance, referenciaAlcance, twrAlcance } from '@/datos/referencias'
import { acumulada, capitalSerie, exposicionEfectiva, referenciaElegida, totalesPosiciones } from './Cartola.logica'

const alcances = Object.values(DATOS.alcances).flatMap((a) => a.monedas.map((r) => ({ clave: a.clave, r })))
const suma = (xs: { peso: string }[]) => xs.reduce((x, p) => x + Number(p.peso), 0)

describe('Cartola 360 · lógica de la pantalla', () => {
  it('el capital aportado al último cierre es el mismo que publica referencias.json', () => {
    for (const { clave, r } of alcances) {
      const extra = refAlcance(clave, r.moneda)
      if (!extra) continue
      const serie = capitalSerie(r)
      expect(serie.length).toBe(r.serie.length)
      expect(Number(serie[serie.length - 1]?.valor), clave).toBeCloseTo(Number(extra.capitalAportado), 1)
    }
  })

  it('sin transparencia, la exposición por región es la de referencias.json', () => {
    for (const { clave, r } of alcances) {
      const extra = refAlcance(clave, r.moneda)
      if (!extra) continue
      const e = exposicionEfectiva(r, false)
      expect(e.region.map((x) => [x.etiqueta, Number(x.peso).toFixed(1)]), clave).toEqual(extra.region.map((x) => [x.etiqueta, Number(x.peso).toFixed(1)]))
    }
  })

  it('con transparencia, moneda y región siguen sumando lo mismo', () => {
    for (const { r } of alcances) {
      const a = exposicionEfectiva(r, false)
      const b = exposicionEfectiva(r, true)
      expect(suma(b.moneda)).toBeCloseTo(suma(a.moneda), 1)
      expect(suma(b.region)).toBeCloseTo(suma(a.region), 1)
    }
  })

  it('la referencia propia es la del cierre; otra referencia recalcula el exceso', () => {
    expect(referenciaElegida('cartera:C01', 'CLP', '2026-11', '')).toEqual(referenciaAlcance('cartera:C01', 'CLP', '2026-11'))
    const otra = referenciaElegida('cartera:C01', 'CLP', '2026-11', 'REF-AGR')!
    const twr = Number(twrAlcance('cartera:C01', 'CLP', '2026-11'))
    expect(Number(otra.exceso)).toBeCloseTo(twr - Number(otra.pct), 2)
  })

  it('la rentabilidad acumulada parte en 100 y encadena los doce meses', () => {
    const p = acumulada('cartera:C01', 'CLP', '')
    expect(p[0]).toMatchObject({ cartera: '100.00', ref: '100.00' })
    expect(p.length).toBe(13)
    const doce = Number(twrAlcance('cartera:C01', 'CLP', '12m'))
    expect(Number(p[12]!.cartera) - 100).toBeCloseTo(doce, 0)
  })

  it('el total de las diez mayores suma su valor y su peso', () => {
    const r = DATOS.alcances['cartera:C01']!.monedas[0]!
    const t = totalesPosiciones(r)
    expect(t.listadas).toBe(Math.min(10, t.total))
    expect(Number(t.peso)).toBeGreaterThan(0)
    expect(Number(t.peso)).toBeLessThanOrEqual(100.05)
  })
})
