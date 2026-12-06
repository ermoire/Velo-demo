import { describe, expect, it } from 'vitest'

import { Decimal } from '@/varenne/decimal'
import { CLASES_RAIZ } from '@/varenne/tipos'

import { FIRMA_ACTIVA } from './firma-activa'
import { FIRMA_POR_DEFECTO, FIRMAS, cargarExtra, claveGlobal, datosDe, esFirma, estructuraDe, extrasDisponibles, firmaActiva, leerClaveGlobal, universo } from './firmas'

/** Las invariantes de src/varenne/datos.test.ts (sobre Quillay) repetidas para cada firma del BPO. */
const d = (x: string) => new Decimal(x)
const suma = (xs: readonly string[]) => xs.reduce((a, x) => a.plus(x), new Decimal(0))

describe('catálogo de firmas', () => {
  it('4 firmas, Quillay primero, con ≥70 familias o clientes en total', () => {
    expect(FIRMAS.map((f) => f.id)).toEqual(['ORG-EJ-01', 'ORG-EJ-02', 'ORG-EJ-03', 'ORG-EJ-04'])
    expect(FIRMAS[0]?.nombre).toBe('Quillay Patrimonial')
    expect(FIRMAS.reduce((a, f) => a + f.familias, 0)).toBeGreaterThanOrEqual(70)
    expect(FIRMAS.find((f) => f.id === 'ORG-EJ-03')?.tipo).toBe('wealth_manager')
  })

  it('los conteos del catálogo coinciden con los datos de cada firma', () => {
    for (const f of FIRMAS) {
      const x = datosDe(f.id)
      expect(x.firma.id).toBe(f.id)
      expect(x.firma.nombre).toBe(f.nombre)
      expect([x.familias.length, x.carteras.length, x.cuentas.length, x.posiciones.length]).toEqual([f.familias, f.carteras, f.cuentas, f.posiciones])
      expect(x.firma.corte).toBe('2026-11-30')
    }
  })

  it('sin navegador la firma activa es Quillay; ids inválidos no son firmas', () => {
    expect(firmaActiva()).toBe(FIRMA_POR_DEFECTO)
    expect(FIRMA_ACTIVA).toBe('ORG-EJ-01')
    expect(esFirma('ORG-EJ-99')).toBe(false)
    expect(() => datosDe('ORG-EJ-99')).toThrow()
  })

  it('claveGlobal distingue ids repetidos entre firmas', () => {
    const claves = universo().flatMap((u) => u.datos.familias.map((f) => claveGlobal(u.firma.id, f.id)))
    expect(new Set(claves).size).toBe(claves.length)
    expect(leerClaveGlobal('ORG-EJ-02/F01')).toEqual({ firmaId: 'ORG-EJ-02', id: 'F01' })
    expect(leerClaveGlobal('F01')).toBeNull()
  })

  it('cada firma trae extras con los nombres de Quillay y sin su nombre dentro', async () => {
    const base = extrasDisponibles('ORG-EJ-01')
    for (const f of FIRMAS.slice(1)) {
      const propios = extrasDisponibles(f.id)
      expect(propios.length).toBeGreaterThan(20)
      for (const n of propios) expect(base).toContain(n)
      const crm = await cargarExtra<Record<string, unknown>>(f.id, 'crm')
      expect(JSON.stringify(crm)).not.toMatch(/Quillay/)
    }
  })

  it('cada firma tiene estructura', () => {
    for (const f of FIRMAS) expect(estructuraDe(f.id).firmaId).toBe(f.id)
  })
})

describe.each(FIRMAS.map((f) => [f.nombre, f.id] as const))('%s · cifras que cuadran', (_nombre, id) => {
  const D = datosDe(id)
  const resumenes = Object.values(D.alcances).flatMap((a) => a.monedas.map((m) => ({ a, m })))

  it('suma de posiciones = patrimonio, en cada alcance y moneda', () => {
    for (const { a, m } of resumenes) {
      const ids = new Set(m.carterasIds)
      const total = suma(D.posiciones.filter((p) => ids.has(p.carteraId)).map((p) => p.valor))
      expect(`${a.clave} ${m.moneda} ${total.toFixed(2)}`).toBe(`${a.clave} ${m.moneda} ${d(m.patrimonio).toFixed(2)}`)
    }
  })

  it('pesos = 100,0 % por clase, moneda y custodio; 7 clases raíz', () => {
    for (const { a, m } of resumenes) {
      for (const dim of ['clase', 'moneda', 'custodio'] as const) expect(`${a.clave} ${dim} ${suma(m.asignacion[dim].map((x) => x.peso)).toFixed(1)}`).toBe(`${a.clave} ${dim} 100.0`)
      expect(suma(Object.values(m.pesoPosicion)).toFixed(2)).toBe('100.00')
      expect(m.asignacion.clase.map((x) => x.clave)).toEqual([...CLASES_RAIZ])
    }
  })

  it('puente inicial + flujos + resultado (+ pendiente) = final', () => {
    for (const { a, m } of resumenes) {
      for (const [v, w] of Object.entries(m.ventanas)) {
        const l = Object.fromEntries(w.puente.map((x) => [x.clave, x.monto]))
        const armado = d(l.inicial ?? '0')
          .plus(l.aportes ?? '0')
          .plus(l.retiros ?? '0')
          .plus(w.resultado)
          .plus(l.pendiente ?? '0')
        expect(`${a.clave} ${v} ${armado.toFixed(2)}`).toBe(`${a.clave} ${v} ${d(l.final ?? '0').toFixed(2)}`)
      }
    }
  })

  it('familia = suma de carteras; organización = suma de familias', () => {
    for (const mo of D.alcances.organizacion?.monedas ?? []) {
      const fs = D.familias.flatMap((f) => D.alcances[`familia:${f.id}`]?.monedas.filter((x) => x.moneda === mo.moneda) ?? [])
      expect(suma(fs.map((x) => x.patrimonio)).toFixed(2)).toBe(d(mo.patrimonio).toFixed(2))
    }
    for (const f of D.familias) {
      for (const mf of D.alcances[`familia:${f.id}`]?.monedas ?? []) {
        const cs = mf.carterasIds.flatMap((c) => D.alcances[`cartera:${c}`]?.monedas ?? [])
        expect(suma(cs.map((x) => x.patrimonio)).toFixed(2)).toBe(d(mf.patrimonio).toFixed(2))
      }
    }
  })

  it('TWR = producto de subperíodos; conversiones citan fx_rate_id; importes en string', () => {
    for (const r of D.rentabilidades) {
      if (r.fraccion === null) continue
      const prod = r.subperiodos.reduce((a, x) => a.times(d('1').plus(x)), d('1')).minus(1)
      expect(prod.toDecimalPlaces(8, Decimal.ROUND_HALF_UP).toFixed(8)).toBe(r.fraccion)
    }
    const fx = new Set(D.tiposDeCambio.map((t) => t.id))
    for (const p of D.posiciones) {
      if (p.monedaInstrumento !== p.monedaBase) expect(fx.has(p.fxRateId ?? '')).toBe(true)
      expect(typeof p.valor).toBe('string')
    }
  })

  it('cola con códigos INC y cuentas-día coherentes con su veredicto', () => {
    for (const i of D.cola) expect(i.codigo).toMatch(/^INC-\d{8}-\d{4}$/)
    for (const c of D.cuentasDia) {
      const cuadra = c.veredicto === 'CUADRA_SIN_TOQUE' || c.veredicto === 'CUADRA_CON_TOQUE'
      if (!cuadra) expect(c.estadoDato).toBe('provisional')
    }
  })
})
