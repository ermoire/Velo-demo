import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { conteoCuadre, cuadra } from './vistas-bpo'
import { titular } from '@/pantallas/bpo/Conciliacion.datos'
import { CONCILIADAS, POR_CONCILIAR } from '@/pantallas/bpo/Main.datos'
import { indicadores, vista } from '@/pantallas/bpo/Gerencial.datos'

describe('conteo de cuentas que cuadran (una sola definición para las pantallas BPO)', () => {
  const k = conteoCuadre()

  it('cuadran = sin ajuste + con ajuste, y cuadran + por revisar = total', () => {
    expect(k.cuadran).toBe(k.sinAjuste + k.conAjuste)
    expect(k.porRevisar).toBe(k.noCuadran + k.sinEvaluar)
    expect(k.cuadran + k.porRevisar).toBe(k.total)
    expect(k.total).toBe(DATOS.cuentasDia.length)
    expect(k.cuadran).toBe(DATOS.cuentasDia.filter((c) => cuadra(c.veredicto)).length)
  })

  it('al corte de Quillay: 37 cuadran (33 + 4) y 5 por revisar (2 + 3)', () => {
    expect(k).toEqual({ total: 42, cuadran: 37, sinAjuste: 33, conAjuste: 4, noCuadran: 2, sinEvaluar: 3, porRevisar: 5 })
  })

  it('el estado del dato (definitivo) es otro concepto: 36, y no reemplaza al conteo de cuadre', () => {
    expect(DATOS.cuentasDia.filter((c) => c.estadoDato === 'reconciled').length).toBe(36)
  })

  it('Conciliación, Mi día y el monitor del Head dicen lo mismo', () => {
    expect(titular().sum).toMatch(/^Se conciliaron 37 de 42 cuentas: .* no puede cerrarse: falta un archivo procesado\. 4 cuentas no pueden cerrarse/)
    expect(CONCILIADAS).toBe(k.cuadran)
    expect(POR_CONCILIAR).toBe(k.porRevisar)
    const ind = indicadores(vista(['ORG-EJ-01']))
    expect(ind.find((i) => i.id === 'd0')?.v).toBe('37')
    expect(ind.find((i) => i.id === 'blk')?.v).toBe('5')
  })
})
