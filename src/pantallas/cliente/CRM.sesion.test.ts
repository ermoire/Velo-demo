import { describe, expect, it } from 'vitest'
import crm from '@/datos/extra/crm.json'
import {
  actividadesConSesion,
  columnas,
  idActividad,
  idDe,
  leerMontoMM,
  montoAMM,
  prospectosConSesion,
  resumenAgenda,
  resumenEmbudo,
  type ActividadSesion,
} from './CRM.sesion'

const base = crm.etapas.flatMap((e) => e.prospectos.map((p) => ({ ...p, id: idDe(p.nombre), etapa: e.id })))
const actsBase = crm.actividades
const ETAPAS = crm.etapas.map((e) => ({ id: e.id, nombre: e.nombre }))

describe('CRM · embudo con la sesión', () => {
  it('sin cambios reproduce el resumen del JSON', () => {
    const r = resumenEmbudo(prospectosConSesion(base, {}, {}))
    expect(r.activos).toBe(Number(crm.resumen.prospectosActivos))
    expect(r.referidos).toBe(Number(crm.resumen.referidos))
    expect(r.monto).toBe(crm.resumen.patrimonioEnConversacion)
    expect(r.cierre.map((p) => p.nombre)).toEqual([crm.resumen.enCierre.nombre])
  })

  it('un prospecto nuevo suma al embudo y a su columna; mover cambia de columna', () => {
    const nuevos = {
      'crm-n-1': { nombre: 'Familia Orrego', nota: '', origen: 'referida' as const, monto: '300000000', banqueroId: null, etapa: 'primer', personaId: 'P-10', en: 1 },
    }
    const etapas = { 'familia-ossa-reyes': { etapa: 'cierre', personaId: 'P-10', en: 2 } }
    const ps = prospectosConSesion(base, nuevos, etapas)
    const r = resumenEmbudo(ps)
    expect(r.activos).toBe(8)
    expect(r.referidos).toBe(4)
    expect(r.monto).toBe('6700000000')
    expect(r.cierre).toHaveLength(2)
    expect(r.montoCierre).toBe('2400000000')
    const cols = columnas(ETAPAS, ps)
    expect(cols.find((c) => c.id === 'primer')!.prospectos.map((p) => p.nombre)).toContain('Familia Orrego')
    expect(cols.find((c) => c.id === 'primer')!.prospectos.map((p) => p.id)).not.toContain('familia-ossa-reyes')
    expect(ps.find((p) => p.id === 'familia-ossa-reyes')!.movidoEn).toBe(2)
  })
})

describe('CRM · agenda con la sesión', () => {
  it('sin cambios reproduce los contadores del JSON', () => {
    const r = resumenAgenda(actividadesConSesion(actsBase, {}, {}), crm.hoy)
    expect(r.vencidos).toBe(Number(crm.resumen.seguimientosVencidos))
    expect(r.masAntiguoDias).toBe(Number(crm.resumen.vencidoMasAntiguoDias))
    expect(r.semana).toBe(Number(crm.resumen.reunionesSemana))
    expect(r.revisiones).toBe(Number(crm.resumen.revisionesTrimestrales))
  })

  it('registrar un vencido lo saca de los vencidos; agendar en la semana suma una reunión', () => {
    const vencida = actsBase[0]!
    const nuevas: Record<string, ActividadSesion> = {
      'crm-a-1': { fecha: '2026-12-02', con: 'Familia Orrego', para: 'primera reunión', banqueroId: 'P-10', tipo: 'agendada', personaId: 'P-10', en: 5 },
      'crm-a-2': { fecha: '2026-11-29', con: 'Familia Altamira', para: 'llamada de seguimiento', banqueroId: 'P-10', tipo: 'registrada', personaId: 'P-10', en: 6 },
    }
    const registros = { [idActividad(vencida)]: { nota: 'Confirmó la cuenta', personaId: 'P-10', en: 7 } }
    const acts = actividadesConSesion(actsBase, nuevas, registros)
    expect(acts.find((a) => a.id === idActividad(vencida))).toMatchObject({ estado: 'hecha', nota: 'Confirmó la cuenta' })
    expect(acts.find((a) => a.id === 'crm-a-2')!.estado).toBe('registrada')
    expect(acts.map((a) => a.fecha)).toEqual([...acts.map((a) => a.fecha)].sort())
    const r = resumenAgenda(acts, crm.hoy)
    expect(r.vencidos).toBe(1)
    expect(r.masAntiguoDias).toBe(3)
    expect(r.semana).toBe(3)
  })
})

describe('CRM · montos del formulario', () => {
  it('lee millones como se escriben en es-CL', () => {
    expect(leerMontoMM('1.200')).toBe('1200000000')
    expect(leerMontoMM('450,5')).toBe('450500000')
    expect(leerMontoMM(' 900 ')).toBe('900000000')
    expect(leerMontoMM('0')).toBeNull()
    expect(leerMontoMM('abc')).toBeNull()
    expect(leerMontoMM('1,234')).toBeNull()
  })
  it('vuelve de pesos a millones para editar', () => {
    expect(montoAMM('1900000000')).toBe('1900')
    expect(montoAMM('450500000')).toBe('450,5')
  })
})
