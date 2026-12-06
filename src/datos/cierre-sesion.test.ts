import { describe, expect, it } from 'vitest'
import { pendientesDeLaFirma } from '@/varenne/lectura'
import { contadoresMenu, pendientesBarra } from './vistas-barra'
import { conteos, filas, preguntasPorResponder } from './vistas-main'
import {
  ESTADO_RESPONDIDA,
  SIN_SESION,
  contadoresConSesion,
  filasConSesion,
  pendientesConSesion,
  preguntaAbierta,
  preguntasConSesion,
  type SesionCierre,
} from './cierre-sesion'

const resp = (codigos: string[]): SesionCierre => ({
  respuestas: Object.fromEntries(codigos.map((c) => [c, { texto: 'Confirmo.', personaId: 'P-10', en: 0 }])),
  decisiones: {},
})

describe('cierre-sesion: Main, menú, barra, Operación y SLA cuentan lo mismo', () => {
  it('sin sesión es el origen', () => {
    expect(contadoresConSesion(SIN_SESION)).toEqual({ porRevisar: conteos(filas()).accion, tickets: pendientesDeLaFirma().length })
    expect(contadoresMenu(SIN_SESION)).toEqual(contadoresMenu())
    expect(pendientesConSesion(SIN_SESION).length).toBe(preguntasPorResponder())
  })

  it('responder una pregunta baja «esperan tu respuesta» en uno en todas las vistas', () => {
    const [primera] = pendientesDeLaFirma()
    expect(primera).toBeDefined()
    const ses = resp([primera!.codigo])
    const n = pendientesDeLaFirma().length - 1
    expect(pendientesConSesion(ses)).toHaveLength(n)
    expect(contadoresMenu(ses).tickets).toBe(n)
    expect(pendientesBarra(ses).cantidad).toBe(n)
    const tarjetas = preguntasConSesion(ses, () => 'ahora')
    expect(tarjetas.filter((p) => p.estado === 'Por responder')).toHaveLength(n)
    const t = tarjetas.find((p) => p.codigo === primera!.codigo)
    expect(t?.estado).toBe(ESTADO_RESPONDIDA)
    expect(t?.vence).toBe('Tú respondiste · ahora')
    expect(preguntaAbierta(primera!.codigo, ses)).toBe(false)
    expect(preguntaAbierta(primera!.codigo, SIN_SESION)).toBe(true)
  })

  it('una familia que espera respuesta vuelve a En proceso solo cuando respondes todo lo suyo', () => {
    const fam = filas().find((f) => f.estado === 'wait')!
    const suyas = pendientesDeLaFirma().filter((i) => i.familiaId === fam.familiaId).map((i) => i.codigo)
    expect(suyas.length).toBeGreaterThan(0)
    const todas = filasConSesion(resp(suyas)).find((f) => f.familiaId === fam.familiaId)!
    expect(todas.estado).toBe('proc')
    expect(todas.accion).toBe(false)
    expect(contadoresConSesion(resp(suyas)).porRevisar).toBe(conteos(filas()).accion - 1)
    if (suyas.length > 1) {
      const una = filasConSesion(resp(suyas.slice(0, 1))).find((f) => f.familiaId === fam.familiaId)!
      expect(una.estado).toBe('wait')
    }
  })

  it('una decisión sobre el caso de una familia con diferencias la deja En proceso', () => {
    const fam = filas().find((f) => f.estado === 'err')!
    const ses: SesionCierre = {
      respuestas: {},
      decisiones: { [fam.familiaId]: { accion: 'confirmar', codigo: 'INC-1', personaId: 'P-10', en: 0 } },
    }
    const f = filasConSesion(ses).find((x) => x.familiaId === fam.familiaId)!
    expect([f.estado, f.etiqueta, f.chip]).toEqual(['proc', 'En proceso', 'c-proc'])
    expect(contadoresMenu(ses).porRevisar).toBe(conteos(filas()).accion - 1)
    expect(contadoresMenu(ses).tickets).toBe(pendientesDeLaFirma().length)
  })
})
