import { describe, expect, it } from 'vitest'

import { Decimal } from '@/varenne/decimal'

import { FIRMAS, datosDe } from './firmas'
import { familiasUniverso, resumenFirma, resumenFirmas, totalUniverso } from './universo'

describe('universo del BPO', () => {
  const rs = resumenFirmas()

  it('un resumen por firma, con los conteos de sus datos', () => {
    expect(rs.map((r) => r.id)).toEqual(FIRMAS.map((f) => f.id))
    for (const r of rs) {
      const d = datosDe(r.id)
      expect(r.familias).toBe(d.familias.length)
      expect(r.cuentas).toBe(d.cuentas.length)
      expect(r.corte).toBe('2026-11-30')
    }
  })

  it('cartolas: recibidas + faltantes = esperadas; a tiempo + tarde = recibidas', () => {
    for (const r of rs) {
      expect(r.cartolas.esperadas).toBeGreaterThan(0)
      expect(r.cartolas.recibidas + r.cartolas.faltantes).toBe(r.cartolas.esperadas)
      expect(r.cartolas.aTiempo + r.cartolas.tarde).toBe(r.cartolas.recibidas)
    }
  })

  it('cierre: conciliadas ≤ cuentas-día y avance en [0, 100]', () => {
    for (const r of rs) {
      expect(r.cierre.conciliadas).toBeLessThanOrEqual(r.cierre.cuentasDia)
      const a = new Decimal(r.cierre.avance)
      expect(a.gte(0) && a.lte(100)).toBe(true)
    }
  })

  it('patrimonio total en CLP = CLP + USD × dólar del corte, en MM CLP', () => {
    for (const r of rs) {
      const d = datosDe(r.id)
      const fx = d.tiposDeCambio.find((t) => t.id === r.patrimonio.fxRateId)
      const esperado = new Decimal(r.patrimonio.clp).plus(new Decimal(r.patrimonio.usd).times(fx?.valor ?? '0')).toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
      expect(r.patrimonio.totalClp).toBe(esperado.toFixed(0))
      expect(r.patrimonio.totalMmClp).toMatch(/MM CLP$/)
      expect(new Decimal(r.patrimonio.totalClp).gt(0)).toBe(true)
    }
  })

  it('los totales del universo son la suma de las firmas', () => {
    const t = totalUniverso(rs)
    expect(t.firmas).toBe(4)
    expect(t.familias).toBe(rs.reduce((a, r) => a + r.familias, 0))
    expect(t.familias).toBeGreaterThanOrEqual(70)
    expect(t.cartolas.esperadas).toBe(rs.reduce((a, r) => a + r.cartolas.esperadas, 0))
    expect(t.patrimonio.totalClp).toBe(rs.reduce((a, r) => a.plus(r.patrimonio.totalClp), new Decimal(0)).toFixed(0))
  })

  it('familiasUniverso: una fila por familia con clave global única', () => {
    const fs = familiasUniverso()
    expect(fs.length).toBe(totalUniverso(rs).familias)
    expect(new Set(fs.map((f) => f.clave)).size).toBe(fs.length)
    expect(() => resumenFirma('ORG-EJ-99')).toThrow()
  })
})
