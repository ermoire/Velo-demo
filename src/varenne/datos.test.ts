// Origen: ermoire/varenne@d56202d app/piloto/_datos/datos.test.ts
import { describe, expect, it } from 'vitest'

import { Decimal } from '@/varenne/decimal'

import { DATOS, colaPara, compararDecimal, itemPara, pendientesDeLaFirma } from './lectura'
import { CLASES_RAIZ } from './tipos'

/**
 * Pruebas de coherencia del conjunto de ejemplo del piloto Apex (prompt §1, v3 §13, cliente v2 §10.3).
 * Son *pruebas* sobre datos sintéticos (regla 23), no resultados. Aquí sí se suma: es la verificación de
 * que lo que el generador persistió cuadra; las pantallas nunca suman.
 */
const d = (x: string) => new Decimal(x)
const suma = (xs: readonly string[]) => xs.reduce((a, x) => a.plus(x), new Decimal(0))
const resumenes = Object.values(DATOS.alcances).flatMap((a) => a.monedas.map((m) => ({ a, m })))

describe('piloto Apex · cifras que cuadran', () => {
  it('suma de posiciones = patrimonio, en cada alcance y moneda', () => {
    for (const { a, m } of resumenes) {
      const ids = new Set(m.carterasIds)
      const total = suma(DATOS.posiciones.filter((p) => ids.has(p.carteraId)).map((p) => p.valor))
      expect(`${a.clave} ${m.moneda} ${total.toFixed(2)}`).toBe(`${a.clave} ${m.moneda} ${d(m.patrimonio).toFixed(2)}`)
      expect(m.coherencia.diferencia.replace(/0|\./g, '')).toBe('')
    }
  })

  it('pesos = 100,0 % por clase, moneda y custodio; las posiciones suman 100,00 %', () => {
    for (const { a, m } of resumenes) {
      for (const dim of ['clase', 'moneda', 'custodio'] as const) {
        expect(`${a.clave} ${dim} ${suma(m.asignacion[dim].map((x) => x.peso)).toFixed(1)}`).toBe(`${a.clave} ${dim} 100.0`)
      }
      expect(`${a.clave} ${suma(Object.values(m.pesoPosicion)).toFixed(2)}`).toBe(`${a.clave} 100.00`)
      for (const e of m.evolucion) expect(suma(Object.values(e.pesos)).toFixed(1)).toBe('100.0')
    }
  })

  it('las 7 clases raíz se listan siempre (D-51)', () => {
    for (const { m } of resumenes) expect(m.asignacion.clase.map((x) => x.clave)).toEqual([...CLASES_RAIZ])
  })

  it('inicial + aportes − retiros + resultado = final, en cada ventana', () => {
    for (const { a, m } of resumenes) {
      for (const [v, w] of Object.entries(m.ventanas)) {
        const l = Object.fromEntries(w.puente.map((x) => [x.clave, x.monto]))
        const final = d(l.final ?? '0')
        const armado = d(l.inicial ?? '0')
          .plus(l.aportes ?? '0')
          .plus(l.retiros ?? '0')
          .plus(w.resultado)
        // pendiente de confirmar: está en el final pero no en flujos ni resultado
        const conPendiente = armado.plus(l.pendiente ?? '0')
        expect(`${a.clave} ${m.moneda} ${v} ${conPendiente.toFixed(2)}`).toBe(`${a.clave} ${m.moneda} ${v} ${final.toFixed(2)}`)
        const lineas = suma(w.puente.filter((x) => x.clave !== 'final' && x.monto !== null).map((x) => x.monto ?? '0'))
        expect(lineas.toFixed(2)).toBe(final.toFixed(2))
        expect(w.cuadra).toBe(true)
      }
      const nov = m.ventanas['2026-11']
      expect(nov?.puente.find((x) => x.clave === 'final')?.monto).toBe(m.patrimonio)
    }
  })

  it('totales por custodio iguales en Posiciones y Cartola 360 (misma fuente, CART-01 R9)', () => {
    for (const { m } of resumenes) {
      const ids = new Set(m.carterasIds)
      for (const pc of m.porCustodio) {
        const desdePosiciones = suma(DATOS.posiciones.filter((p) => ids.has(p.carteraId) && p.custodioId === pc.custodioId).map((p) => p.valor))
        expect(desdePosiciones.toFixed(2)).toBe(d(pc.valor).toFixed(2))
        expect(m.asignacion.custodio.find((x) => x.clave === pc.custodioId)?.valor).toBe(pc.valor)
      }
    }
  })

  it('familia = suma de sus carteras y organización = suma de familias, por moneda', () => {
    const org = DATOS.alcances.organizacion
    for (const mo of org?.monedas ?? []) {
      const familias = DATOS.familias.flatMap((f) => DATOS.alcances[`familia:${f.id}`]?.monedas.filter((x) => x.moneda === mo.moneda) ?? [])
      expect(suma(familias.map((x) => x.patrimonio)).toFixed(2)).toBe(d(mo.patrimonio).toFixed(2))
    }
    for (const f of DATOS.familias) {
      for (const mf of DATOS.alcances[`familia:${f.id}`]?.monedas ?? []) {
        const cs = mf.carterasIds.flatMap((id) => DATOS.alcances[`cartera:${id}`]?.monedas ?? [])
        expect(suma(cs.map((x) => x.patrimonio)).toFixed(2)).toBe(d(mf.patrimonio).toFixed(2))
      }
    }
  })

  it('TWR del período = producto de subperíodos', () => {
    for (const r of DATOS.rentabilidades) {
      if (r.fraccion === null) continue
      const prod = r.subperiodos.reduce((a, x) => a.times(d('1').plus(x)), d('1')).minus(1)
      expect(`${r.carteraId} ${r.ventana} ${prod.toDecimalPlaces(8, Decimal.ROUND_HALF_UP).toFixed(8)}`).toBe(`${r.carteraId} ${r.ventana} ${r.fraccion}`)
      expect(d(r.fraccion).times(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2)).toBe(r.pct)
    }
  })

  it('la serie mensual y la ventana del mes dan la misma rentabilidad', () => {
    for (const s of DATOS.series) {
      const nov = s.meses.find((x) => x.fecha === '2026-11-30')
      const r = DATOS.rentabilidades.find((x) => x.carteraId === s.carteraId && x.ventana === '2026-11')
      expect(nov?.pct ?? null).toBe(r?.pct ?? null)
    }
  })

  it('con movimientos pendientes de confirmar, la rentabilidad es «Pendiente de calcular», nunca una cifra (D-57)', () => {
    const pendientes = DATOS.movimientos.filter((m) => m.estado === 'pendiente_confirmar' || m.estado === 'sin_clasificar')
    expect(pendientes.length).toBeGreaterThan(0)
    for (const m of pendientes) {
      const r = DATOS.rentabilidades.find((x) => x.carteraId === m.carteraId && x.ventana === '2026-11')
      expect(r?.pct).toBeNull()
      expect(r?.estado).toBe('Pendiente de calcular')
    }
  })

  it('una ventana que empieza antes de la apertura se rotula «Desde el inicio ({fecha})» (D-58)', () => {
    const tardia = DATOS.carteras.find((c) => c.apertura > '2025-12-31') ?? DATOS.carteras.find((c) => c.apertura !== '2023-12-31')
    expect(tardia).toBeDefined()
    const r = DATOS.rentabilidades.find((x) => x.carteraId === tardia?.id && x.ventana === '12m')
    if (tardia && tardia.apertura > '2025-11-30') expect(r?.rotulo).toMatch(/^Desde el inicio \(\d{2}-\d{2}-\d{4}\)$/)
  })

  it('toda conversión de moneda cita su fx_rate_id, y el id existe (regla 4)', () => {
    const ids = new Set(DATOS.tiposDeCambio.map((t) => t.id))
    for (const p of DATOS.posiciones) {
      if (p.monedaInstrumento === p.monedaBase) expect(p.fxRateId).toBeNull()
      else expect(ids.has(p.fxRateId ?? '')).toBe(true)
    }
  })

  it('ningún importe usa float: todos son strings decimales', () => {
    for (const p of DATOS.posiciones) for (const k of ['valor', 'costo', 'cantidad', 'precio', 'peso'] as const) expect(typeof p[k]).toBe('string')
  })
})

