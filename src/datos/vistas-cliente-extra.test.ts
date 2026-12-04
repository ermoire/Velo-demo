import { describe, expect, it } from 'vitest'
import { DATOS, pendientesDeLaFirma } from '@/varenne/lectura'
import { contadoresMenu } from './vistas-barra'
import { preguntasPorResponder } from './vistas-main'
import { carterasCajaSobreObjetivo, preguntasFirma, preguntasPendientes, resumenOperacion, ticketsHaciaLaFirma } from './vistas-cliente-extra'

describe('vistas-cliente-extra: una sola cifra entre pantallas', () => {
  it('las preguntas pendientes coinciden con Cliente Main, el menú y Calidad y SLA', () => {
    const n = preguntasPendientes().length
    expect(n).toBeGreaterThan(0)
    expect(n).toBe(pendientesDeLaFirma().length)
    expect(n).toBe(preguntasPorResponder())
    expect(n).toBe(contadoresMenu().tickets)
    expect(ticketsHaciaLaFirma().length).toBe(n)
    expect(resumenOperacion().preguntas).toBe(n)
  })

  it('los tickets usan los códigos de la cola (INC-…), nunca VAL-, y la firma no ve borradores', () => {
    for (const p of preguntasFirma()) expect(p.codigo).toMatch(/^INC-\d{8}-\d{4}$/)
    const codigos = preguntasFirma().map((p) => p.codigo)
    for (const i of DATOS.cola.filter((x) => x.estado === 'borrador')) expect(codigos).not.toContain(i.codigo)
  })

  it('operación: 30 carteras, 3 custodios y 37 de 42 cuentas que cuadran, como Head y Main', () => {
    const r = resumenOperacion()
    expect([r.carteras, r.custodios, r.familias]).toEqual([DATOS.carteras.length, DATOS.custodios.length, DATOS.familias.length])
    expect(r.cuentasDia).toBe(DATOS.cuentasDia.length)
    expect(r.cuentasCuadran + r.descuadran + r.sinEvaluar).toBe(r.cuentasDia)
    expect(r.diferencias).toHaveLength(r.descuadran + r.sinEvaluar)
    expect(r.pasos.map((p) => p.etapa)).toHaveLength(7)
    expect(r.diferencias.some((d) => d.texto.includes('−96,30 USD'))).toBe(true)
  })

  it('caja sobre el objetivo del perfil: se cuenta desde Quillay, ordenada por peso', () => {
    const xs = carterasCajaSobreObjetivo()
    expect(xs).toHaveLength(21)
    expect(xs[0]?.carteraId).toBe('C26')
  })
})
