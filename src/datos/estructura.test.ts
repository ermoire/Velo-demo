import { describe, expect, it } from 'vitest'

import { Decimal } from '@/varenne/decimal'

import { participacionEfectiva, participacionGrupo, problemasEstructura, sumaTitulares, valorCuenta, verificarAciclico, vistaCuenta, vistaFamiliaConsolidada, vistaParteBruta, vistaParteLookThrough, vistaPortafolio, vistaScope } from './estructura'
import { FIRMAS, datosDe, estructuraDe } from './firmas'

const D = (x: string | number) => new Decimal(x)

describe.each(FIRMAS.map((f) => [f.nombre, f.id] as const))('%s · estructura ADR-058', (_n, id) => {
  const e = estructuraDe(id)
  const d = datosDe(id)
  const corte = d.firma.corte

  it('sin problemas: acíclica, libros = cuenta (I4), titulares y dueños ≤ 100', () => {
    expect(problemasEstructura(e, d)).toEqual([])
    expect(() => verificarAciclico(e, corte)).not.toThrow()
  })

  it('la vista de cada cuenta suma lo mismo que la cuenta, también con 2 libros', () => {
    for (const c of d.cuentas) {
      const v = vistaCuenta(e, d, c.id)
      const valor = valorCuenta(d, c.id)
      expect(v.totales[valor.moneda]?.bruto).toBe(D(valor.valor).toFixed(valor.moneda === 'CLP' ? 0 : 2))
    }
  })

  it('familia consolidada: cada cuenta una vez, participación ≤ 100 %, efectivo ≤ bruto', () => {
    for (const g of e.clientGroups) {
      const v = vistaFamiliaConsolidada(e, d, g.id)
      const ids = v.lineas.map((l) => l.cuentaId)
      expect(new Set(ids).size).toBe(ids.length)
      for (const l of v.lineas) {
        expect(D(l.participacion).lte(100)).toBe(true)
        expect(D(l.efectivo).lte(l.bruto)).toBe(true)
      }
    }
  })

  it('sin doble conteo: Σ efectivo de todas las familias ≤ Σ bruto de la firma, por moneda', () => {
    for (const m of ['CLP', 'USD'] as const) {
      const efectivo = e.clientGroups.reduce((a, g) => a.plus(vistaFamiliaConsolidada(e, d, g.id).totales[m]?.efectivo ?? '0'), D(0))
      const bruto = d.cuentas.reduce((a, c) => {
        const v = valorCuenta(d, c.id)
        return v.moneda === m ? a.plus(v.valor) : a
      }, D(0))
      expect(efectivo.lte(bruto)).toBe(true)
    }
  })

  it('look-through con % ≤ 100; la vista bruta va al 100 %', () => {
    const ps = e.parties.slice(0, 20)
    for (const p of ps) {
      for (const l of vistaParteLookThrough(e, d, p.id).lineas) expect(D(l.participacion).lte(100)).toBe(true)
      for (const o of ps) expect(participacionEfectiva(e, p.id, o.id, corte).lte(1)).toBe(true)
      expect(vistaParteBruta(e, d, p.id).lineas.every((l) => l.participacion === '100.0000')).toBe(true)
    }
  })

  it('todos los perímetros guardados se pueden ver; hay view_group', () => {
    for (const s of e.reportingScopes) expect(vistaScope(e, d, s.id).fecha).toBe(corte)
    expect(e.reportingScopes.some((s) => s.tipo === 'view_group')).toBe(true)
  })

  it('cada portafolio gestionado tiene al menos un libro vigente', () => {
    for (const mp of e.managedPortfolios) expect(vistaPortafolio(e, d, mp.id).lineas.length).toBeGreaterThan(0)
  })
})

describe('casos de la enmienda de ADR-025 y de ADR-058', () => {
  it('cuenta conjunta incompleta: suma < 100 y el faltante aparece junto al total', () => {
    for (const f of FIRMAS.filter((x) => x.tipo === 'family_office')) {
      const e = estructuraDe(f.id)
      const d = datosDe(f.id)
      const cta = e.cuentaConjuntaIncompleta
      expect(cta).not.toBeNull()
      if (!cta) continue
      const s = D(sumaTitulares(e, cta, d.firma.corte))
      expect(s.lt(100)).toBe(true)
      const g = e.clientGroups.find((x) => x.familiaId === d.cuentas.find((c) => c.id === cta)?.familiaId)
      const v = vistaFamiliaConsolidada(e, d, g?.id ?? '')
      expect(v.faltantes.find((x) => x.cuentaId === cta)?.puntos).toBe(D(100).minus(s).toString())
    }
  })

  it('vehículo compartido: dos grupos con participación > 0 que suman ≤ 100 %', () => {
    const e = estructuraDe('ORG-EJ-01')
    const v = e.vehiculoCompartido ?? ''
    expect(v).not.toBe('')
    const partes = e.clientGroups.map((g) => participacionGrupo(e, g.id, v, '2026-11-30')).filter((x) => x.gt(0))
    expect(partes.length).toBe(2)
    expect(partes.reduce((a, x) => a.plus(x), D(0)).lte(1)).toBe(true)
  })

  it('wealth manager sin grafo de propiedad: un titular al 100 % por cuenta', () => {
    const e = estructuraDe('ORG-EJ-03')
    expect(e.modelo).toBe('wealth_manager')
    expect(e.ownership).toHaveLength(0)
    for (const c of e.custodyAccounts) expect(sumaTitulares(e, c.id, '2026-11-30')).toBe('100')
  })

  it('la propiedad cambia con la vigencia: la sucesión altera la participación efectiva', () => {
    const e = estructuraDe('ORG-EJ-02')
    const cerrada = e.ownership.find((o) => o.validTo !== null)
    expect(cerrada).toBeDefined()
    if (!cerrada) return
    const antes = participacionEfectiva(e, cerrada.ownerPartyId, cerrada.ownedPartyId, cerrada.validFrom)
    const despues = participacionEfectiva(e, cerrada.ownerPartyId, cerrada.ownedPartyId, '2026-11-30')
    expect(antes.equals(despues)).toBe(false)
  })
})
