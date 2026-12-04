import Decimal from 'decimal.js'
import { describe, expect, it } from 'vitest'
import { DATOS, alcancePorClave, rentabilidad } from '@/varenne/lectura'
import type { ClaseRaiz } from '@/varenne/tipos'
import { REF, mensualAlcance, puenteCompleto, rangoPolitica, refAlcance, referenciaAlcance, twrAlcance, twrCartera } from './referencias'

const VENTANAS = DATOS.ventanas.map((v) => v.id)

describe('referencias: rentabilidad completa y coherente con el cierre', () => {
  it('las carteras con cifra en el cierre se leen tal cual; las que no la traen se completan', () => {
    for (const c of DATOS.carteras) {
      for (const v of VENTANAS) {
        const cierre = rentabilidad(c.id, v)?.pct ?? null
        const leida = twrCartera(c.id, v)
        if (cierre !== null) expect(leida).toBe(cierre)
        else expect(leida, `${c.id} ${v}`).not.toBeNull()
      }
    }
  })

  it('toda cartera, familia y la firma tienen TWR del año y referencia', () => {
    for (const clave of Object.keys(DATOS.alcances)) {
      const a = alcancePorClave(clave)!
      for (const m of a.monedas) {
        expect(twrAlcance(clave, m.moneda, 'ytd'), `${clave} ${m.moneda}`).not.toBeNull()
        const ref = referenciaAlcance(clave, m.moneda, 'ytd')
        expect(ref).not.toBeNull()
        expect(ref!.nombre).toMatch(/^Referencia /)
      }
    }
  })

  it('el exceso es la diferencia entre la TWR y la referencia', () => {
    const twr = twrAlcance('organizacion', 'CLP', 'ytd')!
    const ref = referenciaAlcance('organizacion', 'CLP', 'ytd')!
    expect(new Decimal(twr).minus(ref.pct).toDecimalPlaces(2).toNumber()).toBeCloseTo(Number(ref.exceso), 2)
  })

  it('la atribución por clase suma la TWR de la ventana', () => {
    for (const [clave, porMoneda] of Object.entries(REF.alcances)) {
      for (const [moneda, a] of Object.entries(porMoneda)) {
        for (const [v, partes] of Object.entries(a.atribucion)) {
          const twr = twrAlcance(clave, moneda, v)
          if (twr === null) continue
          const suma = Object.values(partes).reduce((s, x) => s.plus(x ?? '0'), new Decimal(0))
          expect(suma.toFixed(2), `${clave} ${moneda} ${v}`).toBe(new Decimal(twr).toFixed(2))
        }
      }
    }
  })

  it('el puente completo separa el efecto cambiario sin cambiar la valorización del cierre', () => {
    for (const a of Object.values(DATOS.alcances)) {
      for (const m of a.monedas) {
        for (const v of VENTANAS) {
          const original = m.ventanas[v]?.puente
          if (!original) continue
          const completo = puenteCompleto(original, a.clave, m.moneda, v)
          const val0 = original.find((l) => l.clave === 'valorizacion')?.monto
          const cam = completo.find((l) => l.clave === 'cambiario')?.monto
          const val1 = completo.find((l) => l.clave === 'valorizacion')?.monto
          if (val0 == null || cam == null || val1 == null) continue
          expect(new Decimal(cam).plus(val1).toString(), `${a.clave} ${m.moneda} ${v}`).toBe(new Decimal(val0).toString())
        }
      }
    }
  })

  it('los rangos de la política contienen el objetivo de cada perfil', () => {
    for (const p of DATOS.perfiles) {
      for (const [clase, obj] of Object.entries(p.objetivo)) {
        const r = rangoPolitica(p.id, clase as ClaseRaiz)
        expect(r, `${p.id} ${clase}`).toBeDefined()
        expect(Number(obj)).toBeGreaterThanOrEqual(Number(r!.min))
        expect(Number(obj)).toBeLessThanOrEqual(Number(r!.max))
      }
    }
  })

  it('los meses antes de junio de 2026 tienen aportes y resultado para la firma', () => {
    for (const mes of ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05']) {
      expect(mensualAlcance('organizacion', 'CLP', mes), mes).toBeDefined()
    }
    expect(refAlcance('organizacion', 'CLP')?.capitalAportado).toBeTruthy()
  })
})
