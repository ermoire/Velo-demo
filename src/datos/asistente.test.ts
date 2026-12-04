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
        expect(res.corte).toBe('corte 30-11-2026')
        expect(texto).not.toMatch(/NaN|undefined|null|demo|ejemplo/i)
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
  it('sin coincidencia responde con honestidad, sin enlace y sin hablar de demo', () => {
    const r = responder('cliente', 'clima en Valparaíso')
    expect(r.enlace).toBeNull()
    const t = r.lineas.join(' ')
    expect(t).toContain('No encontré «clima en Valparaíso»')
    expect(t).toContain('30-11-2026')
    expect(t).not.toMatch(/demo|ejemplo/i)
    expect(r.corte).toBe('corte 30-11-2026')
  })
  it('lado según la ruta', () => {
    expect(ladoDeRuta('/bpo/main')).toBe('bpo')
    expect(ladoDeRuta('/cliente/home')).toBe('cliente')
  })
})

// Cifras verificadas contra src/datos/quillay.json (formato es-CL, millones como «MM»).
const LIBRES: [Lado, string, string, string[]][] = [
  ['cliente', 'posiciones hidalgo', '/cliente/posiciones', ['Familia Hidalgo', '33 posiciones', 'Caja en pesos · Hidalgo · Patrimonial pesos: 394.565.733 CLP', '3.060,4 MM CLP']],
  ['bpo', 'posiciones hidalgo', '/bpo/posiciones', ['Familia Hidalgo', '33 posiciones']],
  ['cliente', 'rentabilidad altamira octubre', '/cliente/cartola', ['Altamira · Previsional (PRT-4107): +0,59 %', 'Altamira · Largo plazo (PRT-4114): −1,43 %', 'Altamira · Reserva dólar (PRT-4121): +0,20 %']],
  ['cliente', 'rentabilidad altamira previsional en el año', '/cliente/cartola', ['PRT-4107', '+6,81 %']],
  ['bpo', 'rentabilidad beltrán previsional', '/bpo/cartola360', ['PRT-4135', 'Sin dato', 'pendientes de confirmar']],
  ['cliente', 'rentabilidad', '/cliente/cartola', ['Echeverría · Crecimiento pesos (PRT-4198): +3,62 %', 'Sin dato']],
  ['cliente', 'rentabilidad marzo', '/cliente/cartola', ['Sin dato', 'marzo de 2026']],
  ['cliente', 'movimientos cifuentes', '/cliente/movimientos', ['Familia Cifuentes', '4 movimientos', '+91.000.000 CLP', 'Flujos netos del mes: +91,0 MM CLP']],
  ['cliente', 'dividendos beltrán', '/cliente/movimientos', ['Minera Cumbre', '+2.709.469 CLP']],
  ['bpo', 'movimientos octubre', '/bpo/movimientos', ['51 movimientos', 'octubre de 2026']],
  ['cliente', 'precio bono tesoreria', '/cliente/precios', ['Bono Tesorería UF 2030', '1,0634 UF', 'Bono Tesorería pesos 2028']],
  ['bpo', 'precios desfasados', '/bpo/precios', ['4 piden atención', 'Fondo de inversión rentas inmobiliarias', '30-09-2026']],
  ['cliente', 'forestal lenga', '/cliente/activos', ['Forestal Lenga', '1.905,1730 CLP', '+18,60 %']],
  ['cliente', 'bono atlas', '/cliente/activos', ['Bono corporativo Atlas 2031', '100,1384 USD']],
  ['cliente', 'ZZEJ00000142', '/cliente/activos', ['Minera Cumbre', '6.669,7165 CLP']],
  ['bpo', 'cuenta 9271', '/bpo/conciliacion', ['•••• 9271', 'no cuadra', '+384.000 CLP']],
  ['bpo', 'CTA-007', '/bpo/conciliacion', ['•••• 3514', 'Familia Beltrán']],
  ['bpo', 'conciliación larraín', '/bpo/conciliacion', ['Familia Larraín', '5 de 5 cuentas cuadran']],
  ['cliente', 'cuentas de hidalgo', '/cliente/main', ['4 cuentas', 'Puerto Valores •••• 9975']],
  ['bpo', 'entregas atlas', '/bpo/flujo', ['Atlas Global Custody', '34 de 34']],
  ['bpo', 'andes', '/bpo/flujo', ['Andes Custodia', '11 cuentas', 'Llegó tarde', '•••• 3137']],
  ['cliente', 'quién es el banquero de donoso', '/cliente/insights', ['Familia Donoso', 'Carla Ibáñez']],
  ['bpo', 'josefa', '/bpo/gerencial', ['Josefa Muñoz', 'INC-20261201-0001']],
  ['cliente', 'patrimonio larraín', '/cliente/carteras', ['9.427,7 MM CLP', 'Larraín · Renta pesos (PRT-4282): 3.247,6 MM CLP']],
  ['cliente', 'hidalgo', '/cliente/carteras', ['Familia Hidalgo', '3.060,4 MM CLP', '4,60 MM USD', 'PRT-4247']],
  ['bpo', 'PRT-4107', '/bpo/cartola360', ['Altamira · Previsional', '3.326,9 MM CLP', '+0,88 %']],
  ['cliente', 'composición echeverría', '/cliente/carteras', ['Familia Echeverría', 'Renta fija 40,3 %']],
  ['cliente', 'renta fija hidalgo', '/cliente/carteras', ['Familia Hidalgo', 'Renta fija 44,2 %']],
  ['cliente', 'caja', '/cliente/carteras', ['Caja 13,8 %', 'Caja 8,1 %']],
  ['bpo', 'pendientes de donoso', '/bpo/main', ['3 casos abiertos', 'INC-20261201-0004']],
  ['cliente', 'tipo de cambio', '/cliente/precios', ['899,80 CLP', '40.749,21 CLP']],
  ['cliente', 'cuántas carteras hay', '/cliente/carteras', ['12 familias', '30 carteras', '42 cuentas']],
]

describe('Ask varenne · preguntas libres', () => {
  for (const [lado, q, ruta, esperado] of LIBRES) {
    it(`${lado} · ${q}`, () => {
      const res = responder(lado, q)
      const texto = [...res.lineas, res.enlace?.etiqueta ?? '', res.corte].join('\n')
      expect(res.enlace?.ruta).toBe(ruta)
      expect(RUTAS.has(res.enlace!.ruta)).toBe(true)
      expect(res.corte).toBe('corte 30-11-2026')
      for (const x of esperado) expect(texto).toContain(x)
      expect(texto).not.toMatch(/NaN|undefined|null|demo|ejemplo/i)
    })
  }
  it('«posiciones hidalgo» lista solo posiciones de carteras de la Familia Hidalgo', () => {
    const lineas = responder('cliente', 'posiciones hidalgo').lineas.filter((l) => / · .+: [\d.,]+ (CLP|USD)/.test(l))
    expect(lineas.length).toBeGreaterThan(0)
    for (const l of lineas) expect(l).toContain('· Hidalgo · ')
  })
})
