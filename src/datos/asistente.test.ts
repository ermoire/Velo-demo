import { describe, expect, it } from 'vitest'
import { PREGUNTAS, buscar, ladoDeRuta, normalizar, responder, type Bloque, type Lado, type Respuesta } from './asistente'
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
  ['bpo', 'rentabilidad beltrán previsional', '/bpo/cartola360', ['PRT-4135', ' %']],
  ['cliente', 'rentabilidad', '/cliente/cartola', ['Echeverría · Crecimiento pesos (PRT-4198): +3,62 %']],
  ['cliente', 'rentabilidad marzo', '/cliente/cartola', ['marzo de 2026', 'PRT-']],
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

// ───────────────────────── bloques visuales ─────────────────────────

/** Textos que el panel muestra en un bloque (lo que el lector ve como cifra o rótulo). */
function textosDe(b: Bloque): string[] {
  switch (b.tipo) {
    case 'kpis':
      return b.items.flatMap((k) => [k.rotulo, k.valor, k.nota ?? ''])
    case 'barras':
      return [b.titulo, b.nota ?? '', ...b.filas.flatMap((f) => [f.etiqueta, f.valor, f.objetivoTexto ?? ''])]
    case 'serie': // los puntos intermedios van en el tooltip; el texto equivalente cita el primero y el último
      return [b.titulo, b.puntos[0]!.valor, b.puntos[0]!.fecha, b.puntos[b.puntos.length - 1]!.valor, b.puntos[b.puntos.length - 1]!.fecha]
    case 'tabla':
      return [b.titulo, ...b.columnas, ...b.filas.flat()]
    case 'estado':
      return [b.titulo ?? '', ...b.chips.map((c) => c.texto)]
    case 'progreso':
      return [b.rotulo, b.valor]
    case 'lista':
      return [b.titulo ?? '', ...b.items.flatMap((i) => [i.texto, i.detalle ?? '', ...i.chips.map((c) => c.texto)])]
  }
}
const proporciones = (b: Bloque): number[] =>
  b.tipo === 'barras'
    ? b.filas.flatMap((f) => [f.proporcion, ...(f.objetivo === undefined ? [] : [f.objetivo])])
    : b.tipo === 'serie'
      ? b.puntos.map((p) => p.y)
      : b.tipo === 'progreso'
        ? [b.proporcion]
        : []
/** Sin NaN, undefined ni null en ningún valor del bloque. */
function sinHuecos(x: unknown): boolean {
  if (x === null || x === undefined) return false
  if (typeof x === 'number') return Number.isFinite(x)
  if (Array.isArray(x)) return x.every(sinHuecos)
  if (typeof x === 'object') return Object.values(x).every(sinHuecos)
  return true
}
const CIFRA = /[+−-]?\d(?:[\d.,]*\d)?/g

const CASOS: [string, Respuesta][] = [
  ...LADOS.flatMap((lado) => PREGUNTAS[lado].map((p): [string, Respuesta] => [`${lado} · sugerida ${p.id}`, p.responder()])),
  ...LIBRES.map(([lado, q]): [string, Respuesta] => [`${lado} · ${q}`, responder(lado, q)]),
  ...(
    [
      ['cliente', 'rentabilidad altamira previsional'],
      ['cliente', 'precio bono tesoreria uf 2030'],
      ['cliente', 'composición altamira previsional'],
      ['cliente', 'patrimonio altamira previsional'],
      ['bpo', 'precios hidalgo'],
      ['bpo', 'cuántas carteras hay'],
    ] as [Lado, string][]
  ).map(([lado, q]): [string, Respuesta] => [`${lado} · ${q}`, responder(lado, q)]),
]

