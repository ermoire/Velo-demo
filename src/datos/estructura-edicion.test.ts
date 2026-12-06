import { describe, expect, it } from 'vitest'

import { Decimal } from '@/varenne/decimal'

import { faltanteTitularidad, librosDeCuenta, problemasEstructura, vigente, vistaFamiliaConsolidada, vistaScope } from './estructura'
import {
  aplicarCambio,
  colaTitularidad,
  deltaEfectivo,
  efectoCambio,
  estructuraConCambios,
  resumenCambio,
  siguienteIdCambio,
  validarCambio,
  type Cambio,
  type RegistroCambio,
} from './estructura-edicion'
import { FIRMAS, datosDe, estructuraDe } from './firmas'

const e = estructuraDe('ORG-EJ-01')
const d = datosDe('ORG-EJ-01')
const corte = d.firma.corte // 2026-11-30
const base = { desde: corte, evidencia: 'Escritura 30-11-2026' }
const campos = (c: Cambio) => validarCambio(e, d, c).map((p) => p.campo)

describe('participaciones (owner → owned)', () => {
  it('alta válida: entra al grafo con vigencia desde la fecha y cambia el efectivo de la familia', () => {
    const c: Cambio = { tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-004', pct: '10', ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'EC-0001')
    const o = sig.ownership.find((x) => x.id === 'OWN-EC-0001')
    expect(o).toMatchObject({ ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-004', pct: '10', validFrom: corte, validTo: null })
    expect(e.ownership).toHaveLength(sig.ownership.length - 1) // la entrada no se toca
    const ef = efectoCambio(e, d, c)
    expect(ef?.sujeto).toBe('familia')
    const delta = deltaEfectivo(ef!).find((x) => x.moneda === 'CLP')
    expect(new Decimal(delta!.delta).gt(0)).toBe(true) // Inversiones Altamira pasa de 85 % a 95 % de la familia
  })

  it('% fuera de rango, dueños sobre 100, persona como poseída, a sí misma y ciclos', () => {
    expect(campos({ tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-004', pct: '0', ...base })).toContain('pct')
    expect(campos({ tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-004', pct: '100,5', ...base })).toContain('pct')
    expect(campos({ tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-004', pct: 'diez', ...base })).toContain('pct')
    // Altamira Holding ya suma 60 + 40 = 100
    const sobre = validarCambio(e, d, { tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-005', pct: '5', ...base })
    expect(sobre.map((p) => p.texto).join()).toMatch(/sumarían 105 %/)
    expect(campos({ tipo: 'participacion_alta', ownerPartyId: 'PTY-004', ownedPartyId: 'PTY-001', pct: '5', ...base })).toContain('owned')
    expect(campos({ tipo: 'participacion_alta', ownerPartyId: 'PTY-004', ownedPartyId: 'PTY-004', pct: '5', ...base })).toContain('owned')
    // Inversiones Altamira (PTY-004) es de Altamira Holding (PTY-005): que Inversiones posea Holding cierra un ciclo
    const ciclo = validarCambio(e, d, { tipo: 'participacion_alta', ownerPartyId: 'PTY-004', ownedPartyId: 'PTY-005', pct: '0,5', ...base })
    expect(ciclo.some((p) => /ciclo/.test(p.texto)) || ciclo.some((p) => /sumarían/.test(p.texto))).toBe(true)
    const ciclo2 = validarCambio(e, d, { tipo: 'participacion_alta', ownerPartyId: 'PTY-004', ownedPartyId: 'PTY-041', pct: '5', ...base })
    expect(ciclo2).toEqual([]) // Inversiones → vehículo compartido: válido (50 + 35 + 5 ≤ 100), sin ciclo
  })

  it('ya existe una vigente entre el mismo par: se cambia, no se duplica', () => {
    expect(validarCambio(e, d, { tipo: 'participacion_alta', ownerPartyId: 'PTY-001', ownedPartyId: 'PTY-005', pct: '5', ...base }).map((p) => p.texto).join()).toMatch(/cámbiala/)
  })

  it('cambio de %: cierra la versión anterior y abre otra (no se edita el pasado)', () => {
    const c: Cambio = { tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '30', ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    const viejo = sig.ownership.find((o) => o.id === 'OWN-002')!
    const nuevo = sig.ownership.find((o) => o.id === 'OWN-002.v2')!
    expect(viejo).toMatchObject({ pct: '40', validTo: corte })
    expect(nuevo).toMatchObject({ pct: '30', validFrom: corte, validTo: null })
    expect(sig.ownership.filter((o) => o.ownerPartyId === 'PTY-002' && o.ownedPartyId === 'PTY-005' && vigente(o, '2026-06-30'))[0]?.pct).toBe('40')
    expect(sig.ownership.filter((o) => o.ownerPartyId === 'PTY-002' && o.ownedPartyId === 'PTY-005' && vigente(o, corte))[0]?.pct).toBe('30')
    expect(resumenCambio(e, d, c)).toBe('Participación de Ramón Altamira en Altamira Holding Ltda.: 40 % → 30 %')
  })

  it('fecha antes del corte, igual al % vigente o subir sobre 100 se rechazan', () => {
    expect(campos({ tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '30', desde: '2026-10-31', evidencia: 'x evidencia' })).toContain('desde')
    expect(campos({ tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '40', ...base })).toContain('pct')
    expect(validarCambio(e, d, { tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '45', ...base }).map((p) => p.texto).join()).toMatch(/105 %/)
    expect(campos({ tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '30', desde: corte, evidencia: ' ' })).toContain('evidencia')
  })

  it('cierre: la participación deja de estar vigente desde la fecha', () => {
    const c: Cambio = { tipo: 'participacion_cierre', ownershipId: 'OWN-004', ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    expect(sig.ownership.find((o) => o.id === 'OWN-004')?.validTo).toBe(corte)
    expect(sig.ownership.filter((o) => vigente(o, corte)).length).toBe(e.ownership.filter((o) => vigente(o, corte)).length - 1)
  })
})

describe('reparto de cuenta conjunta (enmienda de titularidad)', () => {
  it('completar 50 + 30 → 50 + 50: el faltante desaparece y sale de la cola del cliente', () => {
    expect(faltanteTitularidad(e, 'CTA-005', corte)).toBe('20')
    expect(colaTitularidad(e, d).map((x) => x.cuentaId)).toContain('CTA-005')
    const c: Cambio = { tipo: 'reparto', cuentaId: 'CTA-005', titulares: [{ partyId: 'PTY-006', pct: '50' }, { partyId: 'PTY-007', pct: '50' }], desde: '2026-12-01', evidencia: 'Contrato de cuenta conjunta actualizado' }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    expect(faltanteTitularidad(sig, 'CTA-005', '2026-12-01')).toBeNull()
    expect(faltanteTitularidad(sig, 'CTA-005', corte)).toBe('20') // el pasado sigue explicable
    expect(colaTitularidad(sig, d, '2026-12-01').map((x) => x.cuentaId)).not.toContain('CTA-005')
    const ef = efectoCambio(e, d, c)!
    expect(ef.faltanteAntes.some((f) => f.cuentaId === 'CTA-005')).toBe(true)
    expect(ef.faltanteDespues.some((f) => f.cuentaId === 'CTA-005')).toBe(false)
  })

  it('máximo 100, sin repetidos, al menos un titular, distinto del vigente', () => {
    const r = (titulares: { partyId: string; pct: string }[]) => validarCambio(e, d, { tipo: 'reparto', cuentaId: 'CTA-005', titulares, ...base, desde: '2026-12-01' })
    expect(r([{ partyId: 'PTY-006', pct: '70' }, { partyId: 'PTY-007', pct: '50' }]).map((p) => p.texto).join()).toMatch(/120 %: no puede pasar de 100/)
    expect(r([{ partyId: 'PTY-006', pct: '50' }, { partyId: 'PTY-006', pct: '10' }]).map((p) => p.campo)).toContain('titulares')
    expect(r([]).map((p) => p.campo)).toContain('titulares')
    expect(r([{ partyId: 'PTY-006', pct: '50' }, { partyId: 'PTY-007', pct: '30' }]).map((p) => p.texto).join()).toMatch(/igual al vigente/)
  })

  it('un reparto que suma menos de 100 es válido y abre un ítem de cola con los puntos faltantes', () => {
    const c: Cambio = { tipo: 'reparto', cuentaId: 'CTA-001', titulares: [{ partyId: 'PTY-001', pct: '60' }], ...base, desde: '2026-12-01' }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    expect(colaTitularidad(sig, d, '2026-12-01').find((x) => x.cuentaId === 'CTA-001')?.puntos).toBe('40')
  })
})

describe('libros y portafolios (ADR-058 D1, I3–I5)', () => {
  it('libro nuevo: un libro en una sola cuenta y los libros siguen sumando la cuenta (I4)', () => {
    const otra = d.posiciones.find((p) => p.cuentaId === 'CTA-002')!.id
    const mal: Cambio = { tipo: 'libro_nuevo', cuentaId: 'CTA-001', nombre: 'Libro de renta fija', posicionIds: ['POS-C01-001', otra], managedPortfolioId: null, ...base }
    expect(validarCambio(e, d, mal).map((p) => p.texto).join()).toMatch(/una sola cuenta/)
    const c: Cambio = { ...mal, posicionIds: ['POS-C01-001', 'POS-C01-007'], managedPortfolioId: 'MP-C02' }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    const libros = librosDeCuenta(sig, 'CTA-001', corte)
    expect(libros).toHaveLength(3)
    expect(libros.filter((b) => b.posicionIds.includes('POS-C01-001'))).toHaveLength(1)
    expect(problemasEstructura(sig, d)).toEqual([])
    expect(problemasEstructura(sig, d, '2026-06-30')).toEqual([])
    const ef = efectoCambio(e, d, c)!
    expect(ef.sujeto).toBe('portafolio')
    expect(new Decimal(deltaEfectivo(ef)[0]!.delta).gt(0)).toBe(true)
  })

  it('portafolio de otra relación, sin nombre o sin posiciones se rechazan', () => {
    const c: Cambio = { tipo: 'libro_nuevo', cuentaId: 'CTA-001', nombre: 'L', posicionIds: [], managedPortfolioId: 'MP-C04', ...base }
    expect(campos(c)).toEqual(expect.arrayContaining(['nombre', 'posiciones', 'portafolio']))
  })

  it('libro → portafolio: cero o uno por intervalo, sin solapes, nueva versión desde la fecha', () => {
    const c: Cambio = { tipo: 'libro_portafolio', libroId: 'BK-CTA-001-2', managedPortfolioId: 'MP-C01', ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'x')
    const versiones = sig.investmentBooks.filter((b) => b.id.startsWith('BK-CTA-001-2'))
    for (const f of ['2026-06-30', corte, '2027-01-31']) expect(versiones.filter((b) => vigente(b, f))).toHaveLength(1)
    expect(versiones.find((b) => vigente(b, '2026-06-30'))?.managedPortfolioId).toBe('MP-LIQ-001')
    expect(versiones.find((b) => vigente(b, corte))?.managedPortfolioId).toBe('MP-C01')
    expect(problemasEstructura(sig, d)).toEqual([])
    expect(campos({ ...c, managedPortfolioId: 'MP-LIQ-001' })).toContain('portafolio') // ya está ahí
    expect(campos({ ...c, managedPortfolioId: 'MP-C04' })).toContain('portafolio') // otra familia
    expect(campos({ ...c, desde: '2026-01-31' })).toContain('desde') // antes del corte / igual a la vigente
    expect(validarCambio(e, d, { ...c, managedPortfolioId: null })).toEqual([]) // sin portafolio es válido
  })
})

describe('perímetros guardados (view_group)', () => {
  it('crear: nombre único, al menos un miembro, y se puede ver', () => {
    const c: Cambio = { tipo: 'perimetro', scopeId: null, nombre: 'Cuentas de Ramón', monedaBase: 'CLP', miembros: [{ tipo: 'cuenta', id: 'CTA-001' }, { tipo: 'libro', id: 'BK-CTA-001-1' }], ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const sig = aplicarCambio(e, c, 'EC-0009')
    const v = vistaScope(sig, d, 'RS-EC-0009')
    expect(v.lineas.map((l) => l.libroId)).toEqual(['BK-CTA-001-1', 'BK-CTA-001-2']) // sin repetir el libro
    expect(campos({ ...c, nombre: 'Libros de liquidez' })).toContain('nombre')
    expect(campos({ ...c, miembros: [] })).toContain('miembros')
    expect(campos({ ...c, miembros: [{ tipo: 'cuenta', id: 'CTA-999' }] })).toContain('miembros')
  })

  it('editar: los miembros quitados se cierran en la fecha, no se borran', () => {
    const c: Cambio = { tipo: 'perimetro', scopeId: 'RS-006', nombre: 'Cuentas en dólares (dos)', monedaBase: 'USD', miembros: [{ tipo: 'cuenta', id: 'CTA-003' }, { tipo: 'cuenta', id: 'CTA-004' }], ...base }
    expect(validarCambio(e, d, c)).toEqual([])
    const s = aplicarCambio(e, c, 'x').reportingScopes.find((x) => x.id === 'RS-006')!
    expect(s.nombre).toBe('Cuentas en dólares (dos)')
    expect(s.miembros.find((m) => m.id === 'CTA-006')?.validTo).toBe(corte)
    expect(s.miembros.filter((m) => vigente(m, corte))).toHaveLength(2)
    expect(campos({ ...c, scopeId: 'RS-003' })).toContain('miembros') // un consolidado no se edita como agrupación
  })
})

describe('cambios de la sesión superpuestos', () => {
  const reg = (id: string, cambio: Cambio, en: number): RegistroCambio => ({ id, firmaId: 'ORG-EJ-01', cambio, resumen: '', personaId: 'P-10', en, estado: 'propuesto' })

  it('se aplican en orden; uno que dependía de otro deshecho se omite', () => {
    const a = reg('EC-0001', { tipo: 'participacion_cambio', ownershipId: 'OWN-002', pct: '30', ...base }, 1)
    const b = reg('EC-0002', { tipo: 'participacion_alta', ownerPartyId: 'PTY-003', ownedPartyId: 'PTY-005', pct: '10', ...base }, 2)
    const ambos = estructuraConCambios(e, d, [b, a])
    expect(ambos.omitidos).toEqual([])
    const holding = ambos.estructura.ownership.filter((o) => o.ownedPartyId === 'PTY-005' && vigente(o, corte))
    expect(holding.reduce((s, o) => s.plus(o.pct), new Decimal(0)).toString()).toBe('100')
    // Sin «a», «b» haría sumar 110: se omite
    expect(estructuraConCambios(e, d, [b]).omitidos).toEqual(['EC-0002'])
    // La familia consolidada no se mueve: Manuel entra por lo que Ramón deja
    const g = vistaFamiliaConsolidada(ambos.estructura, d, 'CG-F01')
    expect(g.totales.CLP?.efectivo).toBe(vistaFamiliaConsolidada(e, d, 'CG-F01').totales.CLP?.efectivo)
  })

  it('ids de cambio correlativos', () => {
    expect(siguienteIdCambio([])).toBe('EC-0001')
    expect(siguienteIdCambio(['EC-0001', 'EC-0007'])).toBe('EC-0008')
  })

  it('las 4 firmas validan una edición típica; Canelo no tiene grafo pero sí reparto y libros', () => {
    for (const f of FIRMAS) {
      const ef = estructuraDe(f.id)
      const df = datosDe(f.id)
      const cuenta = ef.custodyAccounts[0]!.id
      const libro = librosDeCuenta(ef, cuenta, df.firma.corte)[0]!
      const mp = ef.managedPortfolios.find((m) => m.familiaId === ef.custodyAccounts[0]!.familiaId && m.id !== libro.managedPortfolioId)
      const c: Cambio = { tipo: 'libro_portafolio', libroId: libro.id, managedPortfolioId: mp?.id ?? null, desde: df.firma.corte, evidencia: 'Instrucción firmada' }
      expect(validarCambio(ef, df, c), f.id).toEqual([])
      expect(problemasEstructura(aplicarCambio(ef, c, 'x'), df), f.id).toEqual([])
    }
    expect(estructuraDe('ORG-EJ-03').ownership).toHaveLength(0)
  })
})
