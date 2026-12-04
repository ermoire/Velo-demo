// Origen: ermoire/varenne@d56202d app/piloto/_datos/motor.ts
import { createHash } from 'node:crypto'

import { Decimal, type DecimalValue } from '@/varenne/decimal'

import { numero } from './formato'
import type { DatosApex } from './tipos'

/**
 * Motor de comprobación del piloto Apex (AUTH-2026-12-03-PILOTO-APEX-PREVIEW).
 *
 * Es la única pieza de `app/piloto` que opera entre cifras, y lo hace a propósito: vuelve a calcular,
 * en el servidor y en cada visita, las identidades que el conjunto de ejemplo tiene que cumplir, con
 * `Decimal` (regla 4) y sin float. Son *pruebas* sobre datos sintéticos (regla 23), nunca resultados:
 * las pantallas siguen leyendo lo persistido por el generador, y este motor solo dice si cuadra.
 *
 * Las mismas identidades están en `datos.test.ts`; aquí se muestran con su conteo y su mayor diferencia
 * para que la demo enseñe el motor corriendo, no una captura.
 */

type D = DecimalValue

export interface Comprobacion {
  id: string
  titulo: string
  /** De dónde sale la identidad (regla, spec o decisión). */
  origen: string
  /** Cómo se calcula, en una línea. */
  formula: string
  evaluadas: number
  cuadran: number
  /** Mayor diferencia absoluta encontrada, como string decimal. */
  mayorDiferencia: string
  /** Un caso concreto, para señalar en la demo. */
  ejemplo: string
}

export interface CorridaMotor {
  ejecutadaEn: string
  duracionMs: number
  huellaInsumo: string
  operaciones: number
  comprobaciones: readonly Comprobacion[]
}

/** es-CL para mostrar (coma decimal, punto de miles); el cálculo sigue en Decimal. */
const f = (x: D | string, dp: number): string => numero(new Decimal(x).toFixed(dp), dp)

const CERO = new Decimal(0)
const UNO = new Decimal(1)

class Contador {
  ops = 0
  sumar(xs: readonly (string | D)[]): D {
    let acc: D = CERO
    for (const x of xs) {
      acc = acc.plus(x)
      this.ops += 1
    }
    return acc
  }
  diff(a: D, b: D): D {
    this.ops += 1
    return a.minus(b).abs()
  }
}

class Registro {
  evaluadas = 0
  cuadran = 0
  mayor: D = CERO
  ejemplo = ''
  anotar(diferencia: D, tolerancia: D = CERO): void {
    this.evaluadas += 1
    if (diferencia.lte(tolerancia)) this.cuadran += 1
    if (diferencia.gt(this.mayor)) this.mayor = diferencia
  }
}

