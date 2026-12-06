import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import Decimal from 'decimal.js'
import { FIRMAS, firmaActiva } from '@/datos/firma-seleccion'
import {
  esUniverso,
  fijarAlcance,
  instrumentos,
  mercadoDe,
  porCliente,
  posicionesDe,
  prepararActivos,
} from './Activos.fuente'

const TODAS = FIRMAS.map((f) => f.id)

describe('Activos · fuente por alcance', () => {
  beforeAll(async () => {
    await prepararActivos(TODAS)
  })
  afterAll(() => fijarAlcance([firmaActiva()]))

  it('con todos los clientes: unión de instrumentos y valor sumado con decimal.js', () => {
    fijarAlcance([firmaActiva()])
    const n1 = instrumentos().length
    const ids = ['INS-001', 'INS-010']
    const porFirma = TODAS.map((f) => {
      fijarAlcance([f])
      return Object.fromEntries(ids.map((id) => [id, mercadoDe(id)?.valorClp ?? '0']))
    })
    fijarAlcance(TODAS)
    expect(esUniverso()).toBe(true)
    expect(instrumentos().length).toBeGreaterThanOrEqual(n1)
    expect(new Set(instrumentos().map((i) => i.id)).size).toBe(instrumentos().length)
    for (const id of ids) {
      const suma = porFirma.reduce((a, m) => a.plus(m[id]!), new Decimal(0)).toFixed(0)
      expect(mercadoDe(id)?.valorClp).toBe(suma)
      expect(mercadoDe(id)?.pesoFirma).toBe('')
    }
  })
  it('porCliente abre carteras por firma y cuadra con las posiciones', () => {
    fijarAlcance(TODAS)
    const id = 'INS-001'
    const pc = porCliente(id)
    expect(pc.length).toBeGreaterThan(1)
    const total = new Set(posicionesDe(id).map((p) => `${p.firmaId}/${p.carteraId}`)).size
    expect(pc.reduce((a, c) => a + c.carteras, 0)).toBe(total)
    expect(pc.reduce((a, c) => a.plus(c.valorClp), new Decimal(0)).toFixed(0)).toBe(
      mercadoDe(id)!.valorClp,
    )
  })
  it('con una firma: solo sus posiciones', () => {
    fijarAlcance([TODAS[1]!])
    expect(esUniverso()).toBe(false)
    expect(posicionesDe('INS-001').every((p) => p.firmaId === TODAS[1])).toBe(true)
  })
})
