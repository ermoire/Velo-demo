import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { DEFAULTS, ESTADO_INICIAL_ALTA, PROPUESTOS, armarAlta, digitoIsin, duplicado, errores, faltantes, validarIsin, type Borrador, type EstadoAlta } from './Activos.alta'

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
  it('guardar borrador lo deja en la lista de la sesión y enviar no simula éxito', () => {
    let st: EstadoAlta = { ...ESTADO_INICIAL_ALTA, open: 'new', f: { name: 'Bono Nuevo', nemo: 'BNUEVO-30' } }
    const set = (p: Partial<EstadoAlta>) => {
      st = { ...st, ...p }
    }
    let avisos = 0
    const cx = { tApr: false, goApr: () => {}, alGuardar: () => {}, aviso: () => avisos++ }
    const ma = armarAlta(st, set, cx)
    expect(ma.title).toBe('Nuevo activo')
    ma.acts.find((a) => a.lbl === 'Guardar borrador')!.go()
    expect(st.open).toBeNull()
    const ma2 = armarAlta(st, set, cx)
    expect(ma2.list).toHaveLength(PROPUESTOS.length + 1)
    expect(ma2.list[0]!.name).toBe('Bono Nuevo')
    expect(ma2.nPend).toBe(String(PROPUESTOS.length + 1))
    ma2.list[0]!.open()
    const ma3 = armarAlta(st, set, cx)
    ma3.acts.find((a) => a.lbl === 'Enviar a aprobación')!.go()
    expect(avisos).toBe(1)
    expect(armarAlta(st, set, cx).list[0]!.stLbl).toBe('Borrador')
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
  it('aprobar, rechazar y publicar avisan; quien propuso no puede aprobar', () => {
    let avisos = 0
    const cx = { tApr: true, goApr: () => {}, alGuardar: () => {}, aviso: () => avisos++ }
    const alta = PROPUESTOS.find((b) => !b.chg)!
    const head = armarAlta({ ...ESTADO_INICIAL_ALTA, rol: 'checker', open: alta.id }, () => {}, cx)
    for (const l of ['Aprobar alta', 'Rechazar', 'Publicar']) head.acts.find((a) => a.lbl === l)!.go()
    expect(avisos).toBe(3)
    const propio = PROPUESTOS.find((b) => b.maker === 'Josefa Muñoz')!
    const maker = armarAlta({ ...ESTADO_INICIAL_ALTA, open: propio.id }, () => {}, cx)
    expect(maker.acts.find((a) => a.lbl === 'Aprobar')!.off).toBe(true)
  })
})
