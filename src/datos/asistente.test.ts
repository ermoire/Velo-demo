import { describe, expect, it } from 'vitest'
import { PREGUNTAS, buscar, ladoDeRuta, normalizar, responder, type Lado } from './asistente'
import { pantallasBpo, pantallasCliente } from '@/rutas'

const RUTAS = new Set([...pantallasCliente, ...pantallasBpo].map((p) => p.ruta))
const LADOS: Lado[] = ['cliente', 'bpo']

describe('Ask varenne · preguntas sugeridas', () => {
  for (const lado of LADOS) {
    it(`${lado}: entre 5 y 6 sugeridas`, () => {
      expect(PREGUNTAS[lado].length).toBeGreaterThanOrEqual(5)
      expect(PREGUNTAS[lado].length).toBeLessThanOrEqual(6)
    })
    for (const p of PREGUNTAS[lado]) {
      it(`${lado} · ${p.texto}`, () => {
        const res = p.responder()
        const texto = [p.texto, ...res.lineas, res.enlace?.etiqueta ?? '', res.corte].join('\n')
        expect(res.lineas.join('').trim()).not.toBe('')
        expect(res.enlace).not.toBeNull()
        expect(RUTAS.has(res.enlace!.ruta)).toBe(true)
        expect(res.enlace!.ruta.startsWith(lado === 'bpo' ? '/bpo/' : '/cliente/')).toBe(true)
        expect(res.corte).toBe('corte 30-11-2026 · dato de ejemplo')
        expect(texto).not.toMatch(/NaN|undefined|null/)
        // El texto de la sugerida lleva a su propia respuesta.
        expect(buscar(lado, p.texto)?.id).toBe(p.id)
      })
    }
  }
})

describe('Ask varenne · texto libre', () => {
  it('normaliza acentos y signos', () => {
    expect(normalizar('¿Cuántas cuentas CUADRAN?')).toBe('cuantas cuentas cuadran')
  })
  it('calza por palabras clave sin acentos', () => {
    expect(buscar('bpo', 'cuantas cuentas cuadran')?.id).toBe('cuadran')
    expect(buscar('cliente', 'rentabilidad de la cartera')?.id).toBe('rentabilidad')
    expect(buscar('cliente', 'património')?.id).toBe('patrimonio')
  })
  it('una cuenta por sus cuatro dígitos (equipo)', () => {
    const r = responder('bpo', '¿y la 9271?')
    expect(r.enlace?.ruta).toBe('/bpo/conciliacion')
    expect(r.lineas.join(' ')).toContain('9271')
  })
  it('sin coincidencia responde con honestidad y sin enlace', () => {
    const r = responder('cliente', 'clima en Valparaíso')
    expect(r.enlace).toBeNull()
    expect(r.lineas.join(' ')).toContain('Quillay')
  })
  it('lado según la ruta', () => {
    expect(ladoDeRuta('/bpo/main')).toBe('bpo')
    expect(ladoDeRuta('/cliente/home')).toBe('cliente')
  })
})
