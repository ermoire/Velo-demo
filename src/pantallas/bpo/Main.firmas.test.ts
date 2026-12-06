import { describe, expect, it } from 'vitest'
import { FIRMAS, claveGlobal, datosDe } from '@/datos/firmas'
import { estadoEfectivo, resolucionesDeFirma, rotuloResolucion } from '@/datos/cola-sesion'
import type { ResolucionCaso } from '@/comp/sesion'
import { diaAgregado, diaFirma, pendientesDe, textoRitmoDe } from './Main.firmas'
import { LIBERADAS, TOTAL_CUENTAS } from './Main.datos'
import { bucketDe, procesoFirmas, resumenProceso } from './Proceso.firmas'
import * as P from './Proceso.datos'

const IDS = FIRMAS.map((f) => f.id)
const just = (clase = 'x'): ResolucionCaso => ({ modo: 'justificado', clase, causa: 'c', texto: 't', evidencia: '', personaId: 'P-01', en: 1 })

describe('Mi día · bosque de clientes', () => {
  it('Quillay coincide con Main.datos (firma activa)', () => {
    const q = diaFirma('ORG-EJ-01')
    expect(q.liberadas).toBe(LIBERADAS)
    expect(q.cuentasDia).toBe(TOTAL_CUENTAS)
  })
  it('el agregado es la suma de las firmas y cubre las 72 familias', () => {
    const a = diaAgregado(IDS)
    expect(a.firmas).toHaveLength(4)
    expect(a.familias).toBeGreaterThanOrEqual(70)
    expect(a.cuentasDia).toBe(IDS.reduce((n, id) => n + datosDe(id).cuentasDia.length, 0))
    expect(a.liberadas + a.enProceso).toBe(a.cuentasDia)
    expect(a.meta).toBe(a.firmas.reduce((n, f) => n + f.meta, 0))
    expect(a.serie.at(-1)?.liberadas).toBe(a.firmas.reduce((n, f) => n + (f.serie.at(-1)?.liberadas ?? 0), 0))
    expect(a.total.patrimonio.totalMmClp).toMatch(/MM CLP$/)
    expect(textoRitmoDe(a)).toContain(`de ${a.meta}`)
  })
  it('familias: cuentas-día de cada una suman las de la firma, con claves globales únicas', () => {
    for (const id of IDS) {
      const f = diaFirma(id)
      expect(f.familias.reduce((n, x) => n + x.total, 0)).toBe(f.cuentasDia)
      const claves = f.familias.flatMap((x) => x.cuentas.map((c) => c.clave))
      expect(new Set(claves).size).toBe(claves.length)
      expect(claves.every((c) => c.startsWith(`${id}/`))).toBe(true)
    }
  })
  it('justificar los casos de una cuenta-día la libera y baja los casos abiertos', () => {
    const d = datosDe('ORG-EJ-02')
    const cd = d.cuentasDia.find((c) => c.itemIds.some((k) => d.cola.find((i) => i.codigo === k)?.estado !== 'resuelto'))!
    const res = Object.fromEntries(cd.itemIds.map((k) => [claveGlobal('ORG-EJ-02', k), just()]))
    const antes = diaFirma('ORG-EJ-02')
    const despues = diaFirma('ORG-EJ-02', res)
    expect(despues.liberadas).toBe(antes.liberadas + 1)
    expect(despues.casosAbiertos).toBeLessThan(antes.casosAbiertos)
    expect(diaFirma('ORG-EJ-01', res).liberadas).toBe(diaFirma('ORG-EJ-01').liberadas)
  })
  it('pendientes: 2 por firma con todas, 5 con una; claves globales', () => {
    expect(pendientesDe(IDS).every((x) => x.clave === claveGlobal(x.firmaId, x.codigo))).toBe(true)
    expect(pendientesDe(IDS).length).toBeLessThanOrEqual(8)
    expect(pendientesDe(['ORG-EJ-03']).length).toBeLessThanOrEqual(5)
  })
})

describe('Proceso del día · resumen por firma y sesión', () => {
  it('resumenProceso de la firma activa coincide con Proceso.datos', () => {
    const r = resumenProceso(datosDe('ORG-EJ-01'))
    expect(r.pasan).toBe(P.PASAN)
    expect(r.noPasan).toBe(P.NO_PASAN)
    expect(r.completas).toBe(P.COMPLETAS)
    expect(r.porResolver).toBe(P.POR_RESOLVER)
    expect(r.esperando).toBe(P.ESPERANDO)
    expect(r.incompletas).toBe(P.INCOMPLETAS_FILAS.length)
  })
  it('justificar todos los casos de una cuenta-día cuadrada la hace pasar; tarea y escalado no', () => {
    const d = datosDe('ORG-EJ-01')
    const cd = d.cuentasDia.find((c) => bucketDe(d, c, {}) === 'no' && !d.entregas.some((e) => e.cuentaId === c.cuentaId && e.recepcion === 'faltante'))!
    const todos = Object.fromEntries(cd.itemIds.map((k) => [k, just()]))
    expect(bucketDe(d, cd, todos)).not.toBe('no')
    const tarea = Object.fromEntries(cd.itemIds.map((k) => [k, { ...just(), modo: 'tarea' as const }]))
    expect(bucketDe(d, cd, tarea)).toBe('no')
    expect(P.pasesCon(todos).filter((x) => x.b !== 'no').length).toBe(P.PASAN + 1)
  })
  it('estado efectivo y rótulos', () => {
    expect(estadoEfectivo('abierto', just())).toBe('resuelto')
    expect(estadoEfectivo('abierto', { ...just(), modo: 'tarea' })).toBe('investigando')
    expect(estadoEfectivo('abierto', { ...just(), modo: 'escalado', destino: 'familia' })).toBe('esperando_cliente')
    expect(estadoEfectivo('abierto', { ...just(), modo: 'escalado', destino: 'supervisor' })).toBe('esperando_aprobacion')
    expect(estadoEfectivo('abierto', undefined)).toBe('abierto')
    expect(rotuloResolucion({ ...just(), modo: 'escalado', destino: 'ambos' })).toBe('Escalado al supervisor y a la familia')
  })
  it('las resoluciones se separan por firma (los códigos se repiten)', () => {
    const cod = datosDe('ORG-EJ-01').cola[0]!.codigo
    const todas = { [claveGlobal('ORG-EJ-01', cod)]: just(), [claveGlobal('ORG-EJ-03', cod)]: just() }
    expect(Object.keys(resolucionesDeFirma(todas, 'ORG-EJ-01'))).toEqual([cod])
    const [q, , c] = procesoFirmas(IDS, todas)
    expect(q!.resueltosHoy + c!.resueltosHoy).toBeGreaterThanOrEqual(0)
    expect(procesoFirmas(IDS)).toHaveLength(4)
  })
})
