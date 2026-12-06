import { describe, expect, it } from 'vitest'
import { FIRMAS } from '@/datos/firma-seleccion'
import { carterasPorInstrumento, prepararCarteras } from './PreciosCarteras'

const TODAS = FIRMAS.map((f) => f.id)

describe('Precios · carteras por cliente (BPO)', () => {
  it('con todos los clientes, el total es la suma de las carteras de cada firma', async () => {
    await prepararCarteras(TODAS)
    const todas = carterasPorInstrumento(TODAS)
    const solas = TODAS.map((f) => carterasPorInstrumento([f]))
    const c = todas.get('INS-001')!
    const suma = solas.reduce((a, m) => a + Number(m.get('INS-001')?.total ?? 0), 0)
    expect(Number(c.total)).toBe(suma)
    expect(c.nombres).toHaveLength(suma)
    expect(c.porCliente.split(' · ').length).toBeGreaterThan(1)
    expect(solas[0]!.get('INS-001')!.porCliente).toBe('')
  })
})
