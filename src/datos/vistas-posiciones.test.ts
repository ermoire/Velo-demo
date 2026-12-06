import { describe, expect, it } from 'vitest'
import EXTRA from '@/datos/extra/posiciones.json'
import { ESTADO_INICIAL, construirPosiciones, type EstadoPosiciones } from '@/datos/vistas-posiciones'
import { DATOS, alcancePorClave } from '@/varenne/lectura'
import { cifra, partirMM } from '@/datos/vistas-cartola-cliente'
import { Decimal } from '@/varenne/decimal'

const vista = (parche: Partial<EstadoPosiciones> = {}) => construirPosiciones({ ...ESTADO_INICIAL, ...parche }, () => {})
const LOTES = (EXTRA as unknown as { posiciones: Record<string, { lotes: { cantidad: string; costo: string }[] }> }).posiciones

describe('Posiciones', () => {
  it('el valor de mercado sin filtros es el patrimonio del cierre', () => {
    for (const clave of ['organizacion', 'familia:F01', 'cartera:C01']) {
      const a = alcancePorClave(clave)!
      for (const m of a.monedas) {
        const v = vista({ fb: { ...ESTADO_INICIAL.fb, scope: clave, cur: m.moneda } })
        expect(`${v.kpis[0]!.v} ${v.kpis[0]!.u}`).toBe(Object.values(partirMM(cifra(m.patrimonio, m.moneda))).join(' '))
      }
    }
  })

  it('los lotes suman la cantidad y el costo de cada posición', () => {
    for (const p of DATOS.posiciones) {
      const l = LOTES[p.id]!.lotes
      expect(l.reduce((a, x) => a.plus(x.cantidad), new Decimal(0)).eq(p.cantidad)).toBe(true)
      expect(l.reduce((a, x) => a.plus(x.costo), new Decimal(0)).eq(p.costo)).toBe(true)
    }
  })

  it('cada filtro, vista y juego de columnas arma la tabla sin «Sin dato»', () => {
    for (const per of ['2026-11', 'ytd', '12m'])
      for (const cols of ['val', 'res', 'ren', 'rf', 'cal', 'all'] as const)
        for (const view of ['corte', 'mes'] as const) {
          const v = vista({ fb: { ...ESTADO_INICIAL.fb, per }, cols, view, open: null })
          const texto = JSON.stringify([v.headline, v.kpis, v.groups.map((g) => [g.c, g.rows.map((r) => r.c)]), v.tot])
          expect(texto).not.toMatch(/sin dato|NaN|undefined/i)
          expect(v.head.length).toBe(v.tot.length)
        }
  })
})
