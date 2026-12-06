import { describe, expect, it } from 'vitest'
import { CANALES } from './Preguntas.datos'
import {
  automatizacionActiva,
  canalesConPendientes,
  codigosDeCanal,
  nombreCanalInterno,
  pendientesCanal,
  ultimoDelCanal,
} from './Preguntas.sesion'
import { contadoresMenu } from '@/datos/vistas-barra'

const resp = (codigo: string) => ({ [codigo]: { texto: 'Sí, confirmo', personaId: 'P-10', en: 1 } })

describe('Mensajes en la sesión', () => {
  const conTarjetas = CANALES.find((c) => codigosDeCanal(c).length > 0)!

  it('una tarjeta respondida baja el pendiente del canal y el contador del menú', () => {
    const k = codigosDeCanal(conTarjetas)[0]!
    expect(pendientesCanal(conTarjetas, resp(k))).toBe(conTarjetas.pendientes - 1)
    const todas = Object.assign({}, ...CANALES.flatMap(codigosDeCanal).map(resp))
    expect(canalesConPendientes(CANALES, todas)).toBe(0)
    expect(contadoresMenu({ respuestas: todas, decisiones: {} }).mensajes).toBe(0)
    expect(contadoresMenu().mensajes).toBe(canalesConPendientes(CANALES, {}))
  })

  it('la vista previa del canal muestra lo último que enviaste', () => {
    expect(ultimoDelCanal('Sofía: hola', undefined, 'Carla')).toBe('Sofía: hola')
    expect(ultimoDelCanal('x', [{ texto: 'Listo, gracias', en: 1 }], 'Carla')).toBe(
      'Carla: Listo, gracias',
    )
    expect(ultimoDelCanal('x', [{ texto: '', adjunto: 'cartola.pdf', en: 1 }], 'Carla')).toBe(
      'Carla: adjuntó cartola.pdf',
    )
  })

  it('el interruptor de la sesión manda sobre el de los datos', () => {
    expect(automatizacionActiva({ id: 'precio', activa: false }, {})).toBe(false)
    expect(automatizacionActiva({ id: 'precio', activa: false }, { precio: true })).toBe(true)
    expect(automatizacionActiva({ id: 'evento', activa: true }, { evento: false })).toBe(false)
  })

  it('nombre de canal interno', () => {
    expect(nombreCanalInterno('#Directorio Lirquén')).toBe('directorio-lirquen')
    expect(nombreCanalInterno('  ###  ')).toBe('')
  })
})
