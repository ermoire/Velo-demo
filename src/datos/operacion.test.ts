import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Decimal from 'decimal.js'
import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import OP from './extra/operacion.json'
import {
  LIBERACION,
  UMBRAL_GRANDE,
  cajaDe,
  diferenciaConEstado,
  esGrande,
  estadoDelDia,
  horaCuentaDia,
  proximos30,
  textoMeta,
} from './operacion'

const RAIZ = resolve(__dirname, '../..')
const LIBERADAS = DATOS.cuentasDia.filter((c) => c.veredicto !== 'DESCUADRA' && c.veredicto !== 'SIN_EVALUAR' && c.itemIds.length === 0)

describe('operación · liberación del corte', () => {
  it('la meta cubre todas las cuentas-día y la serie termina en las liberadas', () => {
    expect(LIBERACION.meta).toBe(DATOS.cuentasDia.length)
    const ultimo = LIBERACION.serie[LIBERACION.serie.length - 1]
    expect(ultimo.hora).toBe(LIBERACION.registro)
    expect(ultimo.liberadas).toBe(34)
    expect(textoMeta()).toBe('42 a las 12:00')
  })
  it('la serie no retrocede', () => {
    const xs = LIBERACION.serie.map((p) => p.liberadas)
    expect(xs).toEqual([...xs].sort((a, b) => a - b))
  })
  it('cada cuenta-día liberada tiene hora y las demás un plazo', () => {
    const liberadas = DATOS.cuentasDia.filter((c) => cajaDe(c.id)?.liberadaA)
    expect(liberadas.length).toBe(34)
    for (const c of DATOS.cuentasDia) expect(horaCuentaDia(c)).toMatch(/^(liberada|vence) \d\d:\d\d$/)
    expect(LIBERADAS.length).toBeLessThanOrEqual(42)
  })
})

describe('operación · saldos y diferencias', () => {
  it('diferencia = saldo cartola − saldo libro, y respeta la de Quillay', () => {
    for (const c of DATOS.cuentasDia) {
      const k = cajaDe(c.id)
      expect(k, c.id).toBeDefined()
      if (!k) continue
      expect(new Decimal(k.saldoCartola).minus(k.saldoLibro).toString(), c.id).toBe(new Decimal(k.diferencia).toString())
      if (c.diferencia !== null) expect(new Decimal(k.diferencia).eq(c.diferencia), c.id).toBe(true)
      if (k.preliminar) expect(c.diferencia).toBeNull()
    }
  })
  it('las diferencias sin evaluar se marcan como preliminares', () => {
    const c = DATOS.cuentasDia.find((x) => x.veredicto === 'SIN_EVALUAR' && x.diferencia === null)
    expect(c).toBeDefined()
    if (c) expect(diferenciaConEstado(c)).toMatch(/\(preliminar\)$/)
  })
})

describe('operación · movimientos grandes', () => {
  it('un movimiento es grande si su monto absoluto alcanza el umbral de su moneda', () => {
    for (const m of DATOS.movimientos) {
      const u = UMBRAL_GRANDE[m.moneda]
      const grande = u !== undefined && new Decimal(m.monto).abs().gte(u)
      expect(esGrande(m.id), m.id).toBe(grande)
    }
  })
})

describe('operación · por día', () => {
  it('noviembre termina en el corte y los fines de semana son «fds»', () => {
    const f0 = DATOS.familias[0].id
    expect(estadoDelDia('2026-11', f0, 30)).toBe('corte')
    expect(estadoDelDia('2026-11', f0, 1)).toBe('fds')
    expect(estadoDelDia('2026-11', f0, 7)).toBe('fds')
    for (const fam of DATOS.familias)
      for (let d = 1; d <= 30; d++) expect(estadoDelDia('2026-11', fam.id, d), `${fam.id} ${d}`).toBeDefined()
  })
})

describe('operación · próximos 30 días', () => {
  it('no mezcla monedas en el resumen', () => {
    const p = proximos30()
    expect(p.filas.length).toBeGreaterThan(0)
    const monedas = OP.proximos30.resumen.map((r) => r.moneda)
    expect(new Set(monedas).size).toBe(monedas.length)
  })
})

describe('operación · generador', () => {
  it('es determinista: regenerar no cambia el JSON', () => {
    const p = resolve(RAIZ, 'src/datos/extra/operacion.json')
    const antes = readFileSync(p, 'utf8')
    execFileSync('node', ['scripts/generar-operacion.mjs'], { cwd: RAIZ })
    expect(readFileSync(p, 'utf8')).toBe(antes)
  })
})
