import { beforeEach, describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { ALTAS_ACTIVO, DECISIONES_ALTA, deshacerHecho, registroSesion, usarAlmacen, usarMostrador } from '@/comp/sesion'
import {
  DEFAULTS,
  ESTADO_INICIAL_ALTA,
  PROPUESTOS,
  armarAlta,
  cambiosDe,
  digitoIsin,
  duplicado,
  errores,
  faltantes,
  itemsAlta,
  siguienteId,
  validarIsin,
  type Borrador,
  type EstadoAlta,
  type SesionAltas,
} from './Activos.alta'

let avisos: string[] = []
beforeEach(() => {
  usarAlmacen()
  avisos = []
  usarMostrador((t) => void avisos.push(t))
})
const ses = (): SesionAltas => ({ altas: ALTAS_ACTIVO.todos(), decisiones: DECISIONES_ALTA.todos(), ahora: Date.now() })
const cxDe = () => ({ tApr: true, goApr: () => {}, alGuardar: () => {}, ses: ses() })

const f = (x: Record<string, string>) => ({ ...DEFAULTS, ...x })

describe('validarIsin', () => {
  it('acepta todos los ISIN de Quillay', () => {
    for (const i of DATOS.instrumentos) if (i.isin) expect(validarIsin(i.isin), i.isin).toBeNull()
  })
  it('acepta ISIN con letras en el cuerpo (dígito calculado)', () => {
    expect(validarIsin('US0378331005')).toBeNull()
    expect(digitoIsin('ZZEJ0000001')).toBe(9)
  })
  it('rechaza formato y dígito verificador', () => {
    expect(validarIsin('ZZEJ0000001')).toMatch(/formato/)
    expect(validarIsin('1ZEJ00000019')).toMatch(/formato/)
    expect(validarIsin('ZZEJ00000018')).toMatch(/debería ser 9/)
  })
})

describe('duplicado', () => {
  it('encuentra ISIN y nemotécnico existentes en Quillay, sin distinguir mayúsculas', () => {
    expect(duplicado(f({ isin: 'zzej00000019' }), DATOS.instrumentos)?.msg).toMatch(/INS-001/)
    expect(duplicado(f({ nemo: 'andinaen' }), DATOS.instrumentos)).toMatchObject({ k: 'nemo' })
    expect(duplicado(f({ nemo: 'NUEVO-01' }), DATOS.instrumentos)).toBeNull()
  })
  it('encuentra borradores de la sesión salvo el propio', () => {
    const b: Borrador = { id: 'ALTA-01', f: f({ nemo: 'NUEVO-01' }), maker: 'x', at: '10:00', hist: [] }
    expect(duplicado(f({ nemo: 'nuevo-01' }), [], [b])?.msg).toMatch(/ALTA-01/)
    expect(duplicado(f({ nemo: 'nuevo-01' }), [], [b], 'ALTA-01')).toBeNull()
  })
})

describe('errores', () => {
  it('valida moneda, fechas coherentes, números y emisor nuevo repetido', () => {
    const e = errores(f({ ccy: 'EUR', emi: '2027-01-01', vto: '2026-12-31', tasa: '4.25%', emisor: 'Otro emisor (nuevo)', emisorNuevo: 'tesorería' }))
    expect(e.ccy).toMatch(/CLP, USD, UF/)
    expect(e.vto).toMatch(/posterior a la emisión/)
    expect(e.tasa).toMatch(/coma decimal/)
    expect(e.emisorNuevo).toMatch(/ya existe/)
    expect(errores(f({ emi: '2020-01-01', vto: '2026-06-30' })).vto).toMatch(/Ya venció/)
    expect(errores(f({ emi: '2026-01-15', vto: '2031-01-15', tasa: '4,25', isin: 'ZZEJ00000415' }))).toEqual({})
  })
})

describe('faltantes', () => {
  it('pide ISIN o nemotécnico una sola vez y deja de pedirlo con uno de ellos', () => {
    const l = faltantes(f({})).map((x) => x.l)
    expect(l.filter((x) => x === 'ISIN o nemotécnico')).toHaveLength(1)
    expect(l).toEqual(expect.arrayContaining(['nombre', 'emisor', 'evidencia', 'tasa', 'base de cotización']))
    expect(faltantes(f({ nemo: 'X1' })).map((x) => x.l)).not.toContain('ISIN o nemotécnico')
  })
  it('cambia los términos según el tipo', () => {
    const t = (tipo: string) => faltantes(f({ tipo })).filter((x) => x.nivel === 't').map((x) => x.l)
    expect(t('Acción')).toEqual([])
    expect(t('Caja')).toEqual([])
    expect(t('Fondo mutuo')).toEqual(expect.arrayContaining(['serie', 'plazo de rescate, días']))
    expect(t('Derivado')).toEqual(expect.arrayContaining(['subyacente', 'tamaño del contrato']))
    expect(faltantes(f({ tipo: 'Caja' })).map((x) => x.l)).not.toContain('emisor')
  })
})

describe('armarAlta', () => {
  it('guardar borrador lo deja en la sesión, enviar lo pasa a «Por aprobar» y Deshacer lo revierte', () => {
    let st: EstadoAlta = { ...ESTADO_INICIAL_ALTA, open: 'new', f: { name: 'Bono Nuevo', nemo: 'BNUEVO-30' } }
    const set = (p: Partial<EstadoAlta>) => {
      st = { ...st, ...p }
    }
    const ma = armarAlta(st, set, cxDe())
    expect(ma.title).toBe('Nuevo activo')
    ma.acts.find((a) => a.lbl === 'Guardar borrador')!.go()
    expect(st.open).toBeNull()
    expect(avisos.at(-1)).toMatch(/ALTA-\d+ guardado como borrador/)
    const ma2 = armarAlta(st, set, cxDe())
    expect(ma2.list).toHaveLength(PROPUESTOS.length + 1)
    expect(ma2.list[0]!.name).toBe('Bono Nuevo')
    expect(ma2.list[0]!.stLbl).toBe('Borrador')
    // Deshacer quita el borrador de la sesión.
    expect(deshacerHecho(registroSesion()[0]!.id)).toBe(true)
    expect(armarAlta(st, set, cxDe()).list).toHaveLength(PROPUESTOS.length)
  })
  it('rechazar exige motivo; quien propuso no puede aprobar; aprobar y deshacer', () => {
    const alta = PROPUESTOS.find((b) => !b.chg && b.maker !== 'Josefa Muñoz')!
    let st: EstadoAlta = { ...ESTADO_INICIAL_ALTA, rol: 'checker', open: alta.id }
    const set = (p: Partial<EstadoAlta>) => {
      st = { ...st, ...p }
    }
    armarAlta(st, set, cxDe()).acts.find((a) => a.lbl === 'Rechazar')!.go()
    expect(st.err).toMatch(/motivo/)
    expect(DECISIONES_ALTA.get(alta.id)).toBeUndefined()
    st = { ...st, motivo: 'Falta el prospecto' }
    armarAlta(st, set, cxDe()).acts.find((a) => a.lbl === 'Rechazar')!.go()
    expect(DECISIONES_ALTA.get(alta.id)).toMatchObject({ estado: 'Rechazada', motivo: 'Falta el prospecto' })
    expect(armarAlta(st, set, cxDe()).list[PROPUESTOS.indexOf(alta)]!.stLbl).toBe('Rechazado')
    deshacerHecho(registroSesion()[0]!.id)
    expect(DECISIONES_ALTA.get(alta.id)).toBeUndefined()
    st = { ...ESTADO_INICIAL_ALTA, rol: 'checker', open: alta.id }
    armarAlta(st, set, cxDe()).acts.find((a) => a.lbl === 'Aprobar alta')!.go()
    expect(DECISIONES_ALTA.get(alta.id)?.estado).toBe('Aprobada')
    const propio = PROPUESTOS.find((b) => b.maker === 'Josefa Muñoz' && b.st === 'p')!
    const maker = armarAlta({ ...ESTADO_INICIAL_ALTA, open: propio.id }, () => {}, cxDe())
    expect(maker.acts.find((a) => a.lbl === 'Aprobar')!.off).toBe(true)
  })
})

describe('sesión de altas', () => {
  it('itemsAlta: lo de la sesión primero, decisiones encima y lo retirado fuera', () => {
    const p = PROPUESTOS[0]!
    const s: SesionAltas = {
      altas: { 'ALTA-90': { f: { name: 'X' }, maker: 'Josefa Muñoz', at: '10:00', st: 'b', hist: [], en: 1 } },
      decisiones: { [p.id]: { estado: 'Retirada', quien: 'Josefa Muñoz', en: 2 } },
      ahora: 3,
    }
    const xs = itemsAlta(s)
    expect(xs[0]!.id).toBe('ALTA-90')
    expect(xs.some((b) => b.id === p.id)).toBe(false)
    expect(siguienteId('ALTA-', s)).not.toBe('ALTA-90')
    expect(siguienteId('C-M', s)).toMatch(/^C-M\d{2}$/)
  })
  it('cambiosDe: un cambio propuesto en la sesión queda sin aprobar hasta la decisión', () => {
    const chg = { instrumentoId: 'INS-001', rotulo: 'Tasa', ant: '1', nue: '2', vig: '2026-12-01', tipo: 'Condición', impacto: '', ev: 'p. 4', mot: '' }
    const s: SesionAltas = { altas: { 'C-M50': { f: {}, maker: 'Josefa Muñoz', at: '10:00', st: 'p', hist: [], chg, en: 1 } }, decisiones: {}, ahora: 2 }
    expect(cambiosDe(s, 'INS-001').find((c) => c.id === 'C-M50')).toMatchObject({ nue: '2', aprobado: false })
    const s2: SesionAltas = { ...s, decisiones: { 'C-M50': { estado: 'Aprobada', quien: 'Martín Rivas', en: 3 } } }
    expect(cambiosDe(s2, 'INS-001').find((c) => c.id === 'C-M50')!.aprobado).toBe(true)
  })
})

describe('altas y cambios propuestos (activos-altas.json)', () => {
  it('son coherentes con Quillay: ISIN válidos, sin duplicados, cambios sobre activos existentes', () => {
    for (const b of PROPUESTOS) {
      if (b.chg) {
        expect(DATOS.instrumentos.some((i) => i.id === b.chg!.instrumentoId)).toBe(true)
        expect(b.chg.ant).not.toBe('')
      } else expect(errores({ ...DEFAULTS, ...b.f }, { borradores: PROPUESTOS, propio: b.id })).toEqual({})
      expect(b.maker).not.toMatch(/Sin asignar/)
    }
  })
})
