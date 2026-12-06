import { describe, expect, it } from 'vitest'
import { FIRMAS, claveGlobal } from '@/datos/firmas'
import { colaConSesion, ctxBpo } from '@/datos/bpo-contexto'
import { titular, urlConciliacion, vista, firmasVisibles } from './Gerencial.datos'
import { controles } from './Conciliacion.datos'
import { lineas } from './Conciliacion.posiciones'
import { filtrosDeUrl, urlDeFiltros } from './Conciliacion.filtros'

const IDS = FIRMAS.map((f) => f.id)
const Q = 'ORG-EJ-01'

describe('Monitor multi-cliente', () => {
  it('con los 4 clientes, el conteo de cuadre es la suma de las firmas', () => {
    const suma = IDS.map((id) => ctxBpo(id).conteoCuadre()).reduce((a, k) => ({ c: a.c + k.cuadran, t: a.t + k.total }), { c: 0, t: 0 })
    expect(suma).toEqual({ c: 109, t: 144 })
    expect(titular(vista(IDS))).toMatch(/^109 de 144 cuentas cuadran al corte en 4 clientes del BPO\./)
    expect(titular(vista([Q]))).toMatch(/^37 de 42 cuentas cuadran al corte\./)
  })

  it('el bosque tiene una tarjeta por firma', () => {
    expect(firmasVisibles(vista(IDS))).toHaveLength(4)
    expect(firmasVisibles(vista([Q]))).toHaveLength(1)
  })

  it('urlConciliacion lleva cliente, familia y cuenta', () => {
    expect(urlConciliacion('ORG-EJ-02', 'F02', 'CTA-003')).toBe('/bpo/conciliacion?cliente=ORG-EJ-02&familia=F02&cuenta=CTA-003')
    expect(urlConciliacion('ORG-EJ-02', null, null)).toBe('/bpo/conciliacion?cliente=ORG-EJ-02')
  })
})

describe('colaConSesion', () => {
  const x = ctxBpo(Q)
  const esperando = x.d.cola.find((i) => i.ownerSide === 'bpo' && i.estado === 'esperando_aprobacion')!
  const k = claveGlobal(Q, esperando.codigo)

  it('sin sesión devuelve la cola tal cual', () => {
    expect(colaConSesion(x)).toEqual(x.d.cola)
  })

  it('aprobar resuelve, devolver vuelve a investigación y deja la instrucción en la actividad', () => {
    const ap = colaConSesion(x, { decisiones: { [k]: { estado: 'Aprobada', personaId: 'P-02', en: 0 } } }).find((i) => i.codigo === esperando.codigo)!
    expect(ap.estado).toBe('resuelto')
    const dv = colaConSesion(x, { decisiones: { [k]: { estado: 'Devuelta', instruccion: 'Revisar la cartola', personaId: 'P-02', en: 0 } } }).find((i) => i.codigo === esperando.codigo)!
    expect(dv.estado).toBe('investigando')
    expect(dv.actividad.at(-1)?.que).toBe('Devolvió con instrucción: Revisar la cartola')
    expect(dv.actividad).toHaveLength(esperando.actividad.length + 1)
  })

  it('una decisión de otra firma con el mismo código no afecta', () => {
    const otra = colaConSesion(x, { decisiones: { [claveGlobal('ORG-EJ-02', esperando.codigo)]: { estado: 'Aprobada', personaId: 'P-02', en: 0 } } })
    expect(otra.find((i) => i.codigo === esperando.codigo)!.estado).toBe(esperando.estado)
  })

  it('tomar y reasignar cambian el responsable', () => {
    const t = colaConSesion(x, { asignaciones: { [k]: { personaId: 'P-02', porId: 'P-02', en: 0 } } }).find((i) => i.codigo === esperando.codigo)!
    expect(t.asignadoA).toBe('P-02')
    expect(t.actividad.at(-1)?.que).toBe('Tomó el caso')
  })

  it('reasignar la cartera de una familia mueve sus casos del BPO', () => {
    const conFam = x.d.cola.find((i) => i.ownerSide === 'bpo' && i.familiaId !== null)!
    const r = colaConSesion(x, { familias: { [claveGlobal(Q, conFam.familiaId!)]: { personaId: 'P-09', en: 0 } } })
    const mov = r.filter((i) => i.familiaId === conFam.familiaId && i.ownerSide === 'bpo')
    expect(mov.length).toBeGreaterThan(0)
    expect(mov.every((i) => i.asignadoA === 'P-09')).toBe(true)
  })
})

describe('Conciliación multi-cliente', () => {
  it('ids de líneas y de controles son globales y únicos entre las 4 firmas', () => {
    const xs = IDS.map(ctxBpo)
    const ls = lineas(xs)
    expect(new Set(ls.map((l) => l.id)).size).toBe(ls.length)
    expect(ls.every((l) => l.id.startsWith(l.firmaId + '/'))).toBe(true)
    const cs = controles(xs)
    expect(new Set(cs.map((c) => c.id)).size).toBe(cs.length)
    expect(new Set(ls.map((l) => l.firmaId)).size).toBe(4)
  })

  it('filtrosDeUrl lee cliente, familia y cuenta como claves globales', () => {
    expect(filtrosDeUrl('?cliente=ORG-EJ-02&familia=F02&cuenta=CTA-003')).toEqual({ cliente: 'ORG-EJ-02', familia: 'ORG-EJ-02/F02', cuenta: 'ORG-EJ-02/CTA-003' })
    expect(filtrosDeUrl('?familia=F02')).toEqual({ cliente: null, familia: null, cuenta: null })
    expect(filtrosDeUrl('?cliente=ORG-XX&cuenta=CTA-003').cliente).toBeNull()
    expect(filtrosDeUrl('?cliente=ORG-EJ-02&cuenta=<script>').cuenta).toBeNull()
    expect(filtrosDeUrl(null)).toEqual({ cliente: null, familia: null, cuenta: null })
  })

  it('urlDeFiltros es la inversa y omite lo que no aplica', () => {
    const r = '/bpo/conciliacion'
    expect(urlDeFiltros(r, 'todas', 'all', 'all')).toBe(r)
    expect(urlDeFiltros(r, 'ORG-EJ-02', 'ORG-EJ-02/F02', 'ORG-EJ-02/CTA-003')).toBe(r + '?cliente=ORG-EJ-02&familia=F02&cuenta=CTA-003')
    expect(urlDeFiltros(r, 'todas', 'ORG-EJ-03/F01', 'all')).toBe(r + '?cliente=ORG-EJ-03&familia=F01')
    expect(urlDeFiltros(r, 'ORG-EJ-02', 'ORG-EJ-03/F01', 'all')).toBe(r + '?cliente=ORG-EJ-02')
    expect(filtrosDeUrl(urlDeFiltros(r, 'ORG-EJ-02', 'ORG-EJ-02/F02', 'all').slice(r.length))).toEqual({ cliente: 'ORG-EJ-02', familia: 'ORG-EJ-02/F02', cuenta: null })
  })
})
