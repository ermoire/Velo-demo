import Decimal from 'decimal.js'
import { describe, expect, it } from 'vitest'
import { DATOS, alcancePorClave } from '@/varenne/lectura'
import { twrCartera } from './referencias'
import { COLUMNAS, columnasDePreset, linajeCierre, linajePosicion, vistaAuditoria } from './vistas-auditoria'

const VENTANAS = DATOS.ventanas.map((v) => v.id)
const suma = (xs: string[]) => xs.reduce((a, x) => a.plus(x), new Decimal(0))

describe('auditoría de cartera: posiciones por clase y linaje', () => {
  it('toda cartera se puede auditar y trae todas sus posiciones, agrupadas por clase', () => {
    for (const c of DATOS.carteras) {
      const v = vistaAuditoria(c.id, 'ytd')!
      expect(v, c.id).not.toBeNull()
      const filas = v.grupos.flatMap((g) => g.filas)
      expect(filas.length).toBe(DATOS.posiciones.filter((p) => p.carteraId === c.id).length)
      for (const g of v.grupos) for (const f of g.filas) expect(DATOS.posiciones.find((p) => p.id === f.id)!.clase).toBe(g.clase)
    }
  })

  it('los pesos suman 100 % y los valores suman el patrimonio de la cartera en Quillay', () => {
    for (const c of DATOS.carteras) {
      const v = vistaAuditoria(c.id)!
      const filas = v.grupos.flatMap((g) => g.filas)
      expect(suma(filas.map((f) => f.dato.peso)).toFixed(2), c.id).toBe('100.00')
      const pat = alcancePorClave(`cartera:${c.id}`)!.monedas[0]!.patrimonio
      expect(suma(filas.map((f) => f.dato.valor)).eq(pat), c.id).toBe(true)
      expect(v.control.patrimonio).toBe(pat)
    }
  })

  it('las contribuciones suman la TWR de la cartera en cada período', () => {
    for (const c of DATOS.carteras)
      for (const w of VENTANAS) {
        const v = vistaAuditoria(c.id, w)!
        const total = suma(v.grupos.flatMap((g) => g.filas).map((f) => f.dato.contribucion))
        expect(total.toFixed(2), `${c.id} ${w}`).toBe(twrCartera(c.id, w))
        expect(v.control.sumaContrib).toBe(twrCartera(c.id, w))
      }
  })

  it('el valor de cada posición es cantidad × precio (× tipo de cambio) de Quillay', () => {
    for (const c of DATOS.carteras)
      for (const f of vistaAuditoria(c.id)!.grupos.flatMap((g) => g.filas)) {
        let v = new Decimal(f.dato.cantidad).times(f.dato.precio)
        if (f.dato.fxRateId) v = v.times(DATOS.tiposDeCambio.find((t) => t.id === f.dato.fxRateId)!.valor)
        expect(v.toDecimalPlaces(c.monedaBase === 'CLP' ? 0 : 2).eq(f.dato.valor), f.id).toBe(true)
      }
  })

  it('el linaje de una posición va del archivo original al valor del cierre', () => {
    const p = DATOS.posiciones.find((x) => x.carteraId === 'C01')!
    const l = linajePosicion(p.id, 'ytd')!
    expect(l.nodos.map((n) => n.k)).toEqual(['1 · Archivo original', '2 · Fila del archivo', '3 · Regla de conversión', '4 · Precio', '5 · Valorización', '6 · Valor del cierre'])
    expect(l.nodos[0]!.id).toMatch(/^ART-\d{5}$/)
    expect(l.nodos[1]!.id).toMatch(/^SR-\d{5}-\d{4}$/)
    expect(l.nodos.at(-1)!.cur).toBe(true)
    expect(l.rent!.suma).toContain('contribuciones suman')
    expect(l.eventos.at(-1)!.que).toBe('Cifra en la corrida')
    expect(linajeCierre('C01')!.archivos.length).toBeGreaterThan(0)
  })

  it('los presets eligen columnas conocidas y la posición siempre está', () => {
    expect(columnasDePreset('ese')).toEqual(['name', 'sig', 'val', 'w', 'ret', 'ctr'])
    expect(columnasDePreset('all').length).toBe(COLUMNAS.length)
  })

  it('ningún texto de la vista dice «Sin dato» ni usa «M CLP»', () => {
    for (const c of DATOS.carteras) {
      const txt = JSON.stringify(vistaAuditoria(c.id)) + JSON.stringify(linajeCierre(c.id))
      expect(txt).not.toMatch(/sin dato|\bM CLP\b|ejemplo/i)
    }
    for (const p of DATOS.posiciones) expect(JSON.stringify(linajePosicion(p.id, '2026-11'))).not.toMatch(/sin dato|\bM CLP\b|ejemplo/i)
  })
})
