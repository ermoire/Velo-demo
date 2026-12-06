import { describe, expect, it } from 'vitest'
import { Decimal } from '@/varenne/decimal'
import { FIRMAS } from '@/datos/firmas'
import * as D from './Movimientos.datos'

const TODAS = FIRMAS.map((f) => f.id)
const per = D.periodo(D.MES)

describe('Movimientos BPO · multi-cliente', () => {
  it('con todos los clientes junta las filas de las 4 firmas, con claves globales únicas', () => {
    const fs = D.filas(per, TODAS)
    const porFirma = TODAS.map((id) => D.filas(per, [id]).length)
    expect(fs.length).toBe(porFirma.reduce((a, n) => a + n, 0))
    expect(new Set(fs.map((f) => f.clave_)).size).toBe(fs.length)
    expect(new Set(fs.map((f) => f.firmaId)).size).toBe(4)
  })

  it('el bosque tiene una ficha por cliente y sus conteos suman el total', () => {
    const fs = D.filas(per, TODAS)
    const b = D.porCliente(fs, TODAS)
    expect(b).toHaveLength(4)
    expect(b.reduce((a, c) => a + c.uncl, 0)).toBe(fs.filter((f) => f.clave === 'uncl').length)
  })

  it('el flujo de todos los clientes es la suma (decimal) de cada firma, por moneda', () => {
    const neto = (ids: string[]) => {
      const v = D.vistaFlujo(D.MES, ids, 'all', 'all')
      return v.filas.filter((f) => f.label.startsWith('Flujo en CLP')).map((f) => f.label)[0]
    }
    expect(neto(TODAS)).toMatch(/MM CLP/)
    // aportes CLP: suma de las firmas = total
    const aportes = (ids: string[]) => {
      const v = D.vistaFlujo(D.MES, ids, 'all', 'all')
      const i = v.filas.findIndex((f) => f.label.startsWith('Flujo en CLP'))
      return v.filas[i + 1]!.v
    }
    const aNum = (t: string) => new Decimal(t.replace(' MM CLP', '').replace(/\./g, '').replace(',', '.').replace('−', '-').replace('+', ''))
    const suma = TODAS.reduce((s, id) => s.plus(aNum(aportes([id]))), new Decimal(0))
    expect(aNum(aportes(TODAS)).minus(suma).abs().lte('0.4')).toBe(true)
  })

  it('conDecision superpone registrar, por liquidar y pregunta sin tocar el monto', () => {
    const f = D.filas(per, TODAS).find((x) => x.clave === 'uncl')!
    const r = D.conDecision(f, { accion: 'registrado', tipo: 'dividendo', personaId: 'P-01', en: 0 }, 0)
    expect([r.clave, r.type, r.amt]).toEqual(['done', 'Dividendo', f.amt])
    expect(D.conDecision(f, { accion: 'por_liquidar', personaId: 'P-01', en: 0 }, 0).clave).toBe('pend')
    const q = D.conDecision(f, { accion: 'pregunta', destino: 'cliente', texto: '¿Qué es?', personaId: 'P-01', en: 0 }, 0)
    expect(q.clave).toBe('q')
    expect(q.why).toContain('¿Qué es?')
    expect(D.conDecision(f, undefined)).toBe(f)
  })

  it('el histórico filtra por familia con clave global y exporta todas las filas', () => {
    const fam = D.filas(per, ['ORG-EJ-02'])[0]!.famKey
    const rs = D.filasHistorico({ ...D.PARAMS_HIST, familia: fam }, TODAS, {}, 0)
    expect(rs.length).toBeGreaterThan(0)
    expect(rs.every((f) => f.famKey === fam)).toBe(true)
    const v = D.vistaHistorico({ ...D.PARAMS_HIST, tamano: 25 }, TODAS, {}, 0)
    expect(v.celdas).toHaveLength(25)
    expect(v.filas.length).toBeGreaterThan(25)
  })
})