export function correrMotor(datos: DatosApex, reloj: () => number = () => performance.now()): CorridaMotor {
  const t0 = reloj()
  const c = new Contador()
  const resumenes = Object.values(datos.alcances).flatMap((a) => a.monedas.map((m) => ({ a, m })))
  const comprobaciones: Comprobacion[] = []

  // 1 · Suma de posiciones = patrimonio (CART-01 R10).
  {
    const r = new Registro()
    for (const { a, m } of resumenes) {
      const ids = new Set(m.carterasIds)
      const total = c.sumar(datos.posiciones.filter((p) => ids.has(p.carteraId)).map((p) => p.valor))
      r.anotar(c.diff(total, new Decimal(m.patrimonio)))
      if (r.ejemplo === '' && a.tipo === 'organizacion') r.ejemplo = `${a.nombre} · ${m.moneda}: Σ ${m.posiciones} posiciones = ${f(total, 2)}; patrimonio ${f(m.patrimonio, 2)}`
    }
    comprobaciones.push({ id: 'suma-posiciones', titulo: 'Suma de posiciones = patrimonio', origen: 'CAP-RPT-CART-01 R10', formula: 'Σ valor de las posiciones del alcance − patrimonio del alcance = 0', evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 2), ejemplo: r.ejemplo })
  }

  // 2 · Pesos = 100,0 % por clase, moneda y custodio.
  {
    const r = new Registro()
    const cien = new Decimal(100)
    for (const { a, m } of resumenes) {
      for (const dim of ['clase', 'moneda', 'custodio'] as const) {
        const total = c.sumar(m.asignacion[dim].map((x) => x.peso))
        r.anotar(c.diff(total.toDecimalPlaces(1, Decimal.ROUND_HALF_UP), cien))
        if (r.ejemplo === '' && a.tipo === 'organizacion') r.ejemplo = `${a.nombre} · ${m.moneda} por ${dim}: ${m.asignacion[dim].map((x) => f(x.peso, 1)).join(' + ')} = ${f(total, 1)} %`
      }
    }
    comprobaciones.push({ id: 'pesos', titulo: 'Pesos = 100,0 %', origen: 'Prompt piloto §1; D-51', formula: 'Σ pesos por clase, moneda y custodio = 100,0 %', evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 1), ejemplo: r.ejemplo })
  }

  // 3 · Puente de patrimonio: inicial + aportes − retiros + resultado (+ pendiente) = final.
  {
    const r = new Registro()
    for (const { a, m } of resumenes) {
      for (const [ventana, w] of Object.entries(m.ventanas)) {
        const linea = (k: string): string => w.puente.find((x) => x.clave === k)?.monto ?? '0'
        const armado = c.sumar([linea('inicial'), linea('aportes'), linea('retiros'), w.resultado, linea('pendiente')])
        const final = new Decimal(linea('final'))
        r.anotar(c.diff(armado, final))
        if (r.ejemplo === '' && a.tipo === 'organizacion' && ventana === '2026-11')
          r.ejemplo = `${a.nombre} · ${m.moneda} · noviembre: ${f(linea('inicial'), 2)} + ${f(linea('aportes'), 2)} + (${f(linea('retiros'), 2)}) + ${f(w.resultado, 2)} + ${f(linea('pendiente'), 2)} = ${f(armado, 2)}; final ${f(final, 2)}`
      }
    }
    comprobaciones.push({ id: 'puente', titulo: 'Inicial + aportes − retiros + resultado = final', origen: 'Prompt piloto §1; D-57', formula: 'Puente de cada ventana; un aporte por confirmar entra en el final y no en el resultado', evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 2), ejemplo: r.ejemplo })
  }

  // 4 · Totales por custodio: los mismos en Posiciones y en Cartola 360.
  {
    const r = new Registro()
    for (const { a, m } of resumenes) {
      const ids = new Set(m.carterasIds)
      for (const pc of m.porCustodio) {
        const desdePosiciones = c.sumar(datos.posiciones.filter((p) => ids.has(p.carteraId) && p.custodioId === pc.custodioId).map((p) => p.valor))
        r.anotar(c.diff(desdePosiciones, new Decimal(pc.valor)))
        const nombre = datos.custodios.find((x) => x.id === pc.custodioId)?.nombre ?? pc.custodioId
        if (r.ejemplo === '' && a.tipo === 'organizacion') r.ejemplo = `${a.nombre} · ${m.moneda} · ${nombre}: Posiciones ${f(desdePosiciones, 2)}; Cartola 360 ${f(pc.valor, 2)}`
      }
    }
    comprobaciones.push({ id: 'custodios', titulo: 'Totales por custodio iguales en Posiciones y Cartola 360', origen: 'CAP-RPT-CART-01 R9', formula: 'Σ posiciones del custodio − subtotal del custodio en la cartola = 0', evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 2), ejemplo: r.ejemplo })
  }

  // 5 · Jerarquía: familia = Σ carteras; organización = Σ familias.
  {
    const r = new Registro()
    for (const f of datos.familias) {
      for (const mf of datos.alcances[`familia:${f.id}`]?.monedas ?? []) {
        const cs = mf.carterasIds.flatMap((id) => datos.alcances[`cartera:${id}`]?.monedas ?? [])
        r.anotar(c.diff(c.sumar(cs.map((x) => x.patrimonio)), new Decimal(mf.patrimonio)))
      }
    }
    for (const mo of datos.alcances.organizacion?.monedas ?? []) {
      const fams = datos.familias.flatMap((f) => datos.alcances[`familia:${f.id}`]?.monedas.filter((x) => x.moneda === mo.moneda) ?? [])
      const total = c.sumar(fams.map((x) => x.patrimonio))
      r.anotar(c.diff(total, new Decimal(mo.patrimonio)))
      if (r.ejemplo === '') r.ejemplo = `Organización · ${mo.moneda}: Σ ${fams.length} familias = ${f(total, 2)}; organización ${f(mo.patrimonio, 2)}`
    }
    comprobaciones.push({ id: 'jerarquia', titulo: 'Familia = Σ carteras; organización = Σ familias', origen: 'Jerarquía del SDD (organización › familia › cartera)', formula: 'Σ patrimonio de los hijos − patrimonio del padre = 0, por moneda', evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 2), ejemplo: r.ejemplo })
  }

  // 6 · TWR del período = producto de los subperíodos.
  {
    const r = new Registro()
    let calculadas = 0
    for (const t of datos.rentabilidades) {
      if (t.fraccion === null) continue
      calculadas += 1
      let prod: D = UNO
      for (const s of t.subperiodos) {
        prod = prod.times(UNO.plus(s))
        c.ops += 2
      }
      const twr = prod.minus(UNO).toDecimalPlaces(8, Decimal.ROUND_HALF_UP)
      r.anotar(c.diff(twr, new Decimal(t.fraccion)))
      if (r.ejemplo === '' && t.ventana === '12m' && t.subperiodos.length === 12)
        r.ejemplo = `${datos.carteras.find((x) => x.id === t.carteraId)?.nombre ?? t.carteraId} · 12 meses: Π(1 + rᵢ) − 1 sobre ${t.subperiodos.length} meses = ${f(twr, 8)}; persistido ${f(t.fraccion, 8)}`
    }
    const sinCifra = datos.rentabilidades.length - calculadas
    comprobaciones.push({ id: 'twr', titulo: 'TWR del período = producto de subperíodos', origen: 'Prompt piloto §1; GIPS 2020 (diseñado conforme a)', formula: `Π(1 + rᵢ) − 1 a 8 decimales; ${sinCifra} ventanas quedan «Pendiente de calcular» y no se evalúan`, evaluadas: r.evaluadas, cuadran: r.cuadran, mayorDiferencia: f(r.mayor, 8), ejemplo: r.ejemplo })
  }

  // 7 · Toda conversión cita su fx_rate_id y el id existe (regla 4).
  {
    const ids = new Set(datos.tiposDeCambio.map((t) => t.id))
    let evaluadas = 0
    let cuadran = 0
    let ejemplo = ''
    for (const p of datos.posiciones) {
      if (p.monedaInstrumento === p.monedaBase) continue
      evaluadas += 1
      if (p.fxRateId !== null && ids.has(p.fxRateId)) cuadran += 1
      if (ejemplo === '' && p.fxRateId !== null) ejemplo = `Posición ${p.id}: ${p.monedaInstrumento} → ${p.monedaBase} con ${p.fxRateId}`
    }
    comprobaciones.push({ id: 'fx', titulo: 'Toda conversión cita su tipo de cambio', origen: 'Regla 4 (fx_rate_id)', formula: 'Posición en otra moneda → fx_rate_id presente y existente', evaluadas, cuadran, mayorDiferencia: String(evaluadas - cuadran), ejemplo })
  }

  const huellaInsumo = createHash('sha256').update(`${JSON.stringify(datos)}\n`).digest('hex')
  return { ejecutadaEn: new Date().toISOString(), duracionMs: Math.max(0, Math.round((reloj() - t0) * 10) / 10), huellaInsumo, operaciones: c.ops, comprobaciones }
}
