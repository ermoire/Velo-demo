import { describe, expect, it } from 'vitest'
import { Decimal } from '@/varenne/decimal'
import { DATOS, posicionesDe, alcancePorClave } from '@/varenne/lectura'
import { patrimonioCartera, patrimonioFamilia, resumenPorMoneda, conDato, SIN_DATO } from './vistas'

describe('consistencia entre pantallas (una sola fuente)', () => {
  it('el patrimonio de la organización es, por moneda, la suma de las carteras de esa moneda', () => {
    for (const r of resumenPorMoneda('organizacion')) {
      const suma = r.carterasIds.reduce((s, id) => {
        const p = patrimonioCartera(id)
        expect(p, `cartera ${id}`).not.toBeNull()
        expect(p!.moneda).toBe(r.moneda) // nunca se suman monedas distintas
        return s.plus(p!.valor)
      }, new Decimal(0))
      expect(suma.toString()).toBe(new Decimal(r.patrimonio).toString())
    }
  })

  it('el patrimonio de cada familia es la suma por moneda de sus carteras', () => {
    for (const f of DATOS.familias) {
      for (const { valor, moneda } of patrimonioFamilia(f.id)) {
        const carteras = DATOS.carteras.filter((c) => c.familiaId === f.id && c.monedaBase === moneda)
        const suma = carteras.reduce((s, c) => s.plus(patrimonioCartera(c.id)!.valor), new Decimal(0))
        expect(suma.toString(), `${f.id} ${moneda}`).toBe(new Decimal(valor).toString())
      }
    }
  })

  it('Cartola, Posiciones y Carteras muestran el mismo patrimonio de una cartera: la suma de sus posiciones', () => {
    for (const c of DATOS.carteras) {
      const p = patrimonioCartera(c.id)!
      const a = alcancePorClave(`cartera:${c.id}`)!
      const suma = posicionesDe(a.monedas[0]!).reduce((s, x) => s.plus(x.valor), new Decimal(0))
      expect(suma.toString(), c.id).toBe(new Decimal(p.valor).toString())
    }
  })

  it('una cifra que falta se muestra «Sin dato», nunca 0', () => {
    expect(conDato(null, String)).toBe(SIN_DATO)
    expect(conDato(undefined, String)).toBe(SIN_DATO)
    expect(conDato('', String)).toBe(SIN_DATO)
    expect(conDato('0', (x) => x)).toBe('0')
  })
})
