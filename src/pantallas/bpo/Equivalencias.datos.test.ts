import { describe, expect, it } from 'vitest'
import { FIRMAS } from '@/datos/firmas'
import { PERSONA_HEAD, PERSONA_SESION, cifras, estadoCaso, firmaEq, makerCaso, puedeDecidir, siguienteManual, type DecisionCaso, type ReglaManual } from './Equivalencias.datos'

const TODAS = FIRMAS.map((f) => f.id)
const casos = TODAS.flatMap((id) => firmaEq(id).casos)

describe('Equivalencias BPO · multi-cliente', () => {
  it('cada firma aporta sus casos y reglas con claves globales únicas', () => {
    expect(new Set(casos.map((c) => c.firmaId)).size).toBe(4)
    expect(new Set(casos.map((c) => c.gkey)).size).toBe(casos.length)
    const reglas = TODAS.flatMap((id) => firmaEq(id).reglas)
    expect(new Set(reglas.map((r) => r.gkey)).size).toBe(reglas.length)
  })

  it('aprobar un caso en la sesión baja las claves por resolver y los registros bloqueados', () => {
    const c0 = cifras(casos, {}, TODAS)
    const x = casos[0]!
    const dec: Record<string, DecisionCaso> = { [x.gkey]: { st: 'apr', by: PERSONA_HEAD, en: 0 } }
    const c1 = cifras(casos, dec, TODAS)
    expect(c1.sinResolver).toBe(c0.sinResolver - 1)
    expect(c1.afectados).toBe(c0.afectados - x.regs)
    expect(estadoCaso(x, dec)).toBe('apr')
    expect(estadoCaso(casos[1]!, dec)).toBe(casos[1]!.base)
  })

  it('una propuesta cuenta como «espera aprobación» y registra quién la hizo', () => {
    const x = casos.find((c) => c.base === 'amb')!
    const dec: Record<string, DecisionCaso> = { [x.gkey]: { st: 'prop', maker: PERSONA_SESION, en: 0 } }
    expect(cifras(casos, dec, TODAS).esperanCola).toBe(1)
    expect(makerCaso(x, dec)).toBe(PERSONA_SESION)
  })

  it('cuatro ojos: quien propone no aprueba y solo el Head decide', () => {
    expect(puedeDecidir('head', PERSONA_HEAD, PERSONA_HEAD).ok).toBe(false)
    expect(puedeDecidir('asis', PERSONA_SESION, PERSONA_HEAD).ok).toBe(false)
    expect(puedeDecidir('head', PERSONA_HEAD, PERSONA_SESION).ok).toBe(true)
  })

  it('los ids manuales son por firma', () => {
    const m = (firmaId: string, id: string) => ({ id, firmaId }) as ReglaManual
    const man = { 'ORG-EJ-01/R-M01': m('ORG-EJ-01', 'R-M01'), 'ORG-EJ-01/R-M02': m('ORG-EJ-01', 'R-M02') }
    expect(siguienteManual('ORG-EJ-01', man)).toBe('R-M03')
    expect(siguienteManual('ORG-EJ-02', man)).toBe('R-M01')
  })
})
