import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { FIRMAS, datosDe } from '@/datos/firmas'
import RIESGOS from '@/datos/extra/riesgos.json'
import { casosAbiertos, d0, fuente, fuentes, incidencias, indicadores, motor, recepcion, titularD0 } from './Riesgos.datos'

const texto = JSON.stringify(RIESGOS.incidencias)
const persona = (nombre: string) => DATOS.personas.find((p) => p.nombre === nombre)?.id
const Q = [fuente('ORG-EJ-01')]
const TODAS = fuentes(FIRMAS.map((f) => f.id))

describe('Riesgos cuadra con Quillay al corte 30-11-2026', () => {
  it('los casos abiertos por persona son los de la cola', () => {
    const abiertos = casosAbiertos(DATOS)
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
    const filas = recepcion(Q)
    expect(filas.filter((f) => f.n.startsWith('Atlas')).every((f) => f.okCls === '')).toBe(true)
  })

  it('la grilla del D+0 solo nombra familias de Quillay y el titular sale de la grilla', () => {
    const familias = new Set(DATOS.familias.map((f) => f.nombre))
    for (const g of RIESGOS.grilla) expect(familias.has(g.n), g.n).toBe(true)
    expect(titularD0(Q).t).toBe('Familia Hidalgo no cumplió el D+0 en 4 de los 9 días hábiles cerrados.')
    expect(titularD0(Q).sub).toMatch(/^Del 17 al 30 de noviembre de 2026/)
    expect(d0(Q, 'mes').filas.map((f) => f.s)).toEqual(RIESGOS.grilla.map((g) => g.s))
  })

  it('el período del D+0 recorta los días: hoy 1, semana 5, mes 10', () => {
    expect(d0(Q, 'hoy').dias).toEqual(['30'])
    expect(d0(Q, 'sem').dias).toEqual(['24', '25', '26', '27', '30'])
    expect(d0(Q, 'mes').dias.length).toBe(10)
    expect(d0(Q, 'hoy').t).toMatch(/sigue en proceso/)
  })

  it('cada indicador trae 10 cierres y el último es el corte de Quillay', () => {
    for (const k of indicadores(Q)) {
      expect(k.sp.length, k.k).toBe(10)
      expect(k.sp[9]!.c).toBe('f')
      expect(k.ds).toBe('frente al cierre de octubre')
    }
    expect(indicadores(Q)[2]!.v).toBe('14')
  })
})

describe('Riesgos con los 4 clientes', () => {
  it('«Todos los clientes» suma los conteos de las 4 firmas', () => {
    const abiertos = FIRMAS.reduce((a, f) => a + casosAbiertos(datosDe(f.id)).length, 0)
    expect(indicadores(TODAS)[2]!.v).toBe(String(abiertos))
    const ents = FIRMAS.reduce((a, f) => a + datosDe(f.id).entregas.length, 0)
    expect(indicadores(TODAS)[0]!.v).toMatch(new RegExp(` de ${ents}$`))
    const recibidos = motor(TODAS)[0]!.x[0]!.v
    expect(recibidos).toMatch(/ de \d+$/)
  })

  it('las claves de filas e insights son únicas entre firmas', () => {
    const keys = recepcion(TODAS).map((r) => r.key)
    expect(new Set(keys).size).toBe(keys.length)
    const ins = incidencias(TODAS).map((i) => i.gid)
    expect(new Set(ins).size).toBe(ins.length)
    expect(ins.length).toBe(24)
    const d = d0(TODAS, 'mes').filas.map((f) => f.key)
    expect(new Set(d).size).toBe(d.length)
  })

  it('los insights de Arrayán, Canelo y Peumo cuentan sus propios datos (no los de Quillay)', () => {
    for (const id of ['ORG-EJ-02', 'ORG-EJ-03', 'ORG-EJ-04']) {
      const d = datosDe(id)
      const f = fuente(id)
      const rec = f.incidencias.find((i) => i.area === 'Recepción')!
      const fuera = d.entregas.filter((e) => e.recepcion !== 'a_tiempo').length
      expect(rec.m, id).toContain(`${fuera} de ${d.entregas.length} archivos fuera de plazo`)
      const conc = f.incidencias.find((i) => i.area === 'Conciliación')!
      expect(conc.ba[0]!.v, id).toMatch(new RegExp(` de ${d.cuentasDia.length}$`))
      const eq = f.incidencias.find((i) => i.area === 'Equipo')!
      expect(eq.ba[0]!.v, id).toBe(String(casosAbiertos(d).length))
      const texto = JSON.stringify(f.incidencias)
      expect(texto, id).not.toMatch(/Quillay|Familia Altamira/)
    }
  })
})
