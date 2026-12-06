import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import RIESGOS from '@/datos/extra/riesgos.json'
import { casosAbiertos, indicadores, recepcion, titularD0 } from './Riesgos.datos'

const texto = JSON.stringify(RIESGOS.incidencias)
const persona = (nombre: string) => DATOS.personas.find((p) => p.nombre === nombre)?.id

describe('Riesgos cuadra con Quillay al corte 30-11-2026', () => {
  it('los casos abiertos por persona son los de la cola', () => {
    const abiertos = casosAbiertos()
    expect(abiertos.length).toBe(14)
    expect(abiertos.filter((i) => i.asignadoA === persona('Josefa Muñoz')).length).toBe(5)
    expect(abiertos.filter((i) => i.asignadoA === persona('Valentina Soto')).length).toBe(4)
    expect(abiertos.filter((i) => i.asignadoA === persona('Martín Rivas')).length).toBe(1)
    expect(abiertos.filter((i) => i.asignadoA === null).length).toBe(4)
    expect(texto).toContain('5 de los 14 casos abiertos')
  })

  it('«DIV ETF DIVID GLOB» es de Atlas Global Custody', () => {
    const it = DATOS.cola.find((i) => i.titulo.includes('DIV ETF DIVID GLOB'))!
    expect(DATOS.cuentas.find((c) => c.id === it.cuentaId)?.custodioId).toBe('CUS-ATL')
    expect(texto).not.toMatch(/DIV ETF DIVID GLOB» de Puerto/)
    expect(texto).toContain('«DIV ETF DIVID GLOB» de Atlas Global Custody')
  })

  it('los atrasos son de Puerto Valores y Andes Custodia; Atlas no llegó tarde', () => {
    const fuera = (cus: string) => DATOS.entregas.filter((e) => e.custodioId === cus && e.recepcion !== 'a_tiempo').length
    expect([fuera('CUS-PUE'), fuera('CUS-AND'), fuera('CUS-ATL')]).toEqual([3, 1, 0])
    const filas = recepcion()
    expect(filas.filter((f) => f.n.startsWith('Atlas')).every((f) => f.okCls === '')).toBe(true)
  })

  it('la grilla del D+0 solo nombra familias de Quillay y el titular sale de la grilla', () => {
    const familias = new Set(DATOS.familias.map((f) => f.nombre))
    for (const g of RIESGOS.grilla) expect(familias.has(g.n), g.n).toBe(true)
    expect(titularD0().t).toBe('Familia Hidalgo no cumplió el D+0 en 4 de los 9 días hábiles cerrados.')
    expect(titularD0().sub).toMatch(/^Del 17 al 30 de noviembre de 2026/)
  })

  it('cada indicador trae 10 cierres y el último es el corte de Quillay', () => {
    for (const k of indicadores()) {
      expect(k.sp.length, k.k).toBe(10)
      expect(k.sp[9].c).toBe('f')
      expect(k.ds).toBe('frente al cierre de octubre')
    }
    expect(indicadores()[2].v).toBe('14')
  })
})
