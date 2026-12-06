import { describe, expect, it } from 'vitest'
import type { DecisionSenal } from '@/comp/sesion'
import { DATOS } from '@/varenne/lectura'
import { vistaAuditoria } from '@/datos/vistas-auditoria'
import {
  celdaSenalGrupo,
  errorTextoDecision,
  eventosDecisiones,
  filaConDecision,
  resumenSenales,
  tablaPosiciones,
  tablaSenales,
} from './AuditoriaCartera.logica'

// La primera cartera con al menos dos señales en un mismo grupo.
const caso = DATOS.carteras
  .map((c) => vistaAuditoria(c.id, 'ytd'))
  .find((v) => v?.grupos.some((g) => g.filas.filter((f) => f.senal).length >= 2))!
const grupo = caso.grupos.find((g) => g.filas.filter((f) => f.senal).length >= 2)!
const [a, b] = grupo.filas.filter((f) => f.senal)
const dec = (tipo: DecisionSenal['tipo'], personaId = 'P-10'): DecisionSenal => ({
  tipo,
  texto: 'Precio informado por la administradora.',
  senal: 'Precio desfasado',
  carteraId: caso.carteraId,
  personaId,
  lado: 'cliente',
  en: Date.UTC(2026, 11, 6, 12),
})

describe('decisiones sobre señales de la auditoría', () => {
  it('valida el texto (mínimo 10, máximo 500)', () => {
    expect(errorTextoDecision('justificada', 'corto')).toMatch(/justificación/)
    expect(errorTextoDecision('excepcion', '   ')).toMatch(/motivo/)
    expect(errorTextoDecision('excepcion', 'x'.repeat(501))).toMatch(/500/)
    expect(errorTextoDecision('justificada', 'Precio de la administradora.')).toBeNull()
  })
  it('la fila resuelta muestra la decisión; la otra queda igual', () => {
    const d = { [a!.id]: dec('justificada') }
    expect(filaConDecision(a!, d).celdas.sig).toEqual({ t: 'Justificada · Precio informado por la administradora.', cls: 'mu' })
    expect(filaConDecision(b!, d)).toBe(b)
  })
  it('el grupo cuenta abiertas y resueltas; el resumen separa justificadas y excepciones', () => {
    const d = { [a!.id]: dec('justificada'), [b!.id]: dec('excepcion') }
    const n = grupo.filas.filter((f) => f.senal).length
    expect(celdaSenalGrupo(grupo, {})).toEqual(grupo.celdas.sig)
    expect(celdaSenalGrupo(grupo, d).t).toBe(n === 2 ? '2 resueltas' : `${n - 2} ${n - 2 === 1 ? 'señal' : 'señales'} · 2 resueltas`)
    const r0 = resumenSenales(caso.grupos, {})
    const r = resumenSenales(caso.grupos, d)
    expect(r).toEqual({ abiertas: r0.abiertas - 2, justificadas: 1, excepciones: 1 })
  })
  it('las decisiones entran al linaje del proceso como «Tú» o con el nombre de quien decidió', () => {
    const d = { [a!.id]: dec('justificada', 'P-10'), [b!.id]: dec('excepcion', 'P-02') }
    const ev = eventosDecisiones(caso.carteraId, caso.grupos, d, 'P-10', Date.UTC(2026, 11, 6, 12))
    expect(ev).toHaveLength(2)
    expect(ev.find((e) => e.id === a!.id)?.quien).toBe('Tú')
    expect(ev.find((e) => e.id === b!.id)?.quien).not.toBe('Tú')
    expect(eventosDecisiones(caso.carteraId, caso.grupos, d, 'P-10', 0, b!.id).map((e) => e.id)).toEqual([b!.id])
    expect(eventosDecisiones('OTRA', caso.grupos, d, 'P-10', 0)).toEqual([])
  })
  it('la evidencia lleva todas las posiciones con su clase y las señales con su estado', () => {
    const d = { [a!.id]: dec('justificada') }
    const t = tablaPosiciones(caso.grupos, caso.columnas, d)
    expect(t.filas).toHaveLength(caso.nPosiciones)
    expect(t.encabezados.slice(0, 3)).toEqual(['Posición', 'Detalle', 'Clase de activo'])
    const s = tablaSenales(caso.grupos, d, 'P-10')
    expect(s.filas.find((f) => f[0] === a!.nombre)?.[3]).toBe('Justificada')
    expect(s.filas.find((f) => f[0] === b!.nombre)?.[3]).toBe('Abierta')
  })
})
