import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { FILAS_CARTOLA } from './Proceso.datos'
import { cartolasConSesion, deFirma, type SesionCartolas } from './Proceso.cartolas'

const AHORA = 1_800_000_000_000
const base: SesionCartolas = { res: {}, cartolas: {}, enviadas: [], ahora: AHORA, sesion: 'P-01' }
const fila = (filas: ReturnType<typeof cartolasConSesion>, id: string) => filas.find((r) => r.id === id)!
const conItems = FILAS_CARTOLA.find((r) => r.tab === 'res')!

describe('Por cartola con la sesión', () => {
  it('sin nada en la sesión deja las filas como vienen', () => {
    expect(cartolasConSesion(DATOS, FILAS_CARTOLA, base)).toEqual(FILAS_CARTOLA)
  })

  it('una cartola liberada en su slide pasa a Liberadas con la etapa final lista', () => {
    const r = fila(
      cartolasConSesion(DATOS, FILAS_CARTOLA, {
        ...base,
        cartolas: { [conItems.id]: { rel: { personaId: 'P-01', en: AHORA - 60_000 } } },
      }),
      conItems.id,
    )
    expect(r.tab).toBe('lib')
    expect(r.pipe[5]).toBe('ok')
    expect(r.who).toBe('Tú')
    expect(r.j).toMatch(/Liberada por Tú/)
  })

  it('justificar todos los casos de la cartola la libera; publicar el cierre la deja completa', () => {
    const cd = DATOS.cuentasDia.find((c) => c.id === conItems.id)!
    const res = Object.fromEntries(
      cd.itemIds.map((c) => [
        c,
        { modo: 'justificado' as const, clase: 'x', causa: 'x', texto: 'x', evidencia: 'x', personaId: 'P-01', en: AHORA },
      ]),
    )
    const r = fila(
      cartolasConSesion(DATOS, FILAS_CARTOLA, {
        ...base,
        res,
        publicado: { corrida: 'VAL-20261130-1', mes: 'noviembre', personaId: 'P-02', en: AHORA },
      }),
      conItems.id,
    )
    expect(r.tab).toBe('lib')
    expect(r.pipe.every((t) => t === 'ok')).toBe(true)
    expect(r.j).toMatch(/Justificado por Tú.*Publicada en el cierre de noviembre/)
  })

  it('refleja el envío a valorización y la cartola enviada a la familia', () => {
    const cd = DATOS.cuentasDia.find((c) => c.id === conItems.id)!
    const r = fila(
      cartolasConSesion(DATOS, FILAS_CARTOLA, {
        ...base,
        envio: { cartolas: [conItems.id], personaId: 'P-01', en: AHORA },
        enviadas: [
          {
            alcance: `familia:${cd.familiaId}`,
            nombre: 'x',
            familia: 'x',
            correo: 'x@x.cl',
            periodo: 'x',
            moneda: 'CLP',
            formatos: ['PDF'],
            personaId: 'P-01',
            en: AHORA,
          },
        ],
      }),
      conItems.id,
    )
    expect(r.pipe[4]).toBe('run')
    expect(r.j).toMatch(/Enviada a valorización.*Cartola enviada a la familia/)
  })

  it('deFirma deja solo las claves de la firma, con id local', () => {
    expect(deFirma({ 'ORG-EJ-01/a': 1, 'ORG-EJ-02/a': 2 }, 'ORG-EJ-02')).toEqual({ a: 2 })
  })
})
