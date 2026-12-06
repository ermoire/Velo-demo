import { describe, expect, it } from 'vitest'
import { claveCartola, conCambio, esCero, quedaConSesion } from './Cartola.sesion'

const QUEDA: Record<string, string> = { 'INC-1': '0.00', 'INC-2': '-1840.55' }
const quedaDe = (c: string) => QUEDA[c] ?? null

describe('slide de cartola con lo hecho en la sesión', () => {
  it('esCero compara texto decimal', () => {
    expect(esCero('0')).toBe(true)
    expect(esCero('-0.00')).toBe(true)
    expect(esCero('0.40')).toBe(false)
    expect(esCero(undefined)).toBe(false)
  })

  it('sin cambios, queda lo que trae la caja', () => {
    expect(quedaConSesion('384000', undefined, quedaDe)).toBe('384000')
  })

  it('la última justificación aprobada fija lo que queda; sin dato de queda, no cambia', () => {
    expect(quedaConSesion('384000', { ap: { 'INC-2': { personaId: 'P-01', en: 1 } } }, quedaDe)).toBe('-1840.55')
    expect(quedaConSesion('384000', { ap: { 'INC-2': { personaId: 'P-01', en: 1 }, 'INC-1': { personaId: 'P-01', en: 2 } } }, quedaDe)).toBe('0.00')
    expect(quedaConSesion('384000', { ap: { 'INS-036': { personaId: 'P-01', en: 3 } } }, quedaDe)).toBe('384000')
  })

  it('una justificación agregada explica todo lo que faltaba', () => {
    const add = [{ id: 'x', tipo: 'Otro', descripcion: 'Comisión', evidencia: '', monto: '384000', personaId: 'P-01', en: 1 }]
    expect(quedaConSesion('384000', { add }, quedaDe)).toBe('0')
  })

  it('conCambio quita lo vacío: deshacer todo deja el caso como en los datos', () => {
    expect(conCambio(undefined, { ap: {} })).toBeUndefined()
    expect(conCambio({ rel: { personaId: 'P-01', en: 1 } }, { rel: undefined })).toBeUndefined()
    const esc = { prioridad: 'Hoy', que: 'a', pide: 'b', personaId: 'P-01', en: 1 }
    expect(conCambio({ add: [] }, { esc })).toEqual({ esc })
  })

  it('la clave del caso es única entre firmas', () => {
    expect(claveCartola('CD-CTA-003-20261130', 'ORG-EJ-02')).toBe('ORG-EJ-02/CD-CTA-003-20261130')
    expect(claveCartola('CD-CTA-003-20261130', 'ORG-EJ-01')).not.toBe(claveCartola('CD-CTA-003-20261130', 'ORG-EJ-02'))
  })
})