describe('piloto Apex · cola y audiencias', () => {
  it('los códigos son INC-AAAAMMDD-NNNN; ninguno usa VAL-, CAS-, QAX-, ESC- ni SOL- (D-43)', () => {
    for (const i of DATOS.cola) expect(i.codigo).toMatch(/^INC-\d{8}-\d{4}$/)
    expect(DATOS.snapshot.runId).toMatch(/^VAL-\d{8}-\d+$/)
  })

  it('la firma ve solo ítems del lado cliente, nunca la cola interna ni un borrador (cliente v2 §10.3, 5 y 6)', () => {
    const firma = colaPara('firma')
    expect(firma.length).toBeGreaterThan(0)
    for (const i of firma) {
      expect(i.ownerSide).toBe('cliente')
      expect(i.estado).not.toBe('borrador')
    }
    const interno = DATOS.cola.find((i) => i.ownerSide === 'bpo')
    expect(itemPara('firma', interno?.codigo ?? null)).toBeNull()
    const borrador = DATOS.cola.find((i) => i.estado === 'borrador')
    expect(itemPara('firma', borrador?.codigo ?? null)).toBeNull()
  })

  it('un residual nunca es cero (D-41)', () => {
    for (const i of DATOS.cola) if (i.residual) expect(d(i.residual.monto).isZero()).toBe(false)
  })

  it('la bandeja, el menú y la pantalla cuentan lo mismo (una sola función)', () => {
    const n = pendientesDeLaFirma().length
    expect(n).toBe(colaPara('firma').filter((i) => i.espera === 'cliente' && i.estado !== 'resuelto').length)
    expect(n).toBeGreaterThan(0)
  })

  it('una cuenta-día es candidata a reconciled solo con veredicto que cuadra y sin espera de la firma', () => {
    for (const c of DATOS.cuentasDia) {
      const cuadra = c.veredicto === 'CUADRA_SIN_TOQUE' || c.veredicto === 'CUADRA_CON_TOQUE'
      if (c.estadoDato === 'reconciled') expect(cuadra).toBe(true)
      if (!cuadra) expect(c.estadoDato).toBe('provisional')
    }
  })

  it('compararDecimal ordena sin float', () => {
    expect(compararDecimal('10.5', '9.99')).toBe(1)
    expect(compararDecimal('-3', '2')).toBe(-1)
    expect(compararDecimal('-3.1', '-3.01')).toBe(-1)
    expect(compararDecimal('100', '100.00')).toBe(0)
  })
})

describe('piloto Apex · componentes del alcance', () => {
  it('los pesos de los componentes suman 100,0 % y sus patrimonios igualan al del alcance', () => {
    for (const { a, m } of resumenes) {
      if (m.componentes.length === 0) continue
      expect(`${a.clave} ${suma(m.componentes.map((x) => x.peso)).toFixed(1)}`).toBe(`${a.clave} 100.0`)
      expect(suma(m.componentes.map((x) => x.patrimonio)).toFixed(2)).toBe(d(m.patrimonio).toFixed(2))
    }
  })
})
