import { describe, expect, it } from 'vitest'

import { FIRMAS, datosDe, estructuraDe } from './firmas'
import { filaFirma, mapaFamilia, modosDe, opcionesSujeto, tablaVista, vistaDe } from './vistas-estructura'

describe('posiciones por estructura', () => {
  it('Quillay · Altamira: el mapa trae personas, sociedades, cuentas y libros; sin cuentas ajenas', () => {
    const e = estructuraDe('ORG-EJ-01')
    const d = datosDe('ORG-EJ-01')
    const m = mapaFamilia(e, d, 'CG-F01')
    expect(m.columnas.map((c) => c.id)).toEqual(['personas', 'entidades', 'cuentas', 'libros'])
    expect(m.columnas[2]!.nodos.map((n) => n.id)).not.toContain('CTA-005') // cuenta de Beltrán, sin participación de Altamira
    expect(m.total[0]!.bruto).toMatch(/MM CLP$/)
  })

  it('Beltrán: el faltante de la cuenta conjunta va junto al total', () => {
    const e = estructuraDe('ORG-EJ-01')
    const d = datosDe('ORG-EJ-01')
    expect(mapaFamilia(e, d, 'CG-F02').faltante).toMatch(/Falta confirmar quién es dueño de 20 puntos/)
  })

  it('cada modo de cada firma da una vista con tabla y posiciones', () => {
    for (const f of FIRMAS) {
      const e = estructuraDe(f.id)
      const d = datosDe(f.id)
      const g = e.clientGroups[0]!.id
      for (const modo of modosDe(e)) {
        const sujeto = modo.id === 'familia' ? g : opcionesSujeto(e, d, modo.id, g)[0]?.id
        if (!sujeto) continue
        const v = vistaDe(e, d, modo.id, sujeto)
        expect(v, `${f.id} ${modo.id}`).not.toBeNull()
        const t = tablaVista(e, d, v!)
        expect(t.filas.length + (t.totales.length ? 0 : 1)).toBeGreaterThan(0)
      }
      expect(filaFirma(f.id, f.nombre, e, d).totales.length).toBeGreaterThan(0)
    }
  })

  it('Canelo (wealth manager): sin columna de sociedades ni look-through', () => {
    const e = estructuraDe('ORG-EJ-03')
    const d = datosDe('ORG-EJ-03')
    expect(modosDe(e).some((m) => m.id === 'parte_lt')).toBe(false)
    expect(mapaFamilia(e, d, e.clientGroups[0]!.id).columnas.map((c) => c.id)).toEqual(['personas', 'cuentas', 'libros'])
  })
})
