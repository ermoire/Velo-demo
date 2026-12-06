import { describe, expect, it } from 'vitest'
import Decimal from 'decimal.js'
import { TICKETS, usarAlmacen, usarMostrador } from '@/comp/sesion'
import { DATOS } from '@/varenne/lectura'
import Component from './Activos.logica'
import {
  ESTADO_INICIAL_TICKET,
  columnasDefinicion,
  emisoresConcentrados,
  fichaMercado,
  filaMercado,
  mercadoDe,
  registros,
  vistaTicket,
  type EstadoTicket,
} from './Activos.vistas'
import { activos } from './Activos.datos'

const PROHIBIDO =
  /Sin dato|la fuente no trae|no existe en Quillay|prototipo|\bdemo\b|ejemplo|sint[eé]tic|ficticia|maqueta|\bM CLP\b|RiskAm[eé]rica|Bloomberg|Banco Central/i

/** Todos los textos que la plantilla recibe (recorre objetos y listas; ignora funciones). */
function textos(v: unknown, out: string[] = [], vistos = new Set<unknown>()): string[] {
  if (typeof v === 'string') out.push(v)
  else if (v && typeof v === 'object' && !vistos.has(v)) {
    vistos.add(v)
    for (const x of Object.values(v)) textos(x, out, vistos)
  }
  return out
}

const pantalla = (tab: string) => {
  const c = new Component({})
  c.setState({ tab })
  return c.renderVals()
}

describe('BPO › Activos: tabla y pestañas Mercado, Atributos e Histórico', () => {
  it.each(['def', 'mkt', 'attr', 'hist'])(
    'la pestaña %s no muestra «Sin dato» ni textos prohibidos',
    (tab) => {
      const v = pantalla(tab)
      const malos = textos(v).filter((t) => PROHIBIDO.test(t))
      expect(malos).toEqual([])
      expect(v.sinVista).toBe('')
    },
  )

  it('cada fila de la tabla trae posición y quién definió el activo', () => {
    const v = pantalla('def')
    expect(v.rows).toHaveLength(DATOS.instrumentos.length)
    for (const r of v.rows) {
      expect(r.pos).toMatch(/ MM CLP$/)
      expect(r.posSub).toMatch(/ % de la firma$/)
      expect(r.by).not.toBe('')
      expect(r.bySub).toMatch(/^\d{2}-\d{2}-\d{4} · v\d$/)
      expect(r.issuer).not.toBe('')
    }
    expect(columnasDefinicion('INS-028').issuer).not.toBe('')
  })

  it('el valor por moneda base del JSON cuadra con las posiciones de Quillay', () => {
    for (const a of activos()) {
      const suma = new Map<string, Decimal>()
      for (const p of DATOS.posiciones.filter((x) => x.instrumentoId === a.id))
        suma.set(p.monedaBase, (suma.get(p.monedaBase) ?? new Decimal(0)).plus(p.valor))
      const m = mercadoDe(a.id)!
      expect(Object.fromEntries(m.valores.map((x) => [x.moneda, x.valor]))).toEqual(
        Object.fromEntries([...suma].map(([k, d]) => [k, d.toFixed(0)])),
      )
    }
  })

  it('mercado: rating, riesgo de 1 a 7 y peso por activo', () => {
    const v = pantalla('mkt')
    expect(v.isMkt).toBe(true)
    expect(v.rows).toHaveLength(DATOS.instrumentos.length)
    for (const r of v.rows) {
      expect(r.rating).not.toBe('')
      expect(r.w).toMatch(/ %$/)
      expect(
        [1, 2, 3, 4, 5, 6, 7].map((k) => r[`r${k}`]).filter((x) => x === 'on').length,
      ).toBeGreaterThan(0)
    }
  })

  it('atributos: cuatro atributos con valor para cada activo; elegir y marcar funcionan', () => {
    const c = new Component({})
    c.setState({ tab: 'attr' })
    let v = c.renderVals()
    expect(v.attrs.map((a: { name: string }) => a.name)).toEqual([
      'Sector de reporte',
      'Región',
      'Liquidez',
      'ESG',
    ])
    expect(v.attrs.every((a: { filled: number }) => a.filled === DATOS.instrumentos.length)).toBe(
      true,
    )
    v.attrs[2].pick()
    v.rows[0].toggle()
    v = c.renderVals()
    expect(v.cur.name).toBe('Liquidez')
    expect(v.nChk).toBe('1')
    expect(['Alta', 'Media', 'Baja']).toContain(v.rows[0].curVal)
  })

  it('histórico: versiones y atributos, del más nuevo al más antiguo, con filtros y páginas', () => {
    const recs = registros(activos())
    const c = new Component({})
    c.setState({ tab: 'hist' })
    let v = c.renderVals()
    expect(v.nHist).toBe(String(recs.length))
    expect(v.ht.rows).toHaveLength(25)
    const fechas = v.ht.rows.map((r: { c: { t: string }[] }) =>
      r.c[0]!.t.split('-').reverse().join(''),
    )
    expect([...fechas].sort().reverse()).toEqual(fechas)
    v.ht.sels
      .find((s: { label: string }) => s.label === 'Estado')!
      .on({ target: { value: 'Provisional' } })
    v = c.renderVals()
    expect(v.ht.count).toBe('1 cambio')
    expect(v.ht.hasClear).toBe(true)
  })

  it('la ficha muestra rating, riesgo y volatilidad de 3 años igual que la pestaña Mercado', () => {
    for (const i of DATOS.instrumentos) {
      const f = fichaMercado(i.id)
      const m = filaMercado(i.id)
      expect(f.rating, i.id).toBe(m.rating)
      expect(f.sub, i.id).toContain(`riesgo ${m.risk}`)
      expect(f.sub, i.id).toMatch(/volatilidad de 3 años/)
      expect(PROHIBIDO.test(f.rating + f.sub), i.id).toBe(false)
    }
    const c = new Component({})
    c.setState({ sel: DATOS.instrumentos[0]!.id })
    expect(c.renderVals().sel!.mkt.rating).toBe(filaMercado(DATOS.instrumentos[0]!.id).rating)
  })
})

