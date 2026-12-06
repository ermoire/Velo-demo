import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DECISIONES_QA, deshacerHecho, limpiarSesion, usarAlmacen, usarMostrador } from '@/comp/sesion'
import { FIRMAS, claveGlobal } from '@/datos/firmas'
import { EXCEPCIONES } from './QA.datos'
import { ABIERTAS, decidirVarias, excepciones, qaDe, resumenQA } from './QA.universo'

const Q = 'ORG-EJ-01'

beforeEach(() => {
  usarAlmacen()
  usarMostrador(() => {})
})
afterEach(() => limpiarSesion([DECISIONES_QA.clave]))

describe('QA de las 4 firmas', () => {
  it('Quillay trae 33 excepciones abiertas: 4 de precios, 8 de rentabilidades y 21 de posiciones', () => {
    const r = resumenQA(Q, {}, {})
    expect(r.porPestana).toEqual({ pre: 4, ren: 8, pos: 21 })
    expect(r.abiertas).toBe(33)
    expect(r.aceptadas).toBe(0)
  })

  it('la firma activa del asistente (Quillay en pruebas) es la misma que construye el universo', () => {
    expect(qaDe(Q).excepciones.pos.map((x) => x.id)).toEqual(EXCEPCIONES.pos.map((x) => x.id))
  })

  it('cada firma tiene sus propias excepciones y las claves globales no se repiten', () => {
    const todas = (['pre', 'ren', 'pos'] as const).flatMap((t) => excepciones(FIRMAS.map((f) => f.id), t, {}, {}))
    expect(new Set(todas.map((x) => x.gid)).size).toBe(todas.length)
    for (const f of FIRMAS) expect(todas.some((x) => x.firmaId === f.id), f.id).toBe(true)
  })

  it('aceptar en lote las 33 de Quillay las deja aceptadas, sin tocar las otras firmas, y «Deshacer» las reabre', () => {
    const abiertas = (['pre', 'ren', 'pos'] as const)
      .flatMap((t) => excepciones([Q], t, {}, {}))
      .filter((x) => ABIERTAS.includes(x.estado))
    expect(abiertas.length).toBe(33)
    const otra = resumenQA('ORG-EJ-02', {}, {})
    const h = decidirVarias(
      abiertas.map((x) => x.gid),
      { estado: 'jus', motivo: 'Revisadas con el custodio una a una', personaId: 'P-01', en: 1 },
      '33 excepciones aceptadas con justificación',
    )
    const tras = resumenQA(Q, DECISIONES_QA.todos(), {})
    expect(tras.abiertas).toBe(0)
    expect(tras.aceptadas).toBe(33)
    expect(tras.retenidas).toBe(0)
    expect(resumenQA('ORG-EJ-02', DECISIONES_QA.todos(), {})).toEqual(otra)
    deshacerHecho(h.id)
    expect(resumenQA(Q, DECISIONES_QA.todos(), {}).abiertas).toBe(33)
  })

  it('un ajuste aprobado en Precios resuelve la excepción de precio; una decisión posterior de QA manda', () => {
    const x = excepciones([Q], 'pre', {}, {})[0]!
    const ins = x.id.slice(2)
    const aj = { [ins]: { estado: 'Aprobado' as const, personaId: 'P-02', en: 10 } }
    expect(excepciones([Q], 'pre', {}, aj)[0]!.estado).toBe('fix')
    const dec = { [claveGlobal(Q, x.id)]: { estado: 'open' as const, personaId: 'P-01', en: 20 } }
    expect(excepciones([Q], 'pre', dec, aj)[0]!.estado).toBe('open')
  })
})
