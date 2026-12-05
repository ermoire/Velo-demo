import { describe, expect, it } from 'vitest'
import { FILTROS_VACIOS, detalleClase, detalleInstrumento, mapaPolitica, vistaCarteras, SEL_CARTERAS } from './vistas-carteras-cliente'

const base = { por: 'cartera' as const, filtros: FILTROS_VACIOS, favoritas: null, orden: 'aum' as const, todas: true, abiertas: new Set<string>() }

describe('Carteras (cliente)', () => {
  it('la firma trae las cuatro pestañas con datos', () => {
    const v = vistaCarteras(SEL_CARTERAS)
    expect(v.ret.acum.length).toBeGreaterThan(2)
    expect(v.ret.atribucion.map((a) => a.n)).toEqual(['Asignación', 'Selección', 'Total'])
    expect(v.ren.filas).toHaveLength(30)
    expect(v.pos.filas).toHaveLength(10)
    expect(v.expo.vistas[0]!.lineas.every((l) => l.rango !== null)).toBe(true)
  })

  it('asignación más selección es la diferencia con el benchmark', () => {
    const v = vistaCarteras(SEL_CARTERAS)
    const [a, s, t] = v.ret.atribucion
    expect(Number(a!.x) + Number(s!.x)).toBeCloseTo(Number(t!.x), 6)
  })

  it('cada fila del mapa suma 100,0, también por familia y con filtros', () => {
    for (const por of ['cartera', 'familia'] as const) {
      const m = mapaPolitica('organizacion', { ...base, por, abiertas: new Set(['F01|CLP']) })
      expect(m.todasOk).toBe(true)
      expect(m.totales.every((t) => t.totalOk)).toBe(true)
    }
    const f = mapaPolitica('organizacion', { ...base, filtros: { ...FILTROS_VACIOS, politica: 'con' } })
    expect(f.entran).toBeLessThan(f.base)
    expect(f.totales.every((t) => t.totalOk)).toBe(true)
  })

  it('los paneles de detalle abren por clase e instrumento', () => {
    const v = vistaCarteras(SEL_CARTERAS)
    expect(detalleClase('organizacion', 'caja')?.filas.length).toBe(22)
    expect(detalleInstrumento('organizacion', v.pos.filas[0]!.instrumentoId)?.filas.length).toBeGreaterThan(1)
    expect(detalleClase('cartera:C01', 'renta_fija')?.cols[0]).toBe('Instrumento')
  })
})