describe('Activos · indicadores de Mercado y pedido de ticket', () => {
  it('los emisores sobre el 10 % suman el peso en la firma de sus activos', () => {
    for (const e of emisoresConcentrados()) {
      const suma = DATOS.instrumentos
        .filter((i) => i.emisor === e.emisor)
        .reduce((s, i) => s.plus(mercadoDe(i.id)!.pesoFirma), new Decimal(0))
      expect(suma.toFixed(2)).toBe(e.peso)
      expect(suma.gt(10)).toBe(true)
    }
  })
  it('el ticket exige contar qué se necesita, cuenta el alcance y queda en la sesión', () => {
    usarAlmacen()
    usarMostrador(() => {})
    const cambios: Partial<EstadoTicket>[] = []
    const v = vistaTicket(ESTADO_INICIAL_TICKET, {}, (p) => cambios.push(p))
    v.tkSend()
    expect(cambios.at(-1)).toEqual({ err: true })
    expect(Object.keys(TICKETS.todos())).toHaveLength(0)
    const bonos = DATOS.instrumentos.filter((i) => i.tipo === 'bono' && i.mercado === 'Mercado M1')
    expect(v.tkN).toBe(String(bonos.length))
    const w = vistaTicket({ ...ESTADO_INICIAL_TICKET, body: 'x' }, {}, () => {}, 'cliente')
    expect(w.tkId).toMatch(/^T-\d{4}$/)
    w.tkSend()
    expect(TICKETS.get(w.tkId)).toMatchObject({ lado: 'cliente', origen: '/cliente/activos' })
    expect(TICKETS.get(w.tkId)!.referencias).toHaveLength(bonos.length)
  })

})
