import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { deFirma, idEnFirma, idsDeFirma } from '@/comp/sesion'
import {
  errorEnvio,
  errorNombreVista,
  familiaDeAlcance,
  formatosEnvio,
  mismaSeleccion,
  opcionesFavoritas,
  siguienteVista,
  vistaActiva,
  vistasOrdenadas,
  type VistaGuardada,
} from './Cartola.acciones'
import type { SelPantalla } from './Cartola.logica'

const SEL: SelPantalla = { alcance: 'cartera:C01', ventana: '2026-11', moneda: 'CLP', referencia: '', transparencia: false }
const vista = (nombre: string, sel: SelPantalla = SEL): VistaGuardada => ({ nombre, sel, en: 1 })

describe('vistas guardadas de la Cartola', () => {
  it('numera la siguiente vista sobre el mayor id, aunque falte alguna', () => {
    expect(siguienteVista({})).toBe('V-1')
    expect(siguienteVista({ 'V-1': vista('a'), 'V-3': vista('b') })).toBe('V-4')
  })
  it('reconoce la vista activa solo si coinciden los cinco filtros', () => {
    const vs = { 'V-1': vista('Altamira'), 'V-2': vista('Otra', { ...SEL, transparencia: true }) }
    expect(vistaActiva(vs, SEL)).toBe('V-1')
    expect(vistaActiva(vs, { ...SEL, transparencia: true })).toBe('V-2')
    expect(vistaActiva(vs, { ...SEL, moneda: 'USD' })).toBe('')
    expect(mismaSeleccion(SEL, { ...SEL })).toBe(true)
  })
  it('valida el nombre: largo y sin repetir (sin distinguir mayúsculas)', () => {
    const vs = { 'V-1': vista('Cierre mensual') }
    expect(errorNombreVista('ab', vs)).toMatch(/al menos 3/)
    expect(errorNombreVista('  cierre MENSUAL ', vs)).toMatch(/Ya tienes/)
    expect(errorNombreVista('Comité de inversiones', vs)).toBeNull()
    expect(errorNombreVista('x'.repeat(61), vs)).toMatch(/60/)
  })
  it('ordena por nombre es-CL', () => {
    expect(vistasOrdenadas({ 'V-1': vista('Zeta'), 'V-2': vista('Álamo') }).map(([id]) => id)).toEqual(['V-2', 'V-1'])
  })
})

describe('envío al cliente', () => {
  it('la familia de una cartera es la de su familiaId; toda la firma no tiene destinatario', () => {
    const c = DATOS.carteras[0]!
    expect(familiaDeAlcance(`cartera:${c.id}`)?.id).toBe(c.familiaId)
    expect(familiaDeAlcance(`familia:${c.familiaId}`)?.id).toBe(c.familiaId)
    expect(familiaDeAlcance('organizacion')).toBeNull()
  })
  it('exige correo válido y al menos un adjunto', () => {
    const ok = { correo: 'ana@familia.cl', mensaje: '', pdf: true, excel: false }
    expect(errorEnvio(ok)).toBeNull()
    expect(errorEnvio({ ...ok, correo: '' })).toMatch(/Escribe/)
    expect(errorEnvio({ ...ok, correo: 'ana@familia' })).toMatch(/Revisa/)
    expect(errorEnvio({ ...ok, pdf: false })).toMatch(/adjunto/)
    expect(formatosEnvio({ ...ok, excel: true })).toEqual(['PDF', 'Excel'])
  })
})

describe('favoritas y claves por firma', () => {
  it('lee solo las favoritas de la firma activa y descarta ids que no existen', () => {
    const c = DATOS.carteras[1]!
    const ids = [idEnFirma('ORG-EJ-01', c.id), idEnFirma('ORG-EJ-02', 'C02'), idEnFirma('ORG-EJ-01', 'NO-EXISTE')]
    const locales = idsDeFirma(ids, 'ORG-EJ-01')
    expect(locales).toEqual([c.id, 'NO-EXISTE'])
    expect(opcionesFavoritas(locales)).toEqual([{ valor: `cartera:${c.id}`, etiqueta: `${c.nombre} · ${c.codigo}` }])
  })
  it('deFirma separa las entradas de cada firma con su id local', () => {
    const m = { 'ORG-EJ-01/V-1': 1, 'ORG-EJ-02/V-1': 2 }
    expect(deFirma(m, 'ORG-EJ-02')).toEqual({ 'V-1': 2 })
  })
})