describe('Ask varenne · bloques visuales', () => {
  for (const [nombre, res] of CASOS) {
    it(nombre, () => {
      const bs = res.bloques ?? []
      const lineas = res.lineas.join('\n')
      for (const b of bs) {
        expect(sinHuecos(b)).toBe(true)
        const textos = textosDe(b).join('\n')
        expect(textos).not.toMatch(/NaN|undefined|null|demo|ejemplo/i)
        for (const p of proporciones(b)) {
          expect(p).toBeGreaterThanOrEqual(0)
          expect(p).toBeLessThanOrEqual(1)
        }
        // Toda cifra que muestra un bloque está también en el texto de la respuesta.
        for (const c of textos.match(CIFRA) ?? []) expect(lineas, `«${c}» de un bloque ${b.tipo}`).toContain(c.replace(/^[+−-]/, ''))
        if (b.tipo === 'serie') expect(b.puntos.length).toBeGreaterThanOrEqual(2)
        if (b.tipo === 'kpis') expect(b.items.length).toBeGreaterThan(0)
      }
    })
  }
  it('las sugeridas de los dos lados traen algún bloque', () => {
    for (const lado of LADOS) for (const p of PREGUNTAS[lado]) expect(p.responder().bloques?.length ?? 0, p.id).toBeGreaterThan(0)
  })
  it('las preguntas pedidas traen el gráfico que corresponde', () => {
    const tipos = (lado: Lado, q: string) => (responder(lado, q).bloques ?? []).map((b) => b.tipo)
    expect(tipos('cliente', 'patrimonio')).toEqual(expect.arrayContaining(['kpis', 'serie', 'barras']))
    expect(tipos('cliente', 'posiciones hidalgo')).toEqual(expect.arrayContaining(['kpis', 'barras']))
    expect(tipos('cliente', 'rentabilidad altamira previsional')).toEqual(expect.arrayContaining(['kpis', 'serie']))
    expect(tipos('cliente', 'precio bono tesoreria uf 2030')).toEqual(expect.arrayContaining(['kpis', 'serie']))
    expect(tipos('bpo', 'entregas atlas')).toEqual(expect.arrayContaining(['progreso', 'estado']))
    expect(tipos('bpo', 'cuenta 9271')).toEqual(expect.arrayContaining(['estado', 'kpis']))
    expect(tipos('cliente', 'composición larraín')).toContain('barras')
    expect(tipos('cliente', 'movimientos cifuentes')).toEqual(expect.arrayContaining(['kpis', 'tabla']))
  })
  it('las barras de importes no mezclan monedas', () => {
    for (const [, res] of CASOS)
      for (const b of res.bloques ?? [])
        if (b.tipo === 'barras' && !b.divergente) {
          const monedas = new Set(b.filas.flatMap((f) => f.valor.match(/\b(CLP|USD|UF)\b/g) ?? []))
          expect(monedas.size).toBeLessThanOrEqual(1)
        }
  })
  it('la conciliación del equipo: 37 de 42 con chips de estado', () => {
    const res = PREGUNTAS.bpo.find((p) => p.id === 'cuadran')!.responder()
    const prog = res.bloques?.find((b) => b.tipo === 'progreso')
    expect(prog?.tipo === 'progreso' && prog.valor).toBe('37 de 42')
    const est = res.bloques?.find((b) => b.tipo === 'estado')
    expect(est?.tipo === 'estado' && est.chips.map((c) => c.texto)).toEqual(['37 cuadran', '2 no cuadran', '3 sin evaluar'])
  })
})

it('pregunta por custodios y familias de la firma', () => {
  for (const q of ['¿Qué custodios tiene la firma?', 'custodios', 'qué familias hay']) {
    const r = responder('cliente', q).lineas.join(' ')
    expect(r).not.toMatch(/No encontré/)
    expect(r).toMatch(/Andes Custodia/)
    expect(r).toMatch(/Altamira/)
  }
})

it('tolera errores de tipeo y entiende «posiciones rojas» como pérdida no realizada', () => {
  const texto = (q: string) => responder('bpo', q).lineas.join('\n')
  for (const q of ['posiciones rojas', 'posiciomes rojas', 'posiciones con pérdida', 'qué posiciones están en rojo']) {
    const r = texto(q)
    expect(r, q).not.toMatch(/No encontré/)
    expect(r, q).toMatch(/con pérdida no realizada/)
    expect(r, q).toMatch(/resultado no realizado −/)
    expect(r, q).not.toMatch(/resultado no realizado \+/)
  }
  expect(texto('posiciones con ganancia')).toMatch(/resultado no realizado \+/)
  expect(texto('rentabilidda de la familia larrain')).toMatch(/Rentabilidad|rentabilidad/)
  // Palabras correctas no se «corrigen» a otra cosa.
  expect(texto('¿Cuántas cuentas cuadran al corte?')).toMatch(/37 de 42/)
})

it('Ask varenne no responde «Sin dato» en las preguntas sugeridas ni en las rentabilidades', () => {
  for (const lado of ['cliente', 'bpo'] as const) {
    for (const p of PREGUNTAS[lado]) expect(JSON.stringify(p.responder()), p.texto).not.toMatch(/sin dato/i)
    for (const q of ['rentabilidad', 'rentabilidad marzo', 'rentabilidad beltrán previsional', '¿Qué carteras están fuera de la política?'])
      expect(JSON.stringify(responder(lado, q)), q).not.toMatch(/sin dato/i)
  }
})
