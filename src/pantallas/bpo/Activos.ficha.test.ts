import { describe, expect, it, vi } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { DOCUMENTOS_ACTIVO, deshacerHecho, registroSesion, usarAlmacen, usarMostrador } from '@/comp/sesion'
import {
  armarFicha,
  atributos,
  cabecera,
  capital,
  composicion,
  condiciones,
  cuponera,
  documentos,
  flujosEn,
  pestañasDe,
  resumen,
  valor,
} from './Activos.ficha'

const PROHIBIDO =
  /Sin dato|prototipo|\bdemo\b|de ejemplo|ficticia|\bmaqueta|\bM CLP\b|Bloomberg|Banco Central|\bCMF\b|\bDCV\b|Velo|Apex/i
const estado = { dtab: 'res', cvw: 'int', chz: 'vto', cty: 'all' } as const

describe('ficha de activo', () => {
  it('pestañas según el tipo de activo', () => {
    const ls = (id: string) => pestañasDe(id).map((t) => t.l)
    expect(ls('INS-001')).toEqual([
      'Resumen',
      'Condiciones',
      'Cuponera',
      'Valor',
      'Atributos',
      'Documentos e historial',
    ])
    expect(ls('INS-005')).toContain('Cuponera')
    expect(ls('INS-007')).toContain('Composición')
    expect(ls('INS-026')).toContain('Capital y NAV')
    expect(ls('INS-011')).toHaveLength(5)
  })

  it('«Dónde está» lista las posiciones de Quillay ordenadas por peso, con código PRT y valor en MM', () => {
    const r = resumen('INS-001')!
    const ps = DATOS.posiciones.filter((p) => p.instrumentoId === 'INS-001')
    expect(r.ports).toHaveLength(ps.length)
    expect(r.ports[0]!.w).toBe('21,1 %')
    expect(r.ports[0]!.acc).toMatch(/^PRT-\d{4} · /)
    expect(r.ports[0]!.val).toMatch(/ MM CLP$/)
    expect(r.ports[0]!.bw).toBe('100')
    expect(r.ports.every((p) => / pts$/.test(p.contrib))).toBe(true)
    expect(r.accTitle).toContain('5 carteras')
    expect(r.rd.map((d) => d.st)).toEqual(['Disponible', 'Disponible', 'Disponible', 'Disponible'])
  })

  it('cabecera marca el impedimento de la nota estructurada y el precio desfasado', () => {
    expect(cabecera('INS-036')!.impCls).toBe('imp')
    expect(cabecera('INS-001')!.impCls).toBe('ok')
    expect(cabecera('INS-025')!.pstate).toBe('Precio desfasado')
  })

  it('cuponera filtra por horizonte y tipo sin recalcular montos', () => {
    const c = cuponera('INS-001', 'vto', 'all')!
    expect(c.rows.every((x) => x.est === 'Proyectado')).toBe(true)
    expect(c.rows.at(-1)!.tipo).toBe('Amortización')
    expect(c.rows[0]!.monto).toBe('1,25 UF')
    expect(c.rows[0]!.mp).toBe('Pendiente de índice')
    expect(cuponera('INS-001', 'all', 'all')!.rows.some((x) => x.est === 'Cobrado')).toBe(true)
    expect(cuponera('INS-001', 'vto', 'pri')!.rows).toHaveLength(1)
    expect(cuponera('INS-011', 'vto', 'all')).toBeNull()
  })

  it('flujosEn respeta el corte y el límite de días', () => {
    const f = (fp: string, tipo = 'Cupón') => ({
      n: 1,
      tipo,
      inicio: null,
      fin: null,
      fechaContractual: fp,
      fechaPago: fp,
      ajuste: '',
      saldo: '100',
      monto: '1',
      formula: '',
      estado: '',
    })
    const xs = [f('2026-11-30'), f('2026-12-20'), f('2027-02-10'), f('2027-02-10', 'Amortización')]
    expect(flujosEn(xs, '30', 'all')).toHaveLength(1)
    expect(flujosEn(xs, '90', 'all')).toHaveLength(3)
    expect(flujosEn(xs, '90', 'int')).toHaveLength(2)
    expect(flujosEn(xs, 'all', 'all')).toHaveLength(4)
  })

  it('condiciones: la vista cliente oculta lo provisional', () => {
    const int = condiciones('INS-036', 'int')!
    const cli = condiciones('INS-036', 'cli')!
    expect(cli.ocultos).toBeGreaterThan(0)
    const n = (x: typeof int) => x.groups.reduce((a, g) => a + g.rows.length, 0)
    expect(n(int) - n(cli)).toBe(cli.ocultos)
    expect(int.groups[1]!.rows.find((r) => r.l === 'Vencimiento')!.v).toBe('15-12-2028')
  })

  it('composición, capital y valor leen cifras ya calculadas', () => {
    expect(composicion('INS-007')!.rows[0]!.lk).toBe('Vinculado al maestro')
    const cap = capital('INS-026')!
    expect(cap.rows.find((r) => r.l === 'Pendiente por aportar')!.v).toBe('138.837,37 USD')
    const v = valor('INS-015')!
    expect(v.tablas[0]!.rows.some((r) => r.l.startsWith('Ajuste propuesto'))).toBe(true)
    expect(v.tablas[1]!.rows).toHaveLength(
      DATOS.posiciones.filter((p) => p.instrumentoId === 'INS-015').length,
    )
    expect(v.tablas[2]!.rows[0]!.l).toBe('30-11-2026')
  })

  it('ningún activo muestra «Sin dato», nombres reales ni rótulos de prueba', () => {
    for (const i of DATOS.instrumentos) {
      const f = armarFicha(i.id, estado, { set: () => {} })!
      const todo = JSON.stringify([
        f,
        ...['cond', 'cup', 'comp', 'cap', 'val'].map((d) =>
          armarFicha(
            i.id,
            { ...estado, dtab: d as never, chz: 'all' },
            { set: () => {} },
          ),
        ),
      ])
      expect(todo, i.id).not.toMatch(PROHIBIDO)
      expect(atributos(i.id).attrs).toHaveLength(4)
      expect(documentos(i.id).docs.length, i.id).toBeGreaterThan(0)
      expect(documentos(i.id).vers.length, i.id).toBeGreaterThan(0)
      expect(JSON.stringify(documentos(i.id))).not.toMatch(/2026-12|-12-2026|2027/)
    }
  })

  it('las pestañas cambian el estado y «Subir documento» lo deja en la sesión con Deshacer', () => {
    usarAlmacen()
    usarMostrador(() => {})
    const set = vi.fn()
    const f = armarFicha('INS-001', estado, { set, docs: DOCUMENTOS_ACTIVO.todos(), yo: 'Josefa Muñoz' })!
    f.cf.tabs[2]!.pick()
    expect(set).toHaveBeenCalledWith({ dtab: 'cup' })
    const n = f.sel.docs.length
    f.sel.subir({ name: 'prospecto.pdf', size: 2048 })
    const g = armarFicha('INS-001', estado, { set, docs: DOCUMENTOS_ACTIVO.todos(), yo: 'Josefa Muñoz' })!
    expect(g.sel.docs).toHaveLength(n + 1)
    expect(g.sel.docs[0]!.n).toBe('prospecto.pdf')
    deshacerHecho(registroSesion()[0]!.id)
    expect(DOCUMENTOS_ACTIVO.get('INS-001')).toBeUndefined()
    expect(armarFicha('INS-011', { ...estado, dtab: 'cup' }, { set })!.dt.isRes).toBe(true)
  })
})
