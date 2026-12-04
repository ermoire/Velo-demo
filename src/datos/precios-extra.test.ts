import { describe, expect, it } from 'vitest'
import Decimal from 'decimal.js'
import { DATOS } from '@/varenne/lectura'
import { BITACORA, DIAS, RESUMEN_MES, extraDe, variacionMes } from './precios-extra'
import EXTRA from './extra/precios-extra.json'
import { FILAS, detalle, notaInsights } from './vistas-precios'
import { ACTIVOS, BITACORA_ACTIVOS, fichaDe } from './vistas-activos'

const tol = (t: string) => new Decimal(t.replace(/[^0-9,]/g, '').replace(',', '.'))
const dif = (a: string, b: string) => new Decimal(a).div(b).minus(1).times(100).toDecimalPlaces(2)

describe('precios-extra: coherencia con Quillay', () => {
  it('cubre los 40 instrumentos y los días hábiles del mes del corte', () => {
    expect(DIAS).toHaveLength(21)
    expect(DIAS[DIAS.length - 1]).toBe(DATOS.firma.corte)
    for (const i of DATOS.instrumentos) expect(extraDe(i.id), i.id).toBeDefined()
  })

  it('la diferencia con la cartola y con el testigo cuadra con los precios guardados', () => {
    for (const p of DATOS.precios) {
      const x = extraDe(p.instrumentoId)!
      const c = x.precio.cartola
      expect(new Decimal(c.difPct).equals(dif(c.precio, p.precio)), p.instrumentoId).toBe(true)
      const t = x.precio.testigo
      if (t) expect(new Decimal(t.difPct).equals(dif(t.precio, p.precio)), p.instrumentoId).toBe(true)
    }
  })

  it('solo el precio incoherente supera la tolerancia contra su testigo; sin testigo = sin segunda fuente', () => {
    for (const p of DATOS.precios) {
      const t = extraDe(p.instrumentoId)!.precio.testigo
      if (p.categoria === 'SIN_TESTIGO') expect(t).toBeNull()
      else expect(t, p.instrumentoId).not.toBeNull()
      const fuera = t !== null && new Decimal(t.difPct).abs().greaterThan(tol(p.politica.tolerancia))
      expect(fuera, p.instrumentoId).toBe(p.categoria === 'INCOHERENTE')
    }
    // el testigo del incoherente es el precio que propone el ajuste
    const inc = DATOS.precios.find((p) => p.categoria === 'INCOHERENTE')!
    expect(extraDe(inc.instrumentoId)!.precio.testigo!.precio).toBe(inc.ajuste!.precioPropuesto)
  })

  it('los días con desfase y el último precio diario cuadran con la categoría y el precio al corte', () => {
    for (const p of DATOS.precios) {
      const d = extraDe(p.instrumentoId)!.precio.diario
      expect(d.precios).toHaveLength(DIAS.length)
      expect(d.precios[d.precios.length - 1]).toBe(p.precio)
      expect([...d.estados].filter((e) => e === 's').length).toBe(d.diasConDesfase)
      const fueraAlCorte = d.estados[d.estados.length - 1] === 's'
      expect(fueraAlCorte, p.instrumentoId).toBe(p.categoria === 'DESFASADO' || p.categoria === 'ARRASTRADO')
    }
  })

  it('el resumen del mes suma los indicadores por instrumento', () => {
    const xs = DATOS.precios.map((p) => extraDe(p.instrumentoId)!.precio)
    expect(RESUMEN_MES.diasConDesfase).toBe(xs.reduce((a, x) => a + x.diario.diasConDesfase, 0))
    expect(RESUMEN_MES.difierenDeCartola).toBe(xs.filter((x) => x.cartola.difPct !== '0.00').length)
    expect(notaInsights()).toContain('Forestal Lenga')
  })

  it('la variación del mes propia solo rellena lo que Quillay no trae', () => {
    for (const p of DATOS.precios) {
      const propia = extraDe(p.instrumentoId)!.precio.variacionMesPct
      expect(propia === null, p.instrumentoId).toBe(p.variacionMesPct !== null)
      expect(variacionMes(p)).not.toBeNull()
    }
  })

  it('la bitácora cita instrumentos existentes, personas de Quillay y fechas hasta el corte', () => {
    const personas = new Set(DATOS.personas.map((p) => p.id))
    for (const e of BITACORA) {
      expect(extraDe(e.instrumentoId)).toBeDefined()
      expect(personas.has(e.personaId)).toBe(true)
      expect(e.fecha <= DATOS.firma.corte).toBe(true)
    }
    expect(BITACORA_ACTIVOS[0]!.fecha).toBe('26-11-2026')
  })

  it('las pantallas de precios y activos ya no muestran «Sin dato»', () => {
    const textos = [
      ...FILAS.map((f) => f.variacion),
      ...FILAS.flatMap((f) => detalle(f.id)!.observacion.map((o) => o.v)),
      ...ACTIVOS.flatMap((a) => [a.ids, a.emisor, a.rating, a.riesgo, a.vol, a.varMes, a.definidoPor, a.editado, ...Object.values(a.atributos).map(String)]),
      ...ACTIVOS.flatMap((a) => {
        const f = fichaDe(a.id)!
        return [f.isin, f.nemo, f.dcv, f.moneda3, f.maestro, ...f.hechos.map((h) => h.v), ...f.posiciones.map((p) => p.noRealizado)]
      }),
    ]
    expect(textos.filter((t) => /sin dato|null/i.test(t))).toEqual([])
  })

  it('el JSON no usa palabras vetadas ni nombres de proveedores reales', () => {
    expect(JSON.stringify(EXTRA)).not.toMatch(/sin dato|prototipo|\bdemo\b|ejemplo|sint[eé]tic|ficticia|maqueta|bloomberg|refinitiv|DCV|IPSA/i)
  })
})
